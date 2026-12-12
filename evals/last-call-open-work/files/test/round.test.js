import test from 'node:test';
import assert from 'node:assert/strict';
import { round2 } from '../src/round.js';

test('round2 keeps 2 decimal places', () => assert.equal(round2(1.234), 1.23));
