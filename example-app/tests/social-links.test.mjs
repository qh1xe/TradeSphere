import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSocialLink, loadSocialLinks } from '../resources/js/social-links.mjs';

test('social links accept supported profiles and clearing a link', () => {
    assert.equal(validateSocialLink('instagram', ' https://www.instagram.com/trader '), 'https://www.instagram.com/trader');
    assert.equal(validateSocialLink('discord', 'https://discord.gg/community'), 'https://discord.gg/community');
    assert.equal(validateSocialLink('tiktok', 'https://www.tiktok.com/@trader'), 'https://www.tiktok.com/@trader');
    assert.equal(validateSocialLink('reddit', '  '), '');
});

test('social links reject scripts, impersonating hosts and embedded credentials', () => {
    for (const value of ['javascript:alert(1)', 'http://instagram.com/trader', 'https://instagram.com.evil.test/trader', 'https://evilinstagram.com/trader', 'https://user:pass@instagram.com/trader']) {
        assert.throws(() => validateSocialLink('instagram', value));
    }
    assert.throws(() => validateSocialLink('discord', 'https://instagram.com/trader'));
});

test('social link loading uses the selected member and handles missing entries', async () => {
    let selected;
    const query = { select: () => query, eq: (key, id) => { selected = [key, id]; return query; }, maybeSingle: async () => ({ data: null, error: null }) };
    assert.deepEqual(await loadSocialLinks({ from: table => { assert.equal(table, 'profile_social_links'); return query; } }, 'member-id'), {});
    assert.deepEqual(selected, ['user_id', 'member-id']);
});
