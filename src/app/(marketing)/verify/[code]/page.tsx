'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Award, CheckCircle2, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { CourseService } from '@/services/course.service';

export default function VerifyCertificatePage() {
  const params = useParams();
  const code = String(params?.code || '').trim();

  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(false);
  const [cert, setCert] = useState<{
    certificateCode: string;
    recipientName: string;
    courseTitle: string;
    issuedAt: string;
  } | null>(null);

  useEffect(() => {
    if (!code) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    CourseService.verifyCertificatePublic(code)
      .then((res) => {
        if (cancelled) return;
        setValid(Boolean(res?.valid && res?.certificate));
        setCert(res?.certificate || null);
      })
      .catch(() => {
        if (cancelled) return;
        setValid(false);
        setCert(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className="min-h-[75vh] bg-[#FFFAF6] px-4 py-16 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-[32px] bg-white border border-[#F1E4E8] p-8 sm:p-10 shadow-sm text-center space-y-6">
        {loading ? (
          <div className="py-8 flex flex-col items-center gap-3 text-[#6E5B7A]">
            <Loader2 size={30} className="animate-spin text-[#C2456A]" />
            <p className="text-sm font-bold">Verifying certificate…</p>
          </div>
        ) : valid && cert ? (
          <>
            <div className="mx-auto h-16 w-16 rounded-full bg-[#EFFBF4] border-2 border-[#B7DEC9] text-[#1F6B4B] flex items-center justify-center">
              <ShieldCheck size={34} />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFFBF4] px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#1F6B4B] border border-[#CBE8DA]">
                <CheckCircle2 size={13} /> Verified Certificate
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#2E2240] pt-1">
                {cert.recipientName}
              </h1>
              <p className="text-sm font-medium text-[#5E4B6B]">
                successfully completed <strong>{cert.courseTitle}</strong> and passed The Bloom Challenge.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFAF6] border border-[#F1E4E8] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-[#8C7A97] text-[10px]">
                  Certificate ID
                </p>
                <p className="font-mono font-black text-[#C2456A] text-sm mt-1">
                  {cert.certificateCode}
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wider text-[#8C7A97] text-[10px]">
                  Issued On
                </p>
                <p className="font-black text-[#2E2240] text-sm mt-1">
                  {new Date(cert.issuedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#6E5B7A]">
              <Award size={15} className="text-[#C2456A]" />
              <span>Issued by Infano Care · Doctor-Reviewed Curriculum</span>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 border-2 border-rose-200 text-rose-600 flex items-center justify-center">
              <ShieldAlert size={34} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-black text-[#2E2240]">Certificate not found</h1>
              <p className="text-sm font-medium text-[#5E4B6B]">
                We couldn&apos;t verify a certificate with code{' '}
                <span className="font-mono font-bold text-[#2E2240]">{code || '(empty)'}</span>.
                Please double-check the link or certificate ID.
              </p>
            </div>
          </>
        )}

        <div className="pt-2">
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
