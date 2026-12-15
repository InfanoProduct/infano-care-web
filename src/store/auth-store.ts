import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { clearParentGrant } from '@/lib/parent-access';

export interface LearnerProfile {
  id: string;
  parentId?: string;
  name: string;
  age: string;
  avatar?: string | null;
  flowersCount?: number;
  petalsCount?: number;
  streakDays?: number;
  completedLessons?: string[];
  lastActiveAt?: string | null;
}

export type ActiveProfileMode =
  | { type: 'PARENT' }
  | { type: 'DAUGHTER'; learner: LearnerProfile };

interface AuthState {
  token: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  user: {
    id: string;
    username?: string;
    phone?: string;
    email?: string;
    role: string;
    schoolId?: string;
    peerApplicationStatus?: string;
    peerApplication?: any;
    contentTier?: string;
    ageAtSignup?: number;
    birthYear?: number;
    birthMonth?: number;
    onboardingStep?: number;
    onboardingCompletedAt?: string | null;
    isOnboardingCompleted?: boolean;
    requiresPasswordReset?: boolean;
    hasParentPin?: boolean;
    parentConsent?: boolean;
    learningStyle?: string;
    learners?: LearnerProfile[];
    profile?: {
      displayName?: string;
      [key: string]: any;
    };
  } | null;
  activeProfile: ActiveProfileMode | null;
  learners: LearnerProfile[];
  selectedLearnerId: string | null;
  selectLearner: (learnerId: string) => void;
  setParentProfile: () => void;
  setAuth: (token: string, refreshToken: string, user: AuthState['user']) => void;
  clearAuth: () => void;
  setActiveProfile: (profile: ActiveProfileMode) => void;
  setLearners: (learners: LearnerProfile[]) => void;
  isAuthenticated: boolean;
}

function isStoredAuthState(value: unknown): value is Partial<AuthState> {
  return typeof value === 'object' && value !== null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      accessToken: null,
      refreshToken: null,
      user: null,
      activeProfile: null,
      learners: [],
      selectedLearnerId: null,
      isAuthenticated: false,
      setAuth: (token, refreshToken, user) => set((state) => {
        const sameAccount = Boolean(user && state.user?.id === user.id);
        const firstLearner = user?.learners?.[0];
        if (!sameAccount) clearParentGrant();
        return {
          token,
          accessToken: token,
          refreshToken,
          user,
          learners: user?.learners || [],
          activeProfile: sameAccount ? state.activeProfile : firstLearner ? { type: 'DAUGHTER', learner: firstLearner } : null,
          selectedLearnerId: sameAccount ? state.selectedLearnerId : firstLearner?.id ?? null,
          isAuthenticated: true,
        };
      }),
      clearAuth: () => {
        clearParentGrant();
        set({
          token: null,
          accessToken: null,
          refreshToken: null,
          user: null,
          activeProfile: null,
          learners: [],
          selectedLearnerId: null,
          isAuthenticated: false,
        });
      },
      setActiveProfile: (profile) => set((state) => ({
        activeProfile: profile,
        selectedLearnerId: profile.type === 'DAUGHTER' ? profile.learner.id : state.selectedLearnerId,
      })),
      setParentProfile: () => set((state) => state.activeProfile?.type === 'PARENT'
        ? state
        : { activeProfile: { type: 'PARENT' } }),
      selectLearner: (learnerId) => set((state) => {
        const learner = state.learners.find((candidate) => candidate.id === learnerId);
        if (!learner) return state;
        return {
          selectedLearnerId: learnerId,
          activeProfile: state.activeProfile?.type === 'DAUGHTER' ? { type: 'DAUGHTER', learner } : state.activeProfile,
        };
      }),
      setLearners: (learners) => set((state) => {
        const activeLearner = learners.find((learner) => learner.id === state.selectedLearnerId) ||
          (learners.length === 1 ? learners[0] : undefined);
        const baseState = {
          learners,
          selectedLearnerId: activeLearner?.id ?? null,
          user: state.user ? { ...state.user, learners } : state.user,
        };
        if (state.activeProfile?.type === 'PARENT') return baseState;

        return {
          ...baseState,
          activeProfile: activeLearner
            ? { type: 'DAUGHTER', learner: activeLearner }
            : null,
        };
      }),
    }),
    {
      name: 'auth-storage',
      version: 2,
      partialize: (state) => ({
        ...state,
        learners: [],
        selectedLearnerId: null,
        activeProfile: state.activeProfile?.type === 'PARENT' ? state.activeProfile : null,
        user: state.user ? {...state.user, learners: []} : null,
      }),
      migrate: (persisted) => {
        if (!isStoredAuthState(persisted)) return {};
        return {...persisted, learners: [], selectedLearnerId: null, activeProfile: null,
          user: persisted.user ? {...persisted.user, learners: []} : null};
      },
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const saved = isStoredAuthState(persistedState) ? persistedState : {};
        return {
          ...currentState,
          ...saved,
          selectedLearnerId: saved.selectedLearnerId ??
            (saved.activeProfile?.type === 'DAUGHTER' ? saved.activeProfile.learner.id : null),
        };
      },
    }
  )
);
