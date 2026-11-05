export async function requestPasswordReset(client, email, origin) {
    const {error} = await client.auth.resetPasswordForEmail(email.trim(), {redirectTo:new URL('/reset-password',origin).href});
    if(error) throw new Error(error.code === 'over_email_send_rate_limit' ? 'Too many requests. Please wait before requesting another link.' : 'The reset email could not be sent. Please try again.');
}
export async function saveRecoveryPassword(client, password, confirmation) {
    if(password.length<8) throw new Error('Use at least 8 characters for your password.');
    if(password!==confirmation) throw new Error('The passwords do not match.');
    const {data:user, error:sessionError} = await client.auth.getUser();
    if(sessionError || !user?.user) throw new Error('Your reset link has expired. Request a new link.');
    const {error} = await client.auth.updateUser({password});
    if(error) throw new Error(error.message || 'Your password could not be updated. Please try again.');
}
