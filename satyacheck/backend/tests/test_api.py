"""
SatyaCheck — API Tests
Run with: pytest tests/ -v
"""
import os
import pytest
from httpx import AsyncClient, ASGITransport

# Use an isolated SQLite DB for tests so local dev DB state never interferes
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_satyacheck.db"

from app.main import app, _seed_default_users
from app.core.database import init_db, engine


@pytest.fixture(scope="session", autouse=True)
async def setup_test_db():
    if os.path.exists("test_satyacheck.db"):
        os.remove("test_satyacheck.db")
    await init_db()
    await _seed_default_users()
    yield
    await engine.dispose()
    if os.path.exists("test_satyacheck.db"):
        os.remove("test_satyacheck.db")


@pytest.fixture(scope="session")
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


@pytest.fixture(scope="session")
async def auth_headers(client):
    """Login and retrieve valid JWT bearer token."""
    res = await client.post("/api/auth/login", json={
        "email": "admin@satyacheck.in",
        "password": "Admin@SatyaCheck2026!"
    })
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_health(client):
    res = await client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] in ["ok", "degraded"]


@pytest.mark.asyncio
async def test_root(client):
    res = await client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "SatyaCheck API"


@pytest.mark.asyncio
async def test_login_success(client):
    res = await client.post("/api/auth/login", json={
        "email": "admin@satyacheck.in",
        "password": "Admin@SatyaCheck2026!"
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["role"] == "admin"


@pytest.mark.asyncio
async def test_login_invalid(client):
    res = await client.post("/api/auth/login", json={
        "email": "admin@satyacheck.in",
        "password": "WrongPassword123!"
    })
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_dashboard_stats(client, auth_headers):
    res = await client.get("/api/dashboard/stats", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "total_verifications" in data
    assert "deepfakes_today" in data
    assert data["accuracy_percent"] > 0


@pytest.mark.asyncio
async def test_incidents(client, auth_headers):
    res = await client.get("/api/dashboard/incidents", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    items = data.get("items") if isinstance(data, dict) else data
    assert isinstance(items, list)


@pytest.mark.asyncio
async def test_candidates(client, auth_headers):
    res = await client.get("/api/registry/candidates", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    items = data.get("items") if isinstance(data, dict) else data
    assert isinstance(items, list)


@pytest.mark.asyncio
async def test_search_candidates(client, auth_headers):
    res = await client.get("/api/registry/search?q=Gandhi", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)


@pytest.mark.asyncio
async def test_fingerprints(client, auth_headers):
    res = await client.get("/api/viral/fingerprints", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "id" in data[0]
    assert "estimated_reach" in data[0]


@pytest.mark.asyncio
async def test_recent_verifications(client, auth_headers):
    res = await client.get("/api/detect/recent", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    items = data.get("items") if isinstance(data, dict) else data
    assert isinstance(items, list)


@pytest.mark.asyncio
async def test_mcc_violations(client, auth_headers):
    res = await client.get("/api/dashboard/mcc-violations", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "it_act_section" in data[0]


@pytest.mark.asyncio
async def test_dispatch_alert_invalid_email(client, auth_headers):
    res = await client.post("/api/dashboard/dispatch-alert", headers=auth_headers, json={
        "to_email": "not-an-email",
        "alert_type": "Deepfake Video Broadcast",
    })
    assert res.status_code == 400


@pytest.mark.asyncio
async def test_dispatch_alert_unconfigured_smtp(client, auth_headers, monkeypatch):
    from app.core.config import settings
    monkeypatch.setattr(settings, "SMTP_USER", None)
    monkeypatch.setattr(settings, "SMTP_PASSWORD", None)

    res = await client.post("/api/dashboard/dispatch-alert", headers=auth_headers, json={
        "to_email": "ro.varanasi@eci.gov.in",
        "alert_type": "Deepfake Video Broadcast",
        "severity": "CRITICAL",
        "constituency": "Varanasi (UP)",
        "message": "Immediate takedown requested",
    })
    assert res.status_code == 503
    detail = res.json()["detail"]
    assert detail["reason"] == "SMTP_NOT_CONFIGURED"
    assert detail["logged"] is True


@pytest.mark.asyncio
async def test_dispatch_alert_smtp_success(client, auth_headers, monkeypatch):
    from app.core.config import settings
    from app.api import dashboard as dashboard_mod

    sent_calls = []

    def fake_send(to_email, subject, text_body, html_body):
        sent_calls.append((to_email, subject, text_body, html_body))

    monkeypatch.setattr(settings, "SMTP_USER", "noreply@eci.gov.in")
    monkeypatch.setattr(settings, "SMTP_PASSWORD", "app-password")
    monkeypatch.setattr(dashboard_mod, "_send_smtp_email", fake_send)

    res = await client.post("/api/dashboard/dispatch-alert", headers=auth_headers, json={
        "to_email": "ro.varanasi@eci.gov.in",
        "alert_type": "Cloned Voice Audio Clip",
        "severity": "HIGH",
        "constituency": "Varanasi (UP)",
        "message": "Voice clone alert",
        "case_id": "ECI-ALERT-TEST123",
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "sent"
    assert data["method"] == "smtp"
    assert data["case_id"] == "ECI-ALERT-TEST123"
    assert len(sent_calls) == 1
    assert sent_calls[0][0] == "ro.varanasi@eci.gov.in"
    assert "ECI-ALERT-TEST123" in sent_calls[0][1]


@pytest.mark.asyncio
async def test_onnx_model_loaded():
    from app.services.detection import detection_service
    assert detection_service.ort_session is not None


@pytest.mark.asyncio
async def test_upload_demo_deepfake(client, auth_headers):
    res = await client.post(
        "/api/detect/upload",
        headers=auth_headers,
        files={"file": ("varanasi_rally_deepfake_speech.mp4", b"deepfake sample video payload content 2026", "video/mp4")},
        data={"language": "Hindi", "subject_name": "National Leader", "state": "Uttar Pradesh"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["verdict"] == "DEEPFAKE"
    assert data["confidence"] >= 68.0
    assert data["neural_network_used"] is True


@pytest.mark.asyncio
async def test_upload_demo_authentic(client, auth_headers):
    res = await client.post(
        "/api/detect/upload",
        headers=auth_headers,
        files={"file": ("official_press_conference_speech.wav", b"authentic real official speech audio payload content 2026", "audio/wav")},
        data={"language": "Tamil", "subject_name": "State CM", "state": "Tamil Nadu"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["verdict"] == "AUTHENTIC"
    assert data["confidence"] >= 88.0


@pytest.mark.asyncio
async def test_yunet_and_audio_models_loaded():
    from app.services.detection import detection_service
    assert detection_service.yunet_model_path is not None
    assert detection_service.audio_ort_session is not None


@pytest.mark.asyncio
async def test_cases_crud(client, auth_headers):
    create_res = await client.post("/api/cases", headers=auth_headers, json={
        "type": "Deepfake Video",
        "platform": "YouTube",
        "constituency": "Varanasi, UP",
        "state": "Uttar Pradesh",
        "priority": "high",
        "subject": "Test Candidate",
        "confidence": 88.0,
        "description": "Test deepfake case",
        "itAct": "66D",
    })
    assert create_res.status_code == 201
    case_id = create_res.json()["id"]

    list_res = await client.get("/api/cases", headers=auth_headers)
    assert list_res.status_code == 200
    assert any(c["id"] == case_id for c in list_res.json())

    status_res = await client.patch(f"/api/cases/{case_id}/status", headers=auth_headers, json={"status": "investigating"})
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "investigating"

    note_res = await client.post(f"/api/cases/{case_id}/notes", headers=auth_headers, json={"note": "Verified GAN artifacts"})
    assert note_res.status_code == 200
    assert len(note_res.json()["notes"]) == 1


@pytest.mark.asyncio
async def test_detect_url_empty_rejected(client, auth_headers):
    res = await client.post("/api/detect/url", headers=auth_headers, json={"url": ""})
    assert res.status_code == 400


@pytest.mark.asyncio
async def test_verify_certificate_hmac(client, auth_headers):
    up = await client.post(
        "/api/detect/upload",
        headers=auth_headers,
        files={"file": ("varanasi_rally_deepfake_speech.mp4", b"deepfake sample video payload content 2026", "video/mp4")},
        data={"language": "Hindi"},
    )
    assert up.status_code == 200
    body = up.json()
    vid = body["id"]
    sig = body["cert_signature"]

    ver = await client.get(f"/api/detect/verify-cert/{vid}?sig={sig}")
    assert ver.status_code == 200
    assert ver.json()["verified"] is True

    bad = await client.get(f"/api/detect/verify-cert/{vid}?sig=BADSIGNATURE")
    assert bad.status_code == 200
    assert bad.json()["verified"] is False


@pytest.mark.asyncio
async def test_ssrf_url_blocked(client, auth_headers):
    for bad_url in [
        "http://127.0.0.1:8000/health",
        "http://169.254.169.254/latest/meta-data/",
        "http://localhost/admin",
        "file:///etc/passwd",
    ]:
        res = await client.post("/api/detect/url", headers=auth_headers, json={"url": bad_url})
        assert res.status_code == 400, f"Expected 400 for {bad_url}, got {res.status_code}"


@pytest.mark.asyncio
async def test_rbac_viewer_blocked_from_cases_and_registry(client):
    login = await client.post("/api/auth/login", json={
        "email": "viewer@gmail.com",
        "password": "Viewer@123",
    })
    assert login.status_code == 200
    viewer_headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    case_res = await client.post("/api/cases", headers=viewer_headers, json={"type": "Deepfake Video"})
    assert case_res.status_code == 403

    cand_res = await client.post("/api/registry/candidates", headers=viewer_headers, json={"name": "Unauthorized Test"})
    assert cand_res.status_code == 403


@pytest.mark.asyncio
async def test_deepfake_creates_incident_and_xai_anomalies(client, auth_headers):
    up = await client.post(
        "/api/detect/upload",
        headers=auth_headers,
        files={"file": ("gujarat_rally_deepfake_clip.mp4", b"deepfake incident test payload 999", "video/mp4")},
        data={"language": "Hindi", "state": "Gujarat"},
    )
    assert up.status_code == 200
    body = up.json()
    assert body["verdict"] == "DEEPFAKE"
    assert len(body.get("xai_anomalies") or []) > 0
    assert body.get("incident_id") is not None


@pytest.mark.asyncio
async def test_duplicate_detection_and_hamming(client, auth_headers):
    from app.core.events import hamming_distance_hex
    assert hamming_distance_hex("0000000000000000", "000000000000000f") == 4

    payload = b"unique repeated deepfake payload for dedup test 2026"
    r1 = await client.post(
        "/api/detect/upload",
        headers=auth_headers,
        files={"file": ("dup_deepfake_1.mp4", payload, "video/mp4")},
        data={"language": "Hindi"},
    )
    assert r1.status_code == 200

    r2 = await client.post(
        "/api/detect/upload",
        headers=auth_headers,
        files={"file": ("dup_deepfake_2.mp4", payload, "video/mp4")},
        data={"language": "Hindi"},
    )
    assert r2.status_code == 200
    dup = r2.json().get("duplicate_match")
    assert dup is not None
    assert dup["match_type"] == "exact"


@pytest.mark.asyncio
async def test_async_scan_job_lifecycle(client, auth_headers):
    import asyncio
    res = await client.post(
        "/api/detect/jobs",
        headers=auth_headers,
        files={"file": ("async_deepfake_test.mp4", b"async scan job payload 2026", "video/mp4")},
        data={"language": "Hindi"},
    )
    assert res.status_code == 202
    job_id = res.json()["job_id"]

    status_data = None
    for _ in range(25):
        poll = await client.get(f"/api/detect/jobs/{job_id}", headers=auth_headers)
        assert poll.status_code == 200
        status_data = poll.json()
        if status_data["status"] in ("completed", "failed"):
            break
        await asyncio.sleep(0.1)

    assert status_data is not None
    assert status_data["status"] == "completed"
    assert status_data["result"]["verdict"] == "DEEPFAKE"


@pytest.mark.asyncio
async def test_satyabot_chat_hindi_and_case_lookup(client, auth_headers):
    # Create a case first
    c_res = await client.post("/api/cases", headers=auth_headers, json={
        "type": "Voice Clone",
        "platform": "WhatsApp",
        "state": "Delhi",
        "priority": "critical",
        "subject": "Test Leader",
        "itAct": "66D",
    })
    assert c_res.status_code == 201
    case_id = c_res.json()["id"]

    # Live case lookup via SatyaBot
    lookup = await client.post("/api/chat", json={"message": f"Check status of {case_id}", "lang": "EN"})
    assert lookup.status_code == 200
    assert case_id in lookup.json()["reply"]
    assert lookup.json()["live_lookup"] is True

    # Hindi reply test (works with either live Gemini or bilingual local fallback)
    hi = await client.post("/api/chat", json={"message": "वीडियो कैसे जांचें?", "lang": "HI"})
    assert hi.status_code == 200
    assert len(hi.json()["reply"].strip()) > 10
