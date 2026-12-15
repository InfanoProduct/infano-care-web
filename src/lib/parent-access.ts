const storageKey = 'infano.parent-access';
export const parentAccessRequiredEvent = 'infano:parent-access-required';

interface ParentGrant {
  userId: string;
  token: string;
  remember: boolean;
}

export function readParentGrant(userId?: string | null): ParentGrant | null {
  if (!userId || typeof window === 'undefined') return null;
  try {
    const grant = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    return grant?.userId === userId ? grant : null;
  } catch {
    return null;
  }
}

export function saveParentGrant(grant: ParentGrant) {
  sessionStorage.setItem(storageKey, JSON.stringify(grant));
}

export function clearParentGrant() {
  if (typeof window !== 'undefined') sessionStorage.removeItem(storageKey);
}
