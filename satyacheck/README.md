# SatyaCheck — National Deepfake & Misinformation Verification Portal

**SatyaCheck** is an AI-powered, multilingual deepfake detection and election integrity platform built for the **Election Commission of India (ECI)** and citizens. It analyzes suspicious political videos, audio clips, images, and media URLs in real time, generates court-admissible **Section 65B (Bharatiya Sakshya Adhiniyam, 2023)** forensic dossiers, tracks viral spread across platforms, and provides a WhatsApp verification helpline.

---

## Key Features

- **Multimodal Deepfake Detection (`/`)**:
  - Supports **Video** (`.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`), **Audio** (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`), **Image** (`.jpg`, `.jpeg`, `.png`, `.webp`), and **URL** analysis (via `yt-dlp`).
  - Uses ONNX Runtime neural networks (`satyacheck_vit_deepfake.onnx` ViT 3-class image classifier, `satyacheck_audio_deepfake.onnx` Wav2Vec2 audio anti-spoofing, and `face_detection_yunet_2023mar.onnx` YuNet face detector) combined with Error Level Analysis (ELA), Laplacian skin-texture analysis, and `ffmpeg` + `librosa` acoustic forensics.
  - Supports **15+ Indian languages** (Hindi, Tamil, Telugu, Bengali, Marathi, Kannada, Malayalam, Bhojpuri, Odia, Punjabi, Gujarati, Urdu, Assamese, Maithili, Santali).
- **ECI Command & Enforcement Center (`/dashboard`)**:
  - Real-time incident telemetry, state-level hotspot radar, Model Code of Conduct (MCC) violation tracking, and one-click enforcement dossier export.
- **Live Alert Feed (`/live`), Cases (`/cases`), & Forensics §65B (`/forensic`, `/fir`)**:
  - Track active deepfake incidents, manage cases, and generate Section 65B certificates and FIR/takedown drafts under IT Act §66C/§66D/§79A and RPA §171G.
- **Candidate Biometric Registry (`/registry`)**:
  - Searchable repository of political candidates with face/voice enrollment status and risk levels.
- **Viral Spread Radar (`/viral`)**:
  - Perceptual-hash fingerprint tracking and cross-platform spread network visualization.
- **WhatsApp Verification Bot (`/whatsapp`, `whatsapp-bot/`)**:
  - Twilio-powered WhatsApp webhook allowing citizens to forward suspicious media and receive instant verdicts without installing an app.
- **Bilingual & Accessible UI**:
  - English / Hindi toggle, Light / Dark mode, font-size controls (`A-`, `A`, `A+`), keyboard shortcuts (`Ctrl+K` / `?`), and floating **SatyaBot** assistant.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite 5, Tailwind CSS, Recharts, Lucide Icons, Axios |
| **Backend** | FastAPI, Python 3.10+, SQLAlchemy 2 (Async), Pydantic v2, SlowAPI |
| **AI / Forensics** | OpenCV, Pillow, `imagehash`, `librosa`, NumPy, ONNX Runtime (optional) |
| **Database** | SQLite (`aiosqlite`) for local dev · PostgreSQL (`asyncpg`) for production |
| **WhatsApp Bot** | Node.js, Express, Twilio SDK |
| **Deployment** | Docker & Docker Compose, Vercel (Frontend), Nginx |

---

## Project Structure

```text
satyacheck/
├── backend/                  # FastAPI API server & deepfake detection engine
│   ├── app/
│   │   ├── api/              # Auth, detect, dashboard, registry, viral, whatsapp routers
│   │   ├── core/             # Config, async DB setup, JWT & RBAC security
│   │   ├── models/           # SQLAlchemy ORM models (User, Verification, Incident, Candidate)
│   │   ├── services/         # DeepfakeDetectionService (CV, Audio, ELA, ONNX)
│   │   └── main.py           # FastAPI entry point & startup seeding
│   ├── alembic/              # Database migrations
│   ├── tests/                # Pytest async API test suite
│   ├── Dockerfile
│   ├── requirements.txt
│   └── run.py
├── frontend/                 # React + Vite web portal
│   ├── src/
│   │   ├── components/       # Modals, SatyaBot, badges, skeletons
│   │   ├── context/          # AuthContext (JWT + demo fallback), ThemeContext
│   │   ├── pages/            # Verify, Dashboard, LiveFeed, Forensics, Cases, Viral, Registry
│   │   └── utils/api.js      # Axios client with VITE_API_URL & offline fallback
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vercel.json
├── whatsapp-bot/             # Node.js Twilio WhatsApp webhook service
│   ├── index.js
│   └── Dockerfile
├── docker-compose.yml        # Full stack: Postgres + Redis + Backend + Frontend + Bot
├── run_project.ps1           # Windows PowerShell launcher
└── run_project.bat           # Windows Batch launcher
```

---

## Quick Start (Local Development)

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and `npm`
- *(Optional)* `ffmpeg` and `yt-dlp` for video/URL analysis

### 1. Backend Setup (FastAPI)

```bash
cd satyacheck/backend
python -m venv venv

# Activate virtual environment:
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
python run.py
```
The API will be available at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup (React + Vite)

```bash
cd satyacheck/frontend
npm install
cp .env.example .env.local
npm run dev
```
The web portal will open at `http://localhost:5173` (Vite automatically proxies `/api` to `http://127.0.0.1:8000`).

### 3. Windows 1-Click Launcher
From `satyacheck/`, you can also double-click `run_project.bat` or run:
```powershell
powershell -ExecutionPolicy Bypass -File .\run_project.ps1
```

### 4. WhatsApp Bot (Optional)

```bash
cd satyacheck/whatsapp-bot
npm install
cp .env.example .env   # Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER
node index.js
```
Expose port `3001` via `ngrok http 3001` and configure `https://<your-ngrok-url>/webhook` in the Twilio WhatsApp Sandbox.

---

## Demo Accounts

The backend automatically seeds demo accounts on first startup (also selectable with 1-click on the login screen):

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| **Admin (CEO)** | `chowdhuryrohit1011@gmail.com` | `Admin@123` | Full portal + FIR & Command Center |
| **System Admin** | `admin@satyacheck.in` | `Admin@SatyaCheck2026!` | Full administrative access |
| **Forensic Analyst** | `analyst@eci.gov.in` | `Analyst@123` | Verification, §65B Forensics, Cases, Registry |
| **Citizen / Viewer** | `viewer@gmail.com` | `Viewer@123` | Media verification & complaint tracking |

---

## Deployment

### Option A: Docker Compose (All Services)

1. Copy `.env.example` to `.env` in `backend/` and `whatsapp-bot/` and set a strong `SECRET_KEY` and `POSTGRES_PASSWORD`.
2. Start the entire stack (PostgreSQL, Redis, FastAPI, Nginx/React, WhatsApp Bot):
   ```bash
   cd satyacheck
   docker compose up --build -d
   ```
   - Web Portal: `http://localhost`
   - Backend API: `http://localhost:8000`
   - WhatsApp Bot: `http://localhost:3001`

### Option B: Cloud Deployment (Vercel + Render / Railway)

1. **Backend (Render / Railway / Fly.io)**:
   - Deploy `satyacheck/backend` using its `Dockerfile` (respects the `$PORT` environment variable automatically).
   - Set environment variables:
     - `APP_ENV=production`
     - `SECRET_KEY=<64-char random hex>`
     - `DATABASE_URL=postgresql+asyncpg://...` (or SQLite for single-instance demo)
     - `FRONTEND_URL=https://your-app.vercel.app`
2. **Frontend (Vercel)**:
   - Set Root Directory to `satyacheck/frontend` (or use root `vercel.json`).
   - Set environment variable `VITE_API_URL=https://your-backend-domain.com`.
   - Build command: `npm run build`, Output directory: `dist`.

---

## Running Tests

```bash
cd satyacheck/backend
.\venv\Scripts\python.exe -m pytest -v
```
Tests run against an isolated temporary SQLite database (`test_satyacheck.db`) and verify health, authentication, dashboard telemetry, incidents, candidate registry, viral fingerprints, and MCC violations.

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service and database health check |
| `POST` | `/api/auth/login` | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Get current authenticated user |
| `POST` | `/api/detect/upload` | Upload video/audio/image for deepfake analysis |
| `POST` | `/api/detect/url` | Analyze media from a URL (`yt-dlp`) |
| `GET` | `/api/detect/recent` | Paginated recent verifications |
| `GET` | `/api/dashboard/stats` | ECI command center KPIs |
| `GET` | `/api/dashboard/incidents` | Live deepfake incident feed |
| `GET` | `/api/registry/candidates` | List/filter candidate biometric profiles |
| `GET` | `/api/viral/fingerprints` | Tracked viral deepfake fingerprints |
| `POST` | `/api/whatsapp/webhook` | Twilio WhatsApp incoming media webhook |
