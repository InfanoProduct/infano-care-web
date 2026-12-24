'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Loader2, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { CourseService } from '@/services/course.service';

interface VerifiedCertificate {
  certificateCode: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: string;
}

export default function VerifyCertificateLookupPage() {
  const [certId, setCertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkedCode, setCheckedCode] = useState<string | null>(null);
  const [cert, setCert] = useState<VerifiedCertificate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = certId.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a Certificate ID.');
      return;
    }

    setLoading(true);
    setError(null);
    setCert(null);
    setCheckedCode(trimmed);

    try {
      const res = await CourseService.verifyCertificatePublic(trimmed);
      if (res?.valid && res?.certificate) {
        setCert(res.certificate);
      } else {
        setCert(null);
      }
    } catch {
      setCert(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCertId('');
    setCheckedCode(null);
    setCert(null);
    setError(null);
  };

  return (
    <div className="min-h-[75vh] bg-[#FFFAF6] px-4 py-16 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-[32px] bg-white border border-[#F1E4E8] p-8 sm:p-10 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-14 w-14 rounded-full bg-[#FFF5F7] border border-[#F1D5DC] text-[#C2456A] flex items-center justify-center">
            <Award size={28} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#2E2240]">
            Verify a Certificate
          </h1>
          <p className="text-sm font-medium text-[#5E4B6B]">
            Enter the Certificate ID printed on your Infano Care certificate to confirm its authenticity.
          </p>
        </div>

        {/* Certificate ID Input Form */}
        <form onSubmit={handleVerify} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7A97]"
              />
              <input
                type="text"
                value={certId}
                onChange={(e) => {
                  setCertId(e.target.value.toUpperCase());
                  if (error) setError(null);
                }}
                placeholder="e.g. INF-CERT-2026-5E442F"
                aria-label="Certificate ID"
                className="w-full rounded-full border border-[#DEC9D0] bg-[#FFFAF6] pl-11 pr-4 py-3.5 text-sm font-mono font-bold text-[#2E2240] placeholder:font-sans placeholder:font-medium placeholder:text-[#9A8AA3] focus:outline-none focus:ring-2 focus:ring-[#C2456A]/30"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C2456A] hover:bg-[#a8365a] text-white px-7 py-3.5 text-sm font-extrabold shadow-sm cursor-pointer disabled:opacity-70 shrink-0 transition-colors"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
              <span>{loading ? 'Verifying…' : 'Verify'}</span>
            </button>
          </div>
          {error && <p className="text-xs font-bold text-rose-600 px-2">{error}</p>}
        </form>

        {/* Verification Result */}
        {checkedCode && !loading && (
          cert ? (
            <div className="rounded-3xl bg-[#EFFBF4] border border-[#CBE8DA] p-6 text-center space-y-4 animate-in fade-in duration-200">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#1F6B4B] border border-[#CBE8DA]">
                <CheckCircle2 size={13} /> Verified Certificate
              </span>

              <div className="space-y-1">
                <h2 className="text-2xl font-black text-[#2E2240]">{cert.recipientName}</h2>
                <p className="text-sm font-medium text-[#3B735C]">
                  successfully completed <strong>{cert.courseTitle}</strong> and passed The Bloom Challenge.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#CBE8DA] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs">
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#8C7A97] text-[10px]">
                    Certificate ID
                  </p>
                  <p className="font-mono font-black text-[#C2456A] text-sm mt-0.5">
                    {cert.certificateCode}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#8C7A97] text-[10px]">
                    Issued On
                  </p>
                  <p className="font-black text-[#2E2240] text-sm mt-0.5">
                    {new Date(cert.issuedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6B4B]">
                  <Award size={14} /> Issued by Infano Care
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-bold text-[#5E4B6B] underline cursor-pointer"
                >
                  Verify another
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl bg-rose-50 border border-rose-200 p-6 text-center space-y-2 animate-in fade-in duration-200">
              <div className="mx-auto h-12 w-12 rounded-full bg-white border border-rose-200 text-rose-600 flex items-center justify-center">
                <ShieldAlert size={24} />
              </div>
              <h2 className="text-lg font-black text-[#2E2240]">Certificate not found</h2>
              <p className="text-xs font-medium text-[#5E4B6B]">
                No certificate matched ID{' '}
                <span className="font-mono font-bold text-[#2E2240]">{checkedCode}</span>. Please
                check the code and try again.
              </p>
            </div>
          )
        )}

        <div className="text-center pt-1">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#2E2240] hover:bg-[#3D2C4A] px-6 py-2.5 text-xs font-extrabold text-white transition-colors"
          >
            Visit Infano Care
          </Link>
        </div>
      </div>
    </div>
  );
}
