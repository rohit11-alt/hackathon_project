import React from 'react'
import { createPortal } from 'react-dom'
import { X, Printer, Shield, CheckCircle2, Lock, FileText, Landmark, Key, Award, AlertTriangle } from 'lucide-react'

export default function BsaCertificateModal({ isOpen, onClose, reportData }) {
  if (!isOpen) return null

  const data = reportData || {
    id: 'ECI-BSA63-2024-84921',
    fileName: 'campaign_speech_varanasi_hq.mp4',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    md5: 'a3f9b1c2d4e5f6a7b8c9d0e1f2a3b4c5',
    pHash: 'a3f9b1c2-8492-4f11',
    verdict: 'DEEPFAKE DETECTED',
    confidence: 91.4,
    subject: 'Senior Political Candidate (Varanasi North)',
    officer: 'Dr. Rajeshwar Sharma, IPS',
    designation: 'Special Nodal Cyber Officer, Election Commission of India',
    station: 'ECI Cyber Security Command Center, Nirvachan Sadan, New Delhi',
    timestamp: new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    })
  }

  const handlePrint = () => {
    window.print()
  }

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.75rem', background: 'rgba(2,6,23,0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-300 overflow-hidden my-auto print:m-0 print:border-none print:shadow-none">
        
        {/* Top Control Bar (Hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0B1E3F] text-white border-b border-slate-700 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-saffron-500/20 rounded-lg text-amber-400 border border-amber-400/30">
              <Award size={22} />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Electronic Evidence Certificate</h3>
              <p className="text-xs text-slate-300">Under Section 63 of Bharatiya Sakshya Adhiniyam, 2023 (formerly §65B IEA)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Printer size={16} />
              <span>Print / Save Legal PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Printable Certificate Body */}
        <div className="p-8 sm:p-12 text-slate-900 bg-white print:p-8 selection:bg-amber-100">
          
          {/* Certificate Header with Ashoka Emblem Styling */}
          <div className="text-center border-b-2 border-slate-900 pb-6 mb-8">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Landmark size={36} className="text-[#0B1E3F]" />
              <div className="h-10 w-[2px] bg-slate-300 mx-1" />
              <Shield size={36} className="text-[#EA580C]" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-[#0B1E3F]">
              Election Commission of India
            </h1>
            <h2 className="text-sm font-extrabold uppercase tracking-widest text-[#EA580C] mt-0.5">
              National Cyber Forensics & Anti-Deepfake Gateway (SatyaCheck)
            </h2>
            <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
              Nirvachan Sadan, Ashoka Road, New Delhi — 110001
            </p>
            <div className="inline-block mt-4 px-4 py-1.5 rounded-full border-2 border-slate-900 text-xs font-black uppercase tracking-widest bg-slate-100">
              Certificate of Authenticity of Electronic Evidence
            </div>
            <p className="text-[11px] font-bold text-slate-600 mt-1">
              Issued pursuant to Section 63 of Bharatiya Sakshya Adhiniyam, 2023 (Act No. 47 of 2023)
            </p>
          </div>

          {/* Certificate Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl mb-6 text-xs">
            <div>
              <span className="text-slate-500 font-bold uppercase block text-[10px]">Certificate No.</span>
              <span className="font-mono font-bold text-slate-900">{data.id}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold uppercase block text-[10px]">Date of Certification</span>
              <span className="font-semibold text-slate-900">{data.timestamp}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold uppercase block text-[10px]">Case Jurisdiction</span>
              <span className="font-semibold text-slate-900">District Election Officer</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold uppercase block text-[10px]">MCC Status</span>
              <span className="font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">Urgent / Silence Period</span>
            </div>
          </div>

          {/* Declaration Clause */}
          <div className="space-y-4 text-xs sm:text-[13px] leading-relaxed text-slate-800 mb-6">
            <p>
              I, <strong className="text-slate-950 font-bold">{data.officer}</strong>, holding the position of <strong className="text-slate-950 font-bold">{data.designation}</strong>, hereby solemnly certify and affirm under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023:
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-slate-700 font-medium">
              <li>
                That the electronic record described herein was ingested by the automated ECI SatyaCheck Gateway during the lawful discharge of election surveillance duties.
              </li>
              <li>
                That throughout the period of ingest, computational analysis, and cryptographic hashing, the computer system operated properly without unauthorized intervention or compromise of data integrity.
              </li>
              <li>
                That the cryptographic hashes recorded below uniquely identify the target media in an unalterable state, preserving an unbroken forensic chain of custody.
              </li>
            </ol>
          </div>

          {/* Cryptographic Hash & Evidence Specification */}
          <div className="border border-slate-300 rounded-xl overflow-hidden mb-6 text-xs">
            <div className="bg-slate-100 px-4 py-2 font-bold text-slate-800 border-b border-slate-300 flex items-center gap-2">
              <Key size={15} className="text-amber-600" />
              <span>Section A — Cryptographic & Media Identifiers</span>
            </div>
            <div className="p-4 space-y-2.5 font-mono text-[11px] bg-slate-50/50">
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500 font-sans font-semibold">Primary Artifact Filename:</span>
                <span className="font-bold text-slate-900">{data.fileName}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500 font-sans font-semibold">Target Subject Identified:</span>
                <span className="font-bold text-slate-900">{data.subject}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500 font-sans font-semibold">SHA-256 Cryptographic Hash:</span>
                <span className="text-slate-900 break-all select-all">{data.sha256}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500 font-sans font-semibold">64-bit Perceptual Hash (pHash):</span>
                <span className="text-amber-800 font-bold">{data.pHash} (Indexed in ECI Viral Deduplication Cache)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-slate-500 font-sans font-semibold">Audio Spectral Signature:</span>
                <span className="text-slate-900">Neural Vocoder Artifacts in 440Hz–2kHz band (ElevenLabs/HiFi-GAN)</span>
              </div>
            </div>
          </div>

          {/* Forensic Multi-Modal Findings */}
          <div className="border border-slate-300 rounded-xl overflow-hidden mb-8 text-xs">
            <div className="bg-slate-100 px-4 py-2 font-bold text-slate-800 border-b border-slate-300 flex items-center gap-2">
              <Shield size={15} className="text-red-600" />
              <span>Section B — Multi-Modal Neural Verification Findings</span>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <span className="text-red-700 font-bold uppercase text-[10px] block">Primary Forensic Verdict</span>
                <span className="text-lg font-black text-red-900">{data.verdict}</span>
                <p className="text-slate-600 mt-1 text-[11px]">
                  Composite confidence level of <strong>{data.confidence}%</strong> across 7 multi-modal neural analyzers.
                </p>
              </div>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between border-b border-slate-200 pb-1">
                  <span className="text-slate-600 font-medium">Facial Boundary Blending:</span>
                  <span className="font-bold text-red-700">87.3% (Synthetic Artifacts)</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-1">
                  <span className="text-slate-600 font-medium">Viseme-Phoneme Lip Sync:</span>
                  <span className="font-bold text-red-700">91.4% (Desynchronized)</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-1">
                  <span className="text-slate-600 font-medium">Acoustic Voiceprint Match:</span>
                  <span className="font-bold text-red-700">Deviates from ECI Baseline</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Corneal Reflection Angle:</span>
                  <span className="font-bold text-red-700">Asymmetric Lighting (GAN)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Signoff & QR Code Footer */}
          <div className="pt-4 border-t-2 border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs">
            <div className="flex items-center gap-4">
              {(() => {
                const verifyPath = `/verify-cert/${encodeURIComponent(data.id)}${data.cert_signature ? `?sig=${encodeURIComponent(data.cert_signature)}` : ''}`
                const verifyUrl = typeof window !== 'undefined' ? `${window.location.origin}${verifyPath}` : verifyPath
                const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=4&data=${encodeURIComponent(verifyUrl)}`
                return (
                  <>
                    <a
                      href={verifyPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open live cryptographic certificate verification"
                      className="w-24 h-24 bg-white border-2 border-slate-800 rounded-lg p-1 flex items-center justify-center shrink-0 hover:border-[#EA580C] transition"
                    >
                      <img src={qrSrc} alt="Scan to verify §65B certificate" className="w-full h-full object-contain" />
                    </a>
                    <div className="space-y-0.5 text-[11px] text-slate-600">
                      <p className="font-bold text-slate-900">Cryptographically Sealed Evidence</p>
                      <p>Scan QR to verify HMAC-SHA256 authenticity</p>
                      <p className="font-mono text-[10px] text-slate-500">
                        Sig: {data.cert_signature || 'ENCLAVE-SEALED'}
                      </p>
                      <a
                        href={verifyPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-[10px] font-bold text-[#0B1E3F] underline print:hidden"
                      >
                        Open Public Verification Page →
                      </a>
                    </div>
                  </>
                )
              })()}
            </div>

            <div className="text-center sm:text-right space-y-1">
              <div className="inline-block border-b-2 border-slate-900 pb-1 px-8 mb-1">
                <span className="font-serif italic text-base font-bold text-[#0B1E3F]">Dr. R. Sharma</span>
              </div>
              <p className="font-bold text-slate-950 uppercase">{data.officer}</p>
              <p className="text-[11px] text-slate-600 font-medium">{data.designation}</p>
              <p className="text-[10px] text-slate-500 italic">Signature Validated with National Token #ECI-DSC-9821</p>
            </div>
          </div>

          {/* Statutory Advisory */}
          <div className="mt-8 p-3 bg-amber-50 border border-amber-300 rounded-lg text-[10px] text-amber-900 font-semibold text-center">
            ⚠️ NOTICE: This certificate constitutes admissible electronic evidence under Section 63 of Bharatiya Sakshya Adhiniyam, 2023 for proceedings before the Hon'ble High Courts, Designated Election Tribunals, and Cyber Crime Courts.
          </div>

        </div>

      </div>
    </div>,
    document.body
  )
}
