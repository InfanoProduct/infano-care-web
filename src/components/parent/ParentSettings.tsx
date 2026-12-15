'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useFamily } from '@/components/shell/family-context';
import { KidAvatar } from '@/components/her/Avatar';
import { useParentSettings } from '@/hooks/use-parent-space-data';
import { dashboardLearnersQueryKey } from '@/hooks/use-dashboard-data';
import { ParentSpaceService } from '@/services/parent-space.service';
import { useAuthStore } from '@/store/auth-store';
import { ParentPinModal } from '@/components/shell/ParentPinModal';
import { DeletionStatus, MessageChoices, WithdrawConsent } from '@/components/shell/FamilyGate';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

type SettingsTab = 'profiles' | 'account' | 'pin' | 'notifications' | 'privacy';

const TABS: Array<{ id: SettingsTab; label: string }> = [
  { id: 'profiles', label: 'Learner profiles' },
  { id: 'account', label: 'Your account' },
  { id: 'pin', label: 'Parent PIN' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy & her data' },
];

export function ParentSettings() {
  const f = useFamily();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, setAuth, setLearners, token, refreshToken } = useAuthStore();
  const { data: settings, isLoading, isError, refetch } = useParentSettings(user?.id);

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = TABS.find((item) => item.id === searchParams.get('tab'))?.id ?? 'profiles';
  function setTab(next: SettingsTab) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', next);
    router.replace(`${pathname}?${params}`, { scroll: false });
  }
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);

  const [editingLearnerId, setEditingLearnerId] = useState<string | null>(null);
  const [learnerName, setLearnerName] = useState('');
  const [learnerAge, setLearnerAge] = useState('');
  const [savingLearner, setSavingLearner] = useState(false);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const [deletingProfile, setDeletingProfile] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteTarget,setDeleteTarget] = useState<string | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  useEffect(() => {
    setDisplayName(settings?.profile?.displayName || user?.profile?.displayName || '');
    setEmail(settings?.email || settings?.parentEmail || user?.email || '');
  }, [settings?.profile?.displayName, settings?.email, settings?.parentEmail, user?.profile?.displayName, user?.email]);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    try {
      setSavingAccount(true);
      const updated = await ParentSpaceService.updateSettings({
        displayName: displayName.trim(),
        email: email.trim() || undefined,
      });
      if (user && token && refreshToken) {
        setAuth(token, refreshToken, {
          ...user,
          email: updated.email ?? (email.trim() || user.email),
          profile: { ...(user.profile || {}), displayName: updated.profile?.displayName || displayName.trim() },
        });
      }
      await refetch();
      toast.success('Account details updated');
    } catch (err: any) {
      toast.error(err?.message || 'Could not update account name');
    } finally {
      setSavingAccount(false);
    }
  };

  const startEditLearner = (id: string, name: string, age: string) => {
    setEditingLearnerId(id);
    setLearnerName(name);
    setLearnerAge(age);
  };

  const handleSaveLearner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLearnerId || !learnerName.trim() || !learnerAge.trim()) return;
    try {
      setSavingLearner(true);
      await ParentSpaceService.updateLearner(editingLearnerId, {
        name: learnerName.trim(),
        age: learnerAge.trim(),
      });
      const updatedLearners = useAuthStore.getState().learners.map((l) =>
        l.id === editingLearnerId ? { ...l, name: learnerName.trim(), age: learnerAge.trim() } : l
      );
      setLearners(updatedLearners);
      await Promise.all([
        refetch(),
        f.refresh(),
        queryClient.invalidateQueries({ queryKey: dashboardLearnersQueryKey(user?.id) }),
      ]);
      setEditingLearnerId(null);
      toast.success('Learner profile updated');
    } catch (err: any) {
      toast.error(err?.message || 'Could not update learner');
    } finally {
      setSavingLearner(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPin.length !== 4 || newPin.length !== 4) {
      toast.error('Both PINs must be 4 digits');
      return;
    }
    try {
      setSavingPin(true);
      await ParentSpaceService.changePin(currentPin, newPin);
      setCurrentPin('');
      setNewPin('');
      toast.success('Parent PIN updated');
    } catch (err: any) {
      toast.error(err?.message || 'Could not change PIN');
    } finally {
      setSavingPin(false);
    }
  };

  if (isLoading) {
    return <SectionSkeleton variant="settings" />;
  }

  if (isError) {
    return (
      <div role="alert" className="card max-w-4xl">
        Could not load settings.{' '}
        <button type="button" className="btn-ghost ml-2" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }

  const learnersList = settings?.learners ?? [];

  return (
    <div className="max-w-[1080px]">
      <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Left Navigation */}
        <nav className="flex flex-col gap-1.5" aria-label="Settings sections">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[48px] w-full rounded-[14px] px-4 text-left text-[15px] font-semibold transition ${
                  active
                    ? 'bg-ink text-white'
                    : 'border border-line bg-white text-ink hover:bg-mist'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* Right Panel */}
        <div className="rounded-[24px] border border-line bg-white p-[22px]">
          {tab === 'profiles' && (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="h-display text-xl">Learner profiles</h3>
              </div>

              {learnersList.map((learner) => {
                const startedLabel = learner.createdAt
                  ? new Date(learner.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                  : '';
                const lessonsCount = learner.completedLessons?.length ?? 0;

                return editingLearnerId === learner.id ? (
                  <form
                    key={learner.id}
                    onSubmit={handleSaveLearner}
                    className="flex flex-col gap-3 rounded-2xl border border-dashed border-line2 p-4"
                  >
                    <label className="flex flex-col gap-1 text-xs font-bold">
                      First name or nickname
                      <input
                        value={learnerName}
                        onChange={(e) => setLearnerName(e.target.value)}
                        className="min-h-[48px] rounded-xl border border-line2 bg-white px-3 text-sm font-semibold"
                      />
                    </label>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold">Age</span>
                      <div className="flex flex-wrap gap-1.5">
                        {['9-11','12-14','15-17'].map((a) => {
                          const active = learnerAge === a;
                          return (
                            <button
                              key={a}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setLearnerAge(a)}
                              className={`min-h-[40px] min-w-[44px] rounded-xl px-2.5 text-sm font-bold ${
                                active ? 'bg-ink text-white' : 'border border-line2 bg-white text-ink'
                              }`}
                            >
                              {a}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <p className="text-xs text-muted">Her avatar is hers to choose, from her own garden.</p>
                    <div className="flex gap-2">
                      <button type="submit" disabled={savingLearner} className="btn min-h-[44px] px-5 text-sm">
                        {savingLearner ? 'Saving…' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingLearnerId(null)}
                        className="btn-ghost min-h-[44px] px-5 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div
                    key={learner.id}
                    className="flex flex-wrap items-center gap-4 rounded-2xl bg-rose-blush p-4"
                  >
                    <KidAvatar size={48} />
                    <div className="min-w-0 flex-1">
                      <strong className="block text-base font-extrabold">{learner.name}</strong>
                      <span className="text-xs font-semibold text-muted">
                        Age {learner.age}
                        {startedLabel ? ` · started ${startedLabel}` : ''}
                        {` · ${lessonsCount} of 15 lessons`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditLearner(learner.id, learner.name, learner.age)}
                      className="btn-ghost min-h-[40px] px-5 text-sm"
                    >
                      Edit
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'account' && (
            <form onSubmit={handleSaveAccount} className="flex flex-col gap-4">
              <h3 className="h-display text-xl">Your account</h3>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Your name
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Mom / Dad / Your name"
                  className="min-h-[48px] rounded-xl border border-line2 bg-white px-3 text-base font-medium"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Email for invoices
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[48px] rounded-xl border border-line2 bg-white px-3 text-base font-medium"
                />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-paper p-3.5">
                <div>
                  <span className="block text-sm font-semibold">Mobile number (your login)</span>
                  <span className="text-sm text-muted">
                    {settings?.phone || user?.phone || 'Not set'}{(settings?.phone || user?.phone) ? ' · verified' : ''}
                  </span>
                </div>
              </div>
              <button
                type="submit"
                disabled={savingAccount || !displayName.trim()}
                className="btn self-start min-h-[48px] px-6 text-sm"
              >
                {savingAccount ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          )}

          {tab === 'pin' && (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="h-display text-xl">Parent PIN</h3>
                <p className="mt-0.5 text-sm text-muted">
                  Keeps your Parent space, billing and settings just for you.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold">Ask for the PIN</span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['always', 'Every time I open Parent space'],
                      ['every_24h', 'Once every 24 hours'],
                    ] as const
                  ).map(([mode, label]) => {
                    const active = (settings?.pinAskMode ?? 'always') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          void ParentSpaceService.updateSettings({ pinAskMode: mode }).then(() => {
                            void refetch();
                            toast.success('PIN preference updated');
                          })
                        }
                        className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition ${
                          active ? 'bg-ink text-white' : 'border border-line2 bg-white text-ink hover:bg-mist'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleChangePin} className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
                <label className="flex w-36 flex-col gap-1 text-xs font-bold">
                  Current PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="min-h-[44px] rounded-xl border border-line2 bg-white px-3 text-center text-lg tracking-[0.3em]"
                  />
                </label>
                <label className="flex w-36 flex-col gap-1 text-xs font-bold">
                  New 4-digit PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="min-h-[44px] rounded-xl border border-line2 bg-white px-3 text-center text-lg tracking-[0.3em]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={savingPin || currentPin.length !== 4 || newPin.length !== 4}
                  className="btn min-h-[44px] px-5 text-sm"
                >
                  {savingPin ? 'Updating…' : 'Update PIN'}
                </button>
              </form>
            </div>
          )}

          {tab === 'notifications' && <MessageChoices />}
          {tab === 'privacy' && (
            <div className="flex flex-col gap-3.5">
              <div>
                <h3 className="h-display text-xl">Privacy &amp; her data</h3>
                <p className="mt-0.5 text-sm text-muted">You&apos;re in control. We never sell data or show ads.</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] bg-mint-light px-4 py-3.5">
                <span>
                  <strong className="block text-sm">
                    {settings?.parentConsent ? 'Parental consent given' : 'Parental consent'}
                  </strong>
                  <span className="text-xs text-[#24533F]">
                    {settings?.coppaConsentAt
                      ? new Date(settings.coppaConsentAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Recorded'}
                    {displayName ? ` · by ${displayName}` : ''}
                  </span>
                </span>
              </div>

              <WithdrawConsent />
              <DeletionStatus />
              {deleteTarget && <ParentPinModal open userId={user?.id} deleteLearnerId={deleteTarget}
                onClose={()=>setDeleteTarget(null)}
                onSuccess={async()=>{
                  setDeletingBusy(true);
                  try {
                    const result = await ParentSpaceService.deleteLearner(deleteTarget);
                    try {
                      localStorage.removeItem("infano_daughter_state_" + deleteTarget);
                    } catch {
                      // Browser storage may be unavailable. Server deletion is already recorded.
                    }
                    await queryClient.cancelQueries();
                    queryClient.clear();
                    setLearners(result.learners);
                    useAuthStore.getState().setParentProfile();
                    window.location.replace(result.learners.length ? '/dashboard/parent/settings?tab=privacy' : '/onboarding');
                  } catch {
                    toast.error('Could not confirm deletion. Check request status before trying again.');
                  } finally {
                    setDeleteTarget(null);
                    setDeletingBusy(false);
                  }
                }} />}

              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => toast('Data export requests are handled via support@infano.care.')}
                  className="rounded-2xl border border-line2 bg-white p-3.5 text-left transition hover:bg-paper"
                >
                  <strong className="block text-sm">Download her data</strong>
                  <span className="text-xs text-muted">A copy of her profile and progress.</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!f.kid.id) return;
                    void ParentSpaceService.clearLearnerHealthAnswers(f.kid.id)
                      .then(() => toast.success('Health answers removed'))
                      .catch((err: any) => toast.error(err?.message || 'Could not remove health answers'));
                  }}
                  className="rounded-2xl border border-line2 bg-white p-3.5 text-left transition hover:bg-paper"
                >
                  <strong className="block text-sm">Remove health answers</strong>
                  <span className="text-xs text-muted">Deletes the optional period question right away.</span>
                </button>
              </div>

              {f.kid.id && (
                <div className="flex flex-col gap-2.5 rounded-[18px] border border-[#F2C9CF] p-4">
                  <strong className="text-sm">Delete {f.kid.name}&apos;s profile and data</strong>
                  <p className="text-xs text-muted">
                    This stops access and removes her learning profile. Further cleanup is tracked separately. Purchases and sibling profiles stay available.
                  </p>
                  {!deletingProfile ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingProfile(true);
                        setDeleteConfirm('');
                      }}
                      className="min-h-[42px] self-start rounded-full border-2 border-rose-deep bg-white px-4 text-xs font-bold text-rose-deep"
                    >
                      Delete profile…
                    </button>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <label className="flex flex-col gap-1 text-xs font-semibold">
                        <span>
                          Type <strong>{f.kid.name}</strong> to confirm
                        </span>
                        <input
                          value={deleteConfirm}
                          onChange={(e) => setDeleteConfirm(e.target.value)}
                          className="min-h-[44px] rounded-xl border border-line2 bg-white px-3 text-sm"
                        />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={
                            deletingBusy ||
                            deleteConfirm.trim().toLowerCase() !== f.kid.name.trim().toLowerCase()
                          }
                          onClick={() => setDeleteTarget(f.kid.id)}
                          className="min-h-[42px] rounded-full bg-rose-deep px-4 text-xs font-bold text-white disabled:bg-[#EADDE4] disabled:text-muted2"
                        >
                          {deletingBusy ? 'Deleting…' : 'Delete her profile'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeletingProfile(false);
                            setDeleteConfirm('');
                          }}
                          className="min-h-[42px] rounded-full px-4 text-xs font-bold text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <p className="text-xs text-muted2">
                Questions about her data? Write to our grievance officer at connect@infano.care.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
