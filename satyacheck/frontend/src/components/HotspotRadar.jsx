import React, { useState } from 'react'
import { MapPin, Radio, ShieldAlert, TrendingUp, Crosshair, Activity } from 'lucide-react'
import clsx from 'clsx'

const STATE_HOTSPOTS = [
  {
    code: 'UP', name: 'Uttar Pradesh', constituency: 'Varanasi / Lucknow',
    cx: 222, cy: 162, count: 12, severity: 'critical', reach: '2.4M',
    threat: 'Video Deepfake', color: '#EF4444',
  },
  {
    code: 'TN', name: 'Tamil Nadu', constituency: 'Chennai Central',
    cx: 208, cy: 356, count: 9, severity: 'high', reach: '1.1M',
    threat: 'Voice Clone', color: '#F59E0B',
  },
  {
    code: 'MH', name: 'Maharashtra', constituency: 'Mumbai South / Pune',
    cx: 158, cy: 266, count: 8, severity: 'critical', reach: '1.6M',
    threat: 'Video Deepfake', color: '#EF4444',
  },
  {
    code: 'WB', name: 'West Bengal', constituency: 'Kolkata North',
    cx: 304, cy: 206, count: 6, severity: 'high', reach: '840K',
    threat: 'Voice Clone', color: '#F59E0B',
  },
  {
    code: 'DL', name: 'Delhi NCR', constituency: 'New Delhi',
    cx: 179, cy: 135, count: 6, severity: 'high', reach: '920K',
    threat: 'Manipulated Clip', color: '#F59E0B',
  },
  {
    code: 'MP', name: 'Madhya Pradesh', constituency: 'Bhopal / Indore',
    cx: 186, cy: 212, count: 5, severity: 'medium', reach: '410K',
    threat: 'Image Forgery', color: '#38BDF8',
  },
  {
    code: 'BR', name: 'Bihar', constituency: 'Patna Sahib',
    cx: 274, cy: 174, count: 5, severity: 'medium', reach: '530K',
    threat: 'Video Deepfake', color: '#38BDF8',
  },
  {
    code: 'GJ', name: 'Gujarat', constituency: 'Surat / Ahmedabad',
    cx: 112, cy: 216, count: 4, severity: 'medium', reach: '390K',
    threat: 'Fake Screenshot', color: '#38BDF8',
  },
  {
    code: 'KA', name: 'Karnataka', constituency: 'Bengaluru South',
    cx: 170, cy: 326, count: 3, severity: 'low', reach: '210K',
    threat: 'Image Forgery', color: '#10B981',
  },
]

const CORRIDOR_LINKS = [
  ['DL', 'UP'],
  ['UP', 'BR'],
  ['BR', 'WB'],
  ['UP', 'MP'],
  ['MP', 'MH'],
  ['MH', 'KA'],
  ['KA', 'TN'],
  ['GJ', 'MH'],
]

const SEVERITY_META = {
  critical: { label: 'Critical', badge: 'bg-red-500/20 text-red-300 border-red-500/40', bar: 'from-red-500 to-rose-400' },
  high:     { label: 'High',     badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', bar: 'from-amber-500 to-orange-400' },
  medium:   { label: 'Elevated', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40', bar: 'from-sky-500 to-cyan-400' },
  low:      { label: 'Guarded',  badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', bar: 'from-emerald-500 to-teal-400' },
}

export default function HotspotRadar() {
  const [selectedCode, setSelectedCode] = useState('UP')
  const byCode = Object.fromEntries(STATE_HOTSPOTS.map((s) => [s.code, s]))
  const active = byCode[selectedCode] || STATE_HOTSPOTS[0]
  const totalCases = STATE_HOTSPOTS.reduce((acc, s) => acc + s.count, 0)
  const maxCases = Math.max(...STATE_HOTSPOTS.map((s) => s.count))

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-br from-[#061224] via-[#081A33] to-[#050E1D] shadow-xl">
      <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_1fr]">
        {/* Left: Tactical India Geospatial Map */}
        <div className="relative min-h-[380px] sm:min-h-[420px] flex items-center justify-center p-4 border-b xl:border-b-0 xl:border-r border-slate-800/80 overflow-hidden">
          {/* Subtle background radial glow */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60"
            style={{
              background:
                'radial-gradient(circle at 48% 52%, rgba(56, 189, 248, 0.14) 0%, rgba(255, 103, 31, 0.06) 38%, transparent 72%)',
            }}
          />

          {/* Top-left HUD */}
          <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-950/75 border border-slate-700/70 backdrop-blur-md">
            <Radio size={12} className="text-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-slate-200 tracking-wider">
              GEO-RADAR · 543 CONSTITUENCIES
            </span>
          </div>

          {/* Top-right HUD */}
          <div className="absolute top-3.5 right-3.5 z-10 px-2.5 py-1 rounded-lg bg-slate-950/75 border border-slate-700/70 backdrop-blur-md text-[10px] font-mono text-amber-300 font-bold">
            {totalCases} ACTIVE CLUSTERS
          </div>

          <svg viewBox="0 0 430 430" className="w-full h-full max-w-[400px] max-h-[395px] relative z-[1] select-none">
            <defs>
              <linearGradient id="indiaFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#0F2544" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#0A1B33" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="indiaStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF9933" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.8" />
              </linearGradient>
              <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Tactical Lat/Lon Graticule Grid */}
            {[80, 150, 220, 290, 360].map((v) => (
              <g key={v} opacity="0.16">
                <line x1="20" y1={v} x2="410" y2={v} stroke="#38BDF8" strokeWidth="0.6" strokeDasharray="3 5" />
                <line x1={v} y1="20" x2={v} y2="410" stroke="#38BDF8" strokeWidth="0.6" strokeDasharray="3 5" />
              </g>
            ))}

            {/* Concentric Radar Rings centered on India */}
            <circle cx="205" cy="220" r="78" fill="none" stroke="#38BDF8" strokeWidth="0.7" strokeOpacity="0.16" strokeDasharray="4 4" />
            <circle cx="205" cy="220" r="142" fill="none" stroke="#38BDF8" strokeWidth="0.7" strokeOpacity="0.12" strokeDasharray="4 6" />
            <circle cx="205" cy="220" r="196" fill="none" stroke="#38BDF8" strokeWidth="0.6" strokeOpacity="0.08" />

            {/* Stylized India Silhouette (Mainland + Northeast) */}
            <path
              d="M168,26 L192,22 L212,34 L228,52 L218,74 L234,92 L248,116 L268,128 L296,136 L318,144 L334,132 L352,126 L378,136 L392,154 L382,174 L366,188 L354,210 L342,202 L338,184 L326,176 L312,188 L316,214 L300,236 L278,256 L256,282 L240,316 L226,356 L206,396 L192,402 L176,374 L162,336 L146,294 L132,256 L124,234 L106,238 L86,222 L76,204 L92,190 L82,174 L106,160 L118,134 L136,106 L146,74 L154,48 Z"
              fill="url(#indiaFill)"
              stroke="url(#indiaStroke)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Viral Spread Corridor Arcs */}
            {CORRIDOR_LINKS.map(([from, to]) => {
              const a = byCode[from]
              const b = byCode[to]
              if (!a || !b) return null
              const isHighlighted = selectedCode === from || selectedCode === to
              return (
                <line
                  key={`${from}-${to}`}
                  x1={a.cx}
                  y1={a.cy}
                  x2={b.cx}
                  y2={b.cy}
                  stroke={isHighlighted ? '#F59E0B' : '#38BDF8'}
                  strokeWidth={isHighlighted ? '1.5' : '0.9'}
                  strokeOpacity={isHighlighted ? '0.65' : '0.22'}
                  strokeDasharray="3 4"
                />
              )
            })}

            {/* Interactive Hotspot Nodes */}
            {STATE_HOTSPOTS.map((h) => {
              const isSelected = h.code === selectedCode
              const r = Math.max(6, Math.min(13, 5 + h.count * 0.65))
              return (
                <g
                  key={h.code}
                  onClick={() => setSelectedCode(h.code)}
                  onMouseEnter={() => setSelectedCode(h.code)}
                  className="cursor-pointer"
                >
                  {/* Outer pulse ring */}
                  <circle
                    cx={h.cx}
                    cy={h.cy}
                    r={r + (isSelected ? 12 : 7)}
                    fill={`${h.color}22`}
                    className="animate-pulse"
                  />

                  {/* Targeting reticle for active state */}
                  {isSelected && (
                    <circle
                      cx={h.cx}
                      cy={h.cy}
                      r={r + 8}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                      opacity="0.85"
                    />
                  )}

                  {/* Main beacon */}
                  <circle
                    cx={h.cx}
                    cy={h.cy}
                    r={r}
                    fill={`${h.color}40`}
                    stroke={h.color}
                    strokeWidth={isSelected ? '2.4' : '1.7'}
                    filter="url(#nodeGlow)"
                  />
                  <circle cx={h.cx} cy={h.cy} r={r * 0.42} fill={h.color} />

                  {/* Compact label pill */}
                  <g transform={`translate(${h.cx + r + 5}, ${h.cy - 10})`}>
                    <rect
                      x="0"
                      y="0"
                      rx="4"
                      width={isSelected ? 54 : 44}
                      height="18"
                      fill={isSelected ? '#0F172A' : 'rgba(6, 18, 36, 0.82)'}
                      stroke={isSelected ? h.color : 'rgba(148, 163, 184, 0.3)'}
                      strokeWidth={isSelected ? '1.2' : '0.8'}
                    />
                    <text
                      x="6"
                      y="12.5"
                      fill="#F8FAFC"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {h.code}
                    </text>
                    <text
                      x={isSelected ? 30 : 25}
                      y="12.5"
                      fill={h.color}
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {h.count}
                    </text>
                  </g>
                </g>
              )
            })}
          </svg>

          {/* Bottom Legend Bar */}
          <div className="absolute bottom-3 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 backdrop-blur-md text-[10px] font-mono text-slate-300">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Critical</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> High</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-400" /> Elevated</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Guarded</span>
            </div>
            <span className="text-slate-400 hidden sm:inline">Hover or click any state node</span>
          </div>
        </div>

        {/* Right: Selected State Spotlight + Ranked Intensity List */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-4 bg-[#07152B]/70">
          {/* Active State Detail Card */}
          <div className="rounded-xl p-4 bg-slate-900/90 border border-slate-700/80 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold">
                  <Crosshair size={12} />
                  <span>Target Cluster Selected</span>
                </div>
                <h4 className="text-base font-black text-white mt-0.5 flex items-center gap-2">
                  <span>{active.name}</span>
                  <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {active.code}
                  </span>
                </h4>
              </div>
              <span className={clsx('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border', SEVERITY_META[active.severity].badge)}>
                {SEVERITY_META[active.severity].label}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Cases</div>
                <div className="text-lg font-black text-white font-mono mt-0.5">{active.count}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Est. Reach</div>
                <div className="text-lg font-black text-amber-400 font-mono mt-0.5">{active.reach}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Share</div>
                <div className="text-lg font-black text-sky-400 font-mono mt-0.5">
                  {Math.round((active.count / totalCases) * 100)}%
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800 text-slate-300">
              <span className="flex items-center gap-1.5 truncate">
                <MapPin size={12} className="text-[#FF671F] shrink-0" />
                <span className="truncate">{active.constituency}</span>
              </span>
              <span className="flex items-center gap-1 text-slate-400 font-mono shrink-0 ml-2">
                <ShieldAlert size={12} className="text-red-400" />
                {active.threat}
              </span>
            </div>
          </div>

          {/* Ranked State Intensity Bars */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              <span className="flex items-center gap-1.5">
                <Activity size={12} className="text-[#FF671F]" />
                <span>State Threat Density Ranking</span>
              </span>
              <span>Cases</span>
            </div>

            <div className="space-y-1.5 max-h-[195px] overflow-y-auto pr-1">
              {STATE_HOTSPOTS.map((s) => {
                const isSelected = s.code === selectedCode
                const pct = Math.round((s.count / maxCases) * 100)
                return (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => setSelectedCode(s.code)}
                    className={clsx(
                      'w-full text-left px-2.5 py-2 rounded-lg border transition-all cursor-pointer',
                      isSelected
                        ? 'bg-slate-800/90 border-sky-500/60 shadow-sm'
                        : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                    )}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-100 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                        <span>{s.name}</span>
                      </span>
                      <span className="font-mono font-bold text-slate-300">{s.count}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className={clsx('h-full rounded-full bg-gradient-to-r transition-all duration-300', SEVERITY_META[s.severity].bar)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
