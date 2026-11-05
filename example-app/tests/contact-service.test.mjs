import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestContactChange, verifyPhoneChange, normalizePhone, requireSmsVerification } from '../resources/js/contact-service.mjs';

test('email requests preserve the current email while confirmation is pending', async () => {
    const pending = { email: 'old@example.com', new_email: 'new@example.com' };
    const client = { auth: { updateUser: async (attributes, options) => {
        assert.deepEqual(attributes, { email: 'new@example.com' });
        assert.equal(options.emailRedirectTo, 'https://example.com/profile');
        return { data: { user: pending }, error: null };
    } } };
    assert.equal(await requestContactChange(client, 'email', ' new@example.com ', 'https://example.com/profile'), pending);
});

test('phone changes use Auth, never editable profile metadata', async () => {
    const pending = { phone: '31611111111', new_phone: '31612345678' };
    const client = { auth: { updateUser: async attributes => {
        assert.deepEqual(attributes, { phone: '+31612345678' });
        return { data: { user: pending }, error: null };
    } } };
    assert.equal(await requestContactChange(client, 'phone', '+31 (6) 1234-5678', undefined, 'NL'), pending);
});

test('invalid contact input never reaches Auth', async () => {
    for (const value of ['', '0612345678', '+012345678', '+31abcdefghi']) assert.throws(() => normalizePhone(value));
    await assert.rejects(requestContactChange({}, 'email', 'invalid'));
    await assert.rejects(requestContactChange({}, 'data', 'invalid'));
    await assert.rejects(verifyPhoneChange({}, '+31612345678', 'abc123'));
});

test('wrong or expired verification codes propagate the server rejection', async () => {
    const failure = new Error('Token has expired or is invalid');
    const client = { auth: { verifyOtp: async attributes => {
        assert.deepEqual(attributes, { phone: '+31612345678', token: '123456', type: 'phone_change' });
        return { data: null, error: failure };
    } } };
    await assert.rejects(verifyPhoneChange(client, '+31612345678', ' 123456 '), failure);
});

test('verified result comes only from Auth and delivery failures propagate', async () => {
    const verified = { phone: '31612345678', phone_confirmed_at: '2026-10-01T12:00:00Z' };
    assert.equal(await verifyPhoneChange({ auth: { verifyOtp: async () => ({ data: { user: verified }, error: null }) } }, '+31612345678', '123456'), verified);
    const failure = new Error('SMS provider unavailable');
    await assert.rejects(requestContactChange({ auth: { updateUser: async () => ({ data: null, error: failure }) } }, 'phone', '+31612345678', undefined, 'NL'), failure);
});

test('country-aware validation supports local formats and rejects shared-code country mismatches', () => {
    assert.equal(normalizePhone('06 1234 5678', 'NL'), '+31612345678');
    assert.equal(normalizePhone('030 123456', 'DE'), '+4930123456');
    assert.equal(normalizePhone('(213) 373-4253', 'US'), '+12133734253');
    assert.equal(normalizePhone('+1 416 555 0123', 'CA'), '+14165550123');
    assert.throws(() => normalizePhone('+1 416 555 0123', 'US'), /does not match/);
    assert.throws(() => normalizePhone('+31612345678', 'DE'), /does not match/);
    assert.throws(() => normalizePhone('+31612345678', ''), /Select your country/);
    assert.throws(() => normalizePhone('+31612345678 ext. 12', 'NL'));
    assert.throws(() => normalizePhone('Call me at +31612345678', 'NL'));
});

test('phone changes reject mismatched countries before requesting SMS', async () => {
    await assert.rejects(requestContactChange({}, 'phone', '+31612345678', undefined, 'DE'), /does not match/);
    await assert.rejects(requestContactChange({}, 'phone', '+31612345678'), /Select your country/);
});

test('SMS preflight refuses disabled phone providers and automatic confirmation', () => {
    assert.throws(() => requireSmsVerification({ external: { phone: false } }), /not available yet/);
    assert.throws(() => requireSmsVerification({ external: { phone: true }, sms_autoconfirm: true }), /not configured correctly/);
    assert.doesNotThrow(() => requireSmsVerification({ external: { phone: true }, sms_autoconfirm: false }));
});
