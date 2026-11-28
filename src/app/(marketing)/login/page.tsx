'use client';

import React, { useState, useEffect, useRef, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { AuthService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth-store';
import { hasActiveCourseEnrollment, ParentSpaceService } from '@/services/parent-space.service';
import { Loader2, ArrowLeft, Shield, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth, isAuthenticated, user } = useAuthStore();

  const [countryCode, setCountryCode] = useState<'+91' | '+1' | '+44'>('+91');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const otpInputRef = useRef<HTMLInputElement>(null);
  const redirectCheckStarted = useRef(false);

  const rawRedirect = searchParams.get('redirect') || '';
  const safeRedirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '';

  const routeSignedInUser = useCallback(async (
    account: {
      role?: string;
      onboardingCompletedAt?: string | null;
      isOnboardingCompleted?: boolean;
      learners?: unknown[];
    }
  ) => {
    if (account.role === 'SCHOOL_COORDINATOR') {
      router.replace('/schools/dashboard');
      return;
    }
    if (account.role === 'OPS_MANAGER' || account.role === 'ADMIN') {
      router.replace('/admin/schools');
      return;
    }

    if (safeRedirect) {
      router.replace(safeRedirect);
      return;
    }

    try {
      const summary = await ParentSpaceService.getOrdersSummary();
      const hasDigitalOrder = Boolean(
        summary?.orders?.some(
          (o: any) =>
            o.paymentStatus === 'COMPLETED' &&
            (o.hasPhysicalItems === false ||
              o.items?.some((it: any) => {
                const fmt = it.product?.format;
                return fmt === 'DIGITAL' || fmt === 'HYBRID';
              }))
        )
      );

      if (!hasActiveCourseEnrollment(summary) && !hasDigitalOrder) {
        router.replace('/dashboard');
        return;
      }

      const hasLearners = Boolean(account.learners && account.learners.length > 0);
      if ((!account.isOnboardingCompleted && !account.onboardingCompletedAt) || !hasLearners) {
        router.replace('/onboarding');
      } else {
        router.replace('/dashboard/picker');
      }
    } catch (error) {
      console.error('Unable to check course access after login:', error);
      toast.error('We couldn’t check your access. You can continue to your dashboard.');
      router.replace('/dashboard');
    }
  }, [router, safeRedirect]);

  // Route signed-in accounts according to course access, not just profile setup status.
  useEffect(() => {
    if (isAuthenticated && user && !redirectCheckStarted.current) {
      redirectCheckStarted.current = true;
      void routeSignedInUser(user);
    }
  }, [isAuthenticated, user, routeSignedInUser]);

  // Resend OTP countdown
  useEffect(() => {
    if (step !== 'OTP') return;
    setResendTimer(30);
    setCanResend(false);

    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  // Focus OTP input when step changes to OTP
  useEffect(() => {
    if (step === 'OTP') {
      setTimeout(() => otpInputRef.current?.focus(), 150);
    }
  }, [step]);

  const minDigits = 10;
  const maxDigits = countryCode === '+44' ? 11 : 10;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, maxDigits);
    setPhone(raw);
    setError('');
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLoading) return;
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    setOtp(raw);
    setError('');

    // Auto-verify if 4 digits entered
    if (raw.length === 4) {
      handleVerifyOtp(undefined, raw);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phone.length < minDigits) {
      setError(`Please enter a valid ${minDigits}-digit mobile number.`);
      return;
    }
    if (countryCode === '+91' && !/^[6-9]\d{9}$/.test(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const fullPhone = `${countryCode}${phone}`;
      await AuthService.sendOtp(fullPhone);
      setStep('OTP');
      setOtp('');
      toast.success('Verification code sent!');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent, customOtp?: string) => {
    if (e) e.preventDefault();
    if (isLoading) return;
    const code = customOtp || otp;
    if (code.length !== 4) {
      setError('Please enter the complete 4-digit code.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const fullPhone = `${countryCode}${phone}`;
      const res: any = await AuthService.verifyOtp(fullPhone, code);

      if (res && res.accessToken) {
        redirectCheckStarted.current = true;
        setAuth(res.accessToken, res.refreshToken, {
          id: res.userId,
          phone: fullPhone,
          role: res.role || 'PARENT',
          onboardingStep: res.onboardingStep,
          onboardingCompletedAt: res.isOnboardingCompleted ? new Date().toISOString() : null,
          isOnboardingCompleted: res.isOnboardingCompleted,
          hasParentPin: res.hasParentPin,
          learners: res.learners || [],
          profile: res.profile,
        });

        toast.success('Welcome back!');

        await routeSignedInUser({
          role: res.role || 'PARENT',
          onboardingCompletedAt: res.isOnboardingCompleted ? new Date().toISOString() : null,
          isOnboardingCompleted: res.isOnboardingCompleted,
          learners: res.learners || [],
        });
      } else {
        throw new Error('Invalid verification response');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const otpBoxes = [0, 1, 2, 3].map((i) => ({
    val: otp[i] || '',
    isActive: i === otp.length,
    isFilled: Boolean(otp[i])
  }));

  return (
    <div className="min-h-screen bg-[#FFFAF6] text-[#3D2C4A] flex flex-col justify-center items-center py-4 sm:py-8 md:py-12 px-3 sm:px-6 font-['Noto_Sans',system-ui,sans-serif]">
      {/* Pop-in animation style */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .pop-in {
          animation: popIn 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        @keyframes popIn {
          0% { transform: scale(0.96); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}} />

      {/* Main Login Card - Responsive Mobile & Desktop Layout */}
      <div className="w-full max-w-[420px] md:max-w-[880px] lg:max-w-[960px] bg-white rounded-[32px] md:rounded-[40px] border border-[#F1E4E8] shadow-xl md:shadow-2xl overflow-hidden flex flex-col md:flex-row md:min-h-[580px] transition-all">
        {/* Left / Top Banner: Pink Curved Area with Gigi Illustration */}
        <div className="bg-[#F9D5D3] p-6 sm:p-8 md:p-10 rounded-b-[40px] md:rounded-b-none md:w-[46%] lg:w-[48%] flex flex-col items-center justify-between text-center relative overflow-hidden shrink-0">
          {/* Logo row */}
          <div className="self-start">
            <Link href="/" className="relative h-10 w-36 block hover:opacity-90 transition-opacity">
              <Image
                src="/logo/infano-logo-for-light-bg.png"
                alt="Infano"
                fill
                sizes="144px"
                className="object-contain object-left"
                priority
              />
            </Link>
          </div>

          {/* Heading Content */}
          <div className="mt-auto pt-4 flex flex-col items-center">
            <div className="italic text-xl sm:text-2xl font-bold text-[#A8365A]">
              Welcome back!
            </div>
            <div className="font-extrabold text-2xl sm:text-3xl leading-tight text-[#3D2C4A] mt-1 max-w-[280px]">
              Her garden missed you.
            </div>

            {/* Gigi Login Illustration */}
            <div className="relative mt-3 w-[210px] h-[280px] md:w-[252px] md:h-[336px] shrink-0">
              <Image
                src="/gigi-login.png"
                alt="Gigi waving"
                fill
                sizes="(min-width: 768px) 252px, 210px"
                className="object-contain object-bottom"
                priority
              />
            </div>
          </div>

          {/* Desktop Badge Notice */}
          <div className="hidden md:flex relative z-10 items-center gap-2 bg-white/75 backdrop-blur-xs rounded-full px-4 py-1.5 text-xs font-bold text-[#3D2C4A] shadow-xs">
            <Sparkles size={14} className="text-[#C2456A]" />
            <span>Personalized Bloom Garden for her journey</span>
          </div>
        </div>

        {/* Right Side: Form Body */}
        <div className="flex-1 p-6 sm:p-8 md:p-12 flex flex-col justify-between gap-6 bg-white">
          <div className="flex items-center justify-between">
            <Link
              href="/all-products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E5B7A] hover:text-[#C2456A] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Store</span>
            </Link>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2F7F62]">
              <Shield size={13} />
              <span>OTP Secured</span>
            </span>
          </div>

          {step === 'PHONE' ? (
            /* Step 1: Mobile Phone Number */
            <form onSubmit={handleSendOtp} className="flex flex-col gap-5 my-auto">
              <div>
                <h1 className="text-2xl sm:text-[28px] font-bold text-[#3D2C4A] leading-snug">
                  Log in with your mobile number
                </h1>
                <p className="text-sm font-semibold text-[#5E4B6B] mt-1">
                  The mobile number you used to enroll or order.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex gap-2.5 items-center">
                  <div className="relative flex items-center min-h-[56px] pl-3 pr-2 rounded-2xl bg-[#FFFAF6] border-[1.5px] border-[#E9DDE6] focus-within:border-[#C2456A]">
                    <span className="shrink-0 mr-1.5 rounded-[3px] overflow-hidden shadow-2xs" aria-hidden="true">
                      {countryCode === '+91' ? (
                        <svg width="20" height="14" viewBox="0 0 20 14">
                          <rect width="20" height="4.67" y="0" fill="#FF9933" />
                          <rect width="20" height="4.67" y="4.67" fill="#FFFFFF" />
                          <rect width="20" height="4.67" y="9.33" fill="#138808" />
                          <circle cx="10" cy="7" r="1.7" fill="none" stroke="#000080" strokeWidth="0.7" />
                        </svg>
                      ) : countryCode === '+1' ? (
                        <svg width="20" height="14" viewBox="0 0 20 14">
                          <rect width="20" height="14" fill="#B22234" />
                          <rect width="20" height="2" y="2" fill="#FFFFFF" />
                          <rect width="20" height="2" y="6" fill="#FFFFFF" />
                          <rect width="20" height="2" y="10" fill="#FFFFFF" />
                          <rect width="9" height="8" fill="#3C3B6E" />
                        </svg>
                      ) : (
                        <svg width="20" height="14" viewBox="0 0 20 14">
                          <rect width="20" height="14" fill="#012169" />
                          <path d="M0 0l20 14M20 0L0 14" stroke="#FFFFFF" strokeWidth="2.5" />
                          <path d="M0 0l20 14M20 0L0 14" stroke="#C8102E" strokeWidth="1.2" />
                          <path d="M10 0v14M0 7h20" stroke="#FFFFFF" strokeWidth="4" />
                          <path d="M10 0v14M0 7h20" stroke="#C8102E" strokeWidth="2.4" />
                        </svg>
                      )}
                    </span>
                    <select
                      aria-label="Country dial code"
                      value={countryCode}
                      onChange={(e) => {
                        setCountryCode(e.target.value as '+91' | '+1' | '+44');
                        setPhone('');
                        setError('');
                      }}
                      className="bg-transparent font-bold text-base text-[#3D2C4A] focus:outline-none cursor-pointer pr-1"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                    </select>
                  </div>
                  <input
                    id="lg-ph"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    autoFocus
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="10-digit mobile number"
                    className="flex-1 min-w-0 min-h-[56px] rounded-2xl border-[1.5px] border-[#E9DDE6] px-4 text-xl font-bold text-[#3D2C4A] tracking-wider focus:outline-none focus:border-[#C2456A] transition-colors bg-white shadow-xs"
                  />
                </div>
              </div>

              {error && (
                <div className="text-sm font-semibold text-[#A8365A] bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || phone.length < minDigits}
                className="w-full min-h-[56px] rounded-full bg-[#C2456A] hover:bg-[#A8365A] active:scale-[0.99] text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
              >
                {isLoading ? <Loader2 size={22} className="animate-spin" /> : 'Get OTP'}
              </button>
            </form>
          ) : (
            /* Step 2: 4-Digit Verification Code */
            <form onSubmit={(e) => handleVerifyOtp(e)} className="pop-in flex flex-col gap-5 my-auto">
              <div>
                <h1 className="text-2xl sm:text-[28px] font-bold text-[#3D2C4A] leading-snug">
                  Enter the 4-digit code
                </h1>
                <div className="text-sm text-[#5E4B6B] font-semibold mt-1">
                  Sent to {countryCode} {phone} ·{' '}
                  <button
                    type="button"
                    onClick={() => { setStep('PHONE'); setError(''); setOtp(''); }}
                    className="text-[#A8365A] hover:underline font-bold cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              </div>

              {/* 4 Visual OTP Boxes */}
              <div
                className="grid grid-cols-4 gap-3.5 max-w-[320px] mx-auto w-full relative cursor-text my-2"
                onClick={() => otpInputRef.current?.focus()}
              >
                {otpBoxes.map((b, idx) => (
                  <span
                    key={idx}
                    className={`h-16 rounded-2xl bg-white flex items-center justify-center text-3xl font-extrabold text-[#3D2C4A] transition-all border-[1.5px] ${
                      b.isActive
                        ? 'border-2 border-[#C2456A] ring-4 ring-[#C2456A]/10 shadow-sm'
                        : b.isFilled
                        ? 'border-2 border-[#A992D6] bg-[#FFFAF6]'
                        : 'border-[#E9DDE6]'
                    }`}
                  >
                    {b.val || (b.isActive ? <span className="w-0.5 h-6 bg-[#C2456A] animate-pulse rounded-full" /> : '')}
                  </span>
                ))}

                {/* Hidden Real Input for Native Keyboard & Paste Handling */}
                <input
                  ref={otpInputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={4}
                  value={otp}
                  onChange={handleOtpChange}
                  className="absolute inset-0 opacity-0 cursor-default"
                />
              </div>

              {error && (
                <div className="text-sm font-semibold text-[#A8365A] bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || otp.length !== 4}
                className="w-full min-h-[56px] rounded-full bg-[#C2456A] hover:bg-[#A8365A] active:scale-[0.99] text-white font-bold text-lg flex items-center justify-center gap-2 cursor-pointer transition-all disabled:bg-[#EADDE4] disabled:text-[#6E5B7A] disabled:cursor-not-allowed shadow-md"
              >
                {isLoading ? <Loader2 size={22} className="animate-spin" /> : 'Log in'}
              </button>

              <div className="text-sm text-[#5E4B6B] flex items-center justify-between pt-1">
                <span>
                  {canResend ? (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-[#A8365A] font-bold hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  ) : (
                    <span>Resend in 0:{resendTimer.toString().padStart(2, '0')}</span>
                  )}
                </span>
                <a
                  href="https://wa.me/919243019243"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#24735A] font-bold hover:underline"
                >
                  Need help? Chat on WhatsApp
                </a>
              </div>
            </form>
          )}

          {/* Footer Note */}
          <div className="text-center text-sm text-[#5E4B6B] pt-4 border-t border-[#F1E4E8] mt-4">
            New here?{' '}
            <Link href="/all-products" className="font-bold text-[#A8365A] hover:underline">
              Explore books, eBooks &amp; courses from ₹199
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFAF6] flex items-center justify-center">
          <Loader2 className="animate-spin text-[#C2456A]" size={36} />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
