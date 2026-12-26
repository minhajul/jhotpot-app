import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curve } from '../lib/motion.ts';

test('moves through all stops, and stays within them', () => {
  const at = curve([0, 100, 150]);
  assert.deepEqual([-1, 0, 1, 2, 3].map(at), [0, 0, 100, 150, 150]);
});

test('stays in place when there is only one stop', () => {
  const at = curve([600]);
  assert.deepEqual([-1, 0, 0.5, 2].map(at), [600, 600, 600, 600]);
});
