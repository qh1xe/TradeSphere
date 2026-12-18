import '../css/account-security.css';

async function authResult(request) {
    const { data, error } = await request;
    if (error) throw error;
    return data;
}

export function watchAuthenticatorChallenge(auth) {
    const dialog = document.createElement('dialog');
    dialog.className = 'authenticator-challenge';
    dialog.setAttribute('aria-labelledby', 'authenticator-challenge-title');
    dialog.innerHTML = `
        <form>
            <h2 id="authenticator-challenge-title">Verify your sign-in</h2>
            <label for="authenticator-factor">Authenticator app</label>
            <select id="authenticator-factor" required></select>
            <label for="authenticator-challenge-code">Six-digit code</label>
            <input id="authenticator-challenge-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required>
            <p role="status"></p>
            <button type="submit" disabled>Verify</button>
            <button type="button">Sign out</button>
        </form>`;
    const form = dialog.querySelector('form');
    const factor = dialog.querySelector('select');
    const code = dialog.querySelector('input');
    const status = dialog.querySelector('[role="status"]');
    const verify = dialog.querySelector('[type="submit"]');
    const signOut = dialog.querySelector('[type="button"]');
    let revision = 0;
    let verified = false;

    dialog.addEventListener('cancel', event => event.preventDefault());
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (verify.disabled) return;
        const current = revision;
        verify.disabled = signOut.disabled = true;
        try {
            await authResult(auth.mfa.challengeAndVerify({ factorId: factor.value, code: code.value }));
            verified = true;
            window.location.reload();
        } catch {
            if (revision !== current) return;
            status.textContent = 'Verification failed. Enter a fresh code from your authenticator app.';
            code.value = '';
            verify.disabled = signOut.disabled = false;
            code.focus();
        }
    });
    signOut.addEventListener('click', async () => {
        signOut.disabled = verify.disabled = true;
        try {
            await authResult(auth.signOut({ scope: 'local' }));
        } catch {
            status.textContent = 'Sign-out failed. Try again.';
            signOut.disabled = false;
            verify.disabled = !factor.value;
        }
    });

    auth.onAuthStateChange((event, session) => {
        if (!['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED'].includes(event)) return;
        const current = ++revision;
        // Supabase auth methods must run after the auth-state callback releases its lock.
        setTimeout(async () => {
            if (current !== revision || verified) return;
            if (!session) {
                if (dialog.open) dialog.close();
                return;
            }
            try {
                const levels = await authResult(auth.mfa.getAuthenticatorAssuranceLevel(session.access_token));
                if (current !== revision || verified) return;
                if (levels.currentLevel === 'aal2' || levels.nextLevel !== 'aal2') {
                    if (dialog.open) dialog.close();
                    return;
                }
                const factors = await authResult(auth.mfa.listFactors());
                if (current !== revision || verified) return;
                factor.replaceChildren(...factors.totp.map((item, index) =>
                    new Option(item.friendly_name || `Authenticator app ${index + 1}`, item.id)));
                status.textContent = factors.totp.length ? '' : 'No supported authenticator was found. Sign out and contact support.';
                verify.disabled = !factors.totp.length;
            } catch {
                if (current !== revision || verified) return;
                status.textContent = 'Could not check your sign-in. Refresh the page to retry.';
                verify.disabled = true;
            }
            signOut.disabled = false;
            if (!dialog.isConnected) document.body.append(dialog);
            if (!dialog.open) dialog.showModal();
        }, 0);
    });
}

export function initializeAccountSecurity(auth) {
    const section = document.getElementById('account-security');
    if (!section) return;
    const status = section.querySelector('[role="status"]');
    const add = document.getElementById('authenticator-add');
    const provider = document.getElementById('authenticator-provider');
    const instructions = document.getElementById('authenticator-instructions');
    const options = document.getElementById('authenticator-options');
    let canEnroll = false;
    function updateControls() {
        options.hidden = add.hidden = !canEnroll || Boolean(pendingFactor);
        provider.disabled = busy || options.hidden;
        add.disabled = provider.disabled || !provider.value;
    }
    provider.addEventListener('change', updateControls);
    const setup = document.getElementById('authenticator-setup');
    const qr = document.getElementById('authenticator-qr');
    const secret = document.getElementById('authenticator-secret');
    const code = document.getElementById('authenticator-code');
    const list = document.getElementById('authenticator-list');
    const signOut = document.getElementById('signout-everywhere');
    let pendingFactor;
    let busy = false;

    async function run(action, failure) {
        if (busy) return;
        busy = true;
        status.textContent = '';
        updateControls();
        section.querySelectorAll('button').forEach(button => { button.disabled = true; });
        try {
            await action();
        } catch {
            status.textContent = failure;
        } finally {
            busy = false;
            section.querySelectorAll('button').forEach(button => { button.disabled = false; });
            updateControls();
        }
    }

    async function refreshFactors() {
        canEnroll = false;
        const { all } = await authResult(auth.mfa.listFactors());
        const factors = all.filter(factor => factor.factor_type === 'totp');
        canEnroll = factors.length === 0;
        list.replaceChildren(...factors.filter(factor => factor.id !== pendingFactor)
            .map((factor, index) => {
                const active = factor.status === 'verified';
                const name = factor.friendly_name || 'Authenticator app (name unavailable)';
                const item = document.createElement('li');
                const remove = document.createElement('button');
                remove.type = 'button';
                item.dataset.state = active ? 'active' : 'unfinished';
                remove.textContent = active ? 'Remove authenticator' : 'Discard unfinished setup';
                remove.setAttribute('aria-label', remove.textContent + ' — ' + name + ' ' + (index + 1));
                remove.addEventListener('click', () => {
                    if (!window.confirm('Remove this authenticator from your account?')) return;
                    run(async () => {
                        await authResult(auth.mfa.unenroll({ factorId: factor.id }));
                        await refreshFactors();
                    }, 'Unable to remove the authenticator. Sign in again and retry.');
                });
                item.append((active ? 'Active — ' : 'Setup incomplete — ') + name, remove);
                return item;
            }));
        return factors.some(factor => factor.status === 'verified');
    }

    function clearSetup() {
        pendingFactor = undefined;
        qr.removeAttribute('src');
        secret.textContent = '';
        provider.value = '';
        setup.reset();
        setup.hidden = true;
    }

    add.addEventListener('click', () => run(async () => {
        if (pendingFactor || !provider.value) return;
        await refreshFactors();
        if (!canEnroll) return;
        const microsoft = provider.value === 'microsoft';
        const friendlyName = microsoft ? 'Microsoft Authenticator' : 'Authenticator app (other)';
        const enrollment = await authResult(auth.mfa.enroll({ factorType: 'totp', issuer: 'TradeSphere', friendlyName }));
        instructions.textContent = microsoft
            ? 'In Microsoft Authenticator, tap + and choose Other account. Scan the QR code or enter the setup key, then enter the six-digit code below.'
            : 'In your authenticator app, add a time-based account. Scan the QR code or enter the setup key, then enter the six-digit code below.';
        pendingFactor = enrollment.id;
        qr.src = enrollment.totp.qr_code;
        secret.textContent = enrollment.totp.secret;
        setup.hidden = false;
        code.focus();
    }, 'Unable to start authenticator setup. Try again.'));

    setup.addEventListener('submit', event => {
        event.preventDefault();
        if (!pendingFactor) return;
        run(async () => {
            if (await refreshFactors()) {
                clearSetup();
                await refreshFactors();
                status.textContent = 'An authenticator is already active. Remove it before switching apps.';
                return;
            }
            await authResult(auth.mfa.challengeAndVerify({ factorId: pendingFactor, code: code.value }));
            clearSetup();
            window.location.reload();
        }, 'Verification failed. Enter a fresh code from your authenticator app.');
    });

    document.getElementById('authenticator-cancel').addEventListener('click', () => run(async () => {
        await authResult(auth.mfa.unenroll({ factorId: pendingFactor }));
        clearSetup();
        await refreshFactors();
    }, 'Unable to cancel setup. Try again.'));

    signOut.addEventListener('click', () => {
        if (!window.confirm('Sign out of TradeSphere on all devices, including this one?')) return;
        run(async () => {
            await authResult(auth.signOut({ scope: 'global' }));
            window.location.replace('/login');
        }, 'Unable to sign out of all devices. Try again.');
    });

    run(refreshFactors, 'Authenticators could not be loaded. Refresh to try again.');
}
