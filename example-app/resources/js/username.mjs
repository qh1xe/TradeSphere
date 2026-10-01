export const normalizeUsername = (value) => value.trim().toLowerCase();
export const validUsername = (value) => /^[a-z0-9_]{3,50}$/.test(normalizeUsername(value));
export const usernameAvailableAt = (changedAt) => changedAt
    ? new Date(new Date(changedAt).getTime() + 14 * 24 * 60 * 60 * 1000) : null;
export function usernameError(error) {
    if (error?.code === '23505') return 'That username is already taken. Please choose another.';
    if (error?.message?.includes('username_cooldown')) return 'You can only change your username once every 14 days. Refresh to see when it becomes available.';
    if (error?.message?.includes('username_invalid')) return 'Use 3–50 letters, numbers or underscores for your username.';
    return 'Your profile could not be saved. Please try again.';
}
