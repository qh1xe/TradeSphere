export const PHOTO_BUCKET = 'post-photos';
export const PHOTO_LIMIT = 5 * 1024 * 1024;
const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export function photoUploadError(error) {
    const message = String(error?.message || '').toLowerCase();
    if (error?.code === 'NoSuchBucket' || message.includes('bucket not found')) {
        return 'Photo uploads are not set up yet. Please contact the site administrator.';
    }
    if (message.includes('row-level security') || error?.code === 'AccessDenied') {
        return 'Your account does not have permission to upload photos. Please contact the site administrator.';
    }
    if (String(error?.statusCode) === '401' || error?.code === 'InvalidJWT') {
        return 'Your session has expired. Please sign in again before uploading a photo.';
    }
    if (String(error?.statusCode) === '413' || error?.code === 'EntityTooLarge') {
        return 'This photo exceeds the upload limit. Choose a photo smaller than 5 MB.';
    }
    return 'Photo upload failed. Check your connection and try again.';
}

export function validatePhoto(file) {
    if (!file) return;
    if (!extensions[file.type]) throw new Error('Choose a JPG, PNG, or WebP photo.');
    if (!file.size || file.size > PHOTO_LIMIT) throw new Error('Choose a photo smaller than 5 MB.');
}

export async function publishPost(client, userId, body, file) {
    validatePhoto(file);
    let path;
    if (file) {
        path = `${userId}/${crypto.randomUUID()}.${extensions[file.type]}`;
        const { error } = await client.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw new Error(photoUploadError(error));
    }
    try {
        const post = { user_id: userId, body };
        if (path) post.photo_path = path;
        const { error } = await client.from('posts').insert(post);
        if (error) throw error;
    } catch {
        if (path) {
            try { await client.storage.from(PHOTO_BUCKET).remove([path]); } catch { /* Preserve the publishing error. */ }
        }
        throw new Error('Your post was not published. Please try again.');
    }
}
