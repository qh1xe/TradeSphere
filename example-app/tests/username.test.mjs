import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUsername, validUsername, usernameAvailableAt, usernameError } from '../resources/js/username.mjs';

test('username normalization and accepted format match database rules', () => {
    assert.equal(normalizeUsername(' Trader_01 '), 'trader_01');
    for (const name of ['Trader_01', 'abc', 'a'.repeat(50)]) assert.ok(validUsername(name));
    for (const name of ['', 'ab', 'a'.repeat(51), 'my name', 'trader!', 'éclair']) assert.equal(validUsername(name), false);
});

test('first choice is immediate and cooldown spans exactly 14 days across DST', () => {
    assert.equal(usernameAvailableAt(null), null);
    assert.equal(usernameAvailableAt('2026-10-20T12:00:00Z').toISOString(), '2026-11-03T12:00:00.000Z');
});

test('database rejections get actionable messages', () => {
    assert.match(usernameError({ code: '23505' }), /already taken/);
    assert.match(usernameError({ message: 'username_cooldown' }), /14 days/);
    assert.match(usernameError({ message: 'username_invalid' }), /3–50/);
    assert.match(usernameError(new Error('network')), /try again/);
});
