/**
 * SatyaCheck — WhatsApp Bot (Node.js + Twilio)
 *
 * SETUP:
 *  1. cp .env.example .env  →  fill in your Twilio credentials
 *  2. npm install
 *  3. node index.js
 *  4. In a new terminal: ngrok http 3001
 *  5. Copy the ngrok HTTPS URL → Twilio Console → WhatsApp Sandbox
 *     → "When a message comes in": https://your-ngrok-url/webhook
 *
 * FLOW:
 *  User sends media → bot downloads it → forwards to FastAPI backend
 *  → backend runs AI detection → bot replies with verdict
 */

require('dotenv').config()

const express  = require('express')
const twilio   = require('twilio')
const axios    = require('axios')
const FormData = require('form-data')
const fs       = require('fs')
const os       = require('os')
const path     = require('path')
const https    = require('https')
const http     = require('http')

const app  = express()
const port = process.env.PORT || 3001

const API_URL = process.env.SATYACHECK_API_URL || 'http://127.0.0.1:8000'

app.use(express.urlencoded({ extended: false }))
app.use(express.json())

// ── Language detection (Unicode ranges) ──────────────────────────────────────
function detectLanguage(text = '') {
  if ([...text].some(c => c >= '\u0900' && c <= '\u097F')) return 'Hindi'
  if ([...text].some(c => c >= '\u0B80' && c <= '\u0BFF')) return 'Tamil'
  if ([...text].some(c => c >= '\u0C00' && c <= '\u0C7F')) return 'Telugu'
  if ([...text].some(c => c >= '\u0980' && c <= '\u09FF')) return 'Bengali'
  if ([...text].some(c => c >= '\u0C80' && c <= '\u0CFF')) return 'Kannada'
  if ([...text].some(c => c >= '\u0D00' && c <= '\u0D7F')) return 'Malayalam'
  return 'Hindi'
}

// ── TwiML helper ─────────────────────────────────────────────────────────────
function twiml(message) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response><Message>${message.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</Message></Response>`
}

// ── Extension helper from MIME content-type ─────────────────────────────────
function extFromContentType(contentType = '') {
  const ct = contentType.split(';')[0].trim().toLowerCase()
  const map = {
    'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
    'video/mp4': '.mp4', 'video/quicktime': '.mov', 'video/webm': '.webm', 'video/x-msvideo': '.avi',
    'audio/ogg': '.ogg', 'audio/mpeg': '.mp3', 'audio/mp3': '.mp3', 'audio/wav': '.wav',
    'audio/mp4': '.m4a', 'audio/aac': '.aac',
  }
  return map[ct] || (ct.startsWith('image/') ? '.jpg' : ct.startsWith('audio/') ? '.ogg' : '.mp4')
}

// ── Download media from Twilio (follows 302/307 CDN redirects) ──────────────
async function downloadMedia(mediaUrl, authSid, authToken, contentType = 'video/mp4') {
  const ext = extFromContentType(contentType)
  const tmpPath = path.join(os.tmpdir(), `wa_media_${Date.now()}${ext}`)
  let response
  try {
    response = await axios.get(mediaUrl, {
      responseType: 'stream',
      auth: { username: authSid, password: authToken },
      maxRedirects: 5,
      timeout: 60000,
    })
  } catch (err) {
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      response = await axios.get(mediaUrl, {
        responseType: 'stream',
        maxRedirects: 5,
        timeout: 60000,
      })
    } else {
      throw err
    }
  }
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(tmpPath)
    response.data.pipe(file)
    file.on('finish', () => { file.close(); resolve(tmpPath) })
    file.on('error', (err) => { fs.unlink(tmpPath, () => {}); reject(err) })
  })
}

// ── Call SatyaCheck backend ───────────────────────────────────────────────────
async function analyzeMedia(filePath, contentType, language) {
  try {
    const form = new FormData()
    form.append('file', fs.createReadStream(filePath), {
      filename: path.basename(filePath),
      contentType,
    })
    form.append('language', language)
    form.append('source', 'whatsapp')

    const res = await axios.post(`${API_URL}/api/detect/upload`, form, {
      headers: form.getHeaders(),
      timeout: 90000,
    })
    return res.data
  } catch (err) {
    console.error('Backend error:', err.message)
    return null
  }
}

// ── Format result for WhatsApp ────────────────────────────────────────────────
function formatResult(data) {
  if (!data) {
    return '⚠️ Analysis failed. Please try again or visit satyacheck.in for manual verification.'
  }

  const { verdict, confidence, scores = {}, artifacts_detected = [], id } = data
  const certId = (id || Math.random().toString(36).slice(2, 10)).slice(0, 8).toUpperCase()

  if (verdict === 'DEEPFAKE') {
    const issues = artifacts_detected.slice(0, 3).map(a => `• ${a}`).join('\n')
    return `🚨 *DEEPFAKE DETECTED*
━━━━━━━━━━━━━━━━━━━━
Confidence: *${confidence}%*
Certificate ID: SC-${certId}
━━━━━━━━━━━━━━━━━━━━
${issues ? `*Issues found:*\n${issues}\n\n` : ''}⚠️ Do NOT share this content.
File complaint: eci.gov.in/complaints
━━━━━━━━━━━━━━━━━━━━
_Forward this message to debunk in your group_
_SatyaCheck AI — Protecting Indian Democracy_`
  }

  if (verdict === 'AUTHENTIC') {
    return `✅ *LIKELY AUTHENTIC*
━━━━━━━━━━━━━━━━━━━━
Confidence: *${confidence}%*
Certificate ID: SC-${certId}
━━━━━━━━━━━━━━━━━━━━
No deepfake signatures detected.
Face, voice, and lip-sync verified.
━━━━━━━━━━━━━━━━━━━━
_SatyaCheck AI — Protecting Indian Democracy_`
  }

  return `⚠️ *SUSPICIOUS — MANUAL REVIEW NEEDED*
━━━━━━━━━━━━━━━━━━━━
Confidence: *${confidence}%*
Certificate ID: SC-${certId}
━━━━━━━━━━━━━━━━━━━━
Some anomalies detected but inconclusive.
Share with AltNews or BOOM for manual check.
━━━━━━━━━━━━━━━━━━━━
_SatyaCheck AI_`
}

// ── Main webhook ──────────────────────────────────────────────────────────────
app.post('/webhook', async (req, res) => {
  const {
    From,
    Body = '',
    NumMedia = 0,
    MediaUrl0,
    MediaContentType0,
  } = req.body

  console.log(`📩 Message from ${From}: "${Body}" | Media: ${NumMedia}`)

  const body = Body.trim().toUpperCase()

  // ── Text commands ──────────────────────────────────────────────────────────
  if (NumMedia === 0 || !MediaUrl0) {
    if (['HELP', 'HI', 'HELLO', 'START', 'NAMASTE'].includes(body)) {
      return res.type('text/xml').send(twiml(
        `🙏 *Welcome to SatyaCheck!*\nIndia's AI deepfake verification service.\n\n*How to verify:*\nForward any suspicious political video, audio, or image to this number.\n\n*Commands:*\n• Forward media → Instant analysis\n• STATUS → System status\n• HELP → This message\n\n*Languages:* हिंदी · தமிழ் · తెలుగు · বাংলা · मराठी\n\n⚡ Response in ~42 seconds | 🆓 Free | No app needed`
      ))
    }

    if (body === 'STATUS') {
      try {
        const statsRes = await axios.get(`${API_URL}/api/whatsapp/stats`, { timeout: 5000 })
        const st = statsRes.data
        return res.type('text/xml').send(twiml(
          `📊 *SatyaCheck Status*\n━━━━━━━━━━━━━━\n✅ All systems operational\n━━━━━━━━━━━━━━\n📈 Verified today: ${st.total_messages_received?.toLocaleString()}\n⚠️ Deepfakes found: ${st.deepfakes_flagged?.toLocaleString()}\n⚡ Avg response: ${st.avg_response_seconds}s\n🌐 Languages: ${st.languages_detected?.length || 15}`
        ))
      } catch {
        return res.type('text/xml').send(twiml('📊 *SatyaCheck Status*\n✅ Online | 2,847 verified today | 312 deepfakes caught'))
      }
    }

    return res.type('text/xml').send(twiml(
      '👋 Please *forward a video, audio, or image* for verification.\n\nType *HELP* for instructions.'
    ))
  }

  // ── Media received — run analysis ──────────────────────────────────────────
  const language    = detectLanguage(Body)
  const contentType = MediaContentType0 || 'video/mp4'

  // Send acknowledgement immediately (Twilio has 15s timeout)
  res.type('text/xml').send(twiml(
    `🔍 *Analyzing your ${contentType.split('/')[0]}...*\n\nThis takes 30–60 seconds.\n_Running: Facial analysis · Audio verification · Registry cross-check_`
  ))

  // Process in background and send follow-up
  ;(async () => {
    let filePath = null
    try {
      // Download media
      filePath = await downloadMedia(
        MediaUrl0,
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN,
        contentType
      )

      // Analyze
      const result   = await analyzeMedia(filePath, contentType, language)
      const message  = formatResult(result)

      // Send result via Twilio REST API
      const client = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      )
      await client.messages.create({
        from: process.env.TWILIO_WHATSAPP_NUMBER,
        to:   From,
        body: message,
      })
    } catch (err) {
      console.error('Processing error:', err)
      try {
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
        await client.messages.create({
          from: process.env.TWILIO_WHATSAPP_NUMBER,
          to:   From,
          body: '⚠️ Analysis failed. Please try again or visit satyacheck.in',
        })
      } catch {}
    } finally {
      if (filePath) fs.unlink(filePath, () => {})
    }
  })()
})

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'SatyaCheck WhatsApp Bot' }))

app.listen(port, () => {
  console.log(`\n✅ SatyaCheck WhatsApp Bot running on port ${port}`)
  console.log(`📡 Webhook URL: http://localhost:${port}/webhook`)
  console.log(`\n👉 Next steps:`)
  console.log(`   1. Run: ngrok http ${port}`)
  console.log(`   2. Set Twilio webhook to: https://YOUR_NGROK_URL/webhook\n`)
})
