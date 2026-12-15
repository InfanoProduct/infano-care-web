export function stripWorryData(value: object): boolean {
  const record = value as Record<string, unknown>;
  if (!('worriesList' in record || 'worryJarCount' in record)) return false;
  delete record.worriesList;
  delete record.worryJarCount;
  return true;
}

// Run for every learner on this device, including inactive and fallback profiles.
export function cleanLegacyStorage(storage: Storage) {
  for (let index = 0; index < storage.length; index++) {
    try {
      const key = storage.key(index);
      if (!key?.startsWith('infano_daughter_state_')) continue;
      const raw = storage.getItem(key);
      if (!raw) continue;
      const value = JSON.parse(raw);
      if (value && typeof value === 'object' && stripWorryData(value)) {
        storage.setItem(key, JSON.stringify(value));
      }
    } catch {
      // Leave malformed records intact. Never log potentially private input.
    }
  }
}

export function privateLearnerKey(
  account: string | undefined, selected: string | null, active: string | undefined,
  learners: { id: string; parentId?: string }[],
) {
  if (!account || !selected || active !== selected || selected === "default") return null;
  const learner = learners.find(item => item.id === selected);
  if (!learner || (learner.parentId && learner.parentId !== account)) return null;
  return "infano_daughter_state_" + selected;
}
