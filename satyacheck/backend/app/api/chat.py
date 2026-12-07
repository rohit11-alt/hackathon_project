"""
SatyaCheck — SatyaBot Live Multilingual Chat API
POST /api/chat — Live Case/Verification lookup + optional Gemini LLM + bilingual EN/HI fallback
"""
import logging
import re
from typing import Optional

import httpx
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.models.case import Case
from app.models.verification import Verification

logger = logging.getLogger(__name__)
router = APIRouter()

CASE_ID_RE = re.compile(r"\b(CASE-[A-Z0-9-]{4,})\b", re.IGNORECASE)
UUID_RE = re.compile(r"\b([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\b", re.IGNORECASE)
DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")

SYSTEM_CONTEXT = (
    "You are SatyaBot, the official AI assistant for SatyaCheck — the Election Commission of India (ECI) "
    "real-time deepfake detection and election integrity portal. Reply concisely (2-5 sentences) in the same "
    "language the user writes in (Hindi, English, or other Indian languages). Valid portal pages are: "
    "Verify (/), ECI Command (/dashboard), Live Feed (/live), Cases (/cases), "
    "WhatsApp Helpline (/whatsapp), Spread Radar (/viral), and Candidate Registry (/registry). "
    "For urgent election misinformation emergencies, advise calling the ECI Helpline 1950."
)


class ChatRequest(BaseModel):
    message: str
    lang: str = "EN"
    history: list[dict] = []


def _is_hindi(text: str, lang: str) -> bool:
    return lang.upper() == "HI" or bool(DEVANAGARI_RE.search(text or ""))


async def _lookup_live_records(message: str, db: AsyncSession) -> Optional[str]:
    """Check if the user pasted a CASE-... ID or Verification UUID and fetch live DB status."""
    case_match = CASE_ID_RE.search(message)
    if case_match:
        cid = case_match.group(1).upper()
        res = await db.execute(select(Case).where(Case.id == cid))
        c = res.scalar_one_or_none()
        if c:
            return (
                f"Live Case Record **{c.id}**:\n"
                f"• Status: **{c.status.upper()}** (Priority: {c.priority.upper()})\n"
                f"• Type: {c.case_type} on {c.platform}\n"
                f"• Subject / Region: {c.subject or 'Unassigned'} ({c.state or 'National'})\n"
                f"• Legal Provision: IT Act §{c.it_act}"
            )
        return f"No active case found matching ID **{cid}**. Please double-check the ID on the **Cases** (`/cases`) page."

    uuid_match = UUID_RE.search(message)
    if uuid_match:
        vid = uuid_match.group(1)
        res = await db.execute(select(Verification).where(Verification.id == vid))
        v = res.scalar_one_or_none()
        if v:
            conf = round((v.confidence or 0) * 100, 1)
            return (
                f"Live Verification Record **{v.id}**:\n"
                f"• File: {v.file_name or 'Uploaded Media'} ({v.file_type})\n"
                f"• Verdict: **{v.verdict}** ({conf}% confidence)\n"
                f"• Perceptual Hash: `{v.perceptual_hash or 'N/A'}`\n"
                f"• Public §65B Certificate Check: `/verify-cert/{v.id}`"
            )
        return f"No verification record found for ID `{vid}`."

    return None


def _bilingual_fallback(message: str, hindi: bool) -> str:
    p = message.lower()
    if any(k in p for k in ("verify", "video", "audio", "image", "upload", "check", "सत्याप", "जांच", "वीडियो", "ऑडियो")):
        if hindi:
            return (
                "संदिग्ध चुनावी मीडिया की जांच के लिए:\n"
                "1. ऊपर **सत्यापन (Verify)** पेज खोलें।\n"
                "2. वीडियो, ऑडियो या इमेज अपलोड करें (या लिंक पेस्ट करें)।\n"
                "3. कुछ ही सेकंड में आपको AI परिणाम, XAI हीटमैप और **§65B / BSA §63 प्रमाणपत्र** मिल जाएगा।"
            )
        return (
            "To verify suspicious election media on SatyaCheck:\n"
            "1. Open **Verify** (`/`) in the top navigation.\n"
            "2. Drag & drop a video, audio, or image file—or paste a media URL.\n"
            "3. Review the real-time verdict, Explainable AI heatmap, and downloadable **§65B / BSA §63 Certificate**."
        )

    if any(k in p for k in ("case", "complaint", "report", "fir", "status", "केस", "शिकायत", "रिपोर्ट")):
        if hindi:
            return (
                "शिकायत दर्ज करने या केस ट्रैक करने के लिए:\n"
                "• **केस (Cases)** पेज पर जाएं या **सत्यापन** (`/`) से सीधे §65B प्रमाणपत्र डाउनलोड करें।\n"
                "• आप अपना `CASE-...` आईडी यहीं चैट में पेस्ट करके लाइव स्टेटस देख सकते हैं।\n"
                "• आपातकालीन मदद के लिए ECI हेल्पलाइन **1950** पर कॉल करें।"
            )
        return (
            "To report deepfakes or track an investigation:\n"
            "• Open **Cases** (`/cases`) to file/track an FIR or takedown package under IT Act §66D & RPA §171G, or download a §65B Certificate directly from **Verify** (`/`).\n"
            "• Paste any `CASE-...` or Verification ID right here in chat for an instant live status lookup.\n"
            "• For urgent threats, call the ECI Helpline at **1950**."
        )

    if any(k in p for k in ("whatsapp", "phone", "number", "हेल्पलाइन", "व्हाट्सएप")):
        if hindi:
            return (
                "आप संदिग्ध वीडियो या ऑडियो सीधे **SatyaCheck WhatsApp हेल्पलाइन** पर फॉरवर्ड करके तुरंत जांच कर सकते हैं।\n"
                "यह 15+ भारतीय भाषाओं में काम करता है। अधिक जानकारी के लिए **हेल्पलाइन** (`/whatsapp`) पेज देखें।"
            )
        return (
            "Forward suspicious political videos, voice notes, or images to the **SatyaCheck WhatsApp Helpline** (`/whatsapp`) for instant verification in 15+ Indian languages—no app install needed."
        )

    if any(k in p for k in ("deepfake", "fake", "ai", "डीपफेक", "नकली")):
        if hindi:
            return (
                "**डीपफेक** AI से बनाया गया नकली वीडियो, ऑडियो या फोटो होता है।\n"
                "पहचान के संकेत: होंठ और आवाज़ का मेल न खाना, चेहरे के किनारों पर धुंधलापन, और अस्वाभाविक आवाज़।\n"
                "किसी भी संदिग्ध मैसेज को फॉरवर्ड करने से पहले SatyaCheck पर ज़रूर जांचें।"
            )
        return (
            "A **deepfake** is AI-synthesized media that alters a person's face or clones their voice.\n"
            "Key warning signs: lip-sync mismatch, jawline blending seams, unnatural blinking, and robotic vocal transitions. Always verify before forwarding!"
        )

    if hindi:
        return (
            "नमस्ते! मैं **SatyaBot** हूँ (भारत निर्वाचन आयोग — SatyaCheck सहायक)।\n"
            "• मीडिया जांचें: **सत्यापन** (`/`)\n"
            "• लाइव केस/सत्यापन स्टेटस के लिए अपना `CASE-...` आईडी यहाँ भेजें।\n"
            "• आपातकालीन ECI हेल्पलाइन: **1950**"
        )
    return (
        "Hello! I'm **SatyaBot**, your SatyaCheck election integrity assistant.\n"
        "• Upload media on **Verify** (`/`) for instant deepfake & §65B analysis.\n"
        "• Paste any `CASE-...` or Verification ID here for a live database lookup.\n"
        "• Emergency ECI Helpline: **1950**."
    )


async def _call_gemini(message: str, live_context: Optional[str], history: list[dict]) -> Optional[str]:
    if not settings.GEMINI_API_KEY:
        return None
    prompt_parts = [SYSTEM_CONTEXT]
    if live_context:
        prompt_parts.append(f"Live database lookup for this user query:\n{live_context}")
    if history:
        recent = history[-4:]
        hist_text = "\n".join(f"{m.get('role', 'user')}: {m.get('content', '')}" for m in recent)
        prompt_parts.append(f"Recent conversation:\n{hist_text}")
    prompt_parts.append(f"User message: {message}")

    payload = {
        "contents": [{"role": "user", "parts": [{"text": "\n\n".join(prompt_parts)}]}],
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 300},
    }
    models_to_try = list(dict.fromkeys([settings.GEMINI_MODEL, "gemini-3.5-flash-lite"]))
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            for model in models_to_try:
                url = (
                    f"https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{model}:generateContent?key={settings.GEMINI_API_KEY}"
                )
                resp = await client.post(url, json=payload)
                if resp.status_code != 200:
                    logger.warning("Gemini API (%s) returned %d", model, resp.status_code)
                    continue
                data = resp.json()
                candidates = data.get("candidates") or []
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts") or []
                    text = "".join(p.get("text", "") for p in parts).strip()
                    if text:
                        return text
    except Exception as exc:
        logger.warning("Gemini API call failed, falling back to local engine: %s", exc)
    return None


@router.post("")
async def chat_with_satyabot(req: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Process a SatyaBot query with live DB lookup, optional Gemini LLM, and EN/HI fallback."""
    msg = (req.message or "").strip()
    if not msg:
        return {"reply": "Please enter a question or paste a CASE/Verification ID.", "provider": "local"}

    live_context = await _lookup_live_records(msg, db)

    # Prefer Gemini if configured
    llm_reply = await _call_gemini(msg, live_context, req.history)
    if llm_reply:
        return {"reply": llm_reply, "provider": "gemini", "live_lookup": bool(live_context)}

    # If a live record was found and no LLM key is configured, return the live lookup directly
    if live_context:
        return {"reply": live_context, "provider": "live_db", "live_lookup": True}

    hindi = _is_hindi(msg, req.lang)
    return {
        "reply": _bilingual_fallback(msg, hindi),
        "provider": "bilingual_local",
        "live_lookup": False,
    }
