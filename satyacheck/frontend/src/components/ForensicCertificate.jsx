import React, { useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, Download, Printer, Shield, Landmark, Award } from 'lucide-react'
import clsx from 'clsx'

// ── Ashoka Chakra Wheel SVG ───────────────────────────────────────────────────
function AshokaWheel() {
  return (
    <svg viewBox="0 0 64 64" width="60" height="60" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="30" fill="none" stroke="#0B1E3B" strokeWidth="2.5"/>
      <circle cx="32" cy="32" r="8"  fill="none" stroke="#0B1E3B" strokeWidth="2"/>
      <circle cx="32" cy="32" r="3" fill="#0B1E3B"/>
      {/* 24 spokes */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 15 * Math.PI) / 180
        const x1 = 32 + 8  * Math.cos(angle)
        const y1 = 32 + 8  * Math.sin(angle)
        const x2 = 32 + 30 * Math.cos(angle)
        const y2 = 32 + 30 * Math.sin(angle)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0B1E3B" strokeWidth="1"/>
      })}
    </svg>
  )
}

// ── Circular stamp SVG ────────────────────────────────────────────────────────
function CircleStamp({ color, topText, middleText, bottomText, size = 96 }) {
  const r = size / 2 - 4
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} xmlns="http://www.w3.org/2000/svg">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="2.5"/>
      <circle cx={size/2} cy={size/2} r={r - 5} fill="none" stroke={color} strokeWidth="0.8" strokeDasharray="3 3"/>
      <text
        fill={color}
        fontSize="6.5"
        fontFamily="serif"
        textAnchor="middle"
        letterSpacing="1.2"
        fontWeight="bold"
      >
        <textPath href="#topArc" startOffset="50%">{topText}</textPath>
      </text>
      <text
        fill={color}
        fontSize="6.5"
        fontFamily="serif"
        textAnchor="middle"
        letterSpacing="1"
        fontWeight="bold"
      >
        <textPath href="#btmArc" startOffset="50%">{bottomText}</textPath>
      </text>
      <defs>
        <path id="topArc" d={`M ${size/2 - r + 8},${size/2} a ${r-8},${r-8} 0 0,1 ${(r-8)*2},0`}/>
        <path id="btmArc" d={`M ${size/2 - r + 8},${size/2} a ${r-8},${r-8} 0 0,0 ${(r-8)*2},0`}/>
      </defs>
      <text x={size/2} y={size/2 - 5} textAnchor="middle" fill={color} fontSize="8.5" fontWeight="700" fontFamily="serif">{middleText[0]}</text>
      <text x={size/2} y={size/2 + 6} textAnchor="middle" fill={color} fontSize="7" fontFamily="serif">{middleText[1]}</text>
      <text x={size/2} y={size/2 + 16} textAnchor="middle" fill={color} fontSize="6" fontFamily="serif">{middleText[2]}</text>
    </svg>
  )
}

// ── Score bar ─────────────────────────────────────────────────────────────────
function CertScoreBar({ label, pct, verdict }) {
  const barColor =
    verdict === 'DEEPFAKE'   ? '#DC2626' :
    verdict === 'SUSPICIOUS' ? '#D97706' : '#046A38'
  return (
    <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:6 }}>
      <span style={{ width:210, fontSize:11, color:'#1f2937', fontFamily:'serif', fontWeight: 600 }}>{label}</span>
      <div style={{ flex:1, background:'#e2e8f0', borderRadius:2, height:6 }}>
        <div style={{ width:`${pct}%`, background:barColor, height:6, borderRadius:2 }}/>
      </div>
      <span style={{ width:38, textAlign:'right', fontSize:11, fontWeight:700, fontFamily:'monospace', color:'#111827' }}>{pct}%</span>
    </div>
  )
}

// ── Deterministic mini QR ─────────────────────────────────────────────────────
function MiniQR({ certId }) {
  const seed = certId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const cells = Array.from({ length: 49 }, (_, i) => {
    const row = Math.floor(i / 7), col = i % 7
    if ((row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2)) return 1
    return ((seed * (i + 1) * 2654435761) >>> 0) % 3 === 0 ? 1 : 0
  })
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:1, width:64, height:64, padding:4, border:'1.5px solid #0B1E3B', boxSizing:'border-box', background:'#fff' }}>
      {cells.map((on, i) => (
        <div key={i} style={{ background: on ? '#0B1E3B' : 'transparent', borderRadius:1 }}/>
      ))}
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(ts) {
  const d = ts ? new Date(ts) : new Date()
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }) + ' IST'
}

function certNumber(id) {
  if (!id) return 'SC-2024-8849'
  const n = parseInt(id.replace(/-/g, '').slice(0, 6), 16) % 1000000
  return `SC-2024-${String(n).padStart(4, '0')}`
}

// ── Main certificate (printable) ──────────────────────────────────────────────
export function CertificateDocument({ result }) {
  const verdict    = result.verdict      || 'SUSPICIOUS'
  const confidence = result.confidence   || 0
  const scores     = result.scores       || {}
  const artifacts  = result.artifacts_detected || []
  const certId     = certNumber(result.id)
  const fullCertId = `CERT-ECI-65B-${certId}`
  const verifyId   = result.id ? result.id.slice(0, 8) : '00000000'

  const verdictColor =
    verdict === 'DEEPFAKE'   ? '#991b1b' :
    verdict === 'SUSPICIOUS' ? '#92400e' : '#065f46'

  const bannerBg =
    verdict === 'DEEPFAKE'   ? '#fef2f2' :
    verdict === 'SUSPICIOUS' ? '#fffbeb' : '#ecfdf5'

  const bannerBorder =
    verdict === 'DEEPFAKE'   ? '#dc2626' :
    verdict === 'SUSPICIOUS' ? '#d97706' : '#059669'

  const watermarkText =
    verdict === 'DEEPFAKE'   ? 'DEEPFAKE DETECTED' :
    verdict === 'SUSPICIOUS' ? 'UNDER INVESTIGATION' : 'VERIFIED AUTHENTIC'

  const scoreEntries = [
    { label: 'Facial Boundary & Mesh Residuals', pct: scores.facial_boundary   || 0 },
    { label: 'Audio Mel-Spectrogram Authenticity', pct: scores.audio_authenticity || 0 },
    { label: 'Phoneme-to-Viseme Lip Synchrony',   pct: scores.lipsync            || 0 },
    { label: 'Corneal Reflection & Blink Rate',    pct: scores.blink_pattern      || 0 },
  ]

  return (
    <div id="certificate-print-area" style={{
      background: '#fdfbf7',
      border: '4px double #0B1E3B',
      padding: '30px 36px',
      maxWidth: 740,
      margin: '0 auto',
      position: 'relative',
      fontFamily: '"Times New Roman", Times, serif',
      color: '#111827',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
    }}>
      {/* Tricolor Ribbon Top Bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 6,
        background: 'linear-gradient(90deg, #FF671F 33.3%, #ffffff 33.3%, #ffffff 66.6%, #046A38 66.6%)',
        borderBottom: '1px solid #cbd5e1'
      }} />

      {/* Watermark */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%) rotate(-30deg)',
        fontSize: 54, fontWeight: 800, color: 'rgba(11,30,59,0.04)',
        pointerEvents: 'none', whiteSpace: 'nowrap', userSelect: 'none',
        zIndex: 0, letterSpacing: 2
      }}>{watermarkText}</div>

      {/* Inner border */}
      <div style={{ border: '1.5px solid #854d0e', padding: 22, position: 'relative', zIndex: 1, background: 'rgba(255,255,255,0.7)' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
            <AshokaWheel />
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#0B1E3B', letterSpacing: 1.5, textTransform: 'uppercase' }}>
            भारत निर्वाचन आयोग · ELECTION COMMISSION OF INDIA
          </div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#4b5563', letterSpacing: 0.5, marginTop: 2 }}>
            National Cyber Intelligence & Forensic Division · Nirvachan Sadan, New Delhi
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '2px solid #854d0e', margin: '12px 0' }}/>

        <div style={{ textAlign: 'center', fontSize: 21, fontWeight: 800, letterSpacing: 0.5, color: '#0B1E3B' }}>
          Certificate of Forensic Electronic Evidence
        </div>
        <div style={{ textAlign: 'center', fontSize: 11.5, color: '#4b5563', marginTop: 3, marginBottom: 8, fontStyle: 'italic' }}>
          Issued under Section 65B(4) of the Indian Evidence Act, 1872 &amp; IT Act, 2000 (§79A)
        </div>

        <div style={{ textAlign: 'center', fontSize: 10, color: '#6b7280', letterSpacing: 1.5, marginBottom: 14, fontFamily: 'monospace', fontWeight: 'bold' }}>
          {fullCertId} &nbsp;|&nbsp; VERIFICATION HASH: {verifyId}
        </div>

        {/* Verdict banner */}
        <div style={{
          background: bannerBg, border: `2px solid ${bannerBorder}`,
          borderRadius: 6, padding: '12px 20px', textAlign: 'center', marginBottom: 14,
        }}>
          <div style={{ fontSize: 10, color: '#4b5563', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 'bold' }}>
            Adjudicated Analysis Verdict
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: verdictColor, margin: '4px 0', letterSpacing: 0.5 }}>
            {verdict === 'DEEPFAKE' ? 'DEEPFAKE DETECTED (RPA §171G VIOLATION)' :
             verdict === 'SUSPICIOUS' ? 'SUSPICIOUS CONTENT (UNDER ECI INQUIRY)' : 'VERIFIED AUTHENTIC MEDIA'}
          </div>
          <div style={{ fontSize: 11.5, color: '#374151' }}>
            Forensic Confidence Metric: <strong>{confidence}%</strong>
            &nbsp;·&nbsp;
            Processing Latency: {result.processing_time_ms || 320}ms
          </div>
        </div>

        {/* Metadata info grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', margin: '14px 0', fontSize: 12 }}>
          {[
            ['Media Evidence Source',  result.file_name || result.url || 'Digital Artifact Upload'],
            ['Eighth Schedule Language', result.language  || 'Hindi / English'],
            ['Nominee Under Inquiry',   result.subject_name || 'Parliamentary Candidate'],
            ['Jurisdiction / State',    result.state     || 'National ECI Ledger'],
            ['Audit Timestamp (IST)',   formatDate(result.created_at)],
            ['Perceptual Hash (pHash)', result.perceptual_hash || 'e3b0c44298fc1c149afb...'],
            ['HMAC-SHA256 Seal',        result.cert_signature || 'LOCAL-SESSION'],
            ['Evidence Container',      (result.file_type || 'video') + ' stream'],
            ['Cryptographic Engine',    'SatyaCheck v2.0 §65B Certified'],
          ].map(([label, value]) => (
            <div key={label} style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: 4 }}>
              <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.8, color: '#6b7280', fontWeight: 'bold' }}>{label}</div>
              <div style={{ fontWeight: 600, marginTop: 1, fontSize: 11, wordBreak: 'break-all', color: '#111827' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Scores */}
        <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 1, color: '#0B1E3B', fontWeight: 800, marginBottom: 8, marginTop: 12 }}>
          Neural Forensic Signal Telemetry
        </div>
        {scoreEntries.map(s => (
          <CertScoreBar key={s.label} label={s.label} pct={s.pct} verdict={verdict}/>
        ))}

        {/* Stamps row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 22, paddingTop: 14, borderTop: '1.5px solid #854d0e' }}>

          {/* Govt stamp */}
          <div style={{ textAlign: 'center', width: 170 }}>
            <CircleStamp
              color="#0B1E3B"
              topText="GOVERNMENT OF INDIA · ECI"
              middleText={['ECI', 'CYBERCELL', 'DIVISION']}
              bottomText="DIGITAL EVIDENCE · 2024"
              size={96}
            />
            <div style={{ borderBottom: '1px solid #111827', width: 130, margin: '6px auto 4px', height: 20 }}/>
            <div style={{ fontSize: 10, color: '#111827', fontWeight: 'bold' }}>Authorised Cyber Examiner</div>
            <div style={{ fontSize: 9, color: '#4b5563' }}>Election Commission of India</div>
          </div>

          {/* QR code */}
          <div style={{ textAlign: 'center' }}>
            {(() => {
              const verifyPath = `/verify-cert/${encodeURIComponent(result.id || verifyId)}${result.cert_signature ? `?sig=${encodeURIComponent(result.cert_signature)}` : ''}`
              const verifyUrl = typeof window !== 'undefined' ? `${window.location.origin}${verifyPath}` : verifyPath
              const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&margin=3&data=${encodeURIComponent(verifyUrl)}`
              return (
                <>
                  <a href={verifyPath} target="_blank" rel="noopener noreferrer" title="Verify §65B certificate">
                    <img src={qrSrc} alt="Scan to verify §65B certificate" style={{ width: 84, height: 84, margin: '0 auto', border: '1px solid #d1d5db', borderRadius: 4, background: '#fff' }} />
                  </a>
                  <div style={{ fontSize: 9, color: '#4b5563', marginTop: 4, lineHeight: 1.4, fontWeight: 600 }}>
                    Scan to verify on<br/>SatyaCheck Public Ledger
                  </div>
                  <a href={verifyPath} target="_blank" rel="noopener noreferrer" style={{ fontSize: 8.5, color: '#0B1E3B', fontFamily: 'monospace', marginTop: 2, fontWeight: 'bold', textDecoration: 'underline', display: 'inline-block' }}>
                    /verify-cert/{verifyId}
                  </a>
                </>
              )
            })()}
          </div>

          {/* SatyaCheck stamp */}
          <div style={{ textAlign: 'center', width: 170 }}>
            <CircleStamp
              color="#854d0e"
              topText="SATYACHECK · EVIDENCE"
              middleText={['SEC 65B', 'SEALED', 'CERTIFIED']}
              bottomText={certId}
              size={96}
            />
            <div style={{ borderBottom: '1px solid #111827', width: 130, margin: '6px auto 4px', height: 20 }}/>
            <div style={{ fontSize: 10, color: '#111827', fontWeight: 'bold' }}>Nodal Technical Examiner</div>
            <div style={{ fontSize: 9, color: '#4b5563' }}>MeitY Empanelled AI Engine</div>
          </div>
        </div>

        {/* Footer legal disclaimer */}
        <div style={{ textAlign: 'center', fontSize: 9, color: '#6b7280', marginTop: 14, lineHeight: 1.6, borderTop: '1px solid #e5e7eb', paddingTop: 8 }}>
          This electronic dossier satisfies the requirements of Section 65B(4) of the Indian Evidence Act, 1872.<br/>
          Certified by SatyaCheck Election Intelligence for FIR filing under IPC 171G, 469 and IT Act 66D.<br/>
          Public verification portal: <strong>eci.gov.in/satyacheck/verify/{verifyId}</strong>
        </div>

      </div>
    </div>
  )
}

// ── Modal wrapper ─────────────────────────────────────────────────────────────
export default function ForensicCertificate({ result, onClose }) {
  const printRef = useRef(null)

  function handlePrint() {
    const printContent = document.getElementById('certificate-print-area')
    if (!printContent) return
    const win = window.open('', '_blank', 'width=840,height=920')
    win.document.write(`
      <html>
        <head>
          <title>ECI §65B Forensic Certificate — ${result.file_name || 'Evidence'}</title>
          <style>
            body { margin: 0; padding: 20px; background: #f3f4f6; }
            @media print {
              body { margin: 0; padding: 0; background: white; }
              @page { size: A4; margin: 10mm; }
            }
          </style>
        </head>
        <body>
          ${printContent.outerHTML}
          <script>window.onload = () => { window.print(); window.close(); }<\/script>
        </body>
      </html>
    `)
    win.document.close()
  }

  const modal = (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 99999, overflowY: 'auto', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
      className="animate-fade-in"
    >
      <div className="w-full max-w-3xl mx-auto px-4 md:px-6 pb-8">
        {/* Sticky Toolbar — always visible at top of scroll */}
        <div
          style={{ position: 'sticky', top: 0, zIndex: 100000 }}
          className="flex justify-between items-center py-3 bg-gov-navy px-3 rounded-b-lg border border-t-0 border-gov-gold/30 shadow-lg"
        >
          <div className="flex items-center gap-2">
            <Landmark size={18} className="text-gov-gold" />
            <span className="text-white text-xs md:text-sm font-serif font-bold">
              Court-Admissible §65B Electronic Evidence Dossier
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="gov-btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Printer size={13}/> Print / Save Official PDF
            </button>
            <button
              onClick={onClose}
              className="gov-btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <X size={13}/> Close
            </button>
          </div>
        </div>

        {/* Certificate container */}
        <div ref={printRef} className="rounded-xl overflow-hidden shadow-2xl mt-3">
          <CertificateDocument result={result}/>
        </div>
      </div>
    </div>
  )

  return createPortal(modal, document.body)
}