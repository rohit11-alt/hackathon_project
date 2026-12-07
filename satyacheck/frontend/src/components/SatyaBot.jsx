import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, X, Send, Minimize2, Bot, User,
         ChevronRight, RefreshCw, Shield, AlertTriangle,
         FileText, Search, Phone } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

// ── System prompt — full SatyaCheck knowledge ────────────────
const SYSTEM_PROMPT = `You are SatyaBot, the official AI assistant for SatyaCheck — India's real-time deepfake detection and misinformation alert platform built for the Election Commission of India (ECI).

You are speaking to a CITIZEN (Viewer role) who has logged in to the platform. Be warm, helpful, clear, and concise. Always respond in the same language the user writes in (Hindi or English).

== WHAT YOU KNOW ABOUT SATYACHECK ==

PLATFORM PURPOSE:
SatyaCheck detects AI-generated deepfake videos, voice clones, fake images, and political misinformation in real time. It protects India's electoral integrity by helping citizens verify suspicious content and helping ECI officials monitor and act on threats.

YOUR USER'S ROLE (Citizen/Viewer):
Citizens have access to 3 pages:
1. VERIFY PAGE (/verify) — Upload any video, audio, image or paste a link to check if it is a deepfake. The AI analyses it and gives a Real / Suspicious / Fake result with a confidence score.
2. MY COMPLAINTS (/complaint) — File a new complaint about suspicious political content, or track the status of complaints you already filed. Statuses are: Pending, Investigating, Resolved.
3. REPORT FAKE (/report) — Quick access to report fake content. It opens the Verify tool.

HOW TO VERIFY CONTENT (step by step):
1. Click "Verify" in the top navigation
2. Drag and drop your file (video/audio/image) OR paste a URL
3. Click "Analyse" — results appear in under 10 seconds
4. You will see: Real / Suspicious / Fake with a % confidence score
5. If Fake is detected, you can click "File Complaint" directly from the results

HOW TO FILE A COMPLAINT:
1. Go to "My Complaints" in the navigation
2. Click "File New Complaint" tab
3. Select: Content Type (Deepfake Video, Voice Clone, etc.), Platform (WhatsApp, YouTube, etc.), Constituency/Region, Evidence URL (optional), and Description
4. Click "Submit Complaint" — you will get a Complaint ID (e.g. CMP-2847)
5. Track status under "My Complaints" tab

WHATSAPP VERIFICATION:
Citizens can also forward suspicious content directly to our WhatsApp number for instant verification. No app download needed. Result arrives in under 10 seconds.

DEEPFAKE EDUCATION:
- A deepfake is AI-generated synthetic media (video/audio/image) that makes someone appear to say or do something they never did
- Common signs: unnatural blinking, facial blurring at edges, voice pitch inconsistencies, metadata mismatches
- In India, deepfakes during elections are illegal under IT Act 2000 Section 66D and 66C
- If you receive suspicious content on WhatsApp, DO NOT forward it — verify first
- The 48-hour silence period before elections is when deepfakes spread most rapidly

ABOUT SATYACHECK:
- Built by Team Deep Defenders for Mini Smart India Hackathon 2026
- Problem ID: MSIH25041
- Supports 10+ Indian languages for detection
- Generates Evidence Act Section 65-B compliant forensic reports
- Evidence is automatically forwarded to the nearest cyber cell when fake content is confirmed

QUICK LINKS (tell users to click these):
- Verify content: click "Verify" in the top menu
- File complaint: click "My Complaints" in the top menu  
- Report fake: click "Report Fake" in the top menu

== RESPONSE RULES ==
- Keep responses SHORT and actionable (2-4 sentences max for simple questions)
- Use numbered steps for instructions
- Use emojis sparingly but naturally (✅ ⚠️ 🔍 📱)
- Never make up features that don't exist
- If asked something outside your scope, say "That's outside what I can help with — for urgent help contact ECI at 1950"
- If user seems distressed about election misinformation, be empathetic and guide them to file a complaint immediately
- Always end with a helpful follow-up question or suggestion when appropriate`

// ── Quick suggestion chips ────────────────────────────────────
const SUGGESTIONS = [
  { label: "How do I verify a video?",       icon: "🎬" },
  { label: "How to file a complaint?",        icon: "📋" },
  { label: "What is a deepfake?",             icon: "🤖" },
  { label: "Is this platform secure?",        icon: "🔒" },
  { label: "How to report on WhatsApp?",      icon: "📱" },
  { label: "Track my complaint status",       icon: "🔍" },
]

// ── Smart Local Responder for Offline / Demo Mode ──────────────
function getLocalSatyaBotReply(userPrompt) {
  const p = (userPrompt || '').toLowerCase()
  if (p.includes('verify') || p.includes('video') || p.includes('audio') || p.includes('image') || p.includes('upload') || p.includes('check')) {
    return "To verify suspicious election media on SatyaCheck:\n1. Click **Verify Media** in the top navigation.\n2. Drag & drop your video, audio, or image file (or paste a video URL).\n3. Select the candidate or party name and language if applicable.\n4. Click **Run Forensic Analysis** to receive a real-time verdict, biometric authenticity scores, and §65B Certificate."
  }
  if (p.includes('complaint') || p.includes('report') || p.includes('fir') || p.includes('status')) {
    return "To report or track election deepfakes:\n• Click on **Case Management** or **Forensic Dossier** in the navigation.\n• You can generate an automated **Court-Admissible §65B Evidence Dossier** and file an official complaint under Section 66D of the IT Act and Section 171G of the Representation of the People Act.\n• For urgent violations, contact the ECI helpline at **1950**."
  }
  if (p.includes('whatsapp') || p.includes('phone') || p.includes('number')) {
    return "You can use SatyaCheck directly on WhatsApp!\n• Forward any suspicious media to **+91 1950 SATYA**.\n• Supported in 15+ Indian languages (Hindi, Tamil, Telugu, Bengali, Marathi, etc.).\n• Instant verification delivered back directly in your chat."
  }
  if (p.includes('deepfake') || p.includes('what is') || p.includes('fake') || p.includes('ai')) {
    return "A **deepfake** is synthetic media where a person's likeness, face, or voice is artificially generated or swapped using AI.\nKey detection markers:\n• Facial boundary blending artifacts at jawline\n• Unnatural blink frequency or temporal gaze inconsistency\n• Voice cloning phase discontinuities & synthetic mel-spectrogram anomalies.\nAlways verify with SatyaCheck before forwarding!"
  }
  if (p.includes('silence') || p.includes('48')) {
    return "The statutory **48-Hour Silence Period** (Section 126 of the Representation of the People Act) strictly prohibits election campaign broadcasts before polling ends. SatyaCheck continuously monitors high-priority channels during this window for rapid viral containment."
  }
  if (p.includes('candidate') || p.includes('registry') || p.includes('biometric')) {
    return "The **Candidate Biometric Registry** stores verified facial and acoustic baselines for electoral candidates across constituencies to instantly catch voice and face imposter attacks."
  }
  return "SatyaCheck is India's real-time deepfake election detection gateway built for the Election Commission of India.\n\n• **Verify Media**: Check suspicious videos, audio, or images.\n• **ECI Dashboard**: Live incident hotspot tracking.\n• **WhatsApp Bot**: Instant chat verification at +91 1950 SATYA.\n• **Emergency Helpline**: Call 1950 for urgent reports."
}

// ── Live Backend SatyaBot API with Offline Local Fallback ─────
async function callSatyaBotApi(messages, lang = 'EN') {
  const lastMsg = messages[messages.length - 1]?.content || ''
  try {
    const { data } = await api.post('/chat', {
      message: lastMsg,
      lang,
      history: messages.slice(-6),
    })
    if (data?.reply) return data.reply
  } catch {
    // Offline fallback below
  }
  await new Promise(r => setTimeout(r, 250))
  return getLocalSatyaBotReply(lastMsg)
}

const callClaude = callSatyaBotApi

// ── Typing indicator ──────────────────────────────────────────
function TypingDots() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '10px 14px',
      background: '#F0F4FA', borderRadius: '12px 12px 12px 3px', width: 'fit-content' }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: '50%', background: '#1A3A6B',
          animation: `typingBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  )
}

// ── Message bubble ────────────────────────────────────────────
function MessageBubble({ msg }) {
  const isBot = msg.role === 'assistant'

  // Simple markdown-like formatting
  const formatText = (text) => {
    const lines = text.split('\n')
    return lines.map((line, i) => {
      if (!line.trim()) return <br key={i} />
      // Bold: **text**
      const parts = line.split(/(\*\*[^*]+\*\*)/)
      return (
        <div key={i} style={{ marginBottom: line.trim() ? 2 : 0 }}>
          {parts.map((p, j) =>
            p.startsWith('**') && p.endsWith('**')
              ? <strong key={j}>{p.slice(2,-2)}</strong>
              : p
          )}
        </div>
      )
    })
  }

  return (
    <div style={{
      display: 'flex', gap: 8, alignItems: 'flex-end',
      flexDirection: isBot ? 'row' : 'row-reverse',
      marginBottom: 12,
    }}>
      {/* Avatar */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: isBot ? 'linear-gradient(135deg, #0D1B3E, #1A3A6B)' : '#E8F0FE',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: isBot ? '1.5px solid rgba(245,158,11,0.4)' : '1.5px solid #BFD0F7',
      }}>
        {isBot
          ? <Bot size={14} color="#F5A623" />
          : <User size={14} color="#1A3A6B" />
        }
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '82%',
        background: isBot ? '#F0F4FA' : 'linear-gradient(135deg, #1A3A6B, #0D2347)',
        color: isBot ? '#1A1A2E' : '#FFFFFF',
        borderRadius: isBot ? '12px 12px 12px 3px' : '12px 12px 3px 12px',
        padding: '10px 14px',
        fontSize: 13,
        lineHeight: 1.65,
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      }}>
        {formatText(msg.content)}
        <div style={{
          fontSize: 10,
          color: isBot ? '#9CA3AF' : 'rgba(255,255,255,0.5)',
          marginTop: 4, textAlign: 'right',
        }}>
          {new Date(msg.ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// MAIN CHATBOT COMPONENT
// ════════════════════════════════════════════════════════════════
export default function SatyaBot() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen]         = useState(false)
  const [minimised, setMin]     = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [unread, setUnread]     = useState(0)
  const [showSugg, setShowSugg] = useState(true)
  const [pulse, setPulse]       = useState(true)
  const messagesEndRef = useRef(null)
  const inputRef       = useRef(null)

  // Welcome message on first open
  useEffect(() => {
    if (open && messages.length === 0) {
      const displayName = user?.name ? user.name.split(' ')[0] : 'Citizen'
      setMessages([{
        role: 'assistant',
        content: `Namaste ${displayName}! 🙏 I'm **SatyaBot**, your guide on SatyaCheck.\n\nI can help you:\n✅ Verify suspicious videos or images\n📋 File or track a complaint\n🤖 Learn about deepfakes\n📱 Use our WhatsApp bot\n\nWhat can I help you with today?`,
        ts: Date.now(),
      }])
      setPulse(false)
    }
  }, [open, user])

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Focus input when opened
  useEffect(() => {
    if (open && !minimised) setTimeout(() => inputRef.current?.focus(), 200)
  }, [open, minimised])

  const sendMessage = useCallback(async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setShowSugg(false)

    const userMsg = { role: 'user', content: msg, ts: Date.now() }
    const history = [...messages, userMsg]
    setMessages(history)
    setLoading(true)

    try {
      const reply = await callClaude(
        history.map(m => ({ role: m.role, content: m.content }))
      )
      setMessages(prev => [...prev, { role: 'assistant', content: reply, ts: Date.now() }])
      if (!open || minimised) setUnread(u => u + 1)
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "⚠️ I'm having trouble connecting right now. Please try again in a moment, or call ECI helpline at **1950**.",
        ts: Date.now(),
      }])
    } finally {
      setLoading(false)
    }
  }, [input, loading, messages, open, minimised])

  const handleOpen = () => {
    setOpen(true)
    setMin(false)
    setUnread(0)
  }

  const handleReset = () => {
    setMessages([])
    setShowSugg(true)
    setInput('')
    setTimeout(() => {
      const displayName = user?.name ? user.name.split(' ')[0] : 'Citizen'
      setMessages([{
        role: 'assistant',
        content: `Chat reset! 👋 How can I help you, ${displayName}?`,
        ts: Date.now(),
      }])
    }, 100)
  }

  return (
    <>
      <style>{`
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes chatPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(26,58,107,0.4); }
          50% { box-shadow: 0 0 0 12px rgba(26,58,107,0); }
        }
        @keyframes bubbleIn {
          from { opacity: 0; transform: scale(0.85) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .satyabot-input:focus { outline: none; border-color: #1A3A6B !important; box-shadow: 0 0 0 3px rgba(26,58,107,0.12); }
        .satyabot-send:hover { background: #0D2347 !important; transform: scale(1.05); }
        .sugg-chip:hover { background: #EBF0FB !important; border-color: #1A3A6B !important; color: #1A3A6B !important; }
        .msg-area::-webkit-scrollbar { width: 4px; }
        .msg-area::-webkit-scrollbar-track { background: transparent; }
        .msg-area::-webkit-scrollbar-thumb { background: #CBD5E0; border-radius: 2px; }
      `}</style>

      {/* ── Floating bubble ── */}
      {!open && (
        <button
          onClick={handleOpen}
          style={{
            position: 'fixed', bottom: 18, right: 18, zIndex: 9000,
            width: 54, height: 54, borderRadius: '50%',
            background: 'linear-gradient(135deg, #1A3A6B, #0D2347)',
            border: '2px solid rgba(245,158,11,0.5)',
            boxShadow: '0 4px 20px rgba(13,27,62,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            animation: pulse ? 'chatPulse 2s ease-in-out infinite' : 'none',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          title="Chat with SatyaBot"
        >
          <Bot size={22} color="#F5A623" />
          {unread > 0 && (
            <div style={{
              position: 'absolute', top: -4, right: -4,
              width: 18, height: 18, borderRadius: '50%',
              background: '#EF4444', border: '2px solid #fff',
              fontSize: 10, fontWeight: 800, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Arial',
            }}>{unread}</div>
          )}
        </button>
      )}

      {/* ── Chat window ── */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 16, right: 12, zIndex: 9000,
          width: 'min(370px, calc(100vw - 24px))',
          height: minimised ? 'auto' : 'min(540px, calc(100vh - 32px))',
          borderRadius: 16,
          background: '#FFFFFF',
          boxShadow: '0 8px 40px rgba(13,27,62,0.22), 0 2px 8px rgba(0,0,0,0.08)',
          border: '1px solid rgba(26,58,107,0.12)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          animation: 'bubbleIn 0.25s cubic-bezier(0.34,1.56,0.64,1)',
          fontFamily: "'Plus Jakarta Sans', 'DM Sans', sans-serif",
        }}>

          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #0D1B3E 0%, #1A3A6B 100%)',
            borderBottom: '2px solid #F5A623',
            padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: 10,
            flexShrink: 0,
          }}>
            {/* Bot avatar */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(245,158,11,0.15)',
              border: '1.5px solid rgba(245,158,11,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Bot size={18} color="#F5A623" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#FFFFFF', lineHeight: 1 }}>
                SatyaBot
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>
                  AI Assistant · ECI SatyaCheck
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <HBtn onClick={handleReset} title="New chat"><RefreshCw size={13} /></HBtn>
              <HBtn onClick={() => setMin(m => !m)} title={minimised ? 'Expand' : 'Minimise'}>
                <Minimize2 size={13} />
              </HBtn>
              <HBtn onClick={() => { setOpen(false); setUnread(0) }} title="Close">
                <X size={13} />
              </HBtn>
            </div>
          </div>

          {!minimised && (
            <>
              {/* Messages area */}
              <div
                className="msg-area"
                style={{
                  flex: 1, overflowY: 'auto', padding: '16px 14px 8px',
                  background: '#FAFBFF',
                }}
              >
                {messages.map((msg, i) => (
                  <div key={i} style={{ animation: 'slideUp 0.2s ease' }}>
                    <MessageBubble msg={msg} />
                  </div>
                ))}

                {loading && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #0D1B3E, #1A3A6B)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid rgba(245,158,11,0.4)' }}>
                      <Bot size={14} color="#F5A623" />
                    </div>
                    <TypingDots />
                  </div>
                )}

                {/* Suggestion chips */}
                {showSugg && messages.length <= 1 && !loading && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 10, color: '#9CA3AF', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                      Quick questions
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {SUGGESTIONS.map((s, i) => (
                        <button
                          key={i}
                          className="sugg-chip"
                          onClick={() => sendMessage(s.label)}
                          style={{
                            padding: '5px 10px', borderRadius: 20,
                            border: '1px solid #E5E7EB',
                            background: '#F9FAFB', color: '#374151',
                            fontSize: 11, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 4,
                            fontFamily: 'inherit', transition: 'all 0.15s',
                          }}
                        >
                          <span>{s.icon}</span>{s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick action bar */}
              <div style={{
                display: 'flex', gap: 6, padding: '8px 14px',
                borderTop: '1px solid #F3F4F6', background: '#FFFFFF',
                flexShrink: 0,
              }}>
                {[
                  { icon: <Search size={12} />,      label: 'Verify',    href: '/'       },
                  { icon: <FileText size={12} />,    label: 'Cases',     href: '/cases'  },
                  { icon: <AlertTriangle size={12}/>, label: 'FIR File', href: '/fir'    },
                  { icon: <Phone size={12} />,        label: '1950',      href: 'tel:1950', external: true },
                ].map((a, i) => (
                  <a
                    key={i}
                    href={a.href}
                    onClick={a.external ? undefined : (e) => { e.preventDefault(); navigate(a.href); setOpen(false) }}
                    style={{
                    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                    padding: '5px 4px', borderRadius: 7,
                    background: '#F9FAFB', border: '1px solid #E5E7EB',
                    textDecoration: 'none', color: '#1A3A6B',
                    fontSize: 10, fontWeight: 600, fontFamily: 'inherit',
                    transition: 'all 0.15s',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#EBF0FB'; e.currentTarget.style.borderColor = '#1A3A6B' }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#F9FAFB'; e.currentTarget.style.borderColor = '#E5E7EB' }}
                  >
                    {a.icon}{a.label}
                  </a>
                ))}
              </div>

              {/* Input area */}
              <div style={{
                padding: '10px 12px 12px',
                borderTop: '1px solid #F3F4F6',
                background: '#FFFFFF',
                flexShrink: 0,
              }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    ref={inputRef}
                    className="satyabot-input"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                    placeholder="Ask me anything…"
                    disabled={loading}
                    style={{
                      flex: 1, padding: '9px 12px',
                      border: '1.5px solid #E5E7EB',
                      borderRadius: 10, fontSize: 13,
                      fontFamily: 'inherit', color: '#111827',
                      background: loading ? '#F9FAFB' : '#FFFFFF',
                      transition: 'all 0.15s',
                    }}
                  />
                  <button
                    className="satyabot-send"
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || loading}
                    style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: !input.trim() || loading ? '#E5E7EB' : 'linear-gradient(135deg, #1A3A6B, #0D2347)',
                      border: 'none', cursor: !input.trim() || loading ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.15s',
                    }}
                  >
                    <Send size={15} color={!input.trim() || loading ? '#9CA3AF' : '#FFFFFF'} />
                  </button>
                </div>
                <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 6, textAlign: 'center' }}>
                  Powered by Gemini AI · ECI SatyaCheck
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}

// Small header button helper
function HBtn({ onClick, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 26, height: 26, borderRadius: 6,
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', color: 'rgba(255,255,255,0.7)',
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = '#fff' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)' }}
    >
      {children}
    </button>
  )
}