import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface LearnerProfile {
  id: string;
  parentId?: string;
  name: string;
  age: string;
  periodStatus?: string | null;
  worries?: string[];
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
  parentPinEntryAuthorized: boolean;
  parentPinVerifiedAt: number | null;
  setAuth: (token: string, refreshToken: string, user: AuthState['user']) => void;
  clearAuth: () => void;
  setActiveProfile: (profile: ActiveProfileMode) => void;
  setLearners: (learners: LearnerProfile[]) => void;
  authorizeParentPinEntry: () => void;
  consumeParentPinEntryAuthorization: () => boolean;
  recordParentPinVerification: () => void;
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
      parentPinEntryAuthorized: false,
      parentPinVerifiedAt: null,
      isAuthenticated: false,
      setAuth: (token, refreshToken, user) => set({
        token,
        accessToken: token,
        refreshToken,
        user,
        learners: user?.learners || [],
        activeProfile: (user?.learners && user.learners.length > 0)
          ? { type: 'DAUGHTER', learner: user.learners[0] }
          : { type: 'PARENT' },
        parentPinEntryAuthorized: false,
        parentPinVerifiedAt: null,
        isAuthenticated: true
      }),
      clearAuth: () => set({
        token: null,
        accessToken: null,
        refreshToken: null,
        user: null,
        activeProfile: null,
        learners: [],
        parentPinEntryAuthorized: false,
        parentPinVerifiedAt: null,
        isAuthenticated: false
      }),
      setActiveProfile: (profile) => set({ activeProfile: profile }),
      setLearners: (learners) => set((state) => {
        const baseState = {
          learners,
          user: state.user ? { ...state.user, learners } : state.user,
        };
        if (state.activeProfile?.type !== 'DAUGHTER') return baseState;

        const selectedLearnerId = state.activeProfile.learner.id;
        const activeLearner =
          learners.find((learner) => learner.id === selectedLearnerId) ||
          learners[0];
        return {
          ...baseState,
          activeProfile: activeLearner
            ? { type: 'DAUGHTER', learner: activeLearner }
            : { type: 'PARENT' },
        };
      }),
      authorizeParentPinEntry: () => set({ parentPinEntryAuthorized: true }),
      consumeParentPinEntryAuthorization: () => {
        let authorized = false;
        set((state) => {
          authorized = state.parentPinEntryAuthorized;
          return { parentPinEntryAuthorized: false };
        });
        return authorized;
      },
      recordParentPinVerification: () => set({ parentPinVerifiedAt: Date.now() }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ ...state, parentPinEntryAuthorized: false }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(isStoredAuthState(persistedState) ? persistedState : {}),
        parentPinEntryAuthorized: false,
      }),
    }
  )
);
