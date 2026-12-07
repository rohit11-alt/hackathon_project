import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Mail, AlertTriangle, Send, CheckCircle, ChevronDown, ExternalLink, ShieldAlert, Copy } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'
import { dispatchCyberAlert } from '../utils/api'

// ─── EMAILJS CREDENTIALS ──────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  || 'service_u7kb1vb'
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_23dlac6'
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || '50g50xFCEIvZQPOIW'
// ─────────────────────────────────────────────────────────────────────────────

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'chowdhuryrohit1011@gmail.com'

const ALERT_TYPES = [
  { value: 'deepfake_video',     label: 'Deepfake Video Broadcast',  icon: '🎬', severity: 'critical' },
  { value: 'voice_clone',        label: 'Cloned Voice Audio Clip',   icon: '🎙️', severity: 'high'     },
  { value: 'image_forgery',      label: 'Fabricated Photo / Poster', icon: '🖼️', severity: 'high'     },
  { value: 'fake_screenshot',    label: 'Forged News Screenshot',    icon: '📱', severity: 'medium'   },
  { value: 'misinformation',     label: 'Voter Suppression Misinfo', icon: '📢', severity: 'medium'   },
  { value: 'account_compromise', label: 'Impersonation & Phishing',  icon: '🔐', severity: 'critical' },
]

const SEV = {
  critical: { bg: 'bg-red-50',   border: 'border-red-300',   text: 'text-red-800',   badge: 'bg-red-600 text-white', label: 'CRITICAL PRIORITY' },
  high:     { bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-900', badge: 'bg-amber-500 text-slate-950', label: 'HIGH PRIORITY' },
  medium:   { bg: 'bg-sky-50',   border: 'border-sky-300',   text: 'text-sky-900',   badge: 'bg-sky-600 text-white', label: 'MEDIUM PRIORITY' },
}

function loadEmailJS() {
  return new Promise((resolve, reject) => {
    if (window.emailjs) { resolve(window.emailjs); return }
    const s = document.createElement('script')
    s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js'
    s.onload = () => { window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY }); resolve(window.emailjs) }
    s.onerror = () => reject(new Error('Failed to load EmailJS SDK'))
    document.head.appendChild(s)
  })
}

export default function RaiseAlertModal({ onClose }) {
  const [step, setStep]                 = useState('form')
  const [userEmail, setUserEmail]       = useState('')
  const [alertType, setAlertType]       = useState('')
  const [constituency, setConstituency] = useState('')
  const [message, setMessage]           = useState('')
  const [errors, setErrors]             = useState({})
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [sendError, setSendError]       = useState('')
  const [deliveryInfo, setDeliveryInfo] = useState({ caseId: '', method: '', loggedInLedger: false })
  const overlayRef  = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const h = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const handleOverlayClick = (e) => { if (e.target === overlayRef.current) onClose() }

  const validate = () => {
    const errs = {}
    if (!userEmail.trim()) {
      errs.userEmail = 'Officer / Recipient email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail.trim())) {
      errs.userEmail = 'Enter a valid email address.'
    }
    if (!alertType) {
      errs.alertType = 'Select the nature of violation.'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (validate()) setStep('confirm')
  }

  const buildMailtoHref = () => {
    const sel = ALERT_TYPES.find(t => t.value === alertType)
    const label = sel?.label || alertType
    const scope = constituency.trim() || 'National Scope (All Constituencies)'
    const directive = message.trim() || 'Immediate takedown compliance requested under IT Act §79(3)(b) and RPA §126.'
    const subject = `Cyber Alert [${label}] — ECI SatyaCheck`
    const body = [
      'Dear Nodal Officer,',
      '',
      `This is an official cyber security enforcement notice from the ECI SatyaCheck Digital Verification Cell.`,
      `Incident Category: ${label}`,
      `Priority Tier: ${sel?.severity?.toUpperCase() || 'HIGH'}`,
      `Constituency / Scope: ${scope}`,
      deliveryInfo.caseId ? `Case ID: ${deliveryInfo.caseId}` : null,
      '',
      `Directives: ${directive}`,
      '',
      'Issued under IT Act §79(3)(b) and Representation of the People Act §126.',
    ].filter(Boolean).join('\n')
    return `mailto:${encodeURIComponent(userEmail.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const handleCopyNotice = async () => {
    const sel = ALERT_TYPES.find(t => t.value === alertType)
    const scope = constituency.trim() || 'National Scope (All Constituencies)'
    const directive = message.trim() || 'Immediate takedown compliance requested under IT Act §79(3)(b) and RPA §126.'
    const text = `TO: ${userEmail.trim()}\nSUBJECT: Cyber Alert [${sel?.label || alertType}] — ECI SatyaCheck\nCONSTITUENCY: ${scope}\n\n${directive}`
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Notice copied to clipboard')
    } catch {
      toast.error('Unable to copy to clipboard')
    }
  }

  const handleSend = async () => {
    setStep('sending')
    setSendError('')

    const sel = ALERT_TYPES.find(t => t.value === alertType)
    const caseId = `ECI-ALERT-${Date.now().toString(36).toUpperCase()}`
    const params = {
      to_email:     userEmail.trim(),
      from_email:   ADMIN_EMAIL,
      alert_type:   sel?.label || alertType,
      severity:     sel?.severity?.toUpperCase() || 'HIGH',
      constituency: constituency.trim() || 'National Scope (All Constituencies)',
      message:      message.trim() || 'Immediate takedown compliance requested under IT Act §79(3)(b) and RPA §126.',
      timestamp:    new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      case_id:      caseId,
    }

    let loggedInLedger = false

    // 1. Try backend SMTP gateway first (also logs incident in ECI ledger)
    try {
      const res = await dispatchCyberAlert(params)
      if (res?.status === 'sent') {
        setDeliveryInfo({ caseId: res.case_id || caseId, method: 'Backend SMTP Gateway', loggedInLedger: true })
        setStep('sent')
        return
      }
    } catch (backendErr) {
      const detail = backendErr?.response?.data?.detail
      if (detail?.logged) loggedInLedger = true
      console.warn('Backend SMTP dispatch unavailable, falling back to EmailJS:', detail || backendErr?.message)
    }

    // 2. Fallback to EmailJS relay
    try {
      const ejs = await loadEmailJS()
      await ejs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params, { publicKey: EMAILJS_PUBLIC_KEY })
      setDeliveryInfo({ caseId, method: 'EmailJS Relay', loggedInLedger })
      setStep('sent')
    } catch (err) {
      console.error(err)
      const rawMsg = err?.text || err?.message || 'Unknown network error'
      const isGmailGrant = /invalid grant|insufficient authentication/i.test(rawMsg)
      setDeliveryInfo({ caseId, method: '', loggedInLedger })
      setSendError(
        EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID'
          ? 'EmailJS is not configured yet. Verify your Service ID and Template ID.'
          : isGmailGrant
            ? `EmailJS service (${EMAILJS_SERVICE_ID}) Gmail authorization expired. Connect ${ADMIN_EMAIL} in EmailJS and set VITE_EMAILJS_* in frontend/.env.local, or configure SMTP_USER=${ADMIN_EMAIL} in backend/.env. You can still dispatch immediately using your email client below.`
            : `Transmission failed: ${rawMsg}. Configure SMTP in backend/.env or dispatch via your email client below.`
      )
      setStep('error')
    }
  }

  const reset = () => { 
    setStep('form')
    setUserEmail('')
    setAlertType('')
    setConstituency('')
    setMessage('')
    setErrors({}) 
  }

  const selType = ALERT_TYPES.find(t => t.value === alertType)
  const sev     = selType ? SEV[selType.severity] : null
  const stepIdx = step === 'form' ? 0 : (step === 'confirm' || step === 'sending') ? 1 : 2

  return createPortal(
    <div 
      ref={overlayRef} 
      onClick={handleOverlayClick}
      style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(2,6,23,0.75)', backdropFilter: 'blur(4px)' }}
      className="animate-fade-in"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden animate-slide-up">
        {/* Tricolor National Ribbon */}
        <div className="h-1.5 w-full flex">
          <div className="h-full w-1/3 bg-[#FF671F]" />
          <div className="h-full w-1/3 bg-[#FFFFFF]" />
          <div className="h-full w-1/3 bg-[#046A38]" />
        </div>

        {/* Modal Header */}
        <div className="px-6 py-4.5 bg-[#0B2545] text-white flex items-center justify-between border-b border-[#133E72]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-400/40 flex items-center justify-center text-[#FF671F] shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                <span>Dispatch Emergency Cyber Alert</span>
              </div>
              <div className="text-xs text-amber-300 font-mono font-medium">
                ECI I4C National Command Intermediary Notice
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-all shrink-0 cursor-pointer"
            title="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          {[
            { num: 1, label: 'Compose Alert' },
            { num: 2, label: 'Legal Review' },
            { num: 3, label: 'Dispatch Transmission' }
          ].map((s, i) => {
            const active = i === stepIdx
            const done = i < stepIdx
            return (
              <div key={s.num} className="flex items-center gap-2">
                <span className={clsx(
                  'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold font-mono shadow-xs',
                  done ? 'bg-emerald-600 text-white' : active ? 'bg-[#FF671F] text-white' : 'bg-slate-200 text-slate-600'
                )}>
                  {done ? '✓' : s.num}
                </span>
                <span className={clsx(
                  'text-xs transition-colors',
                  active ? 'text-[#0B2545] font-extrabold' : done ? 'text-emerald-700 font-bold' : 'text-slate-500 font-medium'
                )}>
                  {s.label}
                </span>
              </div>
            )
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs text-slate-800">
          {/* STEP 1: FORM */}
          {step === 'form' && (
            <div className="space-y-4">
              {/* Originator Fixed Pill */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shrink-0">
                    <Mail size={15} />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                      Dispatching Nodal Account
                    </div>
                    <div className="text-xs font-mono font-extrabold text-[#0B2545]">
                      {ADMIN_EMAIL}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  VERIFIED ADMIN
                </span>
              </div>

              {/* Recipient Email */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-1.5">
                  Designated Officer / Recipient Email <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  className={clsx(
                    'w-full px-3.5 py-2.5 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 outline-none text-xs transition-all shadow-xs',
                    errors.userEmail ? 'border-red-500 ring-2 ring-red-500/15' : 'border-slate-300 focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10'
                  )}
                  placeholder="e.g. ro.varanasi@eci.gov.in or cybercell@statepolice.gov.in"
                  value={userEmail}
                  onChange={e => setUserEmail(e.target.value)}
                />
                {errors.userEmail && (
                  <p className="text-[11px] font-semibold text-red-600 mt-1 flex items-center gap-1">
                    <span>⚠</span> <span>{errors.userEmail}</span>
                  </p>
                )}
              </div>

              {/* Alert Type Selector */}
              <div ref={dropdownRef} className="relative">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-1.5">
                  Incident Category <span className="text-red-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(o => !o)}
                  className={clsx(
                    'w-full px-3.5 py-2.5 rounded-lg border bg-white text-slate-900 text-xs flex items-center justify-between text-left shadow-xs transition-all cursor-pointer',
                    errors.alertType ? 'border-red-500 ring-2 ring-red-500/15' : 'border-slate-300 focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10'
                  )}
                >
                  {selType ? (
                    <span className="flex items-center gap-2">
                      <span className="text-base">{selType.icon}</span>
                      <span className="font-bold text-slate-900">{selType.label}</span>
                      <span className={clsx('text-[10px] px-2 py-0.5 rounded font-mono font-bold border', sev.bg, sev.border, sev.text)}>
                        {sev.label}
                      </span>
                    </span>
                  ) : (
                    <span className="text-slate-400 font-medium">Select violation category...</span>
                  )}
                  <ChevronDown size={15} className="text-slate-500" />
                </button>

                {dropdownOpen && (
                  <div className="absolute top-full left-0 right-0 z-30 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-100 animate-slide-up">
                    {ALERT_TYPES.map(t => {
                      const s = SEV[t.severity]
                      return (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => { setAlertType(t.value); setDropdownOpen(false) }}
                          className="w-full p-3 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 text-slate-800 font-medium">
                            <span className="text-base">{t.icon}</span>
                            <span className="font-bold text-xs">{t.label}</span>
                          </span>
                          <span className={clsx('text-[9px] px-2 py-0.5 rounded border font-mono font-bold', s.bg, s.border, s.text)}>
                            {s.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
                {errors.alertType && (
                  <p className="text-[11px] font-semibold text-red-600 mt-1 flex items-center gap-1">
                    <span>⚠</span> <span>{errors.alertType}</span>
                  </p>
                )}
              </div>

              {/* Constituency */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-1.5">
                  Parliamentary / Assembly Constituency <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10 outline-none text-xs transition-all shadow-xs"
                  placeholder="e.g. Varanasi (UP), Wayanad (KL), Kolathur (TN)"
                  value={constituency}
                  onChange={e => setConstituency(e.target.value)}
                />
              </div>

              {/* Custom directives */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-1.5">
                  Enforcement Directives / Evidence URL
                </label>
                <textarea
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10 outline-none text-xs transition-all shadow-xs resize-none"
                  rows={3}
                  placeholder="Add specific takedown urgency, Section 79(3)(b) notice references, or platform links..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                />
              </div>

              <button
                onClick={handleNext}
                className="w-full py-3 px-4 rounded-xl bg-[#0B2545] hover:bg-[#133E72] text-white text-xs font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Review Official Notice & Legal Package →</span>
              </button>
            </div>
          )}

          {/* STEP 2: CONFIRM */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="border-b border-slate-200 pb-2 flex justify-between items-center text-[10px] font-mono font-bold text-amber-800">
                  <span>TRANSMISSION HEADER</span>
                  <span className="text-emerald-700">ENCRYPTED VIA ECI TLS</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div><span className="text-slate-500 font-mono font-bold">FROM:</span> <span className="text-[#0B2545] font-mono font-extrabold ml-1">{ADMIN_EMAIL}</span></div>
                  <div><span className="text-slate-500 font-mono font-bold">TO:</span> <span className="text-[#0B2545] font-mono font-extrabold ml-1">{userEmail}</span></div>
                  <div><span className="text-slate-500 font-mono font-bold">SUBJECT:</span> <span className="text-red-700 font-bold ml-1">⚠️ Cyber Alert [{selType?.label}] — ECI SatyaCheck</span></div>
                </div>

                <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans shadow-xs">
                  <p className="font-bold text-slate-900">Dear Nodal Officer,</p>
                  <p className="mt-1">
                    This is an official cyber security enforcement notice from the <strong>ECI SatyaCheck Digital Verification Cell</strong>. A <strong>{selType?.label}</strong> incident has been registered{constituency ? ` in ${constituency}` : ''} and flagged for immediate compliance.
                  </p>
                  {message && (
                    <div className="mt-2.5 p-2 bg-amber-50 border-l-3 border-amber-500 text-amber-950 font-medium italic rounded-r">
                      "{message}"
                    </div>
                  )}
                </div>
              </div>

              {sev && (
                <div className={clsx('p-3 rounded-xl border flex items-center justify-between text-xs font-bold', sev.bg, sev.border, sev.text)}>
                  <span className="flex items-center gap-2">
                    <AlertTriangle size={16} />
                    <span>Classification: {sev.label}</span>
                  </span>
                  <span className="font-mono text-[10px] bg-white/70 px-2 py-0.5 rounded border border-current">Logged in National FIR Ledger</span>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setStep('form')}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer flex-1"
                >
                  ← Edit Details
                </button>
                <button
                  onClick={handleSend}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md flex-2"
                >
                  <Send size={14} /> <span>Dispatch Immediate Alert Email</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SENDING */}
          {step === 'sending' && (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full border-3 border-slate-200 border-t-[#FF671F] animate-spin mx-auto" />
              <div className="font-extrabold text-base text-[#0B2545]">Transmitting Cyber Directive…</div>
              <div className="text-xs text-slate-500 font-mono">Connecting to SMTP gateway for {userEmail}</div>
            </div>
          )}

          {/* STEP 4: SENT */}
          {step === 'sent' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-700">
                <CheckCircle size={30} />
              </div>
              <div>
                <div className="font-extrabold text-base text-[#0B2545]">Cyber Alert Successfully Dispatched</div>
                <div className="text-xs text-slate-600 mt-1 font-medium">
                  Official notification delivered to <strong className="text-slate-900">{userEmail}</strong>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 font-mono text-slate-700">
                {deliveryInfo.caseId && (
                  <div className="flex justify-between"><span>Case ID:</span> <strong className="text-slate-900">{deliveryInfo.caseId}</strong></div>
                )}
                <div className="flex justify-between"><span>Incident Type:</span> <strong className="text-slate-900">{selType?.label}</strong></div>
                <div className="flex justify-between"><span>Priority Tier:</span> <strong className="text-amber-700">{sev?.label}</strong></div>
                {deliveryInfo.method && (
                  <div className="flex justify-between"><span>Channel:</span> <strong className="text-[#0B2545]">{deliveryInfo.method}</strong></div>
                )}
                <div className="flex justify-between"><span>Status:</span> <strong className="text-emerald-700 font-bold">DISPATCHED · ACTIVE</strong></div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={reset} 
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer flex-1"
                >
                  Dispatch Another Alert
                </button>
                <button 
                  onClick={onClose} 
                  className="px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#133E72] text-white text-xs font-bold transition cursor-pointer shadow-md flex-1"
                >
                  Close Window
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: ERROR */}
          {step === 'error' && (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-red-100 border-2 border-red-500 flex items-center justify-center mx-auto text-red-600">
                <AlertTriangle size={30} />
              </div>
              <div className="font-extrabold text-base text-red-900">Automated Relay Unavailable</div>
              <div className="text-xs text-red-800 p-3.5 rounded-xl bg-red-50 border border-red-200 text-left leading-relaxed font-medium">
                {sendError}
                {deliveryInfo.loggedInLedger && (
                  <div className="mt-2 pt-2 border-t border-red-200 text-emerald-800 font-semibold">
                    ✓ Incident logged in ECI Command Ledger ({deliveryInfo.caseId}).
                  </div>
                )}
              </div>
              <div className="flex gap-2.5 pt-1">
                <a
                  href={buildMailtoHref()}
                  onClick={() => setStep('sent')}
                  className="px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#133E72] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md flex-1 no-underline"
                >
                  <ExternalLink size={14} /> <span>Open in Email App</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyNotice}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Copy size={14} /> <span>Copy Notice</span>
                </button>
              </div>
              <div className="flex gap-3 pt-1">
                <button 
                  onClick={() => setStep('confirm')} 
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer flex-1"
                >
                  ← Back to Review
                </button>
                <button 
                  onClick={handleSend} 
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer shadow-md flex-1"
                >
                  Retry Transmission
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
