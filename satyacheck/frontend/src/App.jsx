import React, { useState } from 'react'
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import { 
  Search, LayoutDashboard, MessageSquare, Globe, Users, Shield, 
  Radio, FileText, Phone, Lock, ExternalLink, Award, CheckCircle, 
  FolderOpen, LogIn, LogOut, AlertTriangle, HelpCircle, Eye, Sparkles, 
  ChevronRight, Sun, Moon, Keyboard, Menu
} from 'lucide-react'
import clsx from 'clsx'

import VerifyPage        from './pages/VerifyPage'
const DashboardPage      = React.lazy(() => import('./pages/DashboardPage'))
const WhatsAppPage       = React.lazy(() => import('./pages/WhatsAppPage'))
const ViralPage          = React.lazy(() => import('./pages/ViralPage'))
const RegistryPage       = React.lazy(() => import('./pages/RegistryPage'))
const LiveFeedPage       = React.lazy(() => import('./pages/LiveFeedPage'))
const CaseManagement     = React.lazy(() => import('./pages/CaseManagement'))
const FIRGenerator       = React.lazy(() => import('./pages/FIRGenerator'))
const VerifyCertPage     = React.lazy(() => import('./pages/VerifyCertPage'))
import LoginPage         from './pages/LoginPage'
import SatyaBot          from './components/SatyaBot'
import { useAuth }       from './context/AuthContext'
import { useTheme }      from './context/ThemeContext'
import ScrollProgressBar from './components/ScrollProgressBar'
import CookieBanner      from './components/CookieBanner'
import ShortcutsModal    from './components/ShortcutsModal'
import MobileMenu        from './components/MobileMenu'
import { DashboardSkeleton } from './components/LoadingSkeleton'

// Ashoka Emblem SVG representation
function AshokaEmblem() {
  return (
    <svg viewBox="0 0 100 100" className="w-10 h-10 flex-shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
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

const NAV_ITEMS = [
  { to: '/',          icon: Search,          label: 'Verify',           hiLabel: 'सत्यापन' },
  { to: '/dashboard', icon: LayoutDashboard, label: 'ECI Command',      hiLabel: 'डैशबोर्ड' },
  { to: '/live',      icon: Radio,           label: 'Live Feed',        hiLabel: 'लाइव अलर्ट',   badge: 'LIVE' },
  { to: '/cases',     icon: FolderOpen,      label: 'Cases',            hiLabel: 'केस' },
  { to: '/whatsapp',  icon: MessageSquare,   label: 'Helpline',         hiLabel: 'हेल्पलाइन' },
  { to: '/viral',     icon: Globe,           label: 'Spread Radar',     hiLabel: 'वायरल रडार' },
  { to: '/registry',  icon: Users,           label: 'Registry',         hiLabel: 'रजिस्ट्री' },
]

export default function App() {
  const [lang, setLang] = useState('EN')
  const [textSize, setTextSize] = useState('md')
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, loading, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const location = useLocation()

  // 1. If checking session state, show official loader
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#07111E] bg-dot-matrix flex flex-col items-center justify-center p-6 text-center transition-colors">
        <AshokaEmblem />
        <div className="mt-4 w-7 h-7 border-2 border-slate-200 dark:border-slate-700 border-t-[#0B2545] dark:border-t-[#FF671F] rounded-full animate-spin" />
        <p className="mt-3 text-xs font-bold text-[#0B2545] dark:text-slate-300 uppercase tracking-wider font-mono">
          Verifying Security Enclave Session...
        </p>
      </div>
    )
  }

  // 2. Public citizen routes ('/', '/whatsapp', '/login') are accessible without login;
  // officer routes require authentication.
  const publicPaths = ['/', '/whatsapp', '/login']
  const isPublicRoute = publicPaths.includes(location.pathname) || location.pathname.startsWith('/verify-cert/')
  if (!user && !isPublicRoute) {
    return <LoginPage lang={lang} />
  }

  return (
    <div className={clsx(
      'min-h-screen overflow-x-hidden bg-[#F8FAFC] dark:bg-[#07111E] bg-dot-matrix text-[#0F172A] dark:text-slate-100 flex flex-col font-sans antialiased relative selection:bg-[#0B2545] dark:selection:bg-[#FF671F] selection:text-white transition-colors duration-200',
      textSize === 'sm' && 'text-[13px]',
      textSize === 'lg' && 'text-[16px]'
    )}>
      
      {/* ── Scroll Progress Bar ── */}
      <ScrollProgressBar />

      {/* ── Top Subtle National Ribbon ── */}
      <div className="h-1 w-full flex flex-shrink-0">
        <div className="h-full w-1/3 bg-[#FF671F]" />
        <div className="h-full w-1/3 bg-[#FFFFFF]" />
        <div className="h-full w-1/3 bg-[#046A38]" />
      </div>

      {/* ── Official GIGW Accessibility Bar (Minimalist) ── */}
      <div className="bg-[#0B2545] dark:bg-[#07192E] text-slate-300 text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-6 border-b border-[#133E72] dark:border-slate-800 w-full max-w-full overflow-hidden">
        <div className="container mx-auto flex items-center justify-between gap-2 min-w-0">
          {/* Identity */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 min-w-0 truncate">
            <span className="font-bold text-white tracking-wide shrink-0">भारत सरकार</span>
            <span className="text-slate-500 hidden xs:inline">|</span>
            <span className="text-slate-300 truncate hidden sm:inline">GOVERNMENT OF INDIA</span>
            <span className="text-slate-300 truncate sm:hidden">GOV. OF INDIA</span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-amber-300 font-semibold">Election Commission of India (ECI)</span>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-1">
              <span className="text-slate-400 mr-1">Text:</span>
              <button 
                onClick={() => setTextSize('sm')} 
                className={clsx('px-1.5 py-0.2 rounded border border-slate-600 hover:bg-slate-700 font-mono text-[10px] btn-press', textSize === 'sm' && 'bg-[#FF671F] text-white font-bold border-[#FF671F]')}
              >
                A-
              </button>
              <button 
                onClick={() => setTextSize('md')} 
                className={clsx('px-1.5 py-0.2 rounded border border-slate-600 hover:bg-slate-700 font-mono text-[10px] btn-press', textSize === 'md' && 'bg-[#FF671F] text-white font-bold border-[#FF671F]')}
              >
                A
              </button>
              <button 
                onClick={() => setTextSize('lg')} 
                className={clsx('px-1.5 py-0.2 rounded border border-slate-600 hover:bg-slate-700 font-mono text-[10px] btn-press', textSize === 'lg' && 'bg-[#FF671F] text-white font-bold border-[#FF671F]')}
              >
                A+
              </button>
            </div>

            <span className="text-slate-600 hidden sm:inline">|</span>

            {/* Language Switch */}
            <button
              onClick={() => setLang(l => l === 'EN' ? 'HI' : 'EN')}
              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center gap-1 transition-colors text-[10px] btn-press"
            >
              <Globe size={10} className="text-amber-400" />
              <span>{lang === 'EN' ? 'हिन्दी' : 'English'}</span>
            </button>

            <span className="text-slate-600 hidden sm:inline">|</span>

            {/* Keyboard Shortcuts Quick Trigger */}
            <button
              onClick={() => setShortcutsOpen(true)}
              className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors text-[10px]"
              title="Keyboard Shortcuts (Press Ctrl+K or ?)"
            >
              <Keyboard size={11} className="text-amber-400" />
              <span>Shortcuts</span>
              <kbd className="px-1 text-[9px] font-mono bg-black/30 rounded border border-white/20 text-amber-200">⌘K</kbd>
            </button>

            <span className="text-slate-600 hidden sm:inline">|</span>

            <a href="tel:1950" className="text-amber-300 hover:text-white font-semibold flex items-center gap-1 text-[10px]">
              <Phone size={10} />
              <span>1950</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── Main Masthead Header (Once UI Minimalist Style) ── */}
      <header className="bg-white/80 dark:bg-[#07111E]/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 py-3 px-4 sm:px-6 sticky top-0 z-[25] transition-all">
        <div className="container mx-auto flex items-center justify-between gap-3">
          
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center space-x-3 group text-left hover-scale">
            <AshokaEmblem />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg sm:text-xl font-black text-[#0B2545] dark:text-white tracking-tight">
                  Satya<span className="text-[#FF671F]">Check</span>
                </h1>
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-[#0B2545] dark:bg-[#133E72] text-white rounded font-bold">
                  GOV.IN
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                National Deepfake & Media Authentication Gateway · ECI & MeitY
              </p>
            </div>
          </Link>

          {/* User Profile Pill, Dark Mode Toggle, Shortcuts & Mobile Hamburger */}
          <div className="flex items-center space-x-2">
            
            {/* Dark Mode Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:text-[#0B2545] dark:hover:text-white bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all btn-press"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode (Alt+T)' : 'Switch to dark mode (Alt+T)'}
            >
              {isDark ? (
                <Sun size={17} className="text-amber-400 animate-fade-in" />
              ) : (
                <Moon size={17} className="text-[#0B2545] animate-fade-in" />
              )}
            </button>

            {/* Keyboard Shortcuts Trigger Button */}
            <button
              onClick={() => setShortcutsOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all btn-press"
              title="Keyboard Shortcuts (Press ? or Ctrl+K)"
            >
              <Keyboard size={14} className="text-[#FF671F]" />
              <kbd className="px-1.5 py-0.2 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                ?
              </kbd>
            </button>

            {/* User Profile Pill / Sign In */}
            {user ? (
              <div className="hidden sm:flex items-center space-x-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 pl-2 pr-2.5 py-1 rounded-full text-xs shadow-xs">
                <div className="w-6 h-6 rounded-full bg-[#0B2545] dark:bg-[#133E72] text-white font-bold text-xs flex items-center justify-center">
                  {user?.avatar || (user?.name ? user.name.slice(0, 2).toUpperCase() : 'U')}
                </div>
                <span className="font-extrabold text-[#0B2545] dark:text-slate-100 text-xs sm:text-sm max-w-[120px] truncate">
                  {user?.name ? user.name.split(' ')[0] : 'Officer'}
                </span>
                <span className="text-[10px] px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-300 rounded-full font-bold uppercase tracking-wider">
                  {user?.role || 'ADMIN'}
                </span>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-1 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors ml-0.5"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B2545] text-white text-xs font-bold hover:bg-[#133E72] transition-colors shadow-xs"
              >
                <LogIn size={13} />
                <span>Officer Sign In</span>
              </Link>
            )}

            {/* Mobile Hamburger Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors btn-press"
              aria-label="Open mobile menu"
            >
              <Menu size={20} />
            </button>

          </div>
        </div>
      </header>

      {/* ── Once UI Floating Minimalist Pill Navigation (Desktop & Tablet) ── */}
      <div className="sticky top-[58px] z-[20] hidden md:flex justify-center py-2.5 px-4 pointer-events-none">
        <nav className="once-pill-nav pointer-events-auto max-w-full overflow-x-auto no-scrollbar shadow-once-md bg-white/95 dark:bg-[#0B1728]/95 dark:border-slate-800">
          <div className="flex items-center space-x-1">
            {NAV_ITEMS.map(({ to, icon: Icon, label, hiLabel, badge }) => {
              const isActive = location.pathname === to
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={clsx(
                    'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-[13px] font-bold rounded-full whitespace-nowrap transition-all duration-200 hover-lift',
                    isActive
                      ? 'bg-[#0B2545] dark:bg-[#133E72] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  <Icon size={15} className={clsx(isActive ? 'text-[#FF671F]' : 'text-slate-400 dark:text-slate-400')} />
                  <span>{lang === 'EN' ? label : hiLabel}</span>
                  {badge && (
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-ping inline-block ml-0.5" />
                  )}
                </NavLink>
              )
            })}
          </div>
        </nav>
      </div>

      {/* ── Main Portal Content Area ── */}
      <main className="flex-1 pb-12 w-full max-w-full overflow-x-hidden">
        <div className="container mx-auto px-3 sm:px-6 pt-2 max-w-full">
          <React.Suspense fallback={<DashboardSkeleton />}>
            <Routes>
              <Route path="/"          element={<VerifyPage lang={lang} />}         />
              <Route path="/dashboard" element={<DashboardPage lang={lang} />}      />
              <Route path="/live"      element={<LiveFeedPage lang={lang} />}       />
              <Route path="/cases"     element={<CaseManagement lang={lang} />}     />
              <Route path="/fir"       element={<FIRGenerator standalone lang={lang} />} />
              <Route path="/whatsapp"  element={<WhatsAppPage lang={lang} />}       />
              <Route path="/viral"     element={<ViralPage lang={lang} />}          />
              <Route path="/registry"  element={<RegistryPage lang={lang} />}       />
              <Route path="/verify-cert/:id" element={<VerifyCertPage />}           />
              <Route path="/login"     element={<LoginPage lang={lang} />}          />
              <Route path="*"          element={<VerifyPage lang={lang} />}         />
            </Routes>
          </React.Suspense>
        </div>
      </main>

      {/* Floating SatyaBot Assistant */}
      <SatyaBot lang={lang} />

      {/* ── Mobile Menu Slide-Over Drawer ── */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navItems={NAV_ITEMS}
        lang={lang}
        setLang={setLang}
        textSize={textSize}
        setTextSize={setTextSize}
        user={user}
        logout={logout}
      />

      {/* ── Keyboard Shortcuts Modal ── */}
      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={(val) => setShortcutsOpen(typeof val === 'boolean' ? val : false)}
        lang={lang}
      />

      {/* ── DPDP Act 2023 Compliant Cookie Banner ── */}
      <CookieBanner lang={lang} />

      {/* ── Once UI Minimalist Statutory Footer ── */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#07111E]/70 backdrop-blur-sm mt-auto py-6 text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="container mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <AshokaEmblem />
            <div>
              <div className="font-bold text-[#0B2545] dark:text-white text-xs">Election Commission of India</div>
              <div className="text-[11px] text-slate-400">Section 65B Electronic Evidence & Deepfake Containment Cell</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono">
            <span>© 2026 ECI · NIC</span>
            <span>·</span>
            <a href="https://eci.gov.in" target="_blank" rel="noreferrer" className="hover:text-slate-700 dark:hover:text-slate-200">eci.gov.in</a>
            <span>·</span>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="hover:text-slate-700 dark:hover:text-slate-200">cybercrime.gov.in</a>
            <span>·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">GIGW 3.0 Certified</span>
          </div>
        </div>
      </footer>
    </div>
  )
}