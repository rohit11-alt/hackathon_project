import React, { useState } from 'react'
import { TrendingUp, Hash, Share2, ShieldAlert, ArrowRight, Network, Sparkles, Activity } from 'lucide-react'
import StatCard from '../components/StatCard'
import SeverityBadge from '../components/SeverityBadge'
import { usePolling } from '../hooks/useApi'
import { getFingerprints, getViralStats } from '../utils/api'
import clsx from 'clsx'

export default function ViralPage() {
  const { data: fps }   = usePolling(getFingerprints,  6000)
  const { data: stats } = usePolling(getViralStats,    10000)
  const [selected, setSelected] = useState(null)

  const fingerprints = fps   || []
  const s            = stats || {}
  const current      = selected != null ? fingerprints[selected] : fingerprints[0]

  return (
    <div className="space-y-6 animate-fade-in text-[#0F172A]">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#0B2545] to-[#133E72] border border-[#133E72] rounded-2xl p-5 sm:p-6 shadow-once text-white">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-400/40 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
              CONTENT FINGERPRINT RADAR
            </span>
            <span className="text-xs text-slate-300 font-medium">IT Rules 2021 §3(1)(b) Enforcement</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Viral Spread Radar &amp; Cross-Platform Traceability
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl leading-relaxed">
            Perceptual hash clustering and real-time velocity tracking across WhatsApp, YouTube, Telegram, and Social Networks to neutralize synthetic campaigns.
          </p>
        </div>
      </div>

      {/* ── Top Metrics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard value="3.2M" label="Max Single Incident Reach" sublabel="Viral Velocity Peak" color="text-red-700" delta="180K / Hour Surge" deltaUp />
        <StatCard value={s.active_viral_chains} label="Active Viral Chains" sublabel="Live Trace Vectors" color="text-amber-800" />
        <StatCard value={`${s.recompressed_copies_caught_pct}%`} label="Re-compressed Copies" sublabel="pHash Matches Found" color="text-emerald-700" />
        <StatCard value={`${s.hash_match_latency_ms}ms`} label="Fingerprint Match Latency" sublabel="Global Hash Ring" color="text-sky-700" />
      </div>

      {/* ── Main Grid: Topology / Active Hashes ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        
        {/* Network Visualizer Enclave */}
        <div className="bg-[#081220] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-once-lg space-y-4 text-white">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <Network size={18} className="text-sky-400" />
                <span>Propagation Network — {current?.id}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{current?.title}</p>
            </div>
            <SeverityBadge severity={current?.severity || 'critical'} />
          </div>

          <div className="bg-[#050B14] rounded-xl overflow-hidden h-[340px] relative border border-white/10 flex items-center justify-center shadow-inner">
            <svg viewBox="0 0 520 320" className="w-full h-full max-w-[490px]">
              <defs>
                <marker id="arrGov" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M2 1L8 5L2 9" fill="none" stroke="rgba(220,38,38,0.7)" strokeWidth="1.5" strokeLinecap="round" />
                </marker>
              </defs>

              {/* Origin Node */}
              <circle cx="260" cy="55" r="24" fill="rgba(220,38,38,0.25)" stroke="#DC2626" strokeWidth="2" />
              <text x="260" y="52" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" fontFamily="Plus Jakarta Sans">ORIGIN</text>
              <text x="260" y="65" textAnchor="middle" fill="#F87171" fontSize="9" fontFamily="JetBrains Mono">Telegram Seed</text>

              {/* Tier 1 Lines */}
              {[[100,140],[260,140],[420,140]].map(([x,y],i) => (
                <line key={i} x1="260" y1="79" x2={x} y2={y-17} stroke="rgba(220,38,38,0.4)" strokeWidth="1.5" markerEnd="url(#arrGov)" />
              ))}

              {/* Tier 1 Platforms */}
              {[
                { x:100, y:155, label:'WhatsApp', sub:'Bulk Groups', reach:'380K' },
                { x:260, y:155, label:'YouTube',  sub:'Shorts Clips',  reach:'220K' },
                { x:420, y:155, label:'Facebook', sub:'Pages & Reels', reach:'180K' },
              ].map((n, i) => (
                <g key={i}>
                  <circle cx={n.x} cy={n.y} r="22" fill="rgba(217,119,6,0.2)" stroke="#D97706" strokeWidth="2"/>
                  <text x={n.x} y={n.y-5}  textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" fontFamily="Plus Jakarta Sans">{n.label}</text>
                  <text x={n.x} y={n.y+7}  textAnchor="middle" fill="#FBBF24" fontSize="9" fontFamily="Plus Jakarta Sans">{n.sub}</text>
                  <text x={n.x} y={n.y+19} textAnchor="middle" fill="#F59E0B" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">{n.reach}</text>
                </g>
              ))}

              {/* Tier 2 Lines */}
              {[[55,230],[145,230],[210,230],[310,230],[375,230],[465,230]].map(([x,y],i) => {
                const src = i < 2 ? [100,177] : i < 4 ? [260,177] : [420,177]
                return <line key={i} x1={src[0]} y1={src[1]} x2={x} y2={y-13} stroke="rgba(37,99,235,0.4)" strokeWidth="1" markerEnd="url(#arrGov)" />
              })}

              {/* Tier 2 Nodes */}
              {[
                { x:55,  label:'WA-P2P' },
                { x:145, label:'Status' },
                { x:210, label:'Re-up' },
                { x:310, label:'Clips' },
                { x:375, label:'Shares' },
                { x:465, label:'X Repost' },
              ].map((n, i) => (
                <g key={i}>
                  <circle cx={n.x} cy={242} r="14" fill="rgba(37,99,235,0.15)" stroke="#2563EB" strokeWidth="1.5" />
                  <text x={n.x} y={245} textAnchor="middle" fill="#93C5FD" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">{n.label}</text>
                </g>
              ))}
            </svg>
          </div>

          {current && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-center">
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Estimated Reach</div>
                <div className="font-mono font-bold text-sm sm:text-base text-rose-400 mt-0.5">
                  {(current.estimated_reach / 1000).toFixed(0)}K
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Surge Velocity</div>
                <div className="font-mono font-bold text-sm sm:text-base text-amber-400 mt-0.5">
                  +{(current.reach_delta_per_hour / 1000).toFixed(0)}K/hr
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Seed Platform</div>
                <div className="font-mono font-bold text-sm sm:text-base text-sky-400 mt-0.5">
                  {current.source_platform}
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Spread Channels</div>
                <div className="font-mono font-bold text-sm sm:text-base text-emerald-400 mt-0.5">
                  {current.platforms.length} Platforms
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Fingerprint Hashes */}
        <div className="bg-[#081220] border border-slate-800 rounded-2xl p-5 shadow-once-lg space-y-3.5 text-white">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Hash size={16} className="text-amber-400" />
              <h3 className="font-bold text-sm sm:text-base text-white">Active Media Fingerprints</h3>
            </div>
            <span className="text-xs font-mono text-slate-400 font-semibold bg-white/5 px-2 py-0.5 rounded">pHash Cluster</span>
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {fingerprints.map((fp, i) => (
              <FingerprintCard
                key={fp.id}
                fp={fp}
                active={selected === i || (selected == null && i === 0)}
                onClick={() => setSelected(i)}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

function FingerprintCard({ fp, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-xl p-3.5 cursor-pointer transition-all border text-left shadow-2xs',
        active 
          ? 'border-amber-400/80 bg-slate-800/90 ring-1 ring-amber-400/40' 
          : 'border-white/10 bg-[#0E1B30] hover:bg-slate-800/60 hover:border-white/20'
      )}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="text-xs text-amber-400 font-mono font-bold">{fp.id}</div>
          <div className="text-xs sm:text-sm font-bold text-slate-100 mt-0.5">{fp.title}</div>
        </div>
        <SeverityBadge severity={fp.severity} />
      </div>
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10">
        <div className="flex gap-1.5">
          {fp.platforms.map(p => (
            <span key={p} className="text-[10px] font-semibold bg-blue-950/80 text-blue-300 border border-blue-500/40 px-2 py-0.5 rounded font-mono">
              {p.slice(0, 2)}
            </span>
          ))}
        </div>
        <div className="text-right">
          <div className="text-xs sm:text-sm font-black font-mono text-red-400">
            {fp.estimated_reach >= 1000000
              ? `${(fp.estimated_reach / 1000000).toFixed(1)}M`
              : `${(fp.estimated_reach / 1000).toFixed(0)}K`}
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            +{(fp.reach_delta_per_hour / 1000).toFixed(0)}K/hr
          </div>
        </div>
      </div>
    </div>
  )
}

const DEMO_FPS = [
  { id: 'FP-8492-UP', title: 'Varanasi Rally Manipulated Speech', severity: 'critical', estimated_reach: 2100000, reach_delta_per_hour: 180000, source_platform: 'Telegram', platforms: ['WhatsApp','YouTube','Facebook','Telegram'] },
  { id: 'FP-8471-TN', title: 'State CM Audio Impersonation',     severity: 'high',     estimated_reach: 440000,  reach_delta_per_hour: 45000,  source_platform: 'WhatsApp', platforms: ['WhatsApp','YouTube'] },
  { id: 'FP-8455-WB', title: 'Opposition Speech Deepfake Clip',   severity: 'high',     estimated_reach: 620000,  reach_delta_per_hour: 60000,  source_platform: 'Telegram', platforms: ['Telegram','Facebook','WhatsApp'] },
  { id: 'FP-8420-MH', title: 'Forged EVM Discrepancy Screenshot', severity: 'medium',   estimated_reach: 180000,  reach_delta_per_hour: 12000,  source_platform: 'Twitter/X', platforms: ['Twitter/X','WhatsApp'] },
]

const DEMO_STATS = {
  active_viral_chains: 14,
  recompressed_copies_caught_pct: 98.4,
  hash_match_latency_ms: 42,
}
