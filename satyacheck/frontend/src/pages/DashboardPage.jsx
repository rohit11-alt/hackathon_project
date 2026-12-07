import React, { useEffect, useState } from 'react'
import { Download, Bell, MapPin, Clock, ShieldAlert, FileText, CheckCircle2, AlertOctagon, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import StatCard from '../components/StatCard'
import SeverityBadge from '../components/SeverityBadge'
import { usePolling, useApi } from '../hooks/useApi'
import { getDashboardStats, getIncidents, getMCCViolations } from '../utils/api'
import RaiseAlertModal from '../components/RaiseAlertModal'
import HotspotRadar from '../components/HotspotRadar'

export default function DashboardPage() {
  const { data: stats }     = usePolling(getDashboardStats, 8000)
  const { data: incidents } = usePolling(getIncidents,      5000)
  const { data: mccDocs }   = useApi(getMCCViolations)

  const s    = stats    || {}
  const feed = incidents || []

  const [alertOpen, setAlertOpen] = useState(false)
  const [issuedIds, setIssuedIds] = useState({})

  const handleExportDossier = () => {
    const payload = {
      generated_at: new Date().toISOString(),
      portal: 'SatyaCheck ECI Command Center',
      stats: s,
      active_incidents: feed,
      mcc_takedowns: mccDocs || [],
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ECI_Enforcement_Dossier_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Official Enforcement Dossier exported (§65B compliant)')
  }

  const handleIssueTakedown = (docId) => {
    setIssuedIds(prev => ({ ...prev, [docId]: true }))
    toast.success(`Takedown notice ${docId} issued under IT Act §79A`)
  }

  const handleDispatchAll = () => {
    const docs = mccDocs || []
    const next = {}
    docs.forEach(d => { next[d.id] = true })
    setIssuedIds(next)
    toast.success(`Dispatched ${docs.length} statutory takedown notices to intermediaries`)
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <section className="section">
        <div className="section-header text-center mb-8">
          <h2 className="section-title">ECI Command & Enforcement Operations Center</h2>
          <p className="section-subtitle">
            Real-time deepfake incident telemetry, viral containment tracking, and automated MCC legal enforcement across all Indian constituencies.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard value={s.active_incidents}   label="Active Incidents"   delta="12 logged this hour" deltaUp />
          <StatCard value={s.critical_incidents} label="Critical Priority"  delta="2 unresolved targets" deltaUp />
          <StatCard value={s.takedowns_filed}    label="Takedowns Served"    delta="3 under compliance review" />
          <StatCard value={s.states_affected}    label="States Monitored"   />
        </div>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          <button
            onClick={() => setAlertOpen(true)}
            className="once-btn-saffron text-sm px-5 py-2.5 shadow-sm"
          >
            <Bell size={18} />
            <span>Dispatch National Cyber Alert</span>
          </button>
          <button
            onClick={handleExportDossier}
            className="once-btn-primary text-sm px-5 py-2.5 shadow-sm"
          >
            <Download size={18} />
            <span>Export Official Enforcement Dossier</span>
          </button>
        </div>
      </section>

      {/* Main Command Room: Left Map / Right Feed & Violations */}
      <section className="section">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
          {/* India Map & Telemetry Radar */}
          <div className="once-card space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-[#0B2545] dark:text-white flex items-center gap-2">
                  <span>🗺️ State &amp; Parliamentary Constituency Hotspot Radar</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Automated geospatial density cluster tracking across 543 Lok Sabha Constituencies
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                <span>LIVE TELEMETRY</span>
              </span>
            </div>

            <HotspotRadar />

            {/* Silence Period Bar */}
            <div className="flex items-center gap-3.5 bg-amber-50 border border-amber-200/90 rounded-xl p-4 text-slate-800">
              <Clock size={22} className="text-[#FF671F] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-xs sm:text-sm text-amber-950">Statutory 48-Hour Silence Period Enforcement Active</div>
                <div className="text-xs text-amber-800 mt-0.5">
                  High-priority automated scan enabled. Maharashtra Phase 3 polling commences in <span className="font-mono font-bold text-amber-950">38h 14m</span>.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Incident Feed & MCC Takedowns */}
          <div className="space-y-6 min-w-0">
            {/* Live Incident Stream */}
            <div className="once-card space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                  <h3 className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#0B2545] dark:text-white">
                    Live Incident Stream
                  </h3>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-300 font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                  POLLING 5s
                </span>
              </div>

              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {feed.map((inc, i) => (
                  <IncidentRow key={inc.id || i} incident={inc} />
                ))}
              </div>
            </div>

            {/* MCC Violation Dossiers for Returning Officers */}
            <div className="once-card space-y-3">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#0B2545] dark:text-white flex items-center gap-1.5">
                    <span>📋 MCC Takedown Notices</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 dark:text-slate-300 font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    IT ACT §79A
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Auto-compiled statutory dossiers for Returning Officers (ROs)
                </p>
              </div>

              <div className="space-y-2">
                {(mccDocs || []).map((doc) => {
                  const isIssued = issuedIds[doc.id]
                  const statusLabel = isIssued ? 'ISSUED' : doc.status.toUpperCase()
                  return (
                    <div key={doc.id} className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 rounded-xl">
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white font-mono">{doc.id}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">{doc.type} · Section {doc.it_act_section} IT Act</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={clsx(
                          'px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border',
                          isIssued || doc.status === 'ready'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                            : 'bg-amber-50 text-amber-900 border-amber-300'
                        )}>
                          {statusLabel}
                        </span>
                        <button
                          onClick={() => handleIssueTakedown(doc.id)}
                          disabled={isIssued}
                          className={clsx(
                            'once-btn-outline text-xs px-3 py-1 font-bold',
                            isIssued && 'opacity-60 cursor-default'
                          )}
                        >
                          {isIssued ? 'Issued ✓' : 'Issue →'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              <button
                onClick={handleDispatchAll}
                className="w-full once-btn-primary py-2.5 text-xs font-bold tracking-wide mt-2"
              >
                <Send size={14} className="inline mr-1" />
                <span>Auto-Dispatch All Takedown Notices to Intermediaries</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Raise Alert Modal */}
      {alertOpen && <RaiseAlertModal onClose={() => setAlertOpen(false)} />}
    </div>
  )
}

function IncidentRow({ incident }) {
  const icons = {
    'Video Deepfake': '🎬',
    'Voice Clone':    '🎙️',
    'Image Forgery':  '🖼️',
    'Fake Screenshot':'📱',
  }
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60 px-2 rounded-lg transition-colors">
      <div className={clsx(
        'w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 border shadow-xs',
        incident.severity === 'critical' ? 'bg-red-50 border-red-300 text-red-700' :
        incident.severity === 'high' ? 'bg-amber-50 border-amber-300 text-amber-700' :
        'bg-emerald-50 border-emerald-300 text-emerald-700'
      )}>
        {icons[incident.type] || '⚠️'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{incident.type}</div>
        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          <MapPin size={11} className="text-[#FF671F] shrink-0" />
          <span className="truncate">{incident.constituency || incident.state}</span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <SeverityBadge severity={incident.severity} />
        <div className="text-[11px] text-slate-500 font-mono font-medium mt-0.5">
          {incident.created_at
            ? formatAgo(incident.created_at)
            : incident.mins_ago ? `${incident.mins_ago}m ago` : 'just now'}
        </div>
      </div>
    </div>
  )
}

function formatAgo(iso) {
  const ms   = Date.now() - new Date(iso)
  const mins = Math.floor(ms / 60000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  return `${Math.floor(mins / 60)}h ago`
}

const HOTSPOTS = [
  { state: 'UP', cx: 230, cy: 130, r: 13, color: '#DC2626', count: 12 },
  { state: 'MH', cx: 185, cy: 240, r: 11, color: '#DC2626', count: 8  },
  { state: 'WB', cx: 310, cy: 185, r: 10, color: '#D97706', count: 6  },
  { state: 'TN', cx: 215, cy: 330, r: 12, color: '#D97706', count: 9  },
  { state: 'KA', cx: 195, cy: 295, r: 8,  color: '#16A34A', count: 3  },
  { state: 'GJ', cx: 115, cy: 195, r: 8,  color: '#2563EB', count: 4  },
  { state: 'MP', cx: 195, cy: 195, r: 9,  color: '#2563EB', count: 5  },
]

const DEMO_STATS = {
  active_incidents: 47, critical_incidents: 8,
  takedowns_filed: 189, states_affected: 23,
}

const DEMO_INCIDENTS = [
  { id: 1, type: 'Video Deepfake',  state: 'UP',          constituency: 'Varanasi',        severity: 'critical', created_at: new Date(Date.now() -  3*60000).toISOString() },
  { id: 2, type: 'Voice Clone',     state: 'Tamil Nadu',  constituency: 'Chennai Central',  severity: 'high',     created_at: new Date(Date.now() - 11*60000).toISOString() },
  { id: 3, type: 'Image Forgery',   state: 'Maharashtra', constituency: 'Mumbai South',     severity: 'medium',   created_at: new Date(Date.now() - 18*60000).toISOString() },
  { id: 4, type: 'Fake Screenshot', state: 'West Bengal', constituency: 'Kolkata North',    severity: 'high',     created_at: new Date(Date.now() - 22*60000).toISOString() },
  { id: 5, type: 'Video Deepfake',  state: 'Bihar',       constituency: 'Patna Sahib',      severity: 'medium',   created_at: new Date(Date.now() - 31*60000).toISOString() },
]

const DEMO_MCC = [
  { id: 'MCC-2024-847', type: 'Video Deepfake', it_act_section: '66D', status: 'ready'   },
  { id: 'MCC-2024-843', type: 'Voice Clone',    it_act_section: '66D', status: 'pending' },
  { id: 'MCC-2024-831', type: 'Image Forgery',  it_act_section: '66C', status: 'ready'   },
]