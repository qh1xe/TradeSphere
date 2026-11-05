import {getSupabase} from './supabase';
import {requestPasswordReset,saveRecoveryPassword} from './password-recovery-service.mjs';
const form=document.getElementById('password-recovery-form');
if(form) {
    const status=document.getElementById('recovery-status');
    const resend=document.getElementById('recovery-resend');
    const submit=form.querySelector('button');
    const reset=form.dataset.mode==='reset';
    const label=submit.textContent;
    let client, busy=false;
    form.addEventListener('submit',async event=>{
        event.preventDefault();
        if(!client || busy || !form.reportValidity()) return;
        busy=true;submit.disabled=true;submit.textContent='Please wait…';
        try {
            if(reset) {
                await saveRecoveryPassword(client,document.getElementById('recovery-password').value,document.getElementById('recovery-confirm').value);
                form.reset();form.hidden=true;
                status.textContent='Your password has been updated. You can now log in with your new password.';
                // End this recovery session so the next login uses the new password.
                await client.auth.signOut({scope:'local'});
            } else {
                await requestPasswordReset(client,document.getElementById('recovery-email').value,location.origin);
                status.textContent='If an account exists for that email, you’ll receive a reset link. Check your inbox and spam folder.';
            }
        } catch(error) {status.textContent=error.message;}
        finally {busy=false;submit.disabled=false;submit.textContent=label;}
    });
    (async()=>{
        try {
            const callback=new URLSearchParams(location.hash.slice(1));
            const query=new URLSearchParams(location.search);
            const failed=callback.has('error') || query.has('error');
            client=getSupabase();
            if(reset) {
                const {data,error}=await client.auth.getUser();
                history.replaceState(null,'',location.pathname);
                if(failed || error || !data?.user) {
                    status.textContent='This reset link is invalid or expired. Please request a new one.';resend.hidden=false;return;
                }
                form.hidden=false;
            }
            submit.disabled=false;
        } catch {status.textContent='Password reset could not be initialized. Please refresh to try again.';resend.hidden=!reset;}
    })();
}
