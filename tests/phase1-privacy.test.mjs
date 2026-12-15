import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanLegacyStorage, privateLearnerKey } from '../src/features/daughter/privacy.ts';

test('clean all learner profiles without touching other browser data', () => {
  const prefix = 'infano_daughter_state_';
  const preserved = { journalEntries: [{ text: 'keep' }], bonusPetals: 4 };
  const old = JSON.stringify({ ...preserved, worriesList: ['private'], worryJarCount: 1 });
  const entries = new Map([['other', old], [prefix + 'broken', '{'],
    [prefix + 'default', old], [prefix + 'sibling', old]]);
  let writes = 0;
  const storage = {
    length: entries.size,
    key: i => [...entries.keys()][i],
    getItem: key => entries.get(key),
    setItem(key, value) { writes++; entries.set(key, value); },
  };
  cleanLegacyStorage(storage);
  cleanLegacyStorage(storage);
  assert.equal(writes, 2);
  assert.equal(entries.get('other'), old);
  assert.equal(entries.get(prefix + 'broken'), '{');
  for (const id of ['default', 'sibling']) {
    assert.deepEqual(JSON.parse(entries.get(prefix + id)), preserved);
  }
});

test('private storage has no fallback for logout, parent, unknown or stale profile', () => {
  const learners = [{ id: 'a', parentId: 'p' }, { id: 'b', parentId: 'p' }];
  assert.equal(privateLearnerKey('p', 'b', 'b', learners), 'infano_daughter_state_b');
  for (const args of [[null, 'b', 'b'], ['p', 'b', undefined], ['other', 'a', 'a'],
    ['p', 'b', 'a'], ['p', 'c', 'c'], ['p', null, null]]) {
    assert.equal(privateLearnerKey(...args, learners), null);
  }
});
