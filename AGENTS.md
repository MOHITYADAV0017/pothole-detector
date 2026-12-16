- NEVER edit existing Python files (app.py, api.py, src/*). Only work inside frontend/.
- Stack: React + Vite + TypeScript + Tailwind + @react-three/fiber + framer-motion + recharts + leaflet.
- Design: dark theme #0B0D12, cyan #22D3EE, severity Low #22C55E, Medium #F59E0B, High #EF4444. Glassmorphism cards, Space Grotesk + Inter fonts, 3D visuals, not generic.
- Backend base URL: http://localhost:8000
- Endpoints: POST /detect/image (multipart "file"), POST /detect/video (multipart "video", optional "gps"),
  GET /potholes, GET /analytics, GET /priority, POST /report (returns PDF blob).
- Pothole fields: id, severity (Low|Medium|High). In video results also lat, lon (may be null). Image results have only id and severity. Everything else is optional, handle missing fields gracefully.
- All API calls only in frontend/src/services/api.ts.