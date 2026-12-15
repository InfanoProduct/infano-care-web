'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Lock, X } from 'lucide-react';
import { OnboardingService } from '@/services/onboarding.service';
import { clearParentGrant, saveParentGrant } from '@/lib/parent-access';
import { useAuthStore } from '@/store/auth-store';

type ResetStage = 'idle' | 'sending' | 'otp' | 'newpin' | 'done';

export interface ParentPinModalProps {
  open: boolean;
  userId?: string;
  deleteLearnerId?: string;
  onSuccess: () => void | Promise<void>;
  onClose?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function ParentPinModal({
  open,
  userId,
  deleteLearnerId,
  onSuccess,
  onClose,
  secondaryActionLabel,
  onSecondaryAction,
}: ParentPinModalProps) {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinVerifying, setPinVerifying] = useState(false);

  const [resetStage, setResetStage] = useState<ResetStage>('idle');
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPin, setResetNewPin] = useState('');
  const [resetConfirmPin, setResetConfirmPin] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const pinInputRef = useRef<HTMLInputElement>(null);
  const resetOtpRef = useRef<HTMLInputElement>(null);
  const resetNewPinRef = useRef<HTMLInputElement>(null);

  const resetAllState = () => {
    setPin('');
    setPinError('');
    setPinVerifying(false);
    setResetStage('idle');
    setResetOtp('');
    setResetNewPin('');
    setResetConfirmPin('');
    setResetError('');
    setResetLoading(false);
  };

  useEffect(() => {
    if (!open) {
      resetAllState();
    } else if (resetStage === 'idle') {
      const timer = setTimeout(() => pinInputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open, resetStage]);

  const verifyPin = async (code: string) => {
    if (!userId || code.length !== 4 || pinVerifying) return;
    setPinVerifying(true);
    setPinError('');
    try {
      const res = await OnboardingService.verifyParentPin(code,deleteLearnerId);
      if (res.verified && useAuthStore.getState().user?.id === userId) {
        saveParentGrant({ userId, token: res.token, remember: res.remember });
        await onSuccess();
      } else {
        setPinError('Incorrect PIN. Please try again.');
        setPin('');
      }
    } catch (err: unknown) {
      setPinError(err instanceof Error ? err.message : 'Incorrect PIN. Please try again.');
      setPin('');
    } finally {
      setPinVerifying(false);
    }
  };

  const handlePinChange = (raw: string) => {
    if (pinVerifying) return;
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setPin(digits);
    setPinError('');
    if (digits.length === 4) {
      void verifyPin(digits);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
        return;
      }
      if (resetStage !== 'idle') return;
      if (document.activeElement === pinInputRef.current) return;

      if (e.key >= '0' && e.key <= '9') {
        handlePinChange(pin + e.key);
      } else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
        setPinError('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleRequestReset = async () => {
    setResetLoading(true);
    setResetError('');
    try {
      await OnboardingService.requestPinReset();
      setResetStage('otp');
      setTimeout(() => resetOtpRef.current?.focus(), 150);
    } catch (err: unknown) {
      setResetError(err instanceof Error ? err.message : 'Failed to send code. Please try again.');
      setResetStage('idle');
    } finally {
      setResetLoading(false);
    }
  };

  const handleVerifyResetOtp = () => {
    if (resetOtp.length !== 4) {
      setResetError('Please enter the full 4-digit code.');
      return;
    }
    setResetStage('newpin');
    setResetError('');
    setTimeout(() => resetNewPinRef.current?.focus(), 150);
  };

  const handleConfirmReset = async () => {
    if (resetNewPin.length !== 4) {
      setResetError('New PIN must be 4 digits.');
      return;
    }
    if (resetNewPin !== resetConfirmPin) {
      setResetError('PINs do not match. Please try again.');
      return;
    }
    setResetLoading(true);
    setResetError('');
    try {
      await OnboardingService.confirmPinReset({ otp: resetOtp, newPin: resetNewPin });
      clearParentGrant();
      setResetStage('done');
    } catch (err: unknown) {
      setResetError(err instanceof Error ? err.message : 'Failed to reset PIN. Please try again.');
      setResetStage('otp');
      setResetOtp('');
      setTimeout(() => resetOtpRef.current?.focus(), 150);
    } finally {
      setResetLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3D2C4A]/50 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-[420px] bg-white rounded-t-[36px] sm:rounded-[36px] p-6 sm:p-7 shadow-2xl flex flex-col gap-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* ── Normal PIN Entry ──────────────────────────────────────── */}
        {resetStage === 'idle' && (
          <div className="relative flex flex-col items-center gap-4 pt-1 text-center">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-0 top-0 grid h-9 w-9 place-items-center rounded-full bg-cream text-ink transition hover:bg-line"
              >
                <X size={16} />
              </button>
            )}

            <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-rose-blush text-rose-deep">
              {pinVerifying ? <Loader2 size={20} className="animate-spin" /> : <Lock size={20} />}
            </span>

            <div>
              <strong className="block font-display text-2xl font-bold text-ink">Parent space</strong>
              <p className="mt-0.5 text-sm text-muted-plum">{deleteLearnerId ? 'Confirm profile deletion with your parent PIN' : 'Enter your 4-digit parent PIN'}</p>
            </div>

            {(pinError || resetError) && (
              <div
                role="alert"
                className="w-full rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-center text-xs font-semibold text-rose-600"
              >
                {pinError || resetError}
              </div>
            )}

            <div
              className="relative flex justify-center gap-3 py-2 cursor-text"
              aria-live="polite"
              onClick={() => pinInputRef.current?.focus()}
            >
              <input
                ref={pinInputRef}
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                aria-label="4-digit Parent PIN"
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                className="sr-only"
              />
              {[0, 1, 2, 3].map((i) => {
                const filled = i < pin.length;
                const active = i === pin.length && !pinVerifying;
                return (
                  <span
                    key={i}
                    className={`grid h-14 w-14 place-items-center rounded-[12px] border-2 transition-all ${
                      filled
                        ? 'border-rose bg-rose-blush'
                        : active
                        ? 'border-ink bg-white'
                        : 'border-line2 bg-paper'
                    }`}
                  >
                    <span
                      className={`h-3 w-3 rounded-full transition-transform ${
                        filled ? 'scale-100 bg-rose' : 'scale-0 bg-transparent'
                      }`}
                    />
                  </span>
                );
              })}
            </div>

            <div className="flex flex-col items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setResetStage('sending');
                  void handleRequestReset();
                }}
                className="text-xs font-bold text-rose-deep hover:underline"
              >
                Forgot PIN? Reset via OTP →
              </button>

              {secondaryActionLabel && onSecondaryAction && (
                <button
                  type="button"
                  onClick={onSecondaryAction}
                  className="text-xs font-semibold text-muted2 hover:text-ink hover:underline"
                >
                  {secondaryActionLabel}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Reset: Sending OTP ───────────────────────────────────── */}
        {resetStage === 'sending' && (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 size={32} className="animate-spin text-[#C2456A]" />
            <p className="text-sm font-semibold text-[#6E5B7A]">Sending verification code…</p>
          </div>
        )}

        {/* ── Reset: Enter OTP ─────────────────────────────────────── */}
        {resetStage === 'otp' && (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setResetStage('idle');
                  setResetError('');
                }}
                className="w-9 h-9 rounded-full bg-[#FFFAF6] flex items-center justify-center text-[#3D2C4A] hover:bg-[#F1E4E8] cursor-pointer"
              >
                <ArrowLeft size={16} />
              </button>
              <strong className="text-xl font-bold text-[#3D2C4A]">Verify your identity</strong>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="ml-auto w-9 h-9 rounded-full bg-[#FFFAF6] flex items-center justify-center text-[#3D2C4A] hover:bg-[#F1E4E8] cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <p className="text-xs text-[#6E5B7A] -mt-1">
              We sent a 4-digit code to your registered phone/email. Enter it below.
            </p>

            {resetError && (
              <div role="alert" className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-center">
                {resetError}
              </div>
            )}

            <div className="relative">
              <label className="text-xs font-bold text-[#3D2C4A] block mb-1.5">OTP code</label>
              <input
                ref={resetOtpRef}
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={resetOtp}
                onChange={(e) => {
                  setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setResetError('');
                }}
                placeholder="· · · ·"
                className="w-full min-h-[52px] rounded-2xl border-2 border-[#D3C6EE] text-center text-2xl font-bold tracking-[0.5em] text-[#3D2C4A] bg-[#F9F5FF] focus:outline-none focus:border-[#6B4FA0]"
              />
            </div>

            <button
              type="button"
              disabled={resetOtp.length !== 4}
              onClick={handleVerifyResetOtp}
              className="w-full min-h-[50px] rounded-full bg-[#6B4FA0] hover:bg-[#5A4385] text-white font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-40 transition-all"
            >
              <KeyRound size={16} /> Continue
            </button>
          </>
        )}

        {/* ── Reset: Set New PIN ───────────────────────────────────── */}
        {resetStage === 'newpin' && (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setResetStage('otp');
                  setResetError('');
                }}
                className="w-9 h-9 rounded-full bg-[#FFFAF6] flex items-center justify-center text-[#3D2C4A] hover:bg-[#F1E4E8] cursor-pointer"
              >
                <ArrowLeft size={16} />
              </button>
              <strong className="text-xl font-bold text-[#3D2C4A]">Set a new PIN</strong>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="ml-auto w-9 h-9 rounded-full bg-[#FFFAF6] flex items-center justify-center text-[#3D2C4A] hover:bg-[#F1E4E8] cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {resetError && (
              <div role="alert" className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-center">
                {resetError}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-bold text-[#3D2C4A] block mb-1.5">New 4-digit PIN</label>
                <input
                  ref={resetNewPinRef}
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={resetNewPin}
                  onChange={(e) => {
                    setResetNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setResetError('');
                  }}
                  placeholder="· · · ·"
                  className="w-full min-h-[52px] rounded-2xl border-2 border-[#D3C6EE] text-center text-2xl font-bold tracking-[0.5em] text-[#3D2C4A] bg-[#F9F5FF] focus:outline-none focus:border-[#6B4FA0]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#3D2C4A] block mb-1.5">Confirm PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={resetConfirmPin}
                  onChange={(e) => {
                    setResetConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setResetError('');
                  }}
                  placeholder="· · · ·"
                  className={`w-full min-h-[52px] rounded-2xl border-2 text-center text-2xl font-bold tracking-[0.5em] text-[#3D2C4A] bg-[#F9F5FF] focus:outline-none transition-colors ${
                    resetConfirmPin.length === 4
                      ? resetConfirmPin === resetNewPin
                        ? 'border-[#2F7F62]'
                        : 'border-rose-400'
                      : 'border-[#D3C6EE] focus:border-[#6B4FA0]'
                  }`}
                />
                {resetConfirmPin.length === 4 && resetConfirmPin !== resetNewPin && (
                  <p className="text-[11px] text-rose-500 font-semibold mt-1">PINs don&apos;t match.</p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={resetLoading || resetNewPin.length !== 4 || resetNewPin !== resetConfirmPin}
              onClick={() => void handleConfirmReset()}
              className="w-full min-h-[50px] rounded-full bg-[#6B4FA0] hover:bg-[#5A4385] text-white font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-40 transition-all"
            >
              {resetLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <KeyRound size={16} /> Save new PIN
                </>
              )}
            </button>
          </>
        )}

        {/* ── Reset: Done ──────────────────────────────────────────── */}
        {resetStage === 'done' && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle2 size={48} className="text-[#2F7F62]" />
            <div>
              <strong className="block text-xl font-bold text-[#3D2C4A]">PIN reset successfully!</strong>
              <p className="text-sm text-[#6E5B7A] mt-1">
                You can now use your new 4-digit PIN to access Parent space.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setResetStage('idle');
                setResetOtp('');
                setResetNewPin('');
                setResetConfirmPin('');
                setPin('');
                setResetError('');
              }}
              className="w-full min-h-[50px] rounded-full bg-[#3D2C4A] hover:bg-[#2F213A] text-white font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
            >
              Open Parent space with new PIN
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
