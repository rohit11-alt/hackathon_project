import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { 
  Keyboard, X, Search, LayoutDashboard, Radio, FileText, 
  FolderOpen, MessageSquare, Globe, Users, Moon, Sun, CornerDownLeft
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function ShortcutsModal({ isOpen, onClose, lang = 'EN' }) {
  const navigate = useNavigate()
  const { toggleTheme, isDark } = useTheme()

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is actively typing in an input, textarea, or contentEditable
      const target = e.target
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      if (e.key === 'Escape') {
        if (isOpen) {
          e.preventDefault()
          onClose()
        }
        return
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault()
        if (isOpen) onClose()
        else onClose(true) // toggle open
        return
      }

      if (e.key === '?' && !isInput && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        onClose(!isOpen)
        return
      }

      // Fast navigation numbers (when not typing in inputs)
      if (!isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === '1') { navigate('/'); if (isOpen) onClose(); }
        if (e.key === '2') { navigate('/dashboard'); if (isOpen) onClose(); }
        if (e.key === '3') { navigate('/live'); if (isOpen) onClose(); }
        if (e.key === '4') { navigate('/cases'); if (isOpen) onClose(); }
        if (e.key === '5') { navigate('/whatsapp'); if (isOpen) onClose(); }
        if (e.key === '6') { navigate('/viral'); if (isOpen) onClose(); }
        if (e.key === '7') { navigate('/registry'); if (isOpen) onClose(); }
      }

      // Toggle Theme: Alt + T or Ctrl + Shift + D
      if ((e.altKey && (e.key === 't' || e.key === 'T')) || ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'd' || e.key === 'D'))) {
        e.preventDefault()
        toggleTheme()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, navigate, toggleTheme])

  if (!isOpen) return null

  const isHi = lang === 'HI'

  const shortcuts = [
    {
      category: isHi ? 'पोर्टल नेविगेशन' : 'Portal Navigation',
      items: [
        { key: '1', desc: isHi ? 'सत्यापन पोर्टल' : 'Verify Media', to: '/' },
        { key: '2', desc: isHi ? 'ECI कमांड डैशबोर्ड' : 'ECI Dashboard', to: '/dashboard' },
        { key: '3', desc: isHi ? 'लाइव अलर्ट फ़ीड' : 'Live Feed', to: '/live' },
        { key: '4', desc: isHi ? 'केस प्रबंधन' : 'Case Management', to: '/cases' },
        { key: '5', desc: isHi ? 'व्हाट्सएप हेल्पलाइन' : 'WhatsApp Helpline', to: '/whatsapp' },
        { key: '6', desc: isHi ? 'वायरल स्प्रेड रडार' : 'Viral Spread Radar', to: '/viral' },
        { key: '7', desc: isHi ? 'कैंडिडेट रजिस्ट्री' : 'Candidate Registry', to: '/registry' },
      ]
    },
    {
      category: isHi ? 'सिस्टम क्रियाएँ' : 'System Actions',
      items: [
        { key: 'Ctrl + K', desc: isHi ? 'शॉर्टकट मेनू खोलें/बंद करें' : 'Toggle Shortcuts Help' },
        { key: 'Alt + T', desc: isHi ? 'डार्क/लाइट मोड टॉगल' : 'Toggle Dark / Light Theme' },
        { key: '?', desc: isHi ? 'त्वरित सहायता' : 'Quick Help Sheet' },
        { key: 'Esc', desc: isHi ? 'मॉडल या मेनू बंद करें' : 'Close Active Modal / Drawer' },
      ]
    }
  ]

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={() => onClose(false)}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl bg-white dark:bg-[#07111E] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 z-10 animate-slide-up text-slate-800 dark:text-slate-100 transition-colors">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B2545] dark:bg-[#133E72] text-[#FF671F] flex items-center justify-center">
              <Keyboard size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#0B2545] dark:text-white flex items-center gap-2">
                {isHi ? 'कीबोर्ड शॉर्टकट कमांड्स' : 'Keyboard Shortcuts & Quick Access'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isHi ? 'माउस के बिना तेज़ी से संचालित करें' : 'Fast power-user controls for election officers & analysts'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onClose(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Shortcuts list */}
        <div className="mt-4 space-y-5 max-h-[60vh] overflow-y-auto pr-1">
          {shortcuts.map((group, idx) => (
            <div key={idx} className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                {group.category}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    onClick={() => {
                      if (item.to) {
                        navigate(item.to)
                        onClose(false)
                      }
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 hover:border-amber-400/50 hover:bg-amber-50/20 transition-all ${
                      item.to ? 'cursor-pointer' : ''
                    }`}
                  >
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {item.desc}
                    </span>
                    <kbd className="px-2 py-0.5 text-[11px] font-mono font-bold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0B2545] dark:text-amber-400 shadow-xs">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer tip */}
        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold">Esc</kbd> anytime to dismiss</span>
          <span className="hidden sm:inline">SatyaCheck Pro Terminal · ECI</span>
        </div>
      </div>
    </div>,
    document.body
  )
}
