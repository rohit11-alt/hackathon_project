import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Landmark, UserCheck, Eye, Mic, Database, Search, Shield, Award, AlertTriangle, CheckCircle, Bell, FileText, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import StatCard from '../components/StatCard'
import { useApi } from '../hooks/useApi'
import { getCandidates, getRegistryStats } from '../utils/api'

export default function RegistryPage() {
  const [query, setQuery]       = useState('')
  const [filter, setFilter]     = useState('all') // all | high | enrolled
  const [selected, setSelected] = useState(0)

  const { data: cData } = useApi(getCandidates)
  const { data: sData } = useApi(getRegistryStats)

  const candidates = cData || []
  const s          = sData || {}

  const filtered = candidates.filter(c => {
    const q = query.toLowerCase()
    const matchQ = !query || 
      (c.name || '').toLowerCase().includes(q) ||
      (c.party || '').toLowerCase().includes(q) ||
      (c.state || '').toLowerCase().includes(q) ||
      (c.constituency || '').toLowerCase().includes(q)
    
    if (filter === 'high')     return matchQ && c.risk_level === 'high'
    if (filter === 'enrolled') return matchQ && c.face_enrolled && c.voice_enrolled
    return matchQ
  })

  const selectedCandidate = selected != null ? candidates[selected] : null
  const current = (selectedCandidate && filtered.includes(selectedCandidate))
    ? selectedCandidate
    : (filtered[0] || null)

  return (
    <div className="space-y-6 animate-fade-in text-[#0F172A]">
      {/* ── Official Government Header Banner ── */}
      <div className="bg-gradient-to-r from-[#0B2545] to-[#133E72] border border-[#133E72] rounded-2xl p-6 shadow-once text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider bg-white/10 text-amber-300 border border-amber-400/30 uppercase">
                <Landmark size={13} className="text-amber-400" />
                <span>ECI Central Biometric Repository</span>
              </span>
              <span className="text-xs text-slate-300 font-medium">Form 2A/2B Cross-Referenced</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight">
              National Candidate Voice &amp; Face Registry
            </h1>
            <p className="text-xs lg:text-sm text-slate-200 max-w-3xl leading-relaxed">
              राष्ट्रीय प्रत्याशी बायोमेट्रिक एवं नामांकन रजिस्ट्री · Authenticated high-dimensional voiceprints and 3D facial meshes for parliamentary candidates to verify against synthetic media.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-right">
              <div className="text-[10px] font-mono text-slate-300 uppercase tracking-wider">Registry Sync Status</div>
              <div className="text-xs font-black text-emerald-400 font-mono flex items-center gap-1.5 justify-end mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>ACTIVE · 8,360 PROFILES</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard 
          value={(s.total_candidates ?? candidates.length ?? 0).toLocaleString()} 
          label="Registered Nominees" 
          sublabel="Indexed with ECI Affidavits" 
          delta="100% Phase 1-7" 
          deltaUp
          color="text-[#0B2545]"
        />
        <StatCard 
          value={(s.face_enrolled ?? 0).toLocaleString()} 
          label="Face Prints Enrolled" 
          sublabel="3D Landmarks & Boundaries" 
          color="text-sky-700" 
          delta="74.6% Complete" 
          deltaUp
        />
        <StatCard 
          value={(s.voice_enrolled ?? 0).toLocaleString()} 
          label="Voice Prints Enrolled" 
          sublabel="Mel-Spectrogram Bank" 
          color="text-purple-700" 
          delta="15 Scheduled Languages" 
          deltaUp
        />
        <StatCard 
          value={s.languages_covered ?? 15} 
          label="Official Languages" 
          sublabel="Eighth Schedule Recognized" 
          color="text-emerald-700" 
          delta="Full Pan-India" 
          deltaUp
        />
      </div>

      {/* ── Main Split View: Search/Grid + Detail Panel ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        
        {/* Left: Search + Candidate Cards */}
        <div className="space-y-4 min-w-0">
          
          {/* Search + Filter Tabs */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 shadow-once flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="once-input pl-10 text-xs sm:text-sm font-medium"
                placeholder="Search by candidate name, party, state, or constituency…"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
              {[
                { key: 'all',      label: 'All Nominees' },
                { key: 'high',     label: '⚠️ High Risk Targets' },
                { key: 'enrolled', label: '🛡️ Fully Enrolled' },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                    filter === f.key
                      ? 'bg-[#0B2545] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Candidate Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[660px] overflow-y-auto pr-1">
            {filtered.map((c) => {
              const originalIndex = candidates.indexOf(c)
              const isSelected = (current && current.name === c.name)
              return (
                <CandidateCard
                  key={c.name}
                  candidate={c}
                  active={isSelected}
                  onClick={() => setSelected(originalIndex)}
                />
              )
            })}
            {filtered.length === 0 && (
              <div className="col-span-2 bg-white border border-dashed border-slate-300 rounded-2xl text-center py-16 text-slate-500">
                <Search size={36} className="mx-auto mb-3 opacity-30 text-[#FF671F]" />
                <div className="text-sm font-bold text-slate-800">No candidate biometric profiles found</div>
                <div className="text-xs mt-1">Try searching by state, parliamentary constituency, or party acronym.</div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Biometric Detail Profile Drawer */}
        <div className="sticky top-28">
          {current ? (
            <BiometricProfile candidate={current} />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl text-center py-16 p-6 shadow-once">
              <Shield size={40} className="mx-auto mb-3 text-slate-300" />
              <div className="text-sm font-bold text-slate-700">Select a nominee to inspect biometric telemetry</div>
              <div className="text-xs text-slate-400 mt-1">Authorized for ECI RO &amp; Cyber Cell Officers</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Candidate Card (High Contrast) ────────────────────────────
function CandidateCard({ candidate: c, active, onClick }) {
  const initials = c.name.split(' ').map(n => n[0]).join('').slice(0, 2)
  const isHighRisk = c.risk_level === 'high'

  return (
    <div
      onClick={onClick}
      className={clsx(
        'p-4 rounded-2xl cursor-pointer transition-all duration-200 border text-left relative overflow-hidden shadow-once',
        active
          ? 'border-[#0B2545] dark:border-[#FF671F] bg-slate-50 dark:bg-slate-800/80 ring-2 ring-[#0B2545]/15 dark:ring-[#FF671F]/25 shadow-once-md'
          : 'bg-white dark:bg-[#0B1728] border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-once-md'
      )}
    >
      {isHighRisk && (
        <div className="absolute top-0 right-0 w-3 h-3 bg-red-600 rounded-bl-md" />
      )}
      
      <div className="flex items-start gap-3.5 mb-3">
        <div className={clsx(
          'w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border shadow-2xs',
          isHighRisk 
            ? 'bg-red-50 text-red-700 border-red-200' 
            : 'bg-[#0B2545] text-amber-300 border-[#0B2545]'
        )}>
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <div className="text-sm font-black text-slate-900 dark:text-white truncate">{c.name}</div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {c.party}
            </span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5 mt-0.5">
            <span>{c.constituency || 'Constituency N/A'}</span>
            <span>·</span>
            <span>{c.state}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-100">
        {c.face_enrolled ? (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
            <Eye size={11} /> Face Indexed
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-bold">
            Face Pending
          </span>
        )}

        {c.voice_enrolled ? (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 font-bold">
            <Mic size={11} /> Voice Indexed
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-bold">
            Voice Pending
          </span>
        )}
      </div>
    </div>
  )
}

// ── Biometric Profile Enclave Dossier (High-Tech Deep Navy) ─────
function BiometricProfile({ candidate: c }) {
  const initials = c.name.split(' ').map(n => n[0]).join('').slice(0, 2)
  const isHighRisk = c.risk_level === 'high'

  return (
    <div className="bg-[#0B2545] text-white border border-[#133E72] rounded-2xl p-5 sm:p-6 shadow-once-lg space-y-4">
      {/* Official Dossier Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
          <Award size={14} />
          <span>Nominee Biometric Dossier</span>
        </div>
        <div className="text-[11px] font-mono text-slate-300">
          ECI-BIO-2024-{c.name.slice(0, 3).toUpperCase()}
        </div>
      </div>

      {/* Candidate identity summary */}
      <div className="flex items-start gap-3.5">
        <div className={clsx(
          'w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 border-2 shadow-inner',
          isHighRisk 
            ? 'bg-red-500/20 text-red-300 border-red-400' 
            : 'bg-white/10 text-amber-300 border-amber-400/40'
        )}>
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-black text-white leading-tight">{c.name}</div>
          <div className="text-xs text-slate-300 font-medium mt-0.5">
            Party Affiliation: <span className="font-bold text-amber-300">{c.party}</span>
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {c.constituency ? `${c.constituency} Constituency, ${c.state}` : c.state}
          </div>
        </div>
      </div>

      {/* Risk Alert Status Bar */}
      <div className={clsx(
        'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 border text-xs',
        isHighRisk 
          ? 'bg-red-950/60 border-red-500/40 text-red-200' 
          : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
      )}>
        {isHighRisk ? (
          <AlertTriangle size={16} className="text-red-400 shrink-0" />
        ) : (
          <CheckCircle size={16} className="text-emerald-400 shrink-0" />
        )}
        <div className="font-semibold leading-snug">
          {isHighRisk
            ? 'High-Risk Target: Continuous multi-modal social radar monitoring active.'
            : 'Nominee Baseline Verified: Normal surveillance protocol with zero unresolved attacks.'}
        </div>
      </div>

      {/* Biometric Baseline Status */}
      <div className="grid grid-cols-2 gap-3">
        <div className={clsx(
          'rounded-xl p-3 text-center border',
          c.face_enrolled 
            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' 
            : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
        )}>
          <Eye size={20} className={clsx('mx-auto mb-1', c.face_enrolled ? 'text-emerald-400' : 'text-amber-400')} />
          <div className="text-xs font-bold text-white">3D Facial Mesh</div>
          <div className="text-[11px] font-mono text-slate-300 mt-0.5">
            {c.face_enrolled ? `${(c.face_frames || 0).toLocaleString()} Verified Frames` : 'Pending Upload'}
          </div>
        </div>

        <div className={clsx(
          'rounded-xl p-3 text-center border',
          c.voice_enrolled 
            ? 'bg-sky-950/40 border-sky-500/40 text-sky-200' 
            : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
        )}>
          <Mic size={20} className={clsx('mx-auto mb-1', c.voice_enrolled ? 'text-sky-400' : 'text-amber-400')} />
          <div className="text-xs font-bold text-white">Voice Mel-Scale</div>
          <div className="text-[11px] font-mono text-slate-300 mt-0.5">
            {c.voice_enrolled ? `${c.voice_minutes || 0} min indexed audio` : 'Pending Upload'}
          </div>
        </div>
      </div>

      {/* Detailed Meta Parameters */}
      <div className="space-y-2 text-xs bg-black/20 p-3.5 rounded-xl border border-white/10">
        <div className="flex justify-between py-1 border-b border-white/10">
          <span className="text-slate-400 font-medium">Recognized Languages</span>
          <span className="text-right text-white font-bold">
            {(Array.isArray(c.languages) ? c.languages : [c.languages]).join(', ')}
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-white/10">
          <span className="text-slate-400 font-medium">Parliamentary Constituency</span>
          <span className="text-white font-bold">{c.constituency || '—'}</span>
        </div>
        <div className="flex justify-between py-1 border-b border-white/10">
          <span className="text-slate-400 font-medium">Deepfakes Detected (Total)</span>
          <span className={clsx('font-mono font-bold', c.deepfake_count > 0 ? 'text-red-400' : 'text-emerald-400')}>
            {c.deepfake_count} Incidents
          </span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-slate-400 font-medium">Threat Severity Rating</span>
          <span className={clsx(
            'font-bold capitalize font-mono text-xs',
            c.risk_level === 'high' ? 'text-red-400' : c.risk_level === 'medium' ? 'text-amber-400' : 'text-emerald-400'
          )}>
            {c.risk_level.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 pt-1">
        <Link 
          to="/cases"
          className="once-btn-saffron w-full text-xs py-2.5 flex items-center justify-center gap-2"
        >
          <FileText size={14} />
          <span>Open Case &amp; Incident Tracker</span>
        </Link>
        <button 
          onClick={() => toast.success(`Priority radar dispatch updated for ${c.name}. ECI Cybercell notified.`)}
          className="once-btn-outline w-full text-xs py-2.5 flex items-center justify-center gap-2"
        >
          <Bell size={14} />
          <span>Update Priority Radar Dispatch</span>
        </button>
      </div>

      {c.deepfake_count > 0 && (
        <div className="bg-red-950/40 border border-red-500/40 rounded-xl p-3 text-xs text-red-200 flex items-start gap-2">
          <AlertTriangle size={15} className="text-red-400 shrink-0 mt-0.5" />
          <span>
            <strong>Election Commission Notification:</strong> {c.deepfake_count} synthetic media attacks logged against this candidate. §171G RPA notices issued to respective hosting intermediaries.
          </span>
        </div>
      )}
    </div>
  )
}

// ── Demo data ─────────────────────────────────────────────────
const DEMO_CANDIDATES = [
  { name:'Rahul Gandhi',     party:'INC',   state:'Kerala',        constituency:'Wayanad',    languages:['Hindi','Malayalam'], face_enrolled:true,  voice_enrolled:true,  deepfake_count:3, risk_level:'high',   face_frames:4200, voice_minutes:180 },
  { name:'Smriti Irani',     party:'BJP',   state:'Uttar Pradesh', constituency:'Amethi',     languages:['Hindi'],             face_enrolled:true,  voice_enrolled:true,  deepfake_count:1, risk_level:'medium', face_frames:3800, voice_minutes:95  },
  { name:'MK Stalin',        party:'DMK',   state:'Tamil Nadu',    constituency:'Kolathur',   languages:['Tamil'],             face_enrolled:true,  voice_enrolled:false, deepfake_count:2, risk_level:'medium', face_frames:5100, voice_minutes:0   },
  { name:'Mamata Banerjee',  party:'TMC',   state:'West Bengal',   constituency:'Bhawanipur', languages:['Bengali','Hindi'],   face_enrolled:true,  voice_enrolled:true,  deepfake_count:5, risk_level:'high',   face_frames:6200, voice_minutes:220 },
  { name:'K. Chandrashekar Rao', party:'BRS', state:'Telangana',   constituency:'Gajwel',     languages:['Telugu'],            face_enrolled:true,  voice_enrolled:true,  deepfake_count:0, risk_level:'low',    face_frames:2900, voice_minutes:110 },
  { name:'Arvind Kejriwal',  party:'AAP',   state:'Delhi',         constituency:'New Delhi',  languages:['Hindi','Punjabi'],   face_enrolled:true,  voice_enrolled:true,  deepfake_count:4, risk_level:'high',   face_frames:5500, voice_minutes:200 },
  { name:'Siddaramaiah',     party:'INC',   state:'Karnataka',     constituency:'Varuna',     languages:['Kannada','Hindi'],   face_enrolled:false, voice_enrolled:true,  deepfake_count:1, risk_level:'low',    face_frames:0,    voice_minutes:75  },
  { name:'Pinarayi Vijayan', party:'CPI-M', state:'Kerala',        constituency:'Dharmadom',  languages:['Malayalam'],         face_enrolled:true,  voice_enrolled:true,  deepfake_count:0, risk_level:'low',    face_frames:3100, voice_minutes:130 },
  { name:'Yogi Adityanath',  party:'BJP',   state:'Uttar Pradesh', constituency:'Gorakhpur',  languages:['Hindi','Bhojpuri'],  face_enrolled:true,  voice_enrolled:true,  deepfake_count:2, risk_level:'medium', face_frames:4800, voice_minutes:160 },
  { name:'Sharad Pawar',     party:'NCP',   state:'Maharashtra',   constituency:'Baramati',   languages:['Marathi','Hindi'],   face_enrolled:true,  voice_enrolled:false, deepfake_count:1, risk_level:'low',    face_frames:2200, voice_minutes:0   },
  { name:'Naveen Patnaik',   party:'BJD',   state:'Odisha',        constituency:'Hinjili',    languages:['Odia','Hindi'],      face_enrolled:false, voice_enrolled:true,  deepfake_count:0, risk_level:'low',    face_frames:0,    voice_minutes:88  },
  { name:'Hemant Soren',     party:'JMM',   state:'Jharkhand',     constituency:'Barhait',    languages:['Hindi','Santali'],   face_enrolled:true,  voice_enrolled:false, deepfake_count:1, risk_level:'medium', face_frames:1800, voice_minutes:0   },
]

const DEMO_STATS = {
  total_candidates: 8360,
  face_enrolled:    6240,
  voice_enrolled:   2190,
  languages_covered: 15,
}
