import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanStart } from '../../src/game/cleanStart.ts';

test('first Praxis Ward load starts clean and later reloads keep new progress', () => {
  const data = new Map([
    ['praxisward.profile.v1', '{"name":"Old"}'],
    ['praxisward:lang', 'hi'],
    ['another-app:key', 'keep'],
  ]);
  const storage = new Proxy({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  }, {
    ownKeys: () => [...data.keys()],
    getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  try {
    cleanStart();
    assert.equal(data.has('praxisward.profile.v1'), false);
    assert.equal(data.has('praxisward:lang'), false);
    assert.equal(data.get('another-app:key'), 'keep');
    data.set('praxisward.profile.v1', '{"name":"New"}');
    cleanStart();
    assert.equal(data.get('praxisward.profile.v1'), '{"name":"New"}');
  } finally {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  }
});
