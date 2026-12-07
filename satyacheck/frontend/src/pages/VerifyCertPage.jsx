import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { ShieldCheck, ShieldAlert, Lock, FileText, Hash, Clock, ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react'
import api from '../utils/api'

export default function VerifyCertPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const sig = searchParams.get('sig') || ''

  const [loading, setLoading] = useState(true)
  const [record, setRecord] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    const verify = async () => {
      try {
        const qs = sig ? `?sig=${encodeURIComponent(sig)}` : ''
        const { data } = await api.get(`/detect/verify-cert/${encodeURIComponent(id)}${qs}`)
        if (mounted) setRecord(data)
      } catch (err) {
        if (mounted) {
          setError(err?.response?.data?.detail || 'Certificate record not found or backend unreachable.')
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    verify()
    return () => { mounted = false }
  }, [id, sig])

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2545] dark:text-amber-400 hover:underline">
          <ArrowLeft size={14} />
          <span>Back to SatyaCheck Verification Portal</span>
        </Link>
      </div>

      <div className="bg-white dark:bg-[#0D1B2E] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden">
        <div className="bg-[#0B2545] text-white px-6 py-5 border-b border-slate-700">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
            Election Commission of India · SatyaCheck
          </p>
          <h1 className="text-xl font-black mt-1">
            §65B / BSA §63 Cryptographic Certificate Verification
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Public tamper-evident verification of digitally signed forensic evidence records.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {loading ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-slate-200 border-t-[#0B2545] rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Validating HMAC-SHA256 Enclave Signature...
              </p>
            </div>
          ) : error ? (
            <div className="p-5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 flex items-start gap-3">
              <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={22} />
              <div>
                <h2 className="font-bold text-red-800 dark:text-red-300">Verification Failed</h2>
                <p className="text-sm text-red-700 dark:text-red-200 mt-1">{error}</p>
              </div>
            </div>
          ) : record ? (
            <div className="space-y-6">
              <div
                className={
                  record.verified
                    ? 'p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-500 flex items-center gap-4'
                    : 'p-5 rounded-xl bg-red-50 dark:bg-red-950/30 border-2 border-red-500 flex items-center gap-4'
                }
              >
                {record.verified ? (
                  <ShieldCheck size={36} className="text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert size={36} className="text-red-600 shrink-0" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className={record.verified ? 'text-lg font-black text-emerald-800 dark:text-emerald-300' : 'text-lg font-black text-red-800 dark:text-red-300'}>
                      {record.verified ? 'CRYPTOGRAPHICALLY VALID CERTIFICATE' : 'SIGNATURE MISMATCH — POSSIBLY TAMPERED'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {record.verified
                      ? 'The certificate ID, perceptual hash, verdict, and HMAC-SHA256 signature match the SatyaCheck forensic ledger.'
                      : 'The supplied signature does not match the authentic enclave record for this certificate ID.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                    <FileText size={13} /> Certificate / Verification ID
                  </div>
                  <p className="font-mono font-bold text-slate-900 dark:text-white mt-1 break-all">{record.id}</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                    <CheckCircle2 size={13} /> Forensic Verdict
                  </div>
                  <p className="font-black text-slate-900 dark:text-white mt-1">
                    {record.verdict} ({record.confidence}% confidence)
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                    <Hash size={13} /> Perceptual Hash (pHash)
                  </div>
                  <p className="font-mono text-xs text-slate-800 dark:text-slate-200 mt-1 break-all">
                    {record.perceptual_hash || 'N/A'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                    <Lock size={13} /> Enclave HMAC Signature
                  </div>
                  <p className="font-mono text-xs text-slate-800 dark:text-slate-200 mt-1 break-all">
                    {record.cert_signature}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 sm:col-span-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                    <Clock size={13} /> Media File & Timestamp
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 mt-1 font-medium">
                    {record.file_name || 'Analyzed Media'} · {record.created_at ? new Date(record.created_at).toLocaleString('en-IN') : 'Recorded'}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
