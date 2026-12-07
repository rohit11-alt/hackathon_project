# SatyaCheck 🛡️
**AI-Powered Deepfake Detection, Forensic Verification & Electoral Integrity Platform**

SatyaCheck is a full-stack digital forensics and media verification suite built to detect synthetic media, track viral misinformation, manage verified candidate registries, and streamline legal and regulatory incident reporting—including Bharatiya Sakshya Adhiniyam (BSA) certification, Election Commission of India (ECI) escalation, and First Information Report (FIR) generation.

---

## ✨ Key Features

### 🔍 Media Forensics & Explainable AI (XAI)
- **Standalone Deepfake Detection Engine:** Powered by an ONNX inference pipeline (`satyacheck_detector_standalone.onnx`) for rapid synthetic media classification.
- **XAI Inspector (`XaiInspector`):** Visualizes model reasoning, anomaly heatmaps, and confidence scores (`ScoreBar`, `VerdictBadge`).
- **Forensic & Legal Certificates:** Generates verifiable digital authenticity reports (`ForensicCertificate`, `ForensicReportPage`) alongside **Bharatiya Sakshya Adhiniyam (BSA) Certificate** modals (`BsaCertificateModal`) for legal admissibility.

### 🏛️ Electoral & Public Integrity Workflows
- **Candidate & Official Registry (`RegistryPage`):** Maintains a verified registry of public figures and electoral candidates to prevent impersonation.
- **ECI Report & Takedown Automation:** Built-in workflows to draft Election Commission of India (ECI) incident reports (`ECIReportModal`), platform takedown notices (`TakedownNoticeModal`), and First Information Reports (`FIRGenerator`).
- **Case Management & Live Feed:** Real-time monitoring (`LiveFeedPage`), viral spread tracking (`ViralPage`), and end-to-end incident lifecycle tracking (`CaseManagement`, `RaiseAlertModal`).

### 💬 Omnichannel Verification & AI Assistant
- **WhatsApp Verification Bot (`whatsapp-bot/`):** Dedicated Node.js service allowing citizens and field officers to forward suspicious media directly on WhatsApp for automated verification (`WhatsAppPage`).
- **SatyaBot (`SatyaBot`):** Interactive in-app assistant guiding users through verification workflows, forensic results, and reporting procedures.

---

## 🏗️ System Architecture

```text
Mini_Project_CSA7200-master/
└── satyacheck/
    ├── backend/                  # FastAPI + SQLAlchemy + Alembic + ONNX Runtime
    │   ├── alembic/              # Database schema migrations
    │   ├── app/
    │   │   ├── api/              # REST endpoints (auth, dashboard, detect, registry, viral, whatsapp)
    │   │   ├── core/             # Config, DB session management, JWT/security utilities
    │   │   ├── models/           # ORM models (User, Candidate, Incident, Verification)
    │   │   ├── schemas/          # Pydantic request/response schemas
    │   │   └── services/         # Core ONNX detection & forensic analysis service
    │   ├── models/               # Pre-trained ONNX detector weights
    │   └── tests/                # Pytest API test suite
    ├── frontend/                 # React + Vite + Tailwind CSS
    │   └── src/
    │       ├── components/       # Modals (BSA, ECI, Takedown), XAI Inspector, SatyaBot, UI widgets
    │       ├── context/          # AuthContext & ThemeContext
    │       ├── hooks/            # Custom API hooks
    │       ├── pages/            # Verify, Dashboard, Case Management, FIR Generator, Registry, Viral, WhatsApp
    │       └── utils/            # API client wrappers
    ├── whatsapp-bot/             # Node.js WhatsApp webhook & media relay service
    └── docker-compose.yml        # Multi-container orchestration
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, PostCSS |
| **Backend** | Python, FastAPI, Uvicorn, SQLAlchemy, Alembic |
| **AI / ML Inference** | ONNX Runtime (`satyacheck_detector_standalone.onnx`) |
| **Bot Service** | Node.js |
| **DevOps & Deployment** | Docker, Docker Compose, Nginx, Vercel |
| **Testing** | Pytest |

---

## 🚀 Getting Started

### Prerequisites
- **Python** 3.10+
- **Node.js** 18+ & npm
- **Docker & Docker Compose** (optional, for containerized deployment)

### Option 1: Docker Compose (Recommended)
Run the entire stack (Backend, Frontend with Nginx, and WhatsApp Bot) in one command:
```bash
cd satyacheck
docker-compose up --build
```

### Option 2: Local Development Setup

#### 1. Backend Setup
```bash
cd satyacheck/backend

# Create and activate virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env

# Run database migrations
alembic upgrade head

# Start the FastAPI server
python run.py
```
> **Windows Quick Setup:** You can also use `setup_windows.ps1` or `setup_windows.bat` inside `satyacheck/backend/`, or launch the full stack via `satyacheck/run_project.ps1` or `satyacheck/run_project.bat`.

#### 2. Frontend Setup
```bash
cd satyacheck/frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start Vite development server
npm run dev
```

#### 3. WhatsApp Bot Setup
```bash
cd satyacheck/whatsapp-bot

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start the bot service
node index.js
```

---

## 🔌 API Overview

Once the backend is running, interactive Swagger/OpenAPI documentation is available at `http://localhost:8000/docs`.

| Module | Route File | Purpose |
| :--- | :--- | :--- |
| **Authentication** | `app/api/auth.py` | User registration, login, and role-based token management |
| **Detection** | `app/api/detect.py` | Media upload, ONNX deepfake inference, and XAI metadata generation |
| **Dashboard** | `app/api/dashboard.py` | Aggregated verification metrics, severity trends, and feed summaries |
| **Registry** | `app/api/registry.py` | CRUD operations for verified electoral candidates and officials |
| **Viral Tracker** | `app/api/viral.py` | Tracking high-velocity flagged media and campaign spread |
| **WhatsApp Webhook** | `app/api/whatsapp.py` | Inbound/outbound media verification bridge for the WhatsApp bot |

---

## 🧪 Running Tests

Execute the backend API test suite using `pytest`:
```bash
cd satyacheck/backend
pytest
```

---

## 📄 Additional Documentation
- Refer to [`satyacheck/SETUP.md`](satyacheck/SETUP.md) for detailed environment configuration and deployment notes.
- Refer to [`satyacheck/frontend/README.md`](satyacheck/frontend/README.md) for frontend-specific build and Vercel deployment details.
