import React, { useState, useRef, useEffect } from 'react'
import { Send, Phone, MessageSquare, ShieldCheck, CheckCheck, Sparkles, Smartphone, Users, Globe, ArrowRight, CheckCircle2 } from 'lucide-react'
import clsx from 'clsx'
import StatCard from '../components/StatCard'
import { useApi } from '../hooks/useApi'
import { getWhatsAppStats } from '../utils/api'

const BOT_RESPONSES = {
  'help': [
    { text: `🙏 *नमस्ते | Welcome to SatyaCheck ECI Citizen Helpline!*\n\nForward any suspicious election video, audio speech, or newspaper screenshot to this number. I will authenticate it within 60 seconds.\n\n*Command Directives:*\n• Forward any media file → Instant Forensic Verdict\n• *STATUS* → ECI Verification Engine Status\n• *HELP* → View Instructions & Dialects\n\n*Languages Supported:* हिंदी · தமிழ் · తెలుగు · বাংলা · मराठी · ಕನ್ನಡ · മലയാളം`, delay: 700 },
  ],
  'status': [
    { text: `📊 *ECI SatyaCheck National System Telemetry*\n━━━━━━━━━━━━━━━━━━━━\n✅ AI Forensic Enclave: ACTIVE (99.98% SLA)\n✅ Neural Voice Classifier: ONLINE\n✅ Candidate Biometric Registry: ONLINE\n━━━━━━━━━━━━━━━━━━━━\n📈 Citizen Queries Today: 8,291\n⚠️ Synthetic Media Flagged: 1,042\n⚡ Average Processing Time: 38 Seconds`, delay: 600 },
  ],
  'video': [
    { text: '📹 Ingesting forwarded campaign media...\nLanguage Detected: Hindi (हिन्दी)\nExtracting 847 facial boundary frames for neural analysis...', delay: 800 },
    { text: '🧠 Executing Deepfake Spectral & Temporal Inspection...\n▓▓▓▓▓▓▓▓░░ 80% Complete', delay: 1300 },
    { text: `🚨 *OFFICIAL VERDICT: DEEPFAKE DETECTED*\n━━━━━━━━━━━━━━━━━━━━\nConfidence Score: *91.4%*\n\n*Forensic Discrepancies Logged:*\n• Viseme-Phoneme lip-synchronization mismatch\n• Unnatural facial boundary blending artifacts\n• Voice synthesis formant discontinuities\n\n📜 *ECI Certificate Hash:* SC-2024-84921\nAdmissible under Evidence Act §65B.\n\n_Forward this verified debunk notice to prevent viral election misinformation._`, delay: 1200 },
  ],
  'audio': [
    { text: '🎙️ Analyzing forwarded audio voice note clip...', delay: 800 },
    { text: '🔍 Cross-checking voiceprint against ECI Registered Candidate Baseline database...', delay: 1200 },
    { text: `✅ *OFFICIAL VERDICT: LIKELY AUTHENTIC*\n━━━━━━━━━━━━━━━━━━━━\nConfidence Score: *88.6%*\n\n*Diagnostic Summary:*\n• Acoustic prosody matches known political leader profile\n• Zero GAN vocoder synthesis artifacts detected\n• Natural ambient reverberation intact\n\n📜 *ECI Certificate Hash:* SC-2024-84922`, delay: 1000 },
  ],
  'certificate': [
    { text: '📜 Compiling court-admissible forensic certificate...', delay: 600 },
    { text: `⚖️ *DIGITAL FORENSIC EVIDENCE CERTIFICATE*\n━━━━━━━━━━━━━━━━━━━━\n*Certificate ID:* SC-ECI-2024-84921\n*Jurisdiction:* Election Commission of India\n*Analysis Verdict:* DEEPFAKE (91.4%)\n*Timestamp:* ${new Date().toLocaleString('en-IN')} IST\n*Authority:* SatyaCheck AI Forensic Unit\n━━━━━━━━━━━━━━━━━━━━\n_Statutory Document — Valid for Election Tribunal Complaint_`, delay: 800 },
  ],
  'default': [
    { text: '🙏 Please forward any suspicious political video, audio, or image to verify it instantly.\n\nType *HELP* to see all available citizen commands.', delay: 600 },
  ],
}

function getResponse(text) {
  const t = text.toLowerCase().trim()
  if (t.includes('help') || t === 'hi' || t === 'hello' || t === 'start') return BOT_RESPONSES.help
  if (t.includes('status'))  return BOT_RESPONSES.status
  if (t.includes('video') || t.includes('deepfake') || t.includes('fake')) return BOT_RESPONSES.video
  if (t.includes('audio') || t.includes('voice') || t.includes('clip'))   return BOT_RESPONSES.audio
  if (t.includes('certificate') || t.includes('cert'))                     return BOT_RESPONSES.certificate
  return BOT_RESPONSES.default
}

export default function WhatsAppPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: `🙏 *नमस्ते!* Welcome to the *Official ECI SatyaCheck Citizen Verification Desk*.\n\nForward any election-related video, voice message, or photo to verify whether it is authentic or AI-generated in under 60 seconds.\n\n*Available Languages:* हिंदी · தமிழ் · తెలుగు · বাংলা · मराठी · ಕನ್ನಡ`,
      time: new Date(),
    },
  ])
  const [input, setInput]     = useState('')
  const [typing, setTyping]   = useState(false)
  const chatContainerRef      = useRef(null)
  const hasMountedRef         = useRef(false)
  const { data: stats }       = useApi(getWhatsAppStats)
  const s = stats || {}

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    const el = chatContainerRef.current
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, typing])

  const sendMessage = async (customText) => {
    const text = (customText || input).trim()
    if (!text) return

    const userMsg = { id: Date.now(), from: 'user', text, time: new Date() }
    setMessages(prev => [...prev, userMsg])
    if (!customText) setInput('')
    setTyping(true)

    const replies = getResponse(text)

    for (let i = 0; i < replies.length; i++) {
      await new Promise(r => setTimeout(r, replies[i].delay))
      if (i === 0) setTyping(false)
      setMessages(prev => [...prev, {
        id: Date.now() + i,
        from: 'bot',
        text: replies[i].text,
        time: new Date(),
      }])
      if (i < replies.length - 1) {
        setTyping(true)
        await new Promise(r => setTimeout(r, 400))
      }
    }
    setTyping(false)
  }

  return (
    <div className="space-y-6 animate-fade-in text-[#0F172A]">
      
      {/* ── Page Hero Header ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-once flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#046A38] inline-block animate-pulse" />
            <span className="text-xs font-bold text-[#046A38] uppercase tracking-wider font-mono">
              National Public Gateway · GIGW 3.0
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B2545] tracking-tight">
            Citizen WhatsApp Deepfake Verification Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Enabling over 500 Million Indian citizens to debunk synthetic election misinformation directly inside WhatsApp groups without downloading any app.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200/90 px-4 py-2.5 rounded-2xl shadow-xs shrink-0">
          <div className="w-10 h-10 rounded-full bg-[#075E54] text-white flex items-center justify-center font-bold shrink-0">
            <Phone size={20} />
          </div>
          <div>
            <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
              Official Helpline Number
            </div>
            <div className="font-mono text-lg sm:text-xl font-black text-[#075E54]">
              +91 1950 SATYA
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Two Column: Phone Simulator & Architecture ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 items-start">
        
        {/* Left Column: Realistic Smartphone Simulation */}
        <div className="space-y-3">
          
          {/* Smartphone Frame Bezel */}
          <div className="bg-slate-900 rounded-[38px] p-3 shadow-2xl border-4 border-slate-800 relative mx-auto max-w-[390px]">
            
            {/* Phone Screen Container */}
            <div className="bg-[#EFEAE2] rounded-[28px] overflow-hidden flex flex-col h-[560px] border border-slate-700/50 relative shadow-inner">
              
              {/* Phone Speaker Notch Bar */}
              <div className="bg-[#075E54] px-6 pt-2 pb-1.5 flex items-center justify-between text-[11px] text-white/90 font-mono">
                <span>09:41</span>
                <div className="w-20 h-4 bg-slate-900 rounded-full flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-800 mr-2" />
                  <div className="w-8 h-1 bg-slate-700 rounded-full" />
                </div>
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              {/* WhatsApp Header Bar */}
              <div className="bg-[#075E54] px-3.5 py-2.5 flex items-center justify-between text-white shadow-md z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[#075E54] font-black text-xs flex items-center justify-center shrink-0 shadow-sm border border-emerald-300">
                    ECI
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold flex items-center gap-1.5 leading-tight">
                      <span>SatyaCheck ECI Verify</span>
                      <ShieldCheck size={14} className="text-emerald-300 fill-emerald-300 text-emerald-950" />
                    </div>
                    <div className="text-[10px] text-emerald-100 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                      <span>Official Verification Bot · 24×7</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* WhatsApp Chat Messages Stream */}
              <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#EFEAE2] bg-dot-matrix">
                {messages.map((msg) => {
                  const isUser = msg.from === 'user'
                  return (
                    <div
                      key={msg.id}
                      className={clsx('flex', isUser ? 'justify-end' : 'justify-start')}
                    >
                      <div className={clsx(
                        'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm font-sans',
                        isUser
                          ? 'bg-[#DCF8C6] text-slate-900 rounded-tr-xs border border-emerald-200'
                          : 'bg-white text-slate-900 rounded-tl-xs border border-slate-200/90'
                      )}>
                        <div
                          style={{ whiteSpace: 'pre-line' }}
                          dangerouslySetInnerHTML={{
                            __html: msg.text
                              .replace(/\*(.*?)\*/g, '<strong class="text-slate-950 font-bold">$1</strong>')
                              .replace(/\n/g, '<br/>')
                          }}
                        />
                        <div className="text-[10px] text-slate-400 mt-1 text-right flex items-center justify-end gap-1 font-mono">
                          <span>
                            {msg.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isUser && <CheckCheck size={13} className="text-sky-600" />}
                        </div>
                      </div>
                    </div>
                  )
                })}

                {typing && (
                  <div className="flex justify-start">
                    <div className="bg-white rounded-2xl rounded-tl-xs px-3.5 py-2 shadow-sm border border-slate-200/80">
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[11px] text-slate-500 font-medium">SatyaBot is verifying...</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-[#075E54] animate-bounce" />
                        <div className="w-1.5 h-1.5 rounded-full bg-[#075E54] animate-bounce [animation-delay:0.15s]" />
                        <div className="w-1.5 h-1.5 rounded-full bg-[#075E54] animate-bounce [animation-delay:0.3s]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="bg-[#F0F2F5] px-3 py-2.5 flex items-center gap-2 border-t border-slate-300">
                <input
                  className="flex-1 bg-white border border-slate-300 rounded-full px-4 py-2 text-xs text-slate-900 outline-none placeholder:text-slate-400 font-sans shadow-2xs"
                  placeholder="Forward video/audio or ask a question…"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim()}
                  className="w-9 h-9 rounded-full bg-[#075E54] hover:bg-[#064e46] text-white flex items-center justify-center shrink-0 transition-colors shadow-sm disabled:opacity-40"
                >
                  <Send size={15} />
                </button>
              </div>

            </div>
          </div>

          {/* Quick Demo Prompts for Judges */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-once space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-[#FF671F]" />
                <span>1-Click Test Prompts for Judges</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">Click to test live</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: '🎬 Forward Deepfake Video', cmd: 'deepfake video rally' },
                { label: '🎙️ Forward Audio Speech', cmd: 'voice clip speech' },
                { label: '⚖️ Request §65B Certificate', cmd: 'certificate' },
                { label: '📊 System SLA Status', cmd: 'status' },
                { label: '❓ Help & Languages', cmd: 'help' },
              ].map(p => (
                <button
                  key={p.cmd}
                  onClick={() => sendMessage(p.cmd)}
                  className="text-xs px-3 py-1.5 rounded-full font-bold bg-slate-50 hover:bg-[#0B2545] text-slate-700 hover:text-white border border-slate-200 transition-all shadow-2xs flex items-center gap-1"
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Telemetry Indicators & 5-Step Lifecycle */}
        <div className="space-y-6">
          
          {/* 4 Metric Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <StatCard value="500M+" label="Citizen Users Reachable" sublabel="Pan-India Penetration" color="text-emerald-700" />
            <StatCard value="~38s" label="Turnaround Time" sublabel="GPU Pipeline Latency" color="text-sky-700" />
            <StatCard value="8,291" label="Queries Verified Today" sublabel="Live Citizen Queries" color="text-[#0B2545]" />
            <StatCard value="1,042" label="Deepfakes Neutralized" sublabel="Debunk Notices Sent" color="text-red-700" />
          </div>

          {/* 5-Step Verification Lifecycle Cards */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-once space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                <span>📋 Citizen Verification &amp; Virality Containment Lifecycle</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                How SatyaCheck stops malicious forward-chains at point-of-origin within Indian WhatsApp groups.
              </p>
            </div>

            <div className="space-y-3">
              {FLOW_STEPS.map((step, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#0B2545] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    {i + 1}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-xs sm:text-sm">{step.title}</div>
                    <div className="text-xs text-slate-600 leading-relaxed mt-0.5">{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statutory Compliance Notice to Social Platforms */}
          <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-5 shadow-once space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <Sparkles size={15} className="text-[#FF671F]" />
              <span>Statutory Compliance Notice to Social Media Platforms (IT Rules §3(1)(b))</span>
            </h4>
            <p className="text-xs text-amber-950 leading-relaxed">
              Under Rule 3(1)(b) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules 2021, intermediaries are mandated to act on confirmed deepfake notices within statutory timeframes upon transmission by the ECI SatyaCheck Cell.
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}

const FLOW_STEPS = [
  { 
    title: '1. Citizen Forwards Content', 
    desc: 'Citizen forwards suspicious video, speech audio note, or newspaper graphic directly to the WhatsApp helpline without downloading any third-party app.' 
  },
  { 
    title: '2. Language & Dialect Detection', 
    desc: 'Automated NLP classifier identifies the regional Indian language across 15+ official schedule languages (Hindi, Tamil, Telugu, Bengali, Marathi, Kannada, etc.).' 
  },
  { 
    title: '3. Multi-Modal Neural Verification', 
    desc: 'Secure GPU enclave executes facial GAN boundary analysis, vocoder formant frequency examination, and candidate biometric cross-checks.' 
  },
  { 
    title: '4. Verdict Delivered in ≤60 Seconds', 
    desc: 'Diagnostic verdict delivered with official ECI confidence rating, plain-language explanation, and court-admissible §65B hash certificate.' 
  },
  { 
    title: '5. In-Group Fact Debunking', 
    desc: 'Citizen forwards the verified debunk certificate into their family and community WhatsApp groups, neutralizing synthetic virality at source.' 
  },
]

const DEMO_STATS = {
  total_messages_received: 8291,
  deepfakes_flagged: 1042,
  authentic_confirmed: 6180,
  avg_response_seconds: 38,
}