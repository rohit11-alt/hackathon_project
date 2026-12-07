/**
 * FIRGenerator.jsx
 * 
 * Usage as modal (inside CaseManagement):
 *   <FIRGenerator caseData={selectedCase} onClose={() => setShowFIR(false)} />
 * 
 * Usage as standalone page (/fir):
 *   <FIRGenerator standalone />
 */

import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  FileText, Download, Eye, EyeOff, X, Shield,
  AlertTriangle, CheckCircle, MapPin, User, Clock,
  Phone, Building, ChevronDown, Printer, Send,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

// ── Load jsPDF from CDN ───────────────────────────────────────
function loadJsPDF() {
  return new Promise((resolve, reject) => {
    if (window.jspdf) { resolve(window.jspdf.jsPDF); return }
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
    script.onload = () => resolve(window.jspdf.jsPDF)
    script.onerror = () => reject(new Error('Failed to load jsPDF'))
    document.head.appendChild(script)
  })
}

// ── Indian Cyber Police Stations (sample) ─────────────────────
const CYBER_CELLS = {
  'Uttar Pradesh':   { name: 'UP Cyber Crime Cell',         phone: '0522-2390011', address: 'Vibhuti Khand, Gomti Nagar, Lucknow - 226010' },
  'Maharashtra':     { name: 'Maharashtra Cyber Police',     phone: '022-26262626', address: 'Bandra Kurla Complex, Mumbai - 400051' },
  'Tamil Nadu':      { name: 'CBCID Cyber Crime Cell',       phone: '044-28512770', address: 'Chennai Commissioner Office, Chennai - 600002' },
  'West Bengal':     { name: 'West Bengal Cyber Crime Cell', phone: '033-22143004', address: 'Lal Bazar, Kolkata - 700001' },
  'Delhi':           { name: 'Delhi Cyber Crime Unit',       phone: '011-25099100', address: 'CGO Complex, Lodhi Road, New Delhi - 110003' },
  'Karnataka':       { name: 'Karnataka CID Cyber Crimes',   phone: '080-22943500', address: 'Carlton House, Palace Road, Bengaluru - 560001' },
  'Bihar':           { name: 'Bihar Cyber Crime Cell',       phone: '0612-2217200', address: 'Gardanibagh, Patna - 800007' },
  'Gujarat':         { name: 'Gujarat Cyber Crime Cell',     phone: '079-23256789', address: 'CID Headquarters, Sector-18, Gandhinagar - 382018' },
  'Rajasthan':       { name: 'Rajasthan Cyber Crime Cell',   phone: '0141-2744000', address: 'Police Headquarters, Jaipur - 302005' },
  'Madhya Pradesh':  { name: 'MP Cyber Crime Cell',          phone: '0755-2443500', address: 'Police Headquarters, Bhopal - 462001' },
  'Default':         { name: 'National Cyber Crime Helpline', phone: '1930',        address: 'Ministry of Home Affairs, New Delhi - 110001' },
}

const IT_ACT_SECTIONS = {
  '66D': { title: 'Section 66D IT Act 2000', desc: 'Cheating by personation using computer resource', punishment: 'Imprisonment up to 3 years + fine up to Rs. 1,00,000' },
  '66C': { title: 'Section 66C IT Act 2000', desc: 'Identity theft using electronic signature or unique identification feature', punishment: 'Imprisonment up to 3 years + fine up to Rs. 1,00,000' },
  '67':  { title: 'Section 67 IT Act 2000',  desc: 'Publishing or transmitting obscene material in electronic form', punishment: 'Imprisonment up to 3 years + fine up to Rs. 5,00,000' },
  '153A':{ title: 'Section 153A IPC',         desc: 'Promoting enmity between different groups on grounds of religion, race, etc.', punishment: 'Imprisonment up to 3 years + fine or both' },
  '171G':{ title: 'Section 171G IPC',         desc: 'False statement in connection with an election', punishment: 'Fine' },
  'None':{ title: 'No specific section identified', desc: 'General cyber crime', punishment: 'As applicable by court' },
}

// ── Default blank form ────────────────────────────────────────
const BLANK_FORM = {
  // Complainant
  complainantName:   '',
  complainantDesig:  '',
  complainantOrg:    'Election Commission of India — SatyaCheck',
  complainantPhone:  '',
  complainantEmail:  '',
  complainantAddr:   '',
  // Incident
  incidentType:      '',
  platform:          '',
  constituency:      '',
  state:             '',
  subjectName:       '',
  incidentDate:      new Date().toISOString().split('T')[0],
  detectionDate:     new Date().toISOString().split('T')[0],
  itActSection:      '66D',
  confidence:        '',
  verificationId:    '',
  // Description
  description:       '',
  evidence:          '',
  // Origin tracing
  originIP:          '',
  originPlatform:    '',
  originURL:         '',
  suspectName:       '',
  suspectDetails:    '',
  // Police station
  cyberCell:         '',
  policeStation:     '',
}

export default function FIRGenerator({ caseData, onClose, standalone }) {
  const { user } = useAuth()
  const [form, setForm]           = useState(BLANK_FORM)
  const [preview, setPreview]     = useState(false)
  const [generating, setGenerating] = useState(false)
  const [step, setStep]           = useState(1) // 1: details, 2: origin, 3: preview
  const [sent, setSent]           = useState(false)

  // Auto-fill from case data
  useEffect(() => {
    const base = {
      complainantName:  user?.name  || '',
      complainantDesig: user?.designation || 'Enforcement Official',
      complainantEmail: user?.email || '',
      complainantOrg:   'Election Commission of India — SatyaCheck',
    }

    if (caseData) {
      const cyberCell = CYBER_CELLS[caseData.state] || CYBER_CELLS['Default']
      setForm(prev => ({
        ...prev,
        ...base,
        incidentType:   caseData.type        || '',
        platform:       caseData.platform    || '',
        constituency:   caseData.constituency || '',
        state:          caseData.state        || '',
        subjectName:    caseData.subject      || '',
        itActSection:   caseData.itAct        || '66D',
        confidence:     String(caseData.confidence || ''),
        verificationId: caseData.verificationId || caseData.id || '',
        description:    caseData.description  || '',
        cyberCell:      cyberCell.name,
        policeStation:  cyberCell.address,
        detectionDate:  (caseData.createdAt || new Date().toISOString()).split('T')[0],
      }))
    } else {
      setForm(prev => ({ ...prev, ...base }))
    }
  }, [caseData, user])

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const cyberCellInfo = CYBER_CELLS[form.state] || CYBER_CELLS['Default']
  const actInfo       = IT_ACT_SECTIONS[form.itActSection] || IT_ACT_SECTIONS['None']

  // ── Generate PDF ─────────────────────────────────────────────
  const generatePDF = async () => {
    setGenerating(true)
    try {
      const JsPDF = await loadJsPDF()
      const doc   = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const W     = 210, M = 18, CW = W - M * 2

      const addText   = (txt, x, y, opts = {}) => doc.text(String(txt || ''), x, y, opts)
      const setFont   = (style, size) => { doc.setFont('helvetica', style); doc.setFontSize(size) }
      const setColor  = (r, g, b) => doc.setTextColor(r, g, b)
      const lineY     = (y, x1, x2, r=0,g=0,b=0) => { doc.setDrawColor(r,g,b); doc.line(x1, y, x2, y) }
      const rect      = (x, y, w, h, r=0,g=0,b=0, fill=false) => {
        doc.setDrawColor(r,g,b)
        if (fill) doc.setFillColor(r,g,b)
        fill ? doc.rect(x, y, w, h, 'F') : doc.rect(x, y, w, h)
      }

      let y = 15

      // ── Header ──────────────────────────────────────────────
      rect(0, 0, W, 28, 13, 27, 62, true)  // Navy header bar

      setFont('bold', 7)
      setColor(245, 158, 11)
      addText('GOVERNMENT OF INDIA  |  MINISTRY OF LAW AND JUSTICE', W/2, y, { align: 'center' })

      y += 5
      setFont('bold', 14)
      setColor(255, 255, 255)
      addText('FIRST INFORMATION REPORT', W/2, y, { align: 'center' })

      y += 5
      setFont('normal', 7)
      setColor(200, 215, 240)
      addText('Under Section 154 CrPC  |  Cyber Crime — Deepfake / Political Misinformation', W/2, y, { align: 'center' })

      // Tricolor strip
      y = 28
      rect(0, y, W/3, 2.5, 255, 153, 51, true)
      rect(W/3, y, W/3, 2.5, 255, 255, 255, true)
      rect(2*W/3, y, W/3, 2.5, 19, 136, 8, true)
      y += 6

      // ── FIR Meta ─────────────────────────────────────────────
      rect(M, y, CW, 14, 240, 244, 250, true)
      doc.setDrawColor(200, 210, 225)
      doc.rect(M, y, CW, 14)

      setFont('bold', 8)
      setColor(13, 27, 62)
      const firNo = 'ECI-SC-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)
      addText('FIR No.: ' + firNo, M + 4, y + 5)
      addText('Date: ' + new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' }), M + 4, y + 10)

      setFont('normal', 8)
      addText('Police Station: ' + (form.policeStation?.split(',')[0] || 'Cyber Crime Cell'), M + CW/2, y + 5)
      addText('Under Act: IT Act 2000 §' + form.itActSection + ' / CrPC §154', M + CW/2, y + 10)
      y += 20

      // ── Section helper ───────────────────────────────────────
      const section = (title, rows, startY) => {
        let sy = startY
        // Section header
        rect(M, sy, CW, 7, 26, 58, 107, true)
        setFont('bold', 9)
        setColor(255, 255, 255)
        addText(title, M + 4, sy + 5)
        sy += 9

        // Rows
        rows.forEach(([label, value], i) => {
          if (sy > 265) { doc.addPage(); sy = 20 }
          const rowH = 7.5
          rect(M, sy, CW, rowH, 248, 250, 252, true)
          doc.setDrawColor(220, 225, 235)
          doc.rect(M, sy, CW, rowH)

          setFont('bold', 7.5)
          setColor(80, 90, 110)
          addText(label + ':', M + 3, sy + 5)

          setFont('normal', 8)
          setColor(15, 25, 45)
          const valStr = String(value || '—')
          // Wrap long values
          const wrapped = doc.splitTextToSize(valStr, CW - 65)
          addText(wrapped[0] || '—', M + 60, sy + 5)
          sy += rowH
        })
        return sy + 4
      }

      // ── 1. Complainant ───────────────────────────────────────
      y = section('1.  COMPLAINANT INFORMATION', [
        ['Name',         form.complainantName],
        ['Designation',  form.complainantDesig],
        ['Organisation', form.complainantOrg],
        ['Phone',        form.complainantPhone],
        ['Email',        form.complainantEmail],
        ['Address',      form.complainantAddr || 'ECI SatyaCheck Command Centre'],
      ], y)

      // ── 2. Incident ──────────────────────────────────────────
      y = section('2.  INCIDENT DETAILS', [
        ['Incident Type',    form.incidentType],
        ['Platform',         form.platform],
        ['Constituency',     form.constituency],
        ['State',            form.state],
        ['Subject / Person', form.subjectName],
        ['Detection Date',   form.detectionDate],
        ['Incident Date',    form.incidentDate],
        ['AI Confidence',    form.confidence ? form.confidence + '%' : '—'],
        ['Verification ID',  form.verificationId],
        ['Applicable Law',   actInfo.title],
        ['Punishment',       actInfo.punishment],
      ], y)

      // ── 3. Description ───────────────────────────────────────
      if (y > 220) { doc.addPage(); y = 20 }
      rect(M, y, CW, 7, 26, 58, 107, true)
      setFont('bold', 9)
      setColor(255, 255, 255)
      addText('3.  DESCRIPTION OF OFFENCE', M + 4, y + 5)
      y += 9

      rect(M, y, CW, 30, 248, 250, 252, true)
      doc.setDrawColor(220, 225, 235); doc.rect(M, y, CW, 30)
      setFont('normal', 8); setColor(15, 25, 45)
      const descLines = doc.splitTextToSize(form.description || 'No description provided.', CW - 8)
      descLines.slice(0, 5).forEach((line, i) => addText(line, M + 4, y + 6 + i * 5))
      y += 34

      // ── 4. Origin Tracing ────────────────────────────────────
      if (y > 220) { doc.addPage(); y = 20 }
      y = section('4.  DIGITAL ORIGIN TRACING', [
        ['Source Platform',    form.originPlatform || form.platform],
        ['Source URL / Link',  form.originURL || '—'],
        ['IP Address',         form.originIP || 'Under Investigation'],
        ['Suspect Name',       form.suspectName || 'Unknown — FIR filed for investigation'],
        ['Suspect Details',    form.suspectDetails || '—'],
      ], y)

      // ── 5. Evidence ──────────────────────────────────────────
      if (y > 230) { doc.addPage(); y = 20 }
      rect(M, y, CW, 7, 26, 58, 107, true)
      setFont('bold', 9); setColor(255, 255, 255)
      addText('5.  EVIDENCE ON RECORD', M + 4, y + 5)
      y += 9

      rect(M, y, CW, 22, 248, 250, 252, true)
      doc.setDrawColor(220, 225, 235); doc.rect(M, y, CW, 22)
      setFont('normal', 8); setColor(15, 25, 45)
      const evLines = doc.splitTextToSize(
        form.evidence || 'AI-generated forensic certificate (Evidence Act §65-B compliant). Original media file archived in SatyaCheck Evidence Repository. Verification ID: ' + (form.verificationId || 'N/A'),
        CW - 8
      )
      evLines.slice(0, 4).forEach((line, i) => addText(line, M + 4, y + 6 + i * 5))
      y += 26

      // ── 6. Cyber Cell ────────────────────────────────────────
      if (y > 230) { doc.addPage(); y = 20 }
      y = section('6.  FORWARDED TO CYBER CELL', [
        ['Cyber Cell',      cyberCellInfo.name],
        ['Address',         cyberCellInfo.address],
        ['Helpline',        cyberCellInfo.phone],
        ['National Helpline','1930 (Cyber Crime Helpline)'],
      ], y)

      // ── Signature block ──────────────────────────────────────
      if (y > 235) { doc.addPage(); y = 20 }
      y += 4
      lineY(y, M, W - M, 200, 210, 225)
      y += 8

      setFont('bold', 8); setColor(13, 27, 62)
      addText('Complainant Signature', M, y)
      addText('Investigating Officer', W/2 - 10, y)
      addText('ECI Authorisation Seal', W - M, y, { align: 'right' })

      y += 14
      setFont('normal', 7); setColor(100, 110, 130)
      addText(form.complainantName, M, y)
      addText('_____________________', W/2 - 10, y)
      addText('SatyaCheck v3.0 · ECI', W - M, y, { align: 'right' })

      y += 5
      setFont('normal', 6.5); setColor(140, 150, 165)
      addText('Date: ' + new Date().toLocaleDateString('en-IN'), M, y)
      addText('Generated: ' + new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST', W - M, y, { align: 'right' })

      // ── Footer ───────────────────────────────────────────────
      const pages = doc.internal.getNumberOfPages()
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i)
        rect(0, 288, W, 9, 13, 27, 62, true)
        setFont('normal', 6.5); setColor(160, 175, 200)
        addText('ECI SatyaCheck · Deepfake Intelligence Platform · FIR No: ' + firNo + '  |  This document is Evidence Act §65-B Compliant', W/2, 293.5, { align: 'center' })
        setColor(100, 120, 160)
        addText('Page ' + i + ' of ' + pages, W - M, 293.5, { align: 'right' })
      }

      doc.save('SatyaCheck_FIR_' + firNo + '.pdf')
    } catch (err) {
      console.error('PDF generation failed:', err)
      alert('PDF generation failed. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleRouteToCyberCell = () => {
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  // ── Styles ───────────────────────────────────────────────────
  const S = {
    overlay: { position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
    modal:   { width: '100%', maxWidth: 760, maxHeight: '90vh', background: '#13161E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 28px 90px rgba(0,0,0,0.6)' },
    page:    { width: '100%', background: '#13161E', minHeight: '100vh', fontFamily: "'Plus Jakarta Sans',sans-serif", color: '#E8EAF0' },
    header:  { padding: '16px 20px', background: 'linear-gradient(135deg, #0D1B3E, #1A3A6B)', borderBottom: '2px solid #F5A623', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 },
    body:    { flex: 1, overflowY: 'auto', padding: '20px' },
    footer:  { padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.08)', background: '#0D1B3E', display: 'flex', gap: 10, flexShrink: 0 },
    field:   { marginBottom: 14 },
    label:   { fontSize: 11, fontWeight: 700, color: '#7A7F8E', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 5 },
    input:   { width: '100%', padding: '9px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#E8EAF0', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.15s' },
    section: { marginBottom: 20 },
    sHead:   { fontSize: 12, fontWeight: 800, color: '#F5A623', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12, paddingBottom: 6, borderBottom: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', gap: 7 },
    grid2:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    grid3:   { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 },
  }

  const FieldInput = ({ k, label, placeholder, type = 'text', full }) => (
    <div style={full ? S.field : {}}>
      <label style={S.label}>{label}</label>
      <input type={type} value={form[k]} onChange={e => update(k, e.target.value)}
        placeholder={placeholder || ''}
        style={S.input}
        onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.5)'}
        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
      />
    </div>
  )

  const FieldSelect = ({ k, label, options }) => (
    <div style={S.field}>
      <label style={S.label}>{label}</label>
      <select value={form[k]} onChange={e => update(k, e.target.value)}
        style={{ ...S.input, cursor: 'pointer' }}>
        {options.map(([v, l]) => <option key={v} value={v} style={{ background: '#13161E' }}>{l}</option>)}
      </select>
    </div>
  )

  const FieldTextarea = ({ k, label, rows = 4, placeholder }) => (
    <div style={S.field}>
      <label style={S.label}>{label}</label>
      <textarea value={form[k]} onChange={e => update(k, e.target.value)}
        rows={rows} placeholder={placeholder || ''}
        style={{ ...S.input, resize: 'vertical', minHeight: rows * 22 }}
        onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.5)'}
        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
      />
    </div>
  )

  // Step indicator
  const StepBar = () => (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '12px 20px', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
      {[['1','Complainant & Incident'],['2','Origin Tracing'],['3','Preview & Generate']].map(([n, l], i) => {
        const idx = parseInt(n), active = step === idx, done = step > idx
        return (
          <React.Fragment key={n}>
            {i > 0 && <div style={{ flex: 1, height: 1, background: done ? '#F5A623' : 'rgba(255,255,255,0.1)' }} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }} onClick={() => setStep(idx)}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, background: done ? '#F5A623' : active ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.06)', border: `1px solid ${done ? '#F5A623' : active ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.1)'}`, color: done ? '#0D1B3E' : active ? '#F5A623' : '#7A7F8E' }}>
                {done ? '✓' : n}
              </div>
              <span style={{ fontSize: 11, color: active ? '#E8EAF0' : '#7A7F8E', fontWeight: active ? 700 : 400, whiteSpace: 'nowrap' }}>{l}</span>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )

  const content = (
    <>
      {/* Header */}
      <div style={S.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={18} color="#F5A623" />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>FIR Generator</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>
              Auto Police FIR · IT Act 2000 · Evidence Act §65-B Compliant
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {caseData && (
            <span style={{ fontSize: 11, padding: '4px 10px', background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 20, color: '#F5A623', fontWeight: 700 }}>
              {caseData.id}
            </span>
          )}
          {onClose && (
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', color: '#7A7F8E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <StepBar />

      {/* Body */}
      <div style={S.body}>

        {/* STEP 1 — Complainant + Incident */}
        {step === 1 && (
          <>
            <div style={S.section}>
              <div style={S.sHead}><User size={13} /> Complainant Information</div>
              <div style={S.grid2}>
                <FieldInput k="complainantName"  label="Full Name *"        placeholder="e.g. Saniya Syed" />
                <FieldInput k="complainantDesig" label="Designation *"      placeholder="e.g. Chief Electoral Officer" />
              </div>
              <FieldInput k="complainantOrg" label="Organisation" placeholder="ECI SatyaCheck" full />
              <div style={S.grid2}>
                <FieldInput k="complainantPhone" label="Phone Number" placeholder="+91 98765 43210" type="tel" />
                <FieldInput k="complainantEmail" label="Email Address" placeholder="officer@eci.gov.in" type="email" />
              </div>
              <FieldInput k="complainantAddr" label="Office Address" placeholder="ECI SatyaCheck Command Centre, New Delhi" full />
            </div>

            <div style={S.section}>
              <div style={S.sHead}><AlertTriangle size={13} /> Incident Details</div>
              <div style={S.grid3}>
                <FieldSelect k="incidentType" label="Incident Type *" options={[
                  ['Deepfake Video','Deepfake Video'],['Voice Clone','Voice Clone'],
                  ['Image Forgery','Image Forgery'],['Fake Screenshot','Fake Screenshot'],
                  ['Misinformation','Misinformation'],['Account Compromise','Account Compromise'],
                ]} />
                <FieldSelect k="platform" label="Platform *" options={[
                  ['WhatsApp','WhatsApp'],['YouTube','YouTube'],['Facebook','Facebook'],
                  ['Instagram','Instagram'],['Telegram','Telegram'],['Twitter/X','Twitter/X'],['Other','Other'],
                ]} />
                <FieldSelect k="itActSection" label="IT Act Section" options={[
                  ['66D','§66D — Cheating by personation'],
                  ['66C','§66C — Identity theft'],
                  ['67', '§67 — Obscene content'],
                  ['153A','§153A IPC — Promoting enmity'],
                  ['171G','§171G IPC — False election statement'],
                  ['None','None identified'],
                ]} />
              </div>
              <div style={S.grid3}>
                <FieldInput k="constituency"    label="Constituency"    placeholder="e.g. Varanasi, UP" />
                <FieldSelect k="state" label="State" options={Object.keys(CYBER_CELLS).filter(k=>k!=='Default').map(s => [s,s])} />
                <FieldInput k="subjectName"     label="Subject / Person" placeholder="e.g. Narendra Modi" />
              </div>
              <div style={S.grid3}>
                <FieldInput k="incidentDate"    label="Date of Incident"    type="date" />
                <FieldInput k="detectionDate"   label="Date of Detection"   type="date" />
                <FieldInput k="verificationId"  label="Verification ID"     placeholder="VRF-XXXXXX" />
              </div>
              <FieldTextarea k="description" label="Description of Offence *" rows={4}
                placeholder="Describe the deepfake/misinformation incident in detail. Include how it was detected, where it was spreading, and its potential electoral impact..." />
            </div>

            {/* Cyber cell auto-suggestion */}
            {form.state && (
              <div style={{ padding: '12px 14px', background: 'rgba(26,58,107,0.2)', border: '1px solid rgba(26,58,107,0.4)', borderRadius: 10, marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#60A5FA', marginBottom: 6 }}>🏛️ Auto-Routed Cyber Cell for {form.state}</div>
                <div style={{ fontSize: 12, color: '#B8C8E8' }}>{cyberCellInfo.name}</div>
                <div style={{ fontSize: 11, color: '#7A7F8E' }}>{cyberCellInfo.address} · {cyberCellInfo.phone}</div>
              </div>
            )}
          </>
        )}

        {/* STEP 2 — Origin Tracing */}
        {step === 2 && (
          <>
            <div style={S.section}>
              <div style={S.sHead}><MapPin size={13} /> Digital Origin Tracing</div>
              <div style={{ padding: '12px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, marginBottom: 16, fontSize: 12, color: '#FDE68A', lineHeight: 1.6 }}>
                ℹ️ Origin tracing details help investigators identify the original creator. Fill in what is known — unknown fields can be marked for investigation.
              </div>
              <div style={S.grid2}>
                <FieldInput k="originPlatform" label="Original Upload Platform" placeholder="e.g. Telegram Channel" />
                <FieldInput k="originIP"       label="Source IP Address"        placeholder="e.g. 192.168.x.x or Unknown" />
              </div>
              <FieldInput k="originURL" label="Source URL / Link" placeholder="https://..." full />
              <div style={S.grid2}>
                <FieldInput k="suspectName"    label="Suspect Name (if known)"    placeholder="Unknown — For Investigation" />
                <FieldInput k="complainantPhone" label="Contact Phone" placeholder="+91 98765 43210" type="tel" />
              </div>
              <FieldTextarea k="suspectDetails" label="Suspect / Origin Details" rows={4}
                placeholder="Any known details about the origin — phone numbers, account usernames, geolocation data, forwarding chain, first appearance timestamp..." />
            </div>

            <div style={S.section}>
              <div style={S.sHead}><FileText size={13} /> Evidence on Record</div>
              <FieldTextarea k="evidence" label="Evidence Details" rows={4}
                placeholder="List all evidence: AI forensic certificate (§65-B), original media files, WhatsApp forward chain, screenshots, metadata reports, verification logs..." />
            </div>

            <div style={S.section}>
              <div style={S.sHead}><Building size={13} /> Forwarding Details</div>
              <div style={S.grid2}>
                <FieldInput k="cyberCell"     label="Cyber Cell Name"    placeholder={cyberCellInfo.name} />
                <FieldInput k="policeStation" label="Station Address"    placeholder={cyberCellInfo.address} />
              </div>
            </div>
          </>
        )}

        {/* STEP 3 — Preview */}
        {step === 3 && (
          <div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
              {/* Preview header */}
              <div style={{ background: 'linear-gradient(135deg, #0D1B3E, #1A3A6B)', padding: '14px 18px', borderBottom: '2px solid #F5A623', textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: '#F5A623', letterSpacing: '1px', fontWeight: 700, marginBottom: 3 }}>GOVERNMENT OF INDIA · MINISTRY OF LAW AND JUSTICE</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>FIRST INFORMATION REPORT</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Under Section 154 CrPC · IT Act 2000 §{form.itActSection}</div>
                <div style={{ height: 3, marginTop: 10, display: 'flex' }}>
                  {['#FF9933','#fff','#138808'].map(c => <div key={c} style={{ flex: 1, background: c }} />)}
                </div>
              </div>

              {/* Preview content */}
              <div style={{ padding: '16px 18px', fontSize: 12, lineHeight: 1.7 }}>
                {[
                  ['FIR No.',           'ECI-SC-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)],
                  ['Date',              new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })],
                  ['Complainant',       form.complainantName + (form.complainantDesig ? ', ' + form.complainantDesig : '')],
                  ['Organisation',      form.complainantOrg],
                  ['Incident Type',     form.incidentType],
                  ['Platform',          form.platform],
                  ['Constituency',      form.constituency || '—'],
                  ['State',             form.state],
                  ['Subject',           form.subjectName || '—'],
                  ['Detection Date',    form.detectionDate],
                  ['Verification ID',   form.verificationId || '—'],
                  ['Legal Section',     IT_ACT_SECTIONS[form.itActSection]?.title || '—'],
                  ['Forwarded To',      cyberCellInfo.name],
                  ['Cyber Cell Phone',  cyberCellInfo.phone],
                ].map(([k, v], i) => (
                  <div key={k} style={{ display: 'flex', gap: 12, padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ width: 140, color: '#7A7F8E', fontWeight: 600, flexShrink: 0, fontSize: 11 }}>{k}</span>
                    <span style={{ color: '#E8EAF0' }}>{v || '—'}</span>
                  </div>
                ))}
                {form.description && (
                  <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, borderLeft: '3px solid #F5A623' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#7A7F8E', marginBottom: 4 }}>DESCRIPTION</div>
                    <div style={{ fontSize: 12, color: '#B8C8E8', lineHeight: 1.65 }}>{form.description}</div>
                  </div>
                )}
              </div>

              {/* Legal compliance badge */}
              <div style={{ padding: '10px 18px', background: 'rgba(34,197,94,0.08)', borderTop: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={13} color="#22C55E" />
                <span style={{ fontSize: 11, color: '#86EFAC', fontWeight: 600 }}>Evidence Act §65-B Compliant · Admissible in Indian Court of Law</span>
              </div>
            </div>

            {/* Action notice */}
            {sent && (
              <div style={{ padding: '12px 14px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 10, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={14} color="#22C55E" />
                <span style={{ fontSize: 12, color: '#86EFAC', fontWeight: 600 }}>FIR routed to {cyberCellInfo.name} · Helpline: {cyberCellInfo.phone}</span>
              </div>
            )}

            <div style={{ padding: '12px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: 11, color: '#FDE68A', lineHeight: 1.6 }}>
              ⚖️ This FIR is auto-generated under <strong>IT Act 2000</strong> and is compliant with <strong>Evidence Act §65-B</strong>. Upon download, submit the PDF to the forwarded cyber cell. National Cyber Crime Helpline: <strong>1930</strong>.
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={S.footer}>
        {step > 1 && (
          <button onClick={() => setStep(s => s - 1)} style={{ padding: '9px 18px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, color: '#E8EAF0', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            ← Back
          </button>
        )}
        {step < 3 && (
          <button onClick={() => setStep(s => s + 1)} style={{ flex: 1, padding: '10px', background: 'linear-gradient(135deg, #1A3A6B, #0D2347)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            Next →
          </button>
        )}
        {step === 3 && (
          <>
            <button onClick={handleRouteToCyberCell} style={{ flex: 1, padding: '10px', background: 'rgba(26,58,107,0.4)', border: '1px solid rgba(26,58,107,0.6)', borderRadius: 8, color: '#93C5FD', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Send size={13} /> Route to Cyber Cell
            </button>
            <button onClick={generatePDF} disabled={generating} style={{ flex: 2, padding: '10px', background: generating ? '#6B7280' : 'linear-gradient(135deg, #F59E0B, #D97706)', border: 'none', borderRadius: 8, color: '#0D1B3E', fontSize: 13, fontWeight: 800, cursor: generating ? 'not-allowed' : 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
              {generating
                ? <><span style={{ width: 14, height: 14, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#0D1B3E', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Generating PDF…</>
                : <><Download size={14} /> Download FIR PDF</>
              }
            </button>
          </>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )

  // Standalone page
  if (standalone) {
    return (
      <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", color: '#E8EAF0' }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#E8EAF0', margin: '0 0 4px' }}>FIR Generator</h1>
          <p style={{ fontSize: 12, color: '#7A7F8E', margin: 0 }}>Auto-generate police FIR for deepfake/misinformation incidents · IT Act 2000 · Evidence Act §65-B</p>
        </div>
        <div style={{ background: '#1A1E2A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 600 }}>
          {content}
        </div>
      </div>
    )
  }

  // Modal (rendered in document.body portal so header/nav/footer never overlap it)
  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(2,6,23,0.75)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose?.()}>
      <div style={{ width: '100%', maxWidth: 780, maxHeight: '90vh', background: '#13161E', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 28px 90px rgba(0,0,0,0.65)', animation: 'bubbleIn 0.25s ease' }}>
        {content}
      </div>
      <style>{`@keyframes bubbleIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }`}</style>
    </div>,
    document.body
  )
}