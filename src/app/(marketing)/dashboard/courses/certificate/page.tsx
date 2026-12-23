'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useActiveLearnerId, useLearnerCourseState } from '@/hooks/use-course';
import { CourseService, type CertificateStatusResponse } from '@/services/course.service';
import {
  CERTIFICATE_PROMISES,
  CERTIFICATE_THEMES,
  CertificateArtwork,
  type CertificateTheme,
} from '@/components/course/CertificateArtwork';

const CHAPTER_LABELS: Record<string, string> = {
  'checkin-ch1': 'World 1 Check-in',
  'checkin-ch2': 'World 2 Check-in',
  'checkin-ch3': 'World 3 Check-in',
  'checkin-ch4': 'World 4 Check-in',
};

export default function CourseCertificatePage() {
  const { user, learners } = useAuthStore();
  const activeLearnerId = useActiveLearnerId();
  const learnerId = activeLearnerId || learners?.[0]?.id || user?.learners?.[0]?.id;
  const { data: learnerState } = useLearnerCourseState(learnerId);

  const [status, setStatus] = useState<CertificateStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [theme, setTheme] = useState<CertificateTheme>('bloom');
  const [promise, setPromise] = useState<string>(CERTIFICATE_PROMISES[0]);
  const [claiming, setClaiming] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const certRef = useRef<HTMLDivElement>(null);
  const realPetals = learnerState?.learner?.petalsCount ?? 0;
  const realLessons = status?.progress?.completedLessonsCount ?? 0;
  const realBadges = Array.isArray((learnerState as any)?.earnedBadges)
    ? (learnerState as any).earnedBadges.length
    : status?.progress?.passedChapterCheckins?.length ?? 0;

  useEffect(() => {
    if (!learnerId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    CourseService.getCertificateStatus(learnerId)
      .then((res) => {
        if (cancelled) return;
        setStatus(res);
        setNameInput(res.certificate?.recipientName || res.defaultName || '');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not load certificate status.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [learnerId]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnerId) return;
    const trimmed = nameInput.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      toast.error('Please enter a name between 2 and 60 characters.');
      return;
    }

    setClaiming(true);
    try {
      const res = await CourseService.claimCertificate(learnerId, trimmed);
      setStatus((prev) =>
        prev
          ? { ...prev, claimed: true, certificate: res.certificate }
          : prev
      );
      toast.success('Congratulations! Your Certificate of Confidence is ready!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not generate certificate.');
    } finally {
      setClaiming(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!certRef.current || !status?.certificate) return;
    setDownloadingPdf(true);
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([
        import('html-to-image'),
        import('jspdf'),
      ]);

      // Wait for webfonts and static state to settle
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 120)));

      // Use browser-native SVG foreignObject rendering via html-to-image
      // (avoids html2canvas text-overlap & font-metric bugs with Tailwind v4)
      const imgData = await toPng(certRef.current, {
        width: 1600,
        height: 1131,
        canvasWidth: 2400,
        canvasHeight: 1697,
        pixelRatio: 1.5,
        cacheBust: true,
        style: {
          transform: 'none',
          margin: '0',
        },
      });

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);

      const safeName = status.certificate.recipientName
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'Learner';
      pdf.save(`${safeName}-HerNext-Certificate.pdf`);
      toast.success('PDF downloaded!');
    } catch {
      toast.error('Could not generate PDF. Try the Print button → Save as PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const verifyUrl =
    typeof window !== 'undefined' && status?.certificate
      ? `${window.location.origin}/verify/certificate/${status.certificate.certificateCode}`
      : status?.certificate
      ? `/verify/certificate/${status.certificate.certificateCode}`
      : '';

  const handleCopyVerifyLink = async () => {
    if (!verifyUrl) return;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      toast.success('Verification link copied!');
    } catch {
      toast.error('Could not copy link.');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 flex flex-col items-center justify-center gap-3 text-[#6E5B7A]">
        <Loader2 size={28} className="animate-spin text-[#C2456A]" />
        <p className="text-sm font-bold">Loading your certificate…</p>
      </div>
    );
  }

  if (!learnerId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <Award size={40} className="mx-auto text-[#C2456A]" />
        <h1 className="text-2xl font-black text-[#2E2240]">Set up a learner profile first</h1>
        <p className="text-sm text-[#6E5B7A]">
          Create your learner profile to track HerNext progress and earn your Certificate of Confidence.
        </p>
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] px-6 py-3 text-sm font-extrabold text-white"
        >
          Set up profile
        </Link>
      </div>
    );
  }

  if (error || !status) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <p className="text-sm font-bold text-rose-600">{error || 'Unable to load certificate.'}</p>
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white"
        >
          <ArrowLeft size={14} /> Back to course
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6">
      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 0; }
          body * { visibility: hidden; }
          .cert-print-area, .cert-print-area * { visibility: visible; }
          .cert-print-area {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: white;
            z-index: 99999;
          }
        }
      `}</style>

      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center gap-2 rounded-full bg-white border border-[#ECE1E6] px-4 py-2 text-xs font-extrabold text-[#3D2C4A] hover:bg-[#FFF5F7] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to HerNext Course</span>
        </Link>

        {status.claimed && status.certificate && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] hover:bg-[#a8365a] text-white px-5 py-2.5 text-xs font-extrabold shadow-md cursor-pointer disabled:opacity-70 transition-colors"
            >
              {downloadingPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              <span>{downloadingPdf ? 'Preparing PDF…' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#ECE1E6] hover:bg-slate-50 text-[#2E2240] px-4 py-2.5 text-xs font-extrabold cursor-pointer transition-colors"
            >
              <Printer size={14} />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={handleCopyVerifyLink}
              className="inline-flex items-center gap-2 rounded-full bg-[#EFFBF4] border border-[#CBE8DA] hover:bg-[#E1F5EB] text-[#1F6B4B] px-4 py-2.5 text-xs font-extrabold cursor-pointer transition-colors"
            >
              <Copy size={14} />
              <span>Copy Verify Link</span>
            </button>
          </div>
        )}
      </div>

      {/* State 1: Already Claimed → Show Certificate */}
      {status.claimed && status.certificate && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#EFFBF4] border border-[#CBE8DA] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2.5 text-[#1F6B4B]">
              <ShieldCheck size={20} className="shrink-0" />
              <p className="text-xs sm:text-sm font-bold">
                Verified Certificate ID:{' '}
                <span className="font-mono font-black">{status.certificate.certificateCode}</span>
              </p>
            </div>
            <Link
              href={`/verify/certificate/${status.certificate.certificateCode}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F6B4B] hover:underline"
            >
              <span>Public Verification Page</span>
              <ExternalLink size={13} />
            </Link>
          </div>

          <div className="rounded-2xl bg-white border border-[#ECE1E6] p-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7A97] mr-1">
                Theme
              </span>
              {(Object.keys(CERTIFICATE_THEMES) as CertificateTheme[]).map((key) => {
                const th = CERTIFICATE_THEMES[key];
                const active = theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold border cursor-pointer transition-all ${
                      active
                        ? 'border-[#C2456A] bg-[#FFF5F7] text-[#C2456A]'
                        : 'border-[#ECE1E6] bg-white text-[#5E4B6B] hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ background: th.swatch }}
                    />
                    {th.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7A97] mr-1">
                Promise
              </span>
              <select
                value={promise}
                onChange={(e) => setPromise(e.target.value)}
                aria-label="Choose her promise to herself"
                className="rounded-full border border-[#ECE1E6] bg-white px-3.5 py-1.5 text-xs font-bold text-[#2E2240] focus:outline-none focus:ring-2 focus:ring-[#C2456A]/25"
              >
                {CERTIFICATE_PROMISES.map((p) => (
                  <option key={p} value={p}>
                    “{p}”
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="cert-print-area">
            <CertificateArtwork
              ref={certRef}
              recipientName={status.certificate.recipientName}
              courseTitle={status.certificate.courseTitle}
              certificateCode={status.certificate.certificateCode}
              issuedAt={status.certificate.issuedAt}
              petals={realPetals}
              lessonsCount={realLessons}
              badgesCount={realBadges}
              theme={theme}
              promise={promise}
              motion={!downloadingPdf}
              verifyUrl={verifyUrl}
            />
          </div>
        </div>
      )}

      {/* State 2: Eligible but NOT Claimed Yet → One-time Name Confirmation */}
      {status.eligible && !status.claimed && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#FFF5F7] via-white to-[#EFFBF4] border border-[#F1D5DC] p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-start gap-3">
              <div className="h-11 w-11 rounded-2xl bg-[#FFD86B]/40 text-[#7A5A0C] flex items-center justify-center shrink-0">
                <Sparkles size={22} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#2E2240]">
                  You unlocked your Certificate of Confidence!
                </h1>
                <p className="text-sm font-medium text-[#5E4B6B] mt-1">
                  Confirm the exact name you would like printed on the certificate. For security and
                  authenticity, this name can only be set <strong>once</strong> before generating your
                  certificate ID.
                </p>
              </div>
            </div>

            <form onSubmit={handleClaim} className="flex flex-col sm:flex-row gap-3 pt-1">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={60}
                minLength={2}
                required
                placeholder="Name to print on certificate"
                aria-label="Name to print on certificate"
                className="flex-1 rounded-2xl border border-[#DEC9D0] bg-white px-4 py-3.5 text-base font-bold text-[#2E2240] focus:outline-none focus:ring-2 focus:ring-[#C2456A]/30"
              />
              <button
                type="submit"
                disabled={claiming}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C2456A] hover:bg-[#a8365a] text-white px-7 py-3.5 text-sm font-extrabold shadow-md cursor-pointer disabled:opacity-70 shrink-0 transition-colors"
              >
                {claiming ? <Loader2 size={16} className="animate-spin" /> : <Award size={16} />}
                <span>{claiming ? 'Generating…' : 'Confirm & Generate Certificate'}</span>
              </button>
            </form>
          </div>

          {/* Live Preview */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(Object.keys(CERTIFICATE_THEMES) as CertificateTheme[]).map((key) => {
                const th = CERTIFICATE_THEMES[key];
                const active = theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold border cursor-pointer transition-all ${
                      active
                        ? 'border-[#C2456A] bg-[#FFF5F7] text-[#C2456A]'
                        : 'border-[#ECE1E6] bg-white text-[#5E4B6B] hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ background: th.swatch }}
                    />
                    {th.label}
                  </button>
                );
              })}
            </div>
            <CertificateArtwork
              recipientName={nameInput.trim() || status.defaultName}
              courseTitle={status.courseTitle}
              certificateCode="INF-CERT-PREVIEW"
              issuedAt={new Date()}
              petals={realPetals}
              lessonsCount={realLessons}
              badgesCount={realBadges}
              theme={theme}
              promise={promise}
            />
          </div>
        </div>
      )}

      {/* State 3: Locked Progress Checklist */}
      {!status.eligible && !status.claimed && (
        <div className="rounded-3xl bg-white border border-[#ECE1E6] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-2xl bg-[#F5EDF1] text-[#8C7A97] flex items-center justify-center shrink-0">
              <Lock size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#2E2240]">Certificate of Confidence</h1>
              <p className="text-sm font-medium text-[#5E4B6B] mt-1">
                Pass all 4 chapter check-ins and The Bloom Challenge to unlock your personalized,
                downloadable PDF certificate.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(CHAPTER_LABELS).map(([id, label]) => {
              const done = status.progress.passedChapterCheckins.includes(id);
              return (
                <div
                  key={id}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 ${
                    done
                      ? 'bg-[#EFFBF4] border-[#CBE8DA] text-[#1F6B4B]'
                      : 'bg-slate-50 border-slate-200 text-[#5E4B6B]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {done ? <CheckCircle2 size={18} /> : <Lock size={16} className="opacity-60" />}
                    <span className="text-sm font-extrabold">{label}</span>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    {done ? 'Passed' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 ${
              status.progress.bloomChallengePassed
                ? 'bg-[#EFFBF4] border-[#CBE8DA] text-[#1F6B4B]'
                : status.progress.bloomChallengeUnlocked
                ? 'bg-[#FFF6DA] border-[#F0D58A] text-[#7A5A0C]'
                : 'bg-slate-50 border-slate-200 text-[#5E4B6B]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Award size={22} />
              <div>
                <p className="text-sm font-black">Final Milestone: The Bloom Challenge</p>
                <p className="text-xs font-medium opacity-85">
                  {status.progress.bloomChallengeUnlocked
                    ? 'Unlocked! Pass this 12-question challenge to earn your certificate.'
                    : 'Unlocks after you pass all 4 chapter check-ins.'}
                </p>
              </div>
            </div>

            {status.progress.bloomChallengeUnlocked ? (
              <Link
                href="/dashboard/courses/checkin/bloom-challenge"
                className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Start Challenge
              </Link>
            ) : (
              <Link
                href="/dashboard/courses"
                className="inline-flex items-center gap-2 rounded-full bg-[#2E2240] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Continue Course
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
