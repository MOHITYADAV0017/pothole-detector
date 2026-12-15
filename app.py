import tempfile

import cv2
import folium
import numpy as np
import pandas as pd
import streamlit as st
from streamlit_folium import st_folium
from ultralytics import YOLO

from src.pipeline import detect_image, process_video, make_pdf

COLORS = {"Low": "green", "Medium": "orange", "High": "red"}

st.set_page_config(page_title="Pothole Detector", layout="wide")
st.title("AI Road Monitoring System")


@st.cache_resource
def load_model():
    return YOLO("models/best.pt")


model = load_model()
tab_img, tab_vid = st.tabs(["Image", "Video and map"])

with tab_img:
    f = st.file_uploader("Road photo", type=["jpg", "jpeg", "png"])
    if f:
        img = cv2.imdecode(np.frombuffer(f.read(), np.uint8), cv2.IMREAD_COLOR)
        out, found = detect_image(img, model)
        st.image(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))
        st.write(f"Potholes found: {len(found)}")

with tab_vid:
    v = st.file_uploader("Road video", type=["mp4", "mov"])
    g = st.file_uploader("GPS CSV (optional: time_sec, lat, lon)", type=["csv"])

    if v and st.button("Run detection"):
        vtmp = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
        vtmp.write(v.read())
        vtmp.close()
        gps_path = None
        if g:
            gtmp = tempfile.NamedTemporaryFile(delete=False, suffix=".csv")
            gtmp.write(g.read())
            gtmp.close()
            gps_path = gtmp.name
        with st.spinner("Processing video..."):
            st.session_state["potholes"] = process_video(vtmp.name, model, gps_path)

    potholes = st.session_state.get("potholes")
    if potholes:
        df = pd.DataFrame(potholes)
        st.subheader(f"Unique potholes: {len(df)}")
        st.dataframe(df)
        st.bar_chart(df["severity"].value_counts())

        mapped = df.dropna(subset=["lat", "lon"])
        if not mapped.empty:
            m = folium.Map(location=[mapped["lat"].mean(), mapped["lon"].mean()],
                           zoom_start=15)
            for row in mapped.itertuples():
                folium.CircleMarker(
                    [row.lat, row.lon], radius=8,
                    color=COLORS[row.severity], fill=True,
                    popup=f"#{row.id} {row.severity}",
                ).add_to(m)
            st_folium(m, width=900, height=500)

        st.download_button("Download PDF report", make_pdf(potholes),
                           file_name="report.pdf", mime="application/pdf")