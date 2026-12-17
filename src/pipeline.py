import cv2
import pandas as pd
from fpdf import FPDF

RANK = {"Low": 0, "Medium": 1, "High": 2}
BGR = {"Low": (0, 200, 0), "Medium": (0, 165, 255), "High": (0, 0, 255)}


def pothole_ids(model):
    return [k for k, v in model.names.items() if v.lower() == "pothole"]


def get_severity(box_area, img_area):
    ratio = box_area / img_area
    if ratio < 0.02:
        return "Low"
    if ratio < 0.06:
        return "Medium"
    return "High"


def draw_box(frame, x1, y1, x2, y2, label, sev):
    cv2.rectangle(frame, (x1, y1), (x2, y2), BGR[sev], 2)
    cv2.putText(frame, label, (x1, max(y1 - 8, 15)),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, BGR[sev], 2)


def detect_image(img, model):
    h, w = img.shape[:2]
    result = model(img, classes=pothole_ids(model), verbose=False)[0]
    found = []
    for i, xyxy in enumerate(result.boxes.xyxy.tolist(), start=1):
        x1, y1, x2, y2 = map(int, xyxy)
        sev = get_severity((x2 - x1) * (y2 - y1), w * h)
        draw_box(img, x1, y1, x2, y2, sev, sev)
        found.append({"id": i, "severity": sev})
    return img, found


def process_video(video_path, model, gps_path=None, out_path="output.mp4",
                  max_seconds=60, vid_stride=3):
    """Detect potholes in a video, returning the same list of dicts as before.

    Frames are processed every ``vid_stride`` frames, resized to at most 640 px
    wide for inference, and the loop stops after ``max_seconds`` of source
    video. GPS lookup still uses the original frame index and source fps.
    """
    cap = cv2.VideoCapture(video_path)
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    out = cv2.VideoWriter(out_path, cv2.VideoWriter_fourcc(*"mp4v"), fps, (w, h))
    gps = pd.read_csv(gps_path) if gps_path else None

    max_frames = int(round(fps * max_seconds)) if max_seconds > 0 else None
    potholes = {}
    frame_idx = 0
    while max_frames is None or frame_idx < max_frames:
        ok, frame = cap.read()
        if not ok:
            break

        if frame_idx % vid_stride == 0:
            # Downscale only for inference, then map boxes back to the original frame.
            if w > 640:
                infer_w = 640
                infer_h = max(1, int(round(h * infer_w / w)))
                infer_frame = cv2.resize(frame, (infer_w, infer_h),
                                         interpolation=cv2.INTER_AREA)
            else:
                infer_w, infer_h = w, h
                infer_frame = frame

            result = model.track(infer_frame, persist=True,
                                 tracker="bytetrack.yaml",
                                 classes=pothole_ids(model), imgsz=416,
                                 device="cpu", verbose=False)[0]
            if result.boxes.id is not None:
                scale_x = w / infer_w
                scale_y = h / infer_h
                for xyxy, tid in zip(result.boxes.xyxy.tolist(),
                                     result.boxes.id.tolist()):
                    x1, y1, x2, y2 = (
                        int(round(xyxy[0] * scale_x)),
                        int(round(xyxy[1] * scale_y)),
                        int(round(xyxy[2] * scale_x)),
                        int(round(xyxy[3] * scale_y)),
                    )
                    tid = int(tid)
                    sev = get_severity((x2 - x1) * (y2 - y1), w * h)

                    if tid not in potholes:
                        lat = lon = None
                        if gps is not None:
                            t = frame_idx / fps
                            row = gps.iloc[(gps["time_sec"] - t).abs().argmin()]
                            lat, lon = row["lat"], row["lon"]
                        potholes[tid] = {"id": tid, "severity": sev,
                                         "lat": lat, "lon": lon}
                    elif RANK[sev] > RANK[potholes[tid]["severity"]]:
                        potholes[tid]["severity"] = sev

                    draw_box(frame, x1, y1, x2, y2, f"#{tid} {sev}", sev)
        out.write(frame)
        frame_idx += 1

    cap.release()
    out.release()
    return list(potholes.values())


def make_pdf(potholes):
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Helvetica", size=16)
    pdf.cell(0, 10, "Pothole Report", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("Helvetica", size=11)
    pdf.cell(0, 8, f"Total potholes: {len(potholes)}",
             new_x="LMARGIN", new_y="NEXT")
    for p in potholes:
        line = f"#{p['id']} | {p['severity']} | lat={p['lat']} lon={p['lon']}"
        pdf.cell(0, 8, line, new_x="LMARGIN", new_y="NEXT")
    return bytes(pdf.output())