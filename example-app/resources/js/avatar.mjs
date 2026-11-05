import { createAvatarCropper } from './avatar-crop.mjs';
import { validatePhoto, photoUploadError } from './post-photo.mjs';

export const AVATAR_BUCKET = 'profile-pictures';

// Keep existing installations usable while the optional picture migration is pending.
export async function queryWithAvatar(query) {
    let response = await query(true);
    const error = response.error;
    if (error && ['42703', 'PGRST204'].includes(error.code) && /avatar_path/.test(error.message || '')) {
        response = await query(false);
        return { ...response, avatarsAvailable: false };
    }
    return { ...response, avatarsAvailable: true };
}

export async function saveAvatar(client, userId, file) {
    validatePhoto(file);
    if (!file) throw new Error('Choose a profile picture first.');
    const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
    const path = `${userId}/${crypto.randomUUID()}.${extension}`;
    const bucket = client.storage.from(AVATAR_BUCKET);
    const { error: uploadError } = await bucket.upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw new Error(photoUploadError(uploadError));
    try {
        const { error } = await client.from('profiles').update({ avatar_path: path }).eq('id', userId).select('id').single();
        if (error) throw error;
    } catch {
        try { await bucket.remove([path]); } catch { /* Keep the original save error. */ }
        throw new Error('Your profile picture could not be saved. Please try again.');
    }
    return path;
}

export async function renderAvatar(node, client, path, displayName = 'Trader') {
    const token = {};
    node.avatarRequest = token;
    node.textContent = Array.from(displayName)[0]?.toUpperCase() || 'T';
    if (!path || !client) return;
    try {
        const { data, error } = await client.storage.from(AVATAR_BUCKET).createSignedUrl(path, 3600);
        if (error || node.avatarRequest !== token) return;
        const image = document.createElement('img');
        image.alt = '';
        image.src = data.signedUrl;
        image.addEventListener('error', () => {
            if (node.avatarRequest === token) node.textContent = Array.from(displayName)[0]?.toUpperCase() || 'T';
        });
        node.replaceChildren(image);
    } catch { /* Keep the initial when a picture cannot load. */ }
}

export function initializeAvatarPicker(container, client, user, profile, onSaved = () => {}, available = true) {
    container.hidden = false;
    const preview = container.querySelector('[data-avatar-preview]');
    const input = container.querySelector('input');
    const save = container.querySelector('button');
    const status = container.querySelector('[role="status"]');
    const cropper = createAvatarCropper(save, preview);
    let selection = 0;
    let previewUrl;
    const clearPreview = () => { if (previewUrl) URL.revokeObjectURL(previewUrl); previewUrl = undefined; };
    renderAvatar(preview, client, profile.avatar_path, profile.display_name);
    if (!available) {
        input.disabled = save.disabled = true;
        status.textContent = 'Profile pictures are not available yet. Your other account settings are ready to use.';
        return;
    }
    input.addEventListener('change', async () => {
        const current = ++selection;
        cropper.clear();
        clearPreview();
        status.textContent = '';
        save.disabled = true;
        try {
            const file = input.files[0];
            validatePhoto(file);
            if (!file) { renderAvatar(preview, client, profile.avatar_path, profile.display_name); return; }
            preview.avatarRequest = {};
            previewUrl = URL.createObjectURL(file);
            const image = document.createElement('img');
            image.alt = 'Selected profile picture preview';
            image.src = previewUrl;
            await image.decode();
            if (current !== selection) return;
            cropper.setImage(image);
            save.disabled = false;
        } catch (error) {
            if (current !== selection) return;
            clearPreview();
            input.value = '';
            renderAvatar(preview, client, profile.avatar_path, profile.display_name);
            status.textContent = error.name === 'EncodingError' ? 'This picture could not be opened. Choose another JPG, PNG or WebP.' : error.message;
        }
    });
    save.addEventListener('click', async () => {
        if (save.disabled) return;
        save.disabled = input.disabled = true;
        cropper.disable(true);
        status.textContent = 'Saving profile picture…';
        try {
            profile.avatar_path = await saveAvatar(client, user.id, await cropper.file());
            input.value = '';
            cropper.clear();
            clearPreview();
            renderAvatar(preview, client, profile.avatar_path, profile.display_name);
            onSaved(profile.avatar_path);
            status.textContent = 'Profile picture saved.';
        } catch (error) { status.textContent = error.message; }
        finally { cropper.disable(false); input.disabled = false; save.disabled = !input.files.length; }
    });
    window.addEventListener('pagehide', clearPreview);
}
