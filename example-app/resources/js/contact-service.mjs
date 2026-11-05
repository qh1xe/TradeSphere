import { normalizePhone } from './phone.mjs';
export { normalizePhone } from './phone.mjs';

export function requireSmsVerification(settings) {
    if (!settings.external?.phone) {
        throw new Error('SMS verification is not available yet. TradeSphere needs to enable its phone provider. Your phone number has not been verified.');
    }
    if (settings.sms_autoconfirm === true) {
        throw new Error('SMS verification is not configured correctly. Please contact support. Your phone number has not been verified.');
    }
}

export async function requestContactChange(client, kind, value, redirectTo, country = '') {
    if (!['email', 'phone'].includes(kind)) throw new Error('Unsupported contact type.');
    const contact = kind === 'phone' ? normalizePhone(value, country) : value.trim();
    if (kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        throw new Error('Enter a valid email address.');
    }
    const { data, error } = await client.auth.updateUser(
        { [kind]: contact },
        kind === 'email' ? { emailRedirectTo: redirectTo } : {},
    );
    if (error) throw error;
    return data.user;
}

export async function verifyPhoneChange(client, phone, token) {
    if (!/^\d{6,10}$/.test(token.trim())) throw new Error('Enter the verification code from your text message.');
    const { data, error } = await client.auth.verifyOtp({ phone: normalizePhone(phone), token: token.trim(), type: 'phone_change' });
    if (error) throw error;
    return data.user;
}
