import base64
import json
import math
import tempfile
from pathlib import Path

import cv2
import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException
from ultralytics import YOLO

from src.pipeline import detect_image, process_video, make_pdf

app = FastAPI(title="RoadSense AI API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = YOLO("models/best.pt")  # ek baar load hota hai, startup pe

STORE_FILE = Path("potholes_store.json")
SEVERITY_WEIGHT = {"Low": 1, "Medium": 2, "High": 3}
# rough repair cost (INR) per pothole, apne hisaab se badal lena
COST_INR = {"Low": 800, "Medium": 2500, "High": 6000}


def clean(o):
    """numpy / NaN ko JSON-safe banata hai."""
    if isinstance(o, dict):
        return {k: clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [clean(v) for v in o]
    if isinstance(o, np.generic):
        o = o.item()
    if isinstance(o, float) and (math.isnan(o) or math.isinf(o)):
        return None
    return o


def load_store():
    if STORE_FILE.exists():
        return json.loads(STORE_FILE.read_text())
    return []


def save_store(items):
    STORE_FILE.write_text(json.dumps(items))


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/detect/image")
def detect_img(file: UploadFile = File(...)):
    data = np.frombuffer(file.file.read(), np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "Invalid image file")
    out, found = detect_image(img, model)
    ok, buf = cv2.imencode(".jpg", out)
    b64 = base64.b64encode(buf.tobytes()).decode()
    return {
        "annotated_image": f"data:image/jpeg;base64,{b64}",
        "count": len(found),
        "potholes": clean(found),
    }


@app.post("/api/detect/video")
def detect_vid(video: UploadFile = File(...), gps: UploadFile | None = File(None)):
    vtmp = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
    vtmp.write(video.file.read())
    vtmp.close()

    gps_path = None
    if gps is not None:
        gtmp = tempfile.NamedTemporaryFile(delete=False, suffix=".csv")
        gtmp.write(gps.file.read())
        gtmp.close()
        gps_path = gtmp.name

    potholes = clean(process_video(vtmp.name, model, gps_path))
    save_store(potholes)  # Map / Analytics / Report isi se chalenge
    return {"count": len(potholes), "potholes": potholes}


@app.get("/api/potholes")
def get_potholes():
    return load_store()


@app.get("/api/analytics")
def analytics():
    items = load_store()
    counts = {"Low": 0, "Medium": 0, "High": 0}
    for p in items:
        counts[p.get("severity", "Low")] += 1
    total_cost = sum(COST_INR[s] * n for s, n in counts.items())
    depths = [p["depth_cm"] for p in items if p.get("depth_cm") is not None]
    return {
        "total": len(items),
        "severity_counts": counts,
        "avg_depth_cm": round(sum(depths) / len(depths), 1) if depths else None,
        "estimated_cost_inr": total_cost,
    }


@app.get("/api/priority")
def priority():
    items = load_store()
    ranked = sorted(
        items,
        key=lambda p: SEVERITY_WEIGHT.get(p.get("severity", "Low"), 1),
        reverse=True,
    )
    return [
        {**p, "priority_score": SEVERITY_WEIGHT.get(p.get("severity", "Low"), 1),
         "cost_inr": COST_INR.get(p.get("severity", "Low"), 0)}
        for p in ranked
    ]


@app.post("/api/report")
def report():
    items = load_store()
    if not items:
        raise HTTPException(400, "No potholes yet. Run video detection first.")
    pdf = make_pdf(items)
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=report.pdf"},
    )


class SPAStaticFiles(StaticFiles):
    """Serve the built React app and fall back to index.html on 404."""

    async def get_response(self, path: str, scope):
        try:
            return await super().get_response(path, scope)
        except StarletteHTTPException as exc:
            if exc.status_code == 404:
                return await super().get_response("index.html", scope)
            raise


FRONTEND_DIST = Path(__file__).resolve().parent / "frontend" / "dist"
if FRONTEND_DIST.is_dir():
    app.mount("/", SPAStaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")