import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Shield, AlertCircle, ChevronRight, Lock, Mail, CheckCircle2, User, Key, Building2, Award, Sparkles, Sun, Moon } from 'lucide-react'
import { useAuth, ROLE_META } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const DEMO_CREDS = import.meta.env.DEV ? [
  { 
    role: 'admin',   
    name: 'Rohit Chowdhury',
    email: 'chowdhuryrohit1011@gmail.com', 
    password: 'Admin@123',   
    label: 'Chief Electoral Officer',
    badge: 'CEO / Admin',
    desc: 'National Command & Police FIR Generator'
  },
  { 
    role: 'analyst', 
    name: 'Rahul Verma',
    email: 'analyst@eci.gov.in',       
    password: 'Analyst@123', 
    label: 'Senior Forensic Analyst',
    badge: 'Lab Enclave',
    desc: 'Section 65B Dossier & Biometrics Audit'
  },
  { 
    role: 'viewer',  
    name: 'Souvik Saha',
    email: 'viewer@gmail.com',          
    password: 'Viewer@123',  
    label: 'Citizen / Observer',
    badge: 'Citizen Access',
    desc: 'Public Verification & Complaint Desk'
  },
] : []

// Ashoka Emblem SVG representation
function AshokaEmblem() {
  return (
    <svg viewBox="0 0 100 100" className="w-12 h-12 mx-auto flex-shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="#0B2545" stroke="#D97706" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="38" stroke="#D97706" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="50" cy="50" r="14" fill="#1E3A8A" stroke="#D97706" strokeWidth="2" />
      {Array.from({ length: 24 }).map((_, i) => {
        const rad = (i * 15 * Math.PI) / 180
        const x1 = 50 + 14 * Math.cos(rad)
        const y1 = 50 + 14 * Math.sin(rad)
        const x2 = 50 + 36 * Math.cos(rad)
        const y2 = 50 + 36 * Math.sin(rad)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F59E0B" strokeWidth="1.4" />
      })}
      <circle cx="50" cy="50" r="4.5" fill="#F59E0B" />
    </svg>
  )
}

export default function LoginPage({ lang = 'EN' }) {
  const { login }      = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate       = useNavigate()
  const [email, setEmail]       = useState('chowdhuryrohit1011@gmail.com')
  const [password, setPassword] = useState('Admin@123')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!email || !password) {
      setError(lang === 'EN' ? 'Please enter both email and password.' : 'कृपया ईमेल और पासवर्ड दोनों दर्ज करें।')
      return
    }
    setLoading(true)
    setError('')
    try {
      const user = await login(email, password)
      toast.success(lang === 'EN' ? `Welcome, ${user.name}` : `स्वागत है, ${user.name}`)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.')
      toast.error('Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (creds) => {
    setEmail(creds.email)
    setPassword(creds.password)
    setError('')
    toast.success(`Selected: ${creds.label}`)
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#07111E] bg-dot-matrix text-[#0F172A] dark:text-slate-100 flex flex-col font-sans antialiased relative transition-colors duration-200">
      
      {/* ── Top Subtle National Ribbon ── */}
      <div className="h-1 w-full flex flex-shrink-0">
        <div className="h-full w-1/3 bg-[#FF671F]" />
        <div className="h-full w-1/3 bg-[#FFFFFF]" />
        <div className="h-full w-1/3 bg-[#046A38]" />
      </div>

      {/* ── Minimalist Top Authority Bar ── */}
      <div className="py-2.5 px-6 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#07111E]/60 backdrop-blur-sm transition-colors">
        <div className="flex items-center space-x-2 text-xs font-semibold text-[#0B2545] dark:text-slate-200">
          <span>भारत निर्वाचन आयोग</span>
          <span className="text-slate-400">·</span>
          <span>Election Commission of India</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors btn-press"
            title="Toggle theme"
            aria-label="Toggle dark/light theme"
          >
            {isDark ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-[#0B2545]" />}
          </button>
          
          <div className="flex items-center space-x-1.5 text-[11px] text-[#046A38] dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
            <span>Security Enclave Active</span>
          </div>
        </div>
      </div>

      {/* ── Center Once UI Bento Login Container ── */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="w-full max-w-lg space-y-4">
          
          {/* Header Branding */}
          <div className="text-center space-y-2 pb-2">
            <AshokaEmblem />
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B2545] dark:text-white tracking-tight pt-1">
              Satya<span className="text-[#FF671F]">Check</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
              National Deepfake &amp; Media Authentication Gateway · ECI &amp; MeitY
            </p>
          </div>

          {/* Bento Login Card */}
          <div className="once-card shadow-once-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden relative">
            
            {/* Top Chip */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B2545] dark:text-white uppercase tracking-wider">
                <Lock size={15} className="text-[#FF671F] shrink-0" />
                <span>Sign In to Access Security Enclave</span>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                AUTH §43A
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Alert */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700 animate-slide-up">
                  <AlertCircle size={16} className="shrink-0 text-red-600 mt-0.5" />
                  <span className="font-semibold">{error}</span>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Official Email ID
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="officer@eci.gov.in"
                    className="once-input pl-10 py-2.5 text-xs sm:text-sm font-medium"
                    required
                  />
                  <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Authentication Passphrase
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Passphrase"
                    className="once-input pl-10 pr-10 py-2.5 text-xs sm:text-sm font-medium"
                    required
                  />
                  <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit Pill */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full once-btn-primary py-3 text-sm font-bold tracking-wide shadow-md"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block mr-2" />
                      <span>Verifying Security Enclave Session...</span>
                    </>
                  ) : (
                    <>
                      <span>Authenticate &amp; Enter Portal</span>
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Quick Demo Accounts Selection Card (dev only) */}
          {DEMO_CREDS.length > 0 && (
          <div className="once-card p-4 space-y-3 border-dashed border-slate-300 dark:border-slate-700">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <Key size={14} className="text-[#FF671F]" />
                <span>Demo Accounts (1-Click Fill for Judges)</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Click to test role</span>
            </div>

            <div className="space-y-2">
              {DEMO_CREDS.map((c) => {
                const isSelected = email === c.email
                return (
                  <button
                    key={c.role}
                    type="button"
                    onClick={() => fillDemo(c)}
                    className={clsx(
                      'w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between gap-3 hover-lift btn-press',
                      isSelected 
                        ? 'border-[#0B2545] dark:border-[#FF671F] bg-slate-50 dark:bg-slate-900/80 ring-2 ring-[#0B2545]/20 dark:ring-[#FF671F]/20 shadow-xs' 
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                    )}
                  >
                    <div className="truncate">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-[#0B2545] dark:text-white text-xs sm:text-sm">{c.name}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-[#0B2545] dark:bg-[#133E72] text-white rounded font-bold uppercase tracking-wider">
                          {c.badge}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{c.desc}</div>
                    </div>

                    <div className="shrink-0">
                      {isSelected ? (
                        <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <span className="text-xs font-bold text-[#FF671F] bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 px-2.5 py-1 rounded-full">
                          Select
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
          )}

          {/* Statutory Footer Citation */}
          <div className="text-center text-xs text-slate-500 font-medium">
            Section 65B Bharatiya Sakshya Adhiniyam 2023 · Information Technology Act 2000 (§43A)
          </div>

        </div>
      </div>
    </div>
  )
}