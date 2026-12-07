import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, Download, Printer, Share2, CheckCircle, XCircle, Landmark, ShieldCheck, AlertTriangle, FileText } from 'lucide-react'
import clsx from 'clsx'

const LANGUAGES = [
  'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Marathi',
  'Kannada', 'Malayalam', 'Bhojpuri', 'Odia', 'Punjabi', 'Gujarati', 'Assamese', 'Urdu', 'English'
]

const CONTENT_TYPES = [
  'Political campaign video',
  'Audio clip / Voice message',
  'Political photograph / Poster',
  'Fabricated news screenshot',
  'Synthetic news anchor broadcast',
  'WhatsApp viral forward',
]

const SUBMITTED_BY = [
  'Citizen (WhatsApp Verification Desk)',
  'Political Party Nodal Representative',
  'Accredited Media Organization',
  'Empanelled Fact-Checker (AltNews / Boom)',
  'ECI Returning Officer (RO / ARO)',
  'Cybercrime Enforcement Unit (I4C / State Police)',
]

function nowStr() {
  const d = new Date()
  const mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${String(d.getDate()).padStart(2,'0')} ${mo[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} IST`
}

function rndNum() {
  return Math.floor(1000 + Math.random() * 9000)
}

export default function ECIReportModal({ isOpen, onClose, result }) {
  const [verdict, setVerdict]     = useState('fake') // 'fake' | 'auth'
  const [fname, setFname]         = useState('')
  const [ctype, setCtype]         = useState(CONTENT_TYPES[0])
  const [lang, setLang]           = useState('Hindi')
  const [duration, setDuration]   = useState('')
  const [subby, setSubby]         = useState(SUBMITTED_BY[0])
  const [subname, setSubname]     = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [receipt, setReceipt]     = useState(null)
  const modalRef = useRef(null)

  // Pre-fill from result if available
  useEffect(() => {
    if (result) {
      setFname(result.file_name || result.id?.slice(0, 8) || '')
      setVerdict(result.verdict === 'AUTHENTIC' ? 'auth' : 'fake')
    }
  }, [result])

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setSubmitted(false)
      setReceipt(null)
    }
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = () => {
    const isAuth   = verdict === 'auth'
    const refNum   = `${isAuth ? 'ECI-VER' : 'ECI-ALT'}-2026-04-${rndNum()}`
    const dateStr  = nowStr()
    const rows = [
      ['Evidence Name / URL', fname || 'Uploaded Media Artifact'],
      ['Media Category',      ctype],
      ['Detected Language',   lang],
      ['Duration / Scale',    duration || 'N/A'],
      ['Reporting Authority', subby],
      ['Submitter Reference', subname || 'Direct Election Desk'],
      ['Legal Action Status', isAuth ? 'Preserved in Archive (§65B Clean)' : 'Enforcement Dispatched — IT Act §66D & RPA §171G'],
    ]
    setReceipt({ verdict, refNum, dateStr, rows })
    setSubmitted(true)
    setTimeout(() => {
      modalRef.current?.querySelector('.eci-receipt')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, 100)
  }

  const handleDownload = () => {
    if (!receipt) return
    const { verdict: v, refNum, dateStr, rows } = receipt
    const isAuth = v === 'auth'
    const accentColor  = isAuth ? '#046A38' : '#DC2626'
    const verdictLabel = isAuth ? 'VERIFIED AUTHENTIC CONTENT' : 'DEEPFAKE DETECTED (SECTION 171G VIOLATION)'
    const wmText       = isAuth ? 'AUTHENTIC' : 'DEEPFAKE'

    const rowsHtml = rows.map(([label, value]) =>
      `<tr>
        <td style="padding:10px 14px;color:#4b5563;font-size:12px;border-bottom:1px solid #e5e7eb;font-weight:600;">${label}</td>
        <td style="padding:10px 14px;text-align:right;font-weight:600;color:${label==='Legal Action Status'?accentColor:'#111827'};font-size:12px;border-bottom:1px solid #e5e7eb;">${value}</td>
      </tr>`
    ).join('')

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/>
<title>ECI Official Receipt — ${refNum}</title>
<style>
body{font-family:'Times New Roman',serif;background:#f3f4f6;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:2rem;}
.card{background:#ffffff;border:2px solid #0B1E3B;border-radius:8px;padding:2rem;max-width:540px;width:100%;position:relative;overflow:hidden;box-shadow:0 10px 25px rgba(0,0,0,0.1);}
.wm{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:70px;font-weight:700;opacity:0.04;color:#000;white-space:nowrap;pointer-events:none;}
.strip{height:6px;background:linear-gradient(90deg, #FF671F 33.3%, #ffffff 33.3%, #ffffff 66.6%, #046A38 66.6%);margin:-2rem -2rem 1.5rem;padding:0;border-bottom:1px solid #cbd5e1;}
.org{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#0B1E3B;font-family:serif;}
.sub{font-size:10px;color:#4b5563;margin-top:2px;}
.ref{font-family:monospace;font-size:11px;background:#f1f5f9;padding:3px 8px;border-radius:4px;color:#0B1E3B;font-weight:bold;border:1px solid #cbd5e1;}
.date{font-family:monospace;font-size:10px;color:#64748b;margin-top:4px;text-align:right;}
.pill{display:block;text-align:center;background:${isAuth ? '#ecfdf5' : '#fef2f2'};color:${accentColor};border:1.5px solid ${accentColor};border-radius:4px;padding:8px 14px;font-size:13px;font-weight:700;margin:16px 0;letter-spacing:0.5px;}
.footer-txt{font-size:10px;color:#64748b;line-height:1.6;}
@media print{body{background:#fff;padding:0;}.card{box-shadow:none;border:1px solid #000;}}
</style></head><body>
<div class="card">
  <div class="wm">${wmText}</div>
  <div class="strip"></div>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;">
    <div>
      <div class="org">भारत निर्वाचन आयोग · ELECTION COMMISSION OF INDIA</div>
      <div class="sub">Digital Intelligence, Cyber Law & Evidence Unit · New Delhi</div>
    </div>
    <div style="text-align:right;"><div class="ref">${refNum}</div><div class="date">${dateStr}</div></div>
  </div>
  <div class="pill">${verdictLabel}</div>
  <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">${rowsHtml}</table>
  <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid #e2e8f0;">
    <div class="footer-txt">
      <strong>OFFICIAL TRANSMISSION RECORD</strong><br>
      Admissible under §65B Indian Evidence Act.<br>
      ECI Central Grievance Portal: <strong>eci.gov.in</strong>
    </div>
    <div style="width:50px;height:50px;border:1px solid #cbd5e1;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:9px;color:#0B1E3B;text-align:center;line-height:1.3;font-family:monospace;font-weight:bold;background:#f8fafc;">
      ECI<br>SEAL
    </div>
  </div>
</div></body></html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `ECI-Evidence-Dossier-${refNum}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!isOpen) return null

  const isAuth = verdict === 'auth'

  return createPortal(
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        ref={modalRef}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-slate-900 dark:text-slate-100 shadow-2xl animate-fade-in"
      >
        {/* Tricolor Masthead Ribbon */}
        <div className="gov-tricolor-ribbon h-1.5" />

        {/* Header */}
        <div className="flex justify-between items-start px-6 py-4 border-b border-slate-700/40 bg-[#0B2545]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#133E72] border border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0">
              <Landmark size={20} />
            </div>
            <div>
              <div className="font-serif font-bold text-base text-white tracking-wide">
                Election Commission of India · Incident Lodgment
              </div>
              <div className="text-xs text-amber-300 font-mono">
                Section 171G RPA & IT Act §66D Violation Filing
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg border border-slate-500/40 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-all shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body Form */}
        <div className="p-6 space-y-4 text-xs bg-white dark:bg-[#0B1728]">
          {/* Section banner */}
          <div className="flex items-center gap-2 text-[10px] uppercase font-mono tracking-widest text-[#B45309] dark:text-amber-400 font-bold">
            <ShieldCheck size={13} />
            Forensic Incident Metadata
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          </div>

          {/* File name */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
              Evidence Identifier / File Name
            </label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0F213B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-amber-400 text-xs font-medium"
              placeholder="e.g. vid_speech_manipulation_hindi.mp4 or tweet URL"
              value={fname}
              onChange={e => setFname(e.target.value)}
            />
          </div>

          {/* Content category */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
              Misinformation & Deepfake Category
            </label>
            <select 
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0F213B] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-amber-400 text-xs font-medium" 
              value={ctype} 
              onChange={e => setCtype(e.target.value)}
            >
              {CONTENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Language + Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                Language Detected
              </label>
              <select 
                className="w-full min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0F213B] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-amber-400 text-xs font-medium" 
                value={lang} 
                onChange={e => setLang(e.target.value)}
              >
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                Estimated Duration / Size
              </label>
              <input
                className="w-full min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0F213B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-amber-400 text-xs font-medium"
                placeholder="e.g. 02:15 or 45 MB"
                value={duration}
                onChange={e => setDuration(e.target.value)}
              />
            </div>
          </div>

          {/* Reporting Authority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                Submitting Agency / Stakeholder
              </label>
              <select 
                className="w-full min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0F213B] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-amber-400 text-xs font-medium truncate" 
                value={subby} 
                onChange={e => setSubby(e.target.value)}
              >
                {SUBMITTED_BY.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                Designation / Mobile ID
              </label>
              <input
                className="w-full min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0F213B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2545] dark:focus:ring-amber-400 text-xs font-medium"
                placeholder="e.g. RO Varanasi / Officer-in-Charge"
                value={subname}
                onChange={e => setSubname(e.target.value)}
              />
            </div>
          </div>

          {/* Verdict classification toggle */}
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase font-mono tracking-widest text-[#B45309] dark:text-amber-400 font-bold mb-2">
              <AlertTriangle size={13} />
              Forensic Triage Verdict
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVerdict('auth')}
                className={clsx(
                  'p-3 rounded-lg border text-xs font-bold transition-all text-left flex items-center gap-2.5 cursor-pointer',
                  verdict === 'auth'
                    ? 'bg-emerald-50 dark:bg-emerald-950/70 border-2 border-emerald-600 text-emerald-900 dark:text-emerald-200 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                )}
              >
                <CheckCircle size={16} className={verdict === 'auth' ? 'text-emerald-600 dark:text-emerald-400 shrink-0' : 'text-slate-500 dark:text-slate-400 shrink-0'} />
                <div>
                  <div className="font-bold">Verified Authentic</div>
                  <div className="text-[10px] font-medium opacity-80">No synthetic manipulation</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setVerdict('fake')}
                className={clsx(
                  'p-3 rounded-lg border text-xs font-bold transition-all text-left flex items-center gap-2.5 cursor-pointer',
                  verdict === 'fake'
                    ? 'bg-red-50 dark:bg-red-950/70 border-2 border-red-600 text-red-900 dark:text-red-200 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                )}
              >
                <AlertTriangle size={16} className={verdict === 'fake' ? 'text-red-600 dark:text-red-400 shrink-0' : 'text-slate-500 dark:text-slate-400 shrink-0'} />
                <div>
                  <div className="font-bold">Deepfake Detected</div>
                  <div className="text-[10px] font-medium opacity-80">Violates ECI Code of Conduct</div>
                </div>
              </button>
            </div>
          </div>

          {/* Submission Receipt after submit */}
          {submitted && receipt && (
            <div className="eci-receipt mt-4 space-y-3 bg-gov-navy p-4 rounded-xl border border-gov-gold/30">
              <div className="flex items-center justify-between border-b border-gov-slate/20 pb-2">
                <div>
                  <div className="text-xs font-bold text-gov-gold font-serif">
                    ECI Electronic Filing Receipt
                  </div>
                  <div className="text-[10px] font-mono text-gov-muted">
                    Reference ID: {receipt.refNum}
                  </div>
                </div>
                <span className={clsx(
                  'px-2 py-0.5 rounded text-[10px] font-bold font-mono',
                  receipt.verdict === 'auth' ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40' : 'bg-red-900/60 text-red-300 border border-red-500/40'
                )}>
                  {receipt.verdict === 'auth' ? 'VERIFIED AUTHENTIC' : 'CRIMINAL ENFORCEMENT DISPATCHED'}
                </span>
              </div>

              <div className="space-y-1.5 text-[11px]">
                {receipt.rows.map(([label, val]) => (
                  <div key={label} className="flex justify-between py-1 border-b border-gov-slate/10">
                    <span className="text-gov-muted">{label}</span>
                    <span className="text-white font-medium text-right">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 border-t border-gov-slate/20 bg-gov-navy/90 flex justify-end gap-3">
          {!submitted ? (
            <>
              <button
                onClick={onClose}
                className="gov-btn-secondary text-xs py-2 px-4"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className={clsx(
                  'text-xs py-2 px-5 font-bold rounded-lg transition-all',
                  verdict === 'fake'
                    ? 'bg-gov-crimson hover:bg-red-700 text-white shadow-md'
                    : 'bg-gov-green hover:bg-emerald-700 text-white shadow-md'
                )}
              >
                {verdict === 'fake' ? '🚨 Submit Legal Notice & Dispatch' : '✅ Submit Authentic Record'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleDownload}
                className="gov-btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
              >
                <Download size={13} /> Download §65B Record
              </button>
              <button
                onClick={() => window.print()}
                className="gov-btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
              >
                <Printer size={13} /> Print
              </button>
              <button
                onClick={onClose}
                className="gov-btn-secondary text-xs py-2 px-4"
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}