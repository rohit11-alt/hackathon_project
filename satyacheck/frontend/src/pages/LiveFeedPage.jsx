import React, { useState, useEffect, useRef } from 'react'
import { Radio, Zap, TrendingUp, Eye, Volume2, Shield, AlertTriangle, ArrowRight, Share2, MapPin, Play, Pause } from 'lucide-react'
import clsx from 'clsx'
import StatCard from '../components/StatCard'

const INITIAL_ALERTS = [
  { id: 1,  time: '14:47:03', type: 'DEEPFAKE VIDEO',  state: 'Uttar Pradesh',  constituency: 'Varanasi',        severity: 'critical', reach: '2.1M', platform: 'WhatsApp', subject: 'National leader',      lang: 'Hindi'   },
  { id: 2,  time: '14:45:51', type: 'VOICE CLONE',     state: 'Tamil Nadu',     constituency: 'Chennai Central', severity: 'high',     reach: '440K', platform: 'YouTube',  subject: 'State CM',            lang: 'Tamil'   },
  { id: 3,  time: '14:44:12', type: 'IMAGE FORGERY',   state: 'Maharashtra',    constituency: 'Mumbai South',    severity: 'medium',   reach: '180K', platform: 'Facebook', subject: 'MP candidate',        lang: 'Marathi' },
  { id: 4,  time: '14:42:38', type: 'DEEPFAKE VIDEO',  state: 'West Bengal',    constituency: 'Kolkata North',   severity: 'high',     reach: '620K', platform: 'Telegram', subject: 'Opposition leader',   lang: 'Bengali' },
  { id: 5,  time: '14:40:05', type: 'FAKE SCREENSHOT', state: 'Karnataka',      constituency: 'Bangalore South', severity: 'medium',   reach: '95K',  platform: 'WhatsApp', subject: 'MLA candidate',       lang: 'Kannada' },
  { id: 6,  time: '14:38:44', type: 'VOICE CLONE',     state: 'Gujarat',        constituency: 'Surat East',      severity: 'high',     reach: '310K', platform: 'WhatsApp', subject: 'State minister',      lang: 'Gujarati'},
  { id: 7,  time: '14:35:20', type: 'DEEPFAKE VIDEO',  state: 'Bihar',          constituency: 'Patna Sahib',     severity: 'critical', reach: '1.8M', platform: 'YouTube',  subject: 'Senior politician',   lang: 'Bhojpuri'},
  { id: 8,  time: '14:33:11', type: 'IMAGE FORGERY',   state: 'Rajasthan',      constituency: 'Jaipur Rural',    severity: 'low',      reach: '42K',  platform: 'Facebook', subject: 'Local candidate',     lang: 'Hindi'   },
]

const NEW_ALERT_TEMPLATES = [
  { type: 'DEEPFAKE VIDEO',  state: 'Andhra Pradesh', constituency: 'Vijayawada', severity: 'high',     platform: 'WhatsApp', lang: 'Telugu',   reach: '520K' },
  { type: 'VOICE CLONE',     state: 'Kerala',         constituency: 'Kochi',      severity: 'medium',   platform: 'Telegram', lang: 'Malayalam',reach: '130K' },
  { type: 'FAKE SCREENSHOT', state: 'Punjab',         constituency: 'Amritsar',   severity: 'high',     platform: 'WhatsApp', lang: 'Punjabi',  reach: '280K' },
  { type: 'DEEPFAKE VIDEO',  state: 'Odisha',         constituency: 'Bhubaneswar',severity: 'critical', platform: 'YouTube',  lang: 'Odia',     reach: '890K' },
]

const SEVERITY_STYLES = {
  critical: { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', badge: 'bg-red-100 text-red-800' },
  high:     { bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-800' },
  medium:   { bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-800' },
  low:      { bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800' },
}

const TYPE_ICONS = {
  'DEEPFAKE VIDEO':  '🎬',
  'VOICE CLONE':     '🎙️',
  'IMAGE FORGERY':   '🖼️',
  'FAKE SCREENSHOT': '📱',
}

export default function LiveFeedPage({ lang = 'EN' }) {
  const [alerts, setAlerts]         = useState(INITIAL_ALERTS)
  const [paused, setPaused]         = useState(false)
  const [filter, setFilter]         = useState('all')
  const [counter, setCounter]       = useState({ total: 2847, deepfakes: 312, critical: 8 })
  const [newAlert, setNewAlert]     = useState(null)
  const [sseConnected, setSseConnected] = useState(false)
  const feedRef                     = useRef(null)
  const templateIdx                 = useRef(0)

  // Real-time Server-Sent Events (SSE) subscription for live backend incidents
  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || ''
    const es = new EventSource(`${apiBase}/api/events/stream`)
    es.addEventListener('connected', () => setSseConnected(true))
    es.addEventListener('incident', (evt) => {
      try {
        const msg = JSON.parse(evt.data)
        const inc = msg.data || {}
        const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        const liveItem = {
          id: inc.id || Date.now(),
          time: timeStr,
          type: (inc.type || 'DEEPFAKE VIDEO').toUpperCase(),
          state: inc.state || 'National',
          constituency: inc.constituency || 'Live Detection',
          severity: inc.severity || 'high',
          reach: inc.estimated_reach ? `${Math.round(inc.estimated_reach / 1000)}K` : '15K',
          platform: 'SatyaCheck Live',
          subject: inc.subject_name || 'Flagged Media',
          lang: 'Live',
        }
        setNewAlert(liveItem.id)
        setAlerts(prev => [liveItem, ...prev].slice(0, 30))
        setCounter(prev => ({
          total: prev.total + 1,
          deepfakes: prev.deepfakes + 1,
          critical: liveItem.severity === 'critical' ? prev.critical + 1 : prev.critical,
        }))
        setTimeout(() => setNewAlert(null), 2500)
      } catch {
        // Ignore malformed SSE frame
      }
    })
    es.onerror = () => setSseConnected(false)
    return () => es.close()
  }, [])

  // Live alert generator
  useEffect(() => {
    if (paused) return
    const interval = setInterval(() => {
      const tpl = NEW_ALERT_TEMPLATES[templateIdx.current % NEW_ALERT_TEMPLATES.length]
      templateIdx.current++
      const now = new Date()
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      const alert = { ...tpl, id: Date.now(), time: timeStr, subject: 'Political figure' }
      setNewAlert(alert.id)
      setAlerts(prev => [alert, ...prev].slice(0, 30))
      setCounter(prev => ({
        total: prev.total + 1,
        deepfakes: tpl.severity === 'critical' || tpl.severity === 'high' ? prev.deepfakes + 1 : prev.deepfakes,
        critical: tpl.severity === 'critical' ? prev.critical + 1 : prev.critical,
      }))
      setTimeout(() => setNewAlert(null), 2000)
    }, 3500)
    return () => clearInterval(interval)
  }, [paused])

  const filtered = filter === 'all' ? alerts : alerts.filter(a =>
    filter === 'critical' ? a.severity === 'critical' || a.severity === 'high' :
    filter === 'video'    ? a.type === 'DEEPFAKE VIDEO' :
    filter === 'audio'    ? a.type === 'VOICE CLONE'    : true
  )

  return (
    <div className="space-y-6 animate-fade-in text-[#0F172A]">
      {/* ── Page Header ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-once">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5 mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <span className="text-xs font-black text-red-700 uppercase tracking-wider font-mono">
                Live National Multi-Modal Surveillance Active
              </span>
              {sseConnected && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  SSE LIVE STREAM
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B2545] tracking-tight">
              {lang === 'EN' ? 'National Cyber Intelligence & Alert Feed' : 'राष्ट्रीय साइबर इंटेलिजेंस एवं अलर्ट फीड'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Real-time multi-modal misinformation detection stream monitored 24×7 across all 543 Parliamentary Constituencies in India.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setPaused(p => !p)}
              className={clsx(
                'px-4 py-2 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-sm',
                paused 
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800' 
                  : 'bg-[#0B2545] text-white hover:bg-[#133E72]'
              )}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
              <span>{paused ? 'Resume Live Stream' : 'Pause Live Stream'}</span>
            </button>
          </div>
        </div>

        {/* 4 Statistical Indicators */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard value={counter.total.toLocaleString()} label="Total Media Intercepted" sublabel="All India Ingest" color="text-[#0B2545]" />
          <StatCard value={counter.deepfakes} label="Deepfakes Flagged" sublabel="Section 66D Offence" color="text-red-700" />
          <StatCard value={counter.critical} label="Critical Escalations" sublabel="Immediate CEO Action" color="text-amber-800" />
          <StatCard value="28" label="States & UTs Active" sublabel="Hotspots Monitored" color="text-emerald-700" />
        </div>
      </div>

      {/* ── Main Two Column Feed & Spread Breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        
        {/* Left Column: Live Alert List */}
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-once p-5 sm:p-6 space-y-4">
          
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2 overflow-x-auto">
              {[
                { key: 'all',      label: 'All Alerts' },
                { key: 'critical', label: '🔴 Critical & High' },
                { key: 'video',    label: '🎬 Video Deepfakes' },
                { key: 'audio',    label: '🎙️ Voice Clones' },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={clsx(
                    'px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap',
                    filter === f.key
                      ? 'bg-[#0B2545] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {filtered.length} events logged
            </span>
          </div>

          {/* Stream Items */}
          <div ref={feedRef} className="max-h-[620px] overflow-y-auto space-y-3 pr-1">
            {filtered.map((alert) => {
              const st = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.low
              const isNew = newAlert === alert.id
              return (
                <div
                  key={alert.id}
                  className={clsx(
                    'p-4 rounded-xl border flex items-start justify-between gap-3.5 transition-all shadow-2xs',
                    st.bg, st.border,
                    isNew && 'ring-2 ring-[#FF671F]'
                  )}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="text-3xl shrink-0 mt-0.5">
                      {TYPE_ICONS[alert.type] || '⚠️'}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-slate-900 text-sm sm:text-base">{alert.type}</span>
                        <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider', st.badge)}>
                          {alert.severity}
                        </span>
                        {isNew && (
                          <span className="px-2 py-0.5 bg-[#FF671F] text-white rounded-full text-[10px] font-black uppercase tracking-wider animate-pulse">
                            JUST IN
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
                        <span><strong>{alert.constituency}</strong>, {alert.state}</span>
                        <span>·</span>
                        <span className="font-semibold text-slate-800">{alert.lang}</span>
                        <span>·</span>
                        <span>via <strong>{alert.platform}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm sm:text-base font-black text-slate-900 font-mono">{alert.reach}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Est. Reach</div>
                    <div className="text-xs font-mono font-bold text-slate-400 mt-1">{alert.time}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column: State Activity & Propagation Radar */}
        <div className="space-y-6">
          
          {/* State Activity Ranking */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-once space-y-3.5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#0B2545] flex items-center gap-1.5">
              <span>📍 State Spread Density Ranking</span>
            </h3>
            <div className="space-y-3 text-xs sm:text-sm">
              {[
                { state: 'Uttar Pradesh', count: 12, pct: 100 },
                { state: 'Tamil Nadu',    count: 9,  pct: 75  },
                { state: 'Maharashtra',   count: 8,  pct: 67  },
                { state: 'West Bengal',   count: 6,  pct: 50  },
                { state: 'Bihar',         count: 5,  pct: 42  },
                { state: 'Gujarat',       count: 4,  pct: 33  },
                { state: 'Karnataka',     count: 3,  pct: 25  },
              ].map(s => (
                <div key={s.state} className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-800">{s.state}</span>
                    <span className="font-mono font-bold text-slate-900">{s.count} alerts</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={clsx(
                        'h-full rounded-full',
                        s.count >= 10 ? 'bg-red-600' : s.count >= 6 ? 'bg-amber-500' : 'bg-emerald-600'
                      )}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Breakdown */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-once space-y-3.5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#0B2545] flex items-center gap-1.5">
              <span>📡 Platform Propagation Velocity</span>
            </h3>
            <div className="space-y-3 text-xs sm:text-sm">
              {[
                { name: 'WhatsApp',  pct: 68, color: 'bg-emerald-600' },
                { name: 'YouTube',   pct: 15, color: 'bg-red-600'     },
                { name: 'Facebook',  pct: 10, color: 'bg-blue-600'    },
                { name: 'Telegram',  pct: 7,  color: 'bg-indigo-600'  },
              ].map(p => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="text-slate-800 font-semibold w-20 shrink-0">{p.name}</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={clsx('h-full rounded-full', p.color)} style={{ width: `${p.pct}%` }} />
                  </div>
                  <span className="font-mono font-bold text-slate-900 w-10 text-right">{p.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Directives */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 shadow-once space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#0B2545]">
              Enforcement Protocol Triggers
            </h3>
            <div className="space-y-2 text-xs">
              {[
                '🚨 Alert Chief Electoral Officers (CEOs)',
                '📋 Generate Bulk §79A Takedown Dossier',
                '📤 Export 1-Hour Cryptographic Log',
              ].map((act, i) => (
                <button
                  key={i}
                  className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#0B2545] hover:bg-slate-50 text-slate-900 font-bold transition-all shadow-2xs"
                >
                  {act}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}