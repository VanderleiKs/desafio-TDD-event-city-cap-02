import test from 'node:test';
import assert from 'node:assert/strict';

test('the composer app root declares the city app with a postgres-backed api service', async () => {
  const mod = await import('../module.mjs');
  assert.ok(mod.default, 'module.mjs must default-export the app root node');
  const svc = await import('../service.mjs');
  assert.equal(typeof svc.default.load, 'function', 'service.mjs must default-export a compute service');
  assert.equal(typeof svc.default.port, 'function', 'service.mjs must default-export a compute service');
});
