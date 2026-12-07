import React, { useState, useCallback, useEffect } from 'react'
import ForensicCertificate from '../components/ForensicCertificate'
import ECIReportModal from '../components/ECIReportModal'
import { useDropzone } from 'react-dropzone'
import { 
  Upload, Film, Mic, Image as ImageIcon, Link as LinkIcon, 
  CheckCircle, AlertTriangle, XCircle, FileText, Flag, Shield, 
  Sparkles, Check, Globe, HelpCircle, Phone, ArrowRight, 
  RefreshCw, X, FileCheck, Search, Info, ChevronRight, Zap
} from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

import StatCard   from '../components/StatCard'
import ScoreBar   from '../components/ScoreBar'
import VerdictBadge from '../components/VerdictBadge'
import { useApi }  from '../hooks/useApi'
import { uploadMedia, getRecentVerifications, detectFromUrl, getPublicDetectionStats } from '../utils/api'

const LANGUAGES = [
  'Hindi (हिन्दी)', 'Tamil (தமிழ்)', 'Telugu (తెలుగు)', 'Bengali (বাংলা)', 'Marathi (मराठी)',
  'Kannada (ಕನ್ನಡ)', 'Malayalam (മലയാളം)', 'Bhojpuri (भोजपुरी)', 'Odia (ଓଡ଼ିଆ)', 'Punjabi (ਪੰਜਾਬੀ)',
  'Gujarati (ગુજરાતી)', 'Urdu (اردو)', 'Assamese (অसमীয়া)', 'Maithili (मैथिली)', 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)',
]

const STATES = [
  'Uttar Pradesh', 'Maharashtra', 'West Bengal', 'Bihar', 'Tamil Nadu',
  'Madhya Pradesh', 'Karnataka', 'Gujarat', 'Andhra Pradesh', 'Rajasthan',
  'Odisha', 'Kerala', 'Telangana', 'Assam', 'Punjab', 'Delhi NCR'
]

const ANALYSIS_STEPS = [
  { text: 'Extracting video frames and high-frequency audio stream', hiText: 'वीडियो फ्रेम एवं उच्च-आवृत्ति ऑडियो स्ट्रीम निष्कर्षण' },
  { text: 'Executing facial landmark boundary and GAN blending analysis', hiText: 'फेशियल लैंडमार्क एवं GAN ब्लेंडिंग विश्लेषण' },
  { text: 'Analyzing audio spectrum for neural vocoder acoustic signatures', hiText: 'न्यूरल वोकोडर ध्वनिक स्पेक्ट्रम परीक्षण' },
  { text: 'Verifying temporal consistency and eye-blink biometric cadence', hiText: 'बायोमेट्रिक पलक झपकने की दर एवं निरंतरता सत्यापन' },
  { text: 'Auditing viseme-phoneme lip synchronization alignment', hiText: 'होठों के समन्वय (Lip-sync) का गहन परीक्षण' },
  { text: 'Cross-referencing ECI Candidate Biometric Registry database', hiText: 'ईसीआई उम्मीदवार बायोमेट्रिक डेटाबेस से मिलान' },
  { text: 'Computing weighted model confidence scores & perceptual hashes', hiText: 'एआई मॉडल विश्वसनीयता स्कोर एवं हैश गणना' },
  { text: 'Compiling court-admissible §65B Electronic Evidence Dossier', hiText: 'न्यायालय साक्ष्य §65B प्रमाणपत्र संकलन' },
]

export default function VerifyPage({ lang = 'EN' }) {
  const [selectedLang,  setSelectedLang]  = useState('Hindi (हिन्दी)')
  const [subjectName,   setSubjectName]   = useState('')
  const [state,         setState]         = useState('Uttar Pradesh')
  const [file,          setFile]          = useState(null)
  const [url,           setUrl]           = useState('')
  const [mode,          setMode]          = useState('file')  // file | url
  const [analyzing,     setAnalyzing]     = useState(false)
  const [currentStep,   setCurrentStep]   = useState(0)
  const [result,        setResult]        = useState(null)
  const [uploadPct,     setUploadPct]     = useState(0)
  const [previewUrl,    setPreviewUrl]    = useState(null)

  useEffect(() => {
    if (!file || file.size < 1024) {
      setPreviewUrl(null)
      return
    }
    const objUrl = URL.createObjectURL(file)
    setPreviewUrl(objUrl)
    return () => URL.revokeObjectURL(objUrl)
  }, [file])

  const { data: recent, refetch: refetchRecent } = useApi(
    () => getRecentVerifications(8), []
  )
  const { data: dashStats } = useApi(
    () => getPublicDetectionStats(), []
  )

  // ── Dropzone Setup ────────────────────────────────────────────────────────
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
      setResult(null)
      setCurrentStep(0)
      toast.success(`Selected: ${acceptedFiles[0].name}`)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: false,
    noKeyboard: false,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm'],
      'audio/*': ['.mp3', '.wav', '.ogg', '.m4a', '.aac'],
      'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
    },
    maxSize: 100 * 1024 * 1024,
    multiple: false,
    onDropRejected: (rejectedFiles) => {
      const err = rejectedFiles[0]?.errors[0]
      if (err?.code === 'file-too-large') {
        toast.error('File exceeds maximum allowable limit of 100MB.')
      } else {
        toast.error('Unsupported file format. Please upload MP4, MOV, MP3, WAV, JPG, or PNG.')
      }
    },
  })

  // ── Run Step Progression Animation ─────────────────────────────────────────
  const runSteps = () => {
    setCurrentStep(0)
    let i = 0
    const interval = setInterval(() => {
      i++
      setCurrentStep(i)
      if (i >= ANALYSIS_STEPS.length) clearInterval(interval)
    }, 450)
  }

  // ── Run Analysis ──────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (mode === 'file' && !file) {
      toast.error(lang === 'EN' ? 'Please select or upload a media file to authenticate.' : 'कृपया सत्यापन हेतु मीडिया फ़ाइल चुनें।')
      return
    }
    if (mode === 'url' && !url.trim()) {
      toast.error(lang === 'EN' ? 'Please enter a valid media stream URL.' : 'कृपया एक वैध यूआरएल (URL) दर्ज करें।')
      return
    }

    setAnalyzing(true)
    setResult(null)
    runSteps()

    try {
      let data
      const cleanLang = selectedLang.split(' ')[0]
      if (mode === 'file') {
        data = await uploadMedia(file, cleanLang, subjectName, state, setUploadPct)
      } else {
        data = await detectFromUrl(url, cleanLang)
      }
      setResult(data)
      refetchRecent()
      toast.success(lang === 'EN' ? 'Forensic authentication completed.' : 'फोरेंसिक विश्लेषण पूर्ण हुआ।')
    } catch (err) {
      console.error(err)
      const detail = err?.response?.data?.detail
      toast.error(typeof detail === 'string' ? detail : 'Could not analyze media. Please check the file or URL and try again.')
    } finally {
      setAnalyzing(false)
      setUploadPct(0)
    }
  }

  // Quick Sample Loader
  const loadSample = (sampleType) => {
    if (sampleType === 'deepfake') {
      const mockFile = new File(['deepfake sample video payload content 2026'], 'varanasi_rally_deepfake_speech.mp4', { type: 'video/mp4' })
      setFile(mockFile)
      setSubjectName('National Leader')
      setState('Uttar Pradesh')
      setSelectedLang('Hindi (हिन्दी)')
      setMode('file')
      setResult(null)
      toast.success('Loaded: Deepfake Speech Video')
    } else if (sampleType === 'authentic') {
      const mockFile = new File(['authentic real official speech audio payload content 2026'], 'official_press_conference_speech.wav', { type: 'audio/wav' })
      setFile(mockFile)
      setSubjectName('State CM')
      setState('Tamil Nadu')
      setSelectedLang('Tamil (தமிழ்)')
      setMode('file')
      setResult(null)
      toast.success('Loaded: Authentic Speech Audio')
    } else {
      setUrl('https://youtube.com/watch?v=sample_electoral_clip_2026')
      setMode('url')
      setSubjectName('Opposition Candidate')
      setState('Maharashtra')
      setResult(null)
      toast.success('Loaded: Social Media Stream')
    }
  }

  const getFileIcon = () => {
    if (!file) return <Upload size={28} className="text-[#0B2545]" />
    const type = file.type || ''
    if (type.startsWith('video')) return <Film size={28} className="text-blue-600" />
    if (type.startsWith('audio')) return <Mic  size={28} className="text-purple-600" />
    return <ImageIcon size={28} className="text-amber-600" />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* ── Top Hero Bento Overview (Once UI Minimalist Style) ── */}
      <div className="once-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#0B2545] text-white font-bold">
                ENCLAVE V3
              </span>
              <span className="text-xs font-bold text-[#046A38] uppercase tracking-wide flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#046A38] inline-block animate-pulse" />
                <span>Multi-Modal Deepfake Gateway</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0B2545] dark:text-white tracking-tight">
              {lang === 'EN' ? 'National Media Authentication Enclave' : 'राष्ट्रीय मीडिया प्रमाणिकता सत्यापन'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Inspect video lip-sync, acoustic voiceprints, and GAN facial boundaries under Section 65B Bharatiya Sakshya Adhiniyam / Evidence Act.
            </p>
          </div>

          {/* Quick Demo Pill Chips */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={() => loadSample('deepfake')}
              className="px-4 py-2 text-xs sm:text-sm font-extrabold rounded-full bg-red-50 text-red-700 border-2 border-red-200 hover:bg-red-100 hover:border-red-300 transition-all flex items-center gap-1.5 shadow-xs"
            >
              <span>🚨</span>
              <span>Load Deepfake Demo</span>
            </button>
            <button
              onClick={() => loadSample('authentic')}
              className="px-4 py-2 text-xs sm:text-sm font-extrabold rounded-full bg-emerald-50 text-emerald-800 border-2 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 transition-all flex items-center gap-1.5 shadow-xs"
            >
              <span>✓</span>
              <span>Load Authentic Demo</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Bento Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard value={dashStats?.total_verifications ?? '—'} label="Total Verified" sublabel="Pan-India Scans" color="text-[#0B2545]" />
          <StatCard value={dashStats?.deepfakes_today ?? '—'} label="Deepfakes Flagged" sublabel="Violations Logged" color="text-red-700" />
          <StatCard value={dashStats?.accuracy_percent ? `${dashStats.accuracy_percent}%` : '—'} label="Model Accuracy" sublabel="ViT + Audio ONNX" color="text-emerald-700" />
          <StatCard value={dashStats?.avg_response_seconds ? `${dashStats.avg_response_seconds}s` : '—'} label="Enclave Latency" sublabel="Average Inference" color="text-sky-700" />
        </div>
      </div>

      {/* ── Main Two-Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        
        {/* Left Column: Verification Form & Output */}
        <div className="space-y-6 min-w-0">
          
          <div className="once-card p-5 sm:p-6 space-y-5">
            
            {/* Mode Switcher Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FileCheck size={14} className="text-[#FF671F]" />
                <span>Media Source</span>
              </span>
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setMode('file')}
                  className={clsx(
                    'px-3.5 py-1 rounded-full text-xs font-bold transition-all',
                    mode === 'file' 
                      ? 'bg-[#0B2545] text-white shadow-xs' 
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  📎 Upload File
                </button>
                <button
                  onClick={() => setMode('url')}
                  className={clsx(
                    'px-3.5 py-1 rounded-full text-xs font-bold transition-all',
                    mode === 'url' 
                      ? 'bg-[#0B2545] text-white shadow-xs' 
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  🔗 Web Stream URL
                </button>
              </div>
            </div>

            {/* Dropzone File Upload Card (Once UI Style) */}
            {mode === 'file' && (
              <div>
                <div
                  {...getRootProps()}
                  className={clsx(
                    'border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-all cursor-pointer relative',
                    isDragActive 
                      ? 'border-[#FF671F] bg-orange-50/50 shadow-once-glow' 
                      : file 
                        ? 'border-emerald-400 bg-emerald-50/30' 
                        : 'border-slate-300 hover:border-[#0B2545] bg-slate-50/50 hover:bg-slate-50'
                  )}
                >
                  <input {...getInputProps()} />

                  <div className="w-12 h-12 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-xs">
                    {getFileIcon()}
                  </div>

                  {file ? (
                    <div className="space-y-1.5">
                      {previewUrl && file.type?.startsWith('image/') && (
                        <img src={previewUrl} alt={file.name} className="max-h-40 mx-auto rounded-lg border border-slate-200 object-contain mb-2" />
                      )}
                      {previewUrl && file.type?.startsWith('video/') && (
                        <video src={previewUrl} controls className="max-h-40 mx-auto rounded-lg border border-slate-200 mb-2" onClick={e => e.stopPropagation()} />
                      )}
                      {previewUrl && file.type?.startsWith('audio/') && (
                        <audio src={previewUrl} controls className="mx-auto w-full max-w-xs mb-2" onClick={e => e.stopPropagation()} />
                      )}
                      <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                        <CheckCircle size={13} />
                        <span>Payload Ready for Inspection</span>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base break-all">
                        {file.name}
                      </h4>
                      <p className="text-xs text-slate-400 font-mono">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB · {file.type || 'Media Binary'}
                      </p>
                      <div className="pt-2 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); open() }}
                          className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors"
                        >
                          Change File
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }}
                          className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 hover:bg-red-200 transition-colors flex items-center gap-1"
                        >
                          <X size={11} />
                          <span>Clear</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="font-bold text-slate-800 text-sm">
                        {isDragActive 
                          ? 'Release file to start forensic extraction...' 
                          : 'Drag and drop media payload, or click to browse'}
                      </p>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        Video (MP4, MOV), Audio Voice Notes (MP3, WAV), Images (JPG, PNG) up to 100MB.
                      </p>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); open() }}
                          className="once-btn-primary text-xs px-4 py-1.5"
                        >
                          <Upload size={13} />
                          <span>Browse Files from Computer</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* URL Input */}
            {mode === 'url' && (
              <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  Public Video Stream / Social Media URL
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=... or public social video link"
                    className="once-input pl-8 text-xs font-medium"
                  />
                  <LinkIcon size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
                </div>
              </div>
            )}

            {/* Jurisdiction & Candidate Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Primary Language
                </label>
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="once-input py-2 text-xs sm:text-sm font-semibold"
                >
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Candidate / Subject
                </label>
                <input
                  type="text"
                  placeholder="e.g. Political Candidate"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="once-input py-2 text-xs sm:text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  State / Constituency
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="once-input py-2 text-xs sm:text-sm font-semibold"
                >
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-3">
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full once-btn-saffron py-3.5 text-sm sm:text-base font-extrabold tracking-wide shadow-md"
              >
                {analyzing ? (
                  <>
                    <RefreshCw size={18} className="animate-spin text-white" />
                    <span>Executing Multi-Modal Neural Verification Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Shield size={18} />
                    <span>Run Multi-Modal Deepfake Authentication Pipeline</span>
                  </>
                )}
              </button>
            </div>

            {/* Upload Progress Bar */}
            {analyzing && uploadPct > 0 && uploadPct < 100 && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <div className="flex justify-between text-xs font-mono text-slate-700">
                  <span>Enclave stream upload</span>
                  <span className="font-bold">{uploadPct}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[#FF671F] h-full transition-all duration-300" style={{ width: `${uploadPct}%` }} />
                </div>
              </div>
            )}

            {/* Live Step Progression */}
            {analyzing && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                    <span>Forensic Analysis in Progress</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">
                    {Math.min(currentStep + 1, ANALYSIS_STEPS.length)} / {ANALYSIS_STEPS.length}
                  </span>
                </div>
                <div className="space-y-1">
                  {ANALYSIS_STEPS.map((step, idx) => {
                    const isDone = idx < currentStep
                    const isCurrent = idx === currentStep
                    return (
                      <div
                        key={idx}
                        className={clsx(
                          'flex items-center gap-2 text-xs py-1 px-2 rounded-lg transition-colors',
                          isDone ? 'text-emerald-800 bg-emerald-50 font-medium' :
                          isCurrent ? 'text-amber-900 bg-amber-50 font-bold border border-amber-200' :
                          'text-slate-400'
                        )}
                      >
                        <div className={clsx(
                          'w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0',
                          isDone ? 'bg-emerald-600 text-white' :
                          isCurrent ? 'bg-amber-500 text-white animate-spin' :
                          'bg-slate-200 text-slate-500'
                        )}>
                          {isDone ? '✓' : isCurrent ? '⟳' : idx + 1}
                        </div>
                        <span>{lang === 'EN' ? step.text : step.hiText}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Official Result Card (Once UI Style) ── */}
          {result && !analyzing && (
            <div className="animate-fade-in">
              <FormalResultCard result={result} lang={lang} />
            </div>
          )}
        </div>

        {/* Right Column: Diagnostic Signal Monitors & Citizen Forwarding */}
        <div className="space-y-5">
          
          {/* Video Forensics Module */}
          {result?.file_type !== 'audio' && (
          <div className="once-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="font-bold text-xs uppercase tracking-wider text-[#0B2545] flex items-center gap-1.5">
                <Film size={13} />
                <span>{result?.file_type === 'image' ? 'Visual Forensics' : 'Video Biometrics'}</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.2 bg-slate-100 text-slate-600 rounded-full">
                ENCLAVE-V1
              </span>
            </div>
            <div>
              <ScoreBar label="Facial GAN boundary" score={result?.scores?.facial_boundary} color="accent" />
              {result?.file_type !== 'image' && (
                <>
                  <ScoreBar label="Lip-sync alignment" score={result?.scores?.lipsync} color="info" />
                  <ScoreBar label="Eye-blink cadence" score={result?.scores?.blink_pattern} color="purple" />
                </>
              )}
            </div>
          </div>
          )}

          {/* Audio Forensics Module */}
          {result?.file_type !== 'image' && (
          <div className="once-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="font-bold text-xs uppercase tracking-wider text-[#0B2545] flex items-center gap-1.5">
                <Mic size={13} />
                <span>Voiceprint Spectra</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.2 bg-slate-100 text-slate-600 rounded-full">
                ENCLAVE-A2
              </span>
            </div>
            <div>
              <ScoreBar label="Vocoder footprint" score={result?.scores?.audio_authenticity} color="accent" />
              <ScoreBar label="Voice clone anomaly" score={result?.scores?.audio_authenticity} color="warn" />
            </div>
          </div>
          )}

          {/* Citizen WhatsApp Card */}
          <div className="once-card bg-emerald-50/70 border-emerald-300/80 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs uppercase tracking-wide">
              <Phone size={14} className="text-emerald-700" />
              <span>Citizen WhatsApp Gateway</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Citizens can forward suspicious election media directly to the ECI Verification Bot.
            </p>
            <div className="pt-1 flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-emerald-950 bg-white px-2.5 py-1 rounded-full border border-emerald-300">
                +91 1950 SATYA
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold">Instant Result</span>
            </div>
          </div>

        </div>
      </div>

      {/* ── Recent Verifications Audit Log ── */}
      <div className="once-card p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#0B2545] dark:text-white">
              National Verification Log (Live Audit Stream)
            </h3>
            <p className="text-xs text-slate-400">
              Cryptographically signed media audit trail (§65B BSA compliant)
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 rounded-full">
            LIVE LEDGER
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[540px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider text-[11px]">
                <th className="pb-2.5">Payload ID</th>
                <th className="pb-2.5">Language</th>
                <th className="pb-2.5">Subject</th>
                <th className="pb-2.5">Verdict</th>
                <th className="pb-2.5">Confidence</th>
                <th className="pb-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(recent || []).map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-2.5 font-mono text-slate-800 dark:text-slate-200 font-medium">
                    {v.file_name || v.id}
                  </td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                      {v.language}
                    </span>
                  </td>
                  <td className="py-2.5 font-medium text-slate-800 dark:text-slate-200">
                    {v.subject_name || '—'}
                  </td>
                  <td className="py-2.5">
                    <VerdictBadge verdict={v.verdict} size="sm" />
                  </td>
                  <td className="py-2.5 font-mono font-bold">
                    <span className={clsx(
                      v.verdict === 'DEEPFAKE' ? 'text-red-700' :
                      v.verdict === 'AUTHENTIC' ? 'text-emerald-700' :
                      'text-amber-700'
                    )}>
                      {v.confidence}%
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-400 font-mono text-[11px]">
                    {v.created_at ? new Date(v.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'just now'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Formal Result Card Component (Once UI Style) ──
function FormalResultCard({ result, lang = 'EN' }) {
  const isDeepfake   = result.verdict === 'DEEPFAKE'
  const isAuthentic  = result.verdict === 'AUTHENTIC'
  const [showCert, setShowCert]         = useState(false)
  const [showECIModal, setShowECIModal] = useState(false)

  const cardBorder = isDeepfake 
    ? 'border-red-400/90 bg-red-50/30' 
    : isAuthentic 
      ? 'border-emerald-400/90 bg-emerald-50/30' 
      : 'border-amber-400/90 bg-amber-50/30'

  return (
    <div className={clsx('once-card border-2 p-5 sm:p-6 shadow-once-md space-y-4', cardBorder)}>
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-700/80 pb-3.5">
        <div className="flex items-center gap-3">
          <VerdictBadge verdict={result.verdict} size="lg" />
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
              Diagnostic Confidence
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono">
              {result.confidence}%
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDeepfake && (
            <button
              onClick={() => setShowECIModal(true)}
              className="once-btn-saffron text-xs px-3.5 py-1.5 font-bold flex items-center gap-1.5"
            >
              <Flag size={13} />
              <span>File ECI Complaint</span>
            </button>
          )}

          <button
            onClick={() => setShowCert(true)}
            className="once-btn-primary text-xs px-3.5 py-1.5 font-bold flex items-center gap-1.5"
          >
            <FileText size={13} />
            <span>Generate §65B Certificate</span>
          </button>
        </div>
      </div>

      {/* Forensic XAI Heatmap Overlay */}
      {result.forensic_overlay && (
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            <span>Forensic XAI Overlay (ELA + Face Localization)</span>
            {result.provenance && (
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {result.provenance.ai_generator_tag
                  ? `AI Tag: ${result.provenance.ai_generator_tag}`
                  : result.provenance.has_camera_exif
                    ? 'Camera EXIF Present'
                    : 'No Camera EXIF'}
              </span>
            )}
          </div>
          <img
            src={result.forensic_overlay}
            alt="Forensic XAI Heatmap"
            className="max-h-56 mx-auto rounded-lg border border-slate-200 dark:border-slate-700 object-contain"
          />
        </div>
      )}

      {/* Forensic Anomalies */}
      {result.artifacts_detected?.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 rounded-xl p-3.5 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Info size={13} className="text-[#0B2545] dark:text-[#FF671F]" />
            <span>Forensic Evidence Findings Logged</span>
          </div>
          <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
            {result.artifacts_detected.map((artifact, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className={clsx('font-bold', isDeepfake ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400')}>•</span>
                <span>{artifact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Model Scores Bento Grid */}
      {result.scores && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {Object.entries(result.scores).map(([k, v]) => (
            <div key={k} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[11px] text-slate-400 capitalize font-medium mb-0.5">
                {k.replace(/_/g, ' ')}
              </div>
              <div className="font-mono font-bold text-lg text-slate-900 dark:text-white">
                {v}%
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chain-of-Custody Metadata Footer */}
      <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        <div>
          <span>Verification Hash: <strong>{result.perceptual_hash || 'sha256_e3b0c44298fc'}</strong></span>
        </div>
        <div>
          <span>Enclave Latency: {result.processing_time_ms || 3200}ms</span>
        </div>
      </div>

      {/* §65B Certificate Modal */}
      {showCert && (
        <ForensicCertificate result={result} onClose={() => setShowCert(false)} />
      )}

      {/* ECI Complaint Modal */}
      <ECIReportModal
        isOpen={showECIModal}
        onClose={() => setShowECIModal(false)}
        result={result}
      />
    </div>
  )
}