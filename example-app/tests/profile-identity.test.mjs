import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeIdentityEditor } from '../resources/js/profile-identity.mjs';

function setup(field = 'display_name', changedAt = null) {
    const element = () => ({ value: '', textContent: '', disabled: false, readOnly: false, handlers: {},
        addEventListener(type, fn) { this.handlers[type] = fn; }, focus() {}, reportValidity: () => true });
    const input = element(), save = element(), cancel = element(), status = element(), label = element(), note = element();
    const form = element(), editor = element();
    form.querySelector = selector => ({ input, '[type="submit"]': save, '[data-identity-cancel]': cancel, '[role="status"]': status, '#profile-username-note': note })[selector];
    editor.querySelector = selector => selector === 'form' ? form : element();
    editor.open = true;
    const root = { querySelector: selector => selector.startsWith('[data-identity-editor=') ? (selector.includes(`"${field}"`) ? editor : null) : label };
    const writes = [];
    let failure = null;
    const client = { from: () => ({ update(payload) { writes.push(payload); return { eq: () => ({ select: () => ({ single: async () => ({ data: { [field]: payload[field], username_changed_at: new Date().toISOString() }, error: failure }) }) }) }; } }), auth: { updateUser: async () => ({ error: null }) } };
    globalThis.window = { addEventListener() {} };
    initializeIdentityEditor(client, { id: 'member' }, { display_name: 'Chloe', username: 'chloe', username_changed_at: changedAt }, root);
    return { input, save, cancel, status, label, editor, writes, fail: error => { failure = error; }, submit: () => form.handlers.submit({ preventDefault() {} }) };
}

test('display name saves independently and updates the header', async () => {
    const ui = setup(); ui.input.value = '  New name  '; await ui.submit();
    assert.equal(ui.writes[0].display_name, 'New name');
    assert.equal('bio' in ui.writes[0], false);
    assert.equal('username' in ui.writes[0], false);
    assert.equal(ui.label.textContent, 'New name'); assert.equal(ui.editor.open, false);
});
test('cancel discards edits without saving', () => {
    const ui = setup(); ui.input.value = 'Draft'; ui.cancel.handlers.click();
    assert.equal(ui.input.value, 'Chloe'); assert.equal(ui.editor.open, false); assert.equal(ui.writes.length, 0);
});
test('invalid and blank identity values never reach the database', async () => {
    const name = setup(); name.input.value = '   '; await name.submit(); assert.equal(name.writes.length, 0);
    const username = setup('username'); username.input.value = 'bad name!'; await username.submit(); assert.equal(username.writes.length, 0);
});
test('username saves normalized value and applies the cooldown', async () => {
    const ui = setup('username'); ui.input.value = '  NEW_NAME '; await ui.submit();
    assert.equal(ui.writes[0].username, 'new_name'); assert.equal(ui.label.textContent, '@new_name');
    assert.equal(ui.input.readOnly, true); assert.equal(ui.save.disabled, true);
});
test('username cooldown blocks submission', async () => {
    const ui = setup('username', new Date().toISOString()); ui.input.value = 'another'; await ui.submit();
    assert.equal(ui.writes.length, 0); assert.equal(ui.save.disabled, true);
});
test('duplicate username keeps editor open and preserves saved header', async () => {
    const ui = setup('username'); ui.fail({ code: '23505' }); ui.input.value = 'taken'; await ui.submit();
    assert.match(ui.status.textContent, /already taken/); assert.equal(ui.editor.open, true);
    assert.equal(ui.label.textContent, '@chloe'); assert.equal(ui.save.disabled, false);
});
