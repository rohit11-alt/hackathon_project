import React, { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { getCases, createCase, updateCaseStatus, addCaseNote } from '../utils/api'
import FIRGenerator from './FIRGenerator'
import {
  FolderOpen, AlertTriangle, Search, Filter, Plus, ChevronRight,
  Clock, User, MapPin, FileText, Flag, CheckCircle, XCircle,
  ArrowUp, MessageSquare, Paperclip, Shield, Activity,
  ChevronDown, Edit2, Trash2, Eye, Send, Sparkles, AlertOctagon, CheckCircle2
} from 'lucide-react'
import { useAuth, logAudit } from '../context/AuthContext'
import clsx from 'clsx'

// ── Lifecycle config ──────────────────────────────────────────
const STATUS = {
  open: { 
    label: 'Open',          
    color: 'text-blue-700',      
    bg: 'bg-blue-50',    
    border: 'border-blue-200',  
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: FolderOpen,    
    next: 'investigating' 
  },
  investigating: { 
    label: 'Investigating', 
    color: 'text-amber-800',     
    bg: 'bg-amber-50',   
    border: 'border-amber-200', 
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    icon: Search,        
    next: 'escalated'     
  },
  escalated: { 
    label: 'Escalated',     
    color: 'text-red-700',       
    bg: 'bg-red-50',     
    border: 'border-red-200',   
    badge: 'bg-red-100 text-red-800 border-red-200',
    icon: ArrowUp,       
    next: 'closed'        
  },
  closed: { 
    label: 'Closed',        
    color: 'text-emerald-800',   
    bg: 'bg-emerald-50', 
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,   
    next: null            
  },
}

const PRIORITY = {
  critical: { label: 'CRITICAL', badge: 'bg-red-100 text-red-800 border-red-300 ring-1 ring-red-200 font-extrabold' },
  high:     { label: 'HIGH',     badge: 'bg-amber-100 text-amber-900 border-amber-300 ring-1 ring-amber-200 font-extrabold' },
  medium:   { label: 'MEDIUM',   badge: 'bg-blue-100 text-blue-800 border-blue-300 ring-1 ring-blue-200 font-bold' },
  low:      { label: 'LOW',      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 ring-1 ring-emerald-200 font-bold' },
}

const CASE_TYPES = ['Deepfake Video','Voice Clone','Image Forgery','Fake Screenshot','Misinformation','Account Compromise']
const PLATFORMS  = ['WhatsApp','YouTube','Facebook','Instagram','Telegram','Twitter/X','Other']

// ── Demo cases ────────────────────────────────────────────────
const DEMO_CASES = [
  {
    id: 'CASE-2847', type: 'Deepfake Video', platform: 'YouTube',
    constituency: 'Varanasi, UP', state: 'Uttar Pradesh',
    status: 'escalated', priority: 'critical',
    subject: 'Narendra Modi', confidence: 94,
    assignedTo: 'analyst-001', assignedName: 'Rahul Verma',
    createdAt: '2025-04-27T02:18:00', updatedAt: '2025-04-27T03:45:00',
    description: 'A deepfake video of the PM making communally inflammatory statements is spreading rapidly on YouTube and WhatsApp. Detected during 48-hour silence period. Takedown request filed with YouTube.',
    evidence: ['evidence_001.mp4', 'screenshot_001.png'],
    notes: [
      { author: 'Rahul Verma', role: 'analyst', text: 'Frame-by-frame analysis confirms GAN artifacts in facial region 0:04-0:12. Confidence 94%. Escalating to admin.', ts: '2025-04-27T03:30:00' },
      { author: 'Saniya Syed', role: 'admin',   text: 'Escalated. FIR routed to Varanasi Cyber Cell. YouTube has been notified.', ts: '2025-04-27T03:45:00' },
    ],
    verificationId: 'VRF-847291', itAct: '66D',
  },
  {
    id: 'CASE-2831', type: 'Voice Clone', platform: 'WhatsApp',
    constituency: 'Mumbai South, MH', state: 'Maharashtra',
    status: 'investigating', priority: 'high',
    subject: 'Rahul Gandhi', confidence: 81,
    assignedTo: 'analyst-001', assignedName: 'Rahul Verma',
    createdAt: '2025-04-26T18:45:00', updatedAt: '2025-04-26T20:10:00',
    description: 'AI-generated voice clone of opposition leader spreading via WhatsApp groups in Mumbai. Audio analysis confirms 81% probability of synthetic voice.',
    evidence: ['voice_sample.mp3'],
    notes: [
      { author: 'Rahul Verma', role: 'analyst', text: 'MFCC analysis shows anomalous spectral patterns in 300-3000Hz range. Escalation pending admin review.', ts: '2025-04-26T20:10:00' },
    ],
    verificationId: 'VRF-831004', itAct: '66C',
  },
  {
    id: 'CASE-2819', type: 'Image Forgery', platform: 'Twitter/X',
    constituency: 'Chennai Central, TN', state: 'Tamil Nadu',
    status: 'open', priority: 'medium',
    subject: 'Unknown', confidence: 67,
    assignedTo: null, assignedName: null,
    createdAt: '2025-04-27T01:02:00', updatedAt: '2025-04-27T01:02:00',
    description: 'Morphed image of ballot paper circulating on Twitter claiming EVM tampering. ELA analysis shows 67% manipulation probability.',
    evidence: ['forged_image.jpg'],
    notes: [],
    verificationId: 'VRF-819333', itAct: '66C',
  },
  {
    id: 'CASE-2808', type: 'Fake Screenshot', platform: 'Facebook',
    constituency: 'Patna Sahib, BR', state: 'Bihar',
    status: 'closed', priority: 'low',
    subject: 'Local Candidate', confidence: 58,
    assignedTo: 'analyst-001', assignedName: 'Rahul Verma',
    createdAt: '2025-04-25T09:30:00', updatedAt: '2025-04-26T11:00:00',
    description: 'Fake news article screenshot purporting to quote EC on election postponement. Metadata analysis confirmed fabrication.',
    evidence: ['fake_screenshot.png', 'metadata_report.pdf'],
    notes: [
      { author: 'Rahul Verma', role: 'analyst', text: 'Metadata timestamp mismatch confirmed. Original article does not exist. Marking closed.', ts: '2025-04-26T11:00:00' },
    ],
    verificationId: 'VRF-808122', itAct: 'None',
  },
  {
    id: 'CASE-2795', type: 'Deepfake Video', platform: 'Telegram',
    constituency: 'Lucknow, UP', state: 'Uttar Pradesh',
    status: 'investigating', priority: 'high',
    subject: 'Yogi Adityanath', confidence: 88,
    assignedTo: null, assignedName: null,
    createdAt: '2025-04-27T00:15:00', updatedAt: '2025-04-27T00:30:00',
    description: 'Deepfake video of CM making policy statements forwarded widely in Telegram channels. 88% confidence from facial analysis.',
    evidence: ['telegram_video.mp4'],
    notes: [],
    verificationId: 'VRF-795560', itAct: '66D',
  },
]

const ANALYSTS = [
  { id: 'analyst-001', name: 'Rahul Verma'  },
  { id: 'analyst-002', name: 'Amit Tiwari'  },
  { id: 'admin-001',   name: 'Saniya Syed'  },
]

export default function CaseManagement() {
  const { user } = useAuth()
  const [cases, setCases]         = useState([])
  const [selected, setSelected]   = useState(null)
  const [search, setSearch]       = useState('')
  const [filterStatus, setFS]     = useState('all')
  const [filterPrio, setFP]       = useState('all')
  const [showNew, setShowNew]     = useState(false)
  const [firCase, setFirCase]     = useState(null)   // case to generate FIR for
  const [noteText, setNoteText]   = useState('')
  const [view, setView]           = useState('list') // 'list' | 'kanban'

  useEffect(() => {
    getCases().then(rows => {
      if (Array.isArray(rows)) setCases(rows)
    })
  }, [])

  const filtered = useMemo(() => cases.filter(c => {
    const matchS = filterStatus === 'all' || c.status === filterStatus
    const matchP = filterPrio   === 'all' || c.priority === filterPrio
    const matchQ = !search || c.id.includes(search.toUpperCase()) ||
                   c.type.toLowerCase().includes(search.toLowerCase()) ||
                   (c.constituency || '').toLowerCase().includes(search.toLowerCase()) ||
                   (c.subject || '').toLowerCase().includes(search.toLowerCase())
    return matchS && matchP && matchQ
  }), [cases, filterStatus, filterPrio, search])

  const selectedCase = cases.find(c => c.id === selected)

  const advanceStatus = async (caseId) => {
    const current = cases.find(c => c.id === caseId)
    const nextStatus = current ? STATUS[current.status]?.next : null
    if (!nextStatus) return
    try {
      const updated = await updateCaseStatus(caseId, nextStatus)
      setCases(prev => prev.map(c => (c.id === caseId ? updated : c)))
    } catch {
      setCases(prev => prev.map(c => (c.id === caseId ? { ...c, status: nextStatus, updatedAt: new Date().toISOString() } : c)))
    }
    logAudit(user?.id || 'admin', 'CASE_STATUS', `${caseId} → ${nextStatus}`)
  }

  const assignCase = (caseId, analystId) => {
    const analyst = ANALYSTS.find(a => a.id === analystId)
    setCases(prev => prev.map(c => c.id === caseId
      ? { ...c, assignedTo: analystId, assignedName: analyst?.name || null, updatedAt: new Date().toISOString() }
      : c
    ))
    logAudit(user?.id || 'admin', 'CASE_ASSIGN', `${caseId} assigned to ${analyst?.name}`)
  }

  const addNote = async (caseId) => {
    if (!noteText.trim()) return
    const text = noteText.trim()
    setNoteText('')
    try {
      const updated = await addCaseNote(caseId, text)
      setCases(prev => prev.map(c => (c.id === caseId ? updated : c)))
    } catch {
      setCases(prev => prev.map(c => c.id !== caseId ? c : {
        ...c,
        notes: [...c.notes, { author: user?.name || 'Officer', role: user?.role || 'admin', text, ts: new Date().toISOString() }],
        updatedAt: new Date().toISOString(),
      }))
    }
    logAudit(user?.id || 'admin', 'CASE_NOTE', `Note added to ${caseId}`)
  }

  const stats = {
    total:         cases.length,
    open:          cases.filter(c => c.status === 'open').length,
    investigating: cases.filter(c => c.status === 'investigating').length,
    escalated:     cases.filter(c => c.status === 'escalated').length,
    closed:        cases.filter(c => c.status === 'closed').length,
  }

  return (
    <div className="space-y-6 animate-fade-in text-[#0F172A]">

      {/* ── Page Header ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-once flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF671F] inline-block animate-pulse" />
            <span className="text-xs font-bold text-[#FF671F] uppercase tracking-wider font-mono">
              ECI Enforcement Tribunal
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B2545] tracking-tight">
            Case Management &amp; Legal Enforcement
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Track active deepfake incident files through evidence collection, forensic §65B documentation, and police FIR routing.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            onClick={() => setFirCase({})}
            className="once-btn-outline text-xs sm:text-sm px-4 py-2 font-bold flex items-center gap-2 border-amber-300 bg-amber-50/50 text-amber-900 hover:bg-amber-100"
          >
            <span>📄</span>
            <span>Generate Police FIR</span>
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="once-btn-saffron text-xs sm:text-sm px-4 py-2 font-bold flex items-center gap-2"
          >
            <Plus size={16} />
            <span>Open New Case</span>
          </button>
        </div>
      </div>

      {/* ── 5 Stat Indicators ── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total Cases', val: stats.total, color: 'text-[#0B2545]', bg: 'bg-white', border: 'border-slate-200' },
          { label: 'Open', val: stats.open, color: 'text-blue-700', bg: 'bg-blue-50/50', border: 'border-blue-200' },
          { label: 'Investigating', val: stats.investigating, color: 'text-amber-800', bg: 'bg-amber-50/50', border: 'border-amber-200' },
          { label: 'Escalated', val: stats.escalated, color: 'text-red-700', bg: 'bg-red-50/50', border: 'border-red-200' },
          { label: 'Closed / Solved', val: stats.closed, color: 'text-emerald-700', bg: 'bg-emerald-50/50', border: 'border-emerald-200' },
        ].map((item) => (
          <div
            key={item.label}
            onClick={() => setFS(item.label.toLowerCase().includes('total') ? 'all' : item.label.toLowerCase().split(' ')[0])}
            className={clsx(
              'rounded-xl p-4 border transition-all cursor-pointer shadow-once hover:shadow-once-md hover:border-slate-400',
              item.bg, item.border
            )}
          >
            <div className={clsx('text-2xl sm:text-3xl font-black tracking-tight leading-none', item.color)}>
              {item.val}
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1.5">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Filter Bar & View Toggle ── */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-once flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by case ID, suspect, constituency, or platform…"
            className="once-input pl-10 text-xs sm:text-sm font-medium"
          />
        </div>

        <select
          value={filterStatus}
          onChange={e => setFS(e.target.value)}
          className="once-input w-auto text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="escalated">Escalated</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={filterPrio}
          onChange={e => setFP(e.target.value)}
          className="once-input w-auto text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <option value="all">All Priorities</option>
          <option value="critical">🔴 Critical</option>
          <option value="high">🟠 High</option>
          <option value="medium">🔵 Medium</option>
          <option value="low">🟢 Low</option>
        </select>

        <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200 gap-1 ml-auto">
          <button
            onClick={() => setView('list')}
            className={clsx(
              'px-3 py-1.5 rounded-md text-xs font-bold transition-colors',
              view === 'list' ? 'bg-[#0B2545] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            )}
          >
            ☰ List View
          </button>
          <button
            onClick={() => setView('kanban')}
            className={clsx(
              'px-3 py-1.5 rounded-md text-xs font-bold transition-colors',
              view === 'kanban' ? 'bg-[#0B2545] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            )}
          >
            ⊞ Kanban Board
          </button>
        </div>
      </div>

      {/* ── Main Layout: Case List or Detail Panel ── */}
      <div className={clsx(
        'grid gap-6 items-start',
        selected ? 'grid-cols-1 lg:grid-cols-[1fr_420px]' : 'grid-cols-1'
      )}>

        {/* Case List Column */}
        <div className="space-y-3">
          {view === 'list' ? (
            filtered.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 font-medium">
                No active case records match your current search criteria.
              </div>
            ) : (
              filtered.map(c => (
                <CaseRow
                  key={c.id}
                  c={c}
                  selected={selected === c.id}
                  onSelect={() => setSelected(selected === c.id ? null : c.id)}
                  onAdvance={() => advanceStatus(c.id)}
                />
              ))
            )
          ) : (
            <KanbanView
              cases={filtered}
              onSelect={id => setSelected(selected === id ? null : id)}
              onAdvance={advanceStatus}
            />
          )}
        </div>

        {/* Selected Case Detail Drawer */}
        {selectedCase && (
          <CaseDetail
            c={selectedCase}
            user={user}
            onClose={() => setSelected(null)}
            onAdvance={() => advanceStatus(selectedCase.id)}
            onAssign={(aid) => assignCase(selectedCase.id, aid)}
            onAddNote={() => addNote(selectedCase.id)}
            noteText={noteText}
            setNoteText={setNoteText}
            onGenerateFIR={(c) => setFirCase(c)}
          />
        )}
      </div>

      {/* FIR Generator Modal */}
      {firCase !== null && (
        <FIRGenerator
          caseData={Object.keys(firCase).length > 0 ? firCase : null}
          onClose={() => setFirCase(null)}
        />
      )}

      {/* New Case Creation Modal */}
      {showNew && (
        <NewCaseModal
          onClose={() => setShowNew(false)}
          onSave={async (nc) => {
            try {
              const created = await createCase(nc)
              setCases(p => [created, ...p])
              logAudit(user?.id || 'admin', 'CASE_CREATED', `Created case ${created.id}`)
            } catch {
              const newCase = {
                ...nc,
                id: `CASE-${Math.floor(Math.random() * 9000 + 1000)}`,
                status: 'open',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                notes: [],
                evidence: [],
                assignedTo: null,
                assignedName: null,
                verificationId: null,
              }
              setCases(p => [newCase, ...p])
            }
            setShowNew(false)
          }}
        />
      )}
    </div>
  )
}

// ── Case Row (High-Contrast, Prominent & Beautiful) ────────────
function CaseRow({ c, selected, onSelect, onAdvance }) {
  const st = STATUS[c.status] || STATUS.open
  const pr = PRIORITY[c.priority] || PRIORITY.medium
  const StIcon = st.icon
  const nextSt = st.next ? STATUS[st.next] : null

  return (
    <div
      onClick={onSelect}
      className={clsx(
        'bg-white border rounded-2xl p-4 sm:p-5 transition-all cursor-pointer shadow-once flex flex-col sm:flex-row sm:items-center justify-between gap-4',
        selected
          ? 'border-[#0B2545] ring-2 ring-[#0B2545]/10 shadow-once-md bg-slate-50/50'
          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-once-md'
      )}
    >
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-mono text-sm font-extrabold text-[#0B2545] bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
            {c.id}
          </span>
          <span className="font-bold text-slate-900 text-sm sm:text-base">
            {c.type}
          </span>
          <span className={clsx('px-2.5 py-0.5 rounded-full text-xs uppercase tracking-wider', pr.badge)}>
            {pr.label}
          </span>
          <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border flex items-center gap-1.5', st.badge)}>
            <StIcon size={12} />
            <span>{st.label}</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
          <span className="flex items-center gap-1 font-semibold text-slate-700">
            <span>📱</span> {c.platform}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <MapPin size={13} className="text-slate-400" />
            <span><strong>{c.constituency}</strong></span>
          </span>
          {c.subject && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1">
                <User size={13} className="text-slate-400" />
                <span>Target: <strong>{c.subject}</strong></span>
              </span>
            </>
          )}
          <span>·</span>
          <span className="font-mono font-bold text-slate-900">
            🎯 {c.confidence}% Confidence
          </span>
          {c.assignedName && (
            <>
              <span>·</span>
              <span className="text-slate-700 font-medium">Assigned: {c.assignedName}</span>
            </>
          )}
          <span>·</span>
          <span className="text-slate-400 font-mono">{timeAgo(c.updatedAt)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
        {nextSt && (
          <button
            onClick={(e) => { e.stopPropagation(); onAdvance() }}
            className={clsx(
              'px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 shadow-2xs',
              nextSt.badge,
              'hover:opacity-90'
            )}
          >
            <span>Advance → {nextSt.label}</span>
          </button>
        )}
      </div>
    </div>
  )
}

// ── Case Detail Drawer ─────────────────────────────────────────
function CaseDetail({ c, user, onClose, onAdvance, onAssign, onAddNote, noteText, setNoteText, onGenerateFIR }) {
  const st = STATUS[c.status] || STATUS.open
  const pr = PRIORITY[c.priority] || PRIORITY.medium
  const StIcon = st.icon
  const nextSt = st.next ? STATUS[st.next] : null

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl shadow-once-lg flex flex-col overflow-hidden animate-slide-up sticky top-28 max-h-[82vh]">
      {/* Detail Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200/90 flex items-start justify-between bg-slate-50/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-extrabold text-[#0B2545] bg-white px-2 py-0.5 rounded border border-slate-300">
              {c.id}
            </span>
            <span className={clsx('px-2.5 py-0.5 rounded-full text-xs uppercase font-extrabold', pr.badge)}>
              {pr.label}
            </span>
            <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border flex items-center gap-1', st.badge)}>
              <StIcon size={12} />
              <span>{st.label}</span>
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-900 pt-1">
            {c.type} · {c.platform}
          </h3>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <XCircle size={18} />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        
        {/* Key Info Grid */}
        <div className="grid grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
          {[
            ['Constituency', c.constituency],
            ['Target Subject', c.subject || 'Unknown'],
            ['AI Confidence', `${c.confidence}%`],
            ['Statutory IT Act', c.itAct !== 'None' ? `§${c.itAct}` : 'General'],
            ['Date Created', fmtDate(c.createdAt)],
            ['Last Updated', fmtDate(c.updatedAt)],
          ].map(([label, val]) => (
            <div key={label} className="bg-white p-2.5 rounded-lg border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
              <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">{val}</div>
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Incident Synopsis</div>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
            {c.description}
          </p>
        </div>

        {/* Analyst Assignment */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Investigating Officer</div>
          <select
            value={c.assignedTo || ''}
            onChange={e => onAssign(e.target.value)}
            className="once-input text-xs font-semibold"
          >
            <option value="">— Assign Investigator —</option>
            {ANALYSTS.map(a => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
          </select>
        </div>

        {/* Evidence Artifacts */}
        {c.evidence?.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Preserved Evidentiary Artifacts ({c.evidence.length})
            </div>
            <div className="space-y-1.5">
              {c.evidence.map((f, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-800 font-mono">
                  <Paperclip size={13} className="text-[#FF671F]" />
                  <span className="truncate">{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity & Audit Timeline */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Enforcement Activity Log</div>
          <div className="space-y-2">
            {c.notes.length === 0 ? (
              <div className="text-xs text-slate-400 italic p-2 bg-slate-50 rounded-lg">No notes recorded yet.</div>
            ) : (
              c.notes.map((n, i) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B2545]">{n.author}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{timeAgo(n.ts)}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{n.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Add Note Input */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <textarea
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            placeholder="Record legal directive or analyst finding…"
            rows={2}
            className="once-input text-xs"
          />
          <button
            onClick={onAddNote}
            disabled={!noteText.trim()}
            className="w-full once-btn-primary py-2 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Send size={13} />
            <span>Append to Official Docket</span>
          </button>
        </div>

      </div>

      {/* Action Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2">
        <button
          onClick={() => onGenerateFIR(c)}
          className="w-full once-btn-outline py-2 text-xs font-bold border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 flex items-center justify-center gap-1.5"
        >
          <span>📄</span>
          <span>Generate Court Admissible FIR</span>
        </button>

        {c.status !== 'closed' && nextSt && (
          <button
            onClick={onAdvance}
            className="w-full once-btn-primary py-2 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <span>Advance to {nextSt.label}</span>
            <ChevronRight size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

// ── Kanban View ───────────────────────────────────────────────
function KanbanView({ cases, onSelect, onAdvance }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Object.entries(STATUS).map(([key, st]) => {
        const colCases = cases.filter(c => c.status === key)
        const StIcon = st.icon
        return (
          <div key={key} className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-slate-800">
                <StIcon size={14} className={st.color} />
                <span>{st.label}</span>
              </div>
              <span className="font-mono text-xs font-bold bg-white px-2 py-0.5 rounded-full border border-slate-200 text-slate-700">
                {colCases.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {colCases.map(c => {
                const pr = PRIORITY[c.priority] || PRIORITY.medium
                return (
                  <div
                    key={c.id}
                    onClick={() => onSelect(c.id)}
                    className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-once hover:shadow-once-md transition-all cursor-pointer space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[11px] font-bold text-[#0B2545]">{c.id}</span>
                      <span className={clsx('px-2 py-0.2 rounded-full text-[9px] uppercase', pr.badge)}>
                        {pr.label}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-xs">{c.type}</div>
                    <div className="text-[11px] text-slate-500">📍 {c.constituency}</div>
                    <div className="text-[11px] font-mono font-bold text-slate-700">🎯 {c.confidence}% · {c.platform}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── New Case Modal ────────────────────────────────────────────
function NewCaseModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    type: '', platform: '', constituency: '', state: '',
    subject: '', priority: 'medium', confidence: 75,
    description: '', itAct: '66D'
  })
  const valid = form.type && form.platform && form.description

  return createPortal(
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-slide-up space-y-4">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-[#0B2545]">🗂️ Register New Case Docket</h3>
            <p className="text-xs text-slate-500 mt-0.5">Register a formal media manipulation incident for tribunal review</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <XCircle size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3.5 max-h-[65vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Incident Type *</label>
              <select
                value={form.type}
                onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                className="once-input text-xs"
              >
                <option value="">Select Type…</option>
                {CASE_TYPES.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Origin Platform *</label>
              <select
                value={form.platform}
                onChange={e => setForm(p => ({ ...p, platform: e.target.value }))}
                className="once-input text-xs"
              >
                <option value="">Select Platform…</option>
                {PLATFORMS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Constituency</label>
              <input
                type="text"
                placeholder="e.g. Varanasi, UP"
                value={form.constituency}
                onChange={e => setForm(p => ({ ...p, constituency: e.target.value }))}
                className="once-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Target Subject</label>
              <input
                type="text"
                placeholder="e.g. National Leader"
                value={form.subject}
                onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                className="once-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Threat Priority</label>
              <select
                value={form.priority}
                onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                className="once-input text-xs"
              >
                <option value="critical">🔴 Critical</option>
                <option value="high">🟠 High</option>
                <option value="medium">🔵 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">IT Act Section</label>
              <select
                value={form.itAct}
                onChange={e => setForm(p => ({ ...p, itAct: e.target.value }))}
                className="once-input text-xs"
              >
                <option value="66D">Section 66D (Cheating by Personation)</option>
                <option value="66C">Section 66C (Identity Theft)</option>
                <option value="67">Section 67 (Obscenity/Defamation)</option>
                <option value="None">General Election Offence</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Incident Synopsis *</label>
            <textarea
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Describe manipulated media details, audio/video anomalies, and dissemination channels…"
              rows={3}
              className="once-input text-xs"
            />
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button onClick={onClose} className="once-btn-outline text-xs px-4 py-2 font-bold">
            Cancel
          </button>
          <button
            onClick={() => valid && onSave(form)}
            disabled={!valid}
            className={clsx(
              'once-btn-saffron text-xs px-4 py-2 font-bold',
              !valid && 'opacity-50 cursor-not-allowed'
            )}
          >
            Create Incident File
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

function timeAgo(iso) {
  if (!iso) return 'just now'
  const ms = Date.now() - new Date(iso)
  const m  = Math.floor(ms / 60000)
  if (m < 1)   return 'just now'
  if (m < 60)  return `${m}m ago`
  if (m < 1440) return `${Math.floor(m / 60)}h ago`
  return `${Math.floor(m / 1440)}d ago`
}

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}