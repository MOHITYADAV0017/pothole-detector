# RoadSense AI

Pothole detection and road monitoring project. Backend: FastAPI (api.py) + src/pipeline.py (YOLOv8, ByteTrack, severity, PDF). Original Streamlit prototype: app.py. New React frontend lives in frontend/.

## Rules
- Do NOT edit app.py. Only src/pipeline.py may be edited, and only the process_video function (for speed), without changing its return format.
- api.py may be edited only for deployment (the /api prefix and serving frontend/dist).
- Do not delete or rename existing files without asking.

## Frontend stack
- React + Vite + TypeScript + Tailwind + @react-three/fiber + framer-motion + recharts + react-leaflet.

## Design
- Dark theme #0B0D12, cyan #22D3EE.
- Severity colors: Low #22C55E, Medium #F59E0B, High #EF4444.
- Glassmorphism cards, Space Grotesk + Inter fonts, 3D visuals, custom cursor, not generic.

## Backend API
- Base URL: dev http://127.0.0.1:8000/api, production /api (same origin).
- Endpoints (all under /api):
  - POST /detect/image (multipart "file")
  - POST /detect/video (multipart "video", optional "gps")
  - GET /potholes
  - GET /analytics
  - GET /priority
  - POST /report (returns PDF blob)
  - GET /health
- Pothole fields: id, severity (Low|Medium|High). In video results also lat, lon (may be null). Image results have only id and severity. Everything else is optional, handle missing fields gracefully.

## Conventions
- All API calls only in frontend/src/services/api.ts.
- Run npm run build and npm run lint after frontend changes and fix errors.