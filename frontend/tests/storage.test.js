import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_MESSAGES,
  getStoredMessages,
} from '../src/utils/storage.js';

describe('Frontend Storage Cleanliness & Security', () => {
  it('INITIAL_MESSAGES must be an empty array in production (no hardcoded mock users)', () => {
    assert.ok(Array.isArray(INITIAL_MESSAGES), 'INITIAL_MESSAGES should be an array');
    assert.equal(INITIAL_MESSAGES.length, 0, 'INITIAL_MESSAGES must have 0 mock items');
  });

  it('getStoredMessages must return an array without throwing in any environment', () => {
    const msgs = getStoredMessages();
    assert.ok(Array.isArray(msgs), 'getStoredMessages must return an array');
    // Without browser localStorage or seed, it must be empty
    assert.equal(msgs.length, 0);
  });
});
