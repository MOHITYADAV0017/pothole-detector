<div align="center">

# 🛣️ RoadSense AI

### Every Pothole. Detected. Measured. Fixed.

AI-powered road monitoring system that detects potholes in photos and videos, tracks them, grades their severity, maps them with GPS and generates repair reports.

[![Live Demo](https://img.shields.io/badge/Live-Demo-22D3EE?style=for-the-badge)](https://pothole-detector-jbkc.onrender.com/))
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-111F68?style=for-the-badge)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)

<img src="docs/screenshots/demo.gif" alt="RoadSense AI demo" width="850"/>

## 🎥 Demo video

[![Watch the demo](docs/screenshots/home.png)](https://youtu.be/ro0cH5thOIo)

▶️ **Click the image to watch the full walkthrough** (upload, detection, map, analytics, report).
</div>

---

## ✨ Features

- 🎯 **Pothole detection** with YOLOv8 on images and videos (bounding boxes + labels)
- 🔁 **Object tracking (ByteTrack)**: every pothole gets a unique ID, so it is counted once
- 🚦 **Severity grading**: Low / Medium / High
- 📍 **GPS tagging**: match a GPS log (CSV) with the video to geo-locate each pothole
- 🗺️ **Interactive map**: color-coded markers, clustering, heatmap, filters
- 📊 **Analytics dashboard**: severity split, repair cost estimate, priority ranking, model metrics
- 📄 **Auto PDF report** ready to send to a municipal body
- 🧊 **3D hero and custom cursor** for a polished, modern UI

## 🖼️ Screenshots

| Home | Detect |
|---|---|
| <img src="docs/screenshots/home.png"/> | <img src="docs/screenshots/detect.png"/> |

| Map | Analytics |
|---|---|
| <img src="docs/screenshots/map.png"/> | <img src="docs/screenshots/analytics.png"/> |

## 🧠 How it works

```
Video / photo + GPS log
        ↓
   YOLOv8 detection
        ↓
  ByteTrack tracking (unique IDs)
        ↓
   Severity grading
        ↓
 Map · Analytics · PDF report
        ↓
   React dashboard
```

## 📈 Model performance

| Precision | Recall | mAP@50 | mAP@50-95 |
|---|---|---|---|
| [0.00] | [0.00] | [0.00] | [0.00] |

Trained on a Roboflow pothole dataset with YOLOv8.

## 🛠️ Tech stack

**AI / CV:** Python, YOLOv8 (Ultralytics), ByteTrack, OpenCV, NumPy, Pandas
**Backend:** FastAPI, Uvicorn, FPDF2, Folium
**Frontend:** React, TypeScript, Vite, Tailwind CSS, Three.js (react-three-fiber), Framer Motion, Recharts, Leaflet
**Deploy:** Docker, Render

## 🚀 Run locally

```bash
# 1. Backend
python -m venv venv
venv\Scripts\activate          # Windows  (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
uvicorn api:app --reload --port 8000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

**GPS CSV format:**
```csv
time_sec,lat,lon
0,26.9124,75.7873
1,26.9126,75.7876
```

## 🔌 API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/detect/image` | Detect potholes in an image |
| POST | `/api/detect/video` | Detect and track in a video (+ optional GPS CSV) |
| GET | `/api/potholes` | All detected potholes |
| GET | `/api/analytics` | Counts, average depth, cost estimate |
| GET | `/api/priority` | Priority ranked list |
| POST | `/api/report` | Download PDF report |

## 📁 Project structure

```
├── api.py              FastAPI backend (also serves the React build)
├── src/pipeline.py     Detection, tracking, severity, PDF
├── models/best.pt      Trained YOLOv8 weights
├── frontend/           React + TypeScript app
├── app.py              Original Streamlit prototype
└── Dockerfile
```

## 🗺️ Roadmap

- [ ] Depth estimation (MiDaS) and real size in cm
- [ ] More classes: cracks, manholes, speed breakers
- [ ] Edge deployment (ONNX / TFLite)
- [ ] Live camera feed
- [ ] Citizen complaint portal

## 👤 Author

**Mohit Yadav** · [GitHub](https://github.com/MOHITYADAV0017) · [LinkedIn]



⭐ If you like this project, give it a star!
