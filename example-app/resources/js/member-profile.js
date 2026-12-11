import { initializeProfileActivity } from './profile-activity';
import { renderSocialLinks } from './social-links.mjs';
import { initializeProfileStats } from './profile-stats.mjs';
import { queryWithAvatar, renderAvatar } from './avatar.mjs';
import { verifiedStaff, staffBadge } from './verified-staff.mjs';
import { trustedTraders, trustedTraderBadge } from './trusted-traders.mjs';
import { getSupabase } from './supabase';

const page = document.getElementById('member-profile-page');
if (page) {
    (async () => {
        const status = page.querySelector('[data-member-status]');
        try {
            const client = getSupabase();
            const {data, error} = await client.auth.getUser();
            if (error && error.name !== 'AuthSessionMissingError') throw error;
            const signin = document.getElementById('member-signin-dialog');
            const requireSignIn = () => {
                if (data.user) return false;
                if (!signin.open) signin.showModal();
                return true;
            };
            document.getElementById('close-member-signin').addEventListener('click', () => signin.close());
            client.auth.onAuthStateChange((_event, session) => {
                if (session?.user?.id !== data.user?.id) location.reload();
            });
            await initializeMemberProfile(client, requireSignIn)(page.dataset.memberId);
            const follow = page.querySelector('[data-member-follow]');
            const memberId = page.dataset.memberId;
            if (data.user?.id === memberId) return;
            const message = page.querySelector('[data-member-message]');
            message.hidden = false;
            let following = false;
            if (data.user) {
                const response = await client.from('follows').select('followed_id').eq('follower_id', data.user.id).eq('followed_id', memberId).maybeSingle();
                if (response.error) throw response.error;
                following = Boolean(response.data);
            }
            const updateFollow = () => {
                follow.textContent = following ? 'Following' : 'Follow';
                follow.setAttribute('aria-pressed', String(following));
            };
            updateFollow(); follow.hidden = false;
            follow.addEventListener('click', async () => {
                if (requireSignIn()) return;
                follow.disabled = true;
                try {
                    const response = following
                        ? await client.from('follows').delete().eq('follower_id', data.user.id).eq('followed_id', memberId)
                        : await client.from('follows').insert({follower_id:data.user.id, followed_id:memberId});
                    if (response.error) throw response.error;
                    following = !following; updateFollow();
                    await initializeProfileStats(page.querySelector('[data-member-stats]'), client, memberId, requireSignIn);
                    status.textContent = following ? 'You are now following this trader.' : 'Trader unfollowed.';
                } catch { status.textContent = 'Your follow could not be saved. Please try again.'; }
                finally { follow.disabled = false; }
            });
        } catch { status.textContent = 'This profile could not load. Please refresh to try again.'; }
    })();
}

export function initializeMemberProfile(client, requireSignIn) {
    const dialog = document.getElementById('member-profile-page') || document.getElementById('member-profile-dialog');
    const heading = dialog.querySelector('#member-profile-title') || dialog.querySelector('h2');
    const status = dialog.querySelector('[data-member-status]') || dialog.querySelector('[role="status"]');
    const about = dialog.querySelector('[data-member-about]');
    const content = dialog.querySelector('[data-member-content]');


    let generation=0;
    dialog.querySelector('[data-member-close]')?.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{++generation;});
    return async id=>{
        const request=++generation;
        content.hidden=true;if (about) about.hidden=true;status.textContent='';
        heading.textContent='Member profile';
        const stats = dialog.querySelector('[data-member-stats]');
        if (stats) { stats.hidden = true; stats.querySelectorAll('[data-profile-stat]').forEach(node => { node.textContent = '…'; }); }
        dialog.querySelector('[data-member-handle]').textContent='';
        dialog.querySelector('[data-member-badge]').replaceChildren();
        dialog.querySelector('[data-member-avatar]').replaceChildren();
        const socials = dialog.querySelector('[data-member-socials]');
        if (socials) { socials.replaceChildren(); socials.hidden = true; }
        if(dialog.showModal && !dialog.open)dialog.showModal();
        try {
            const [response,staff,trusted]=await Promise.all([
                queryWithAvatar(include=>client.from('profiles').select('id,display_name,username,bio,trading_interests'+(include?',avatar_path':'')).eq('id',id).maybeSingle()),
                verifiedStaff(client),
                trustedTraders(client),
            ]);
            if(request!==generation)return;
            if(response.error)throw response.error;
            const profile=response.data;
            if(!profile){status.textContent='This profile is no longer available.';return;}
            heading.textContent=profile.display_name;
            if (page) document.title = profile.display_name + ' | TradeSphere';
            dialog.querySelector('[data-member-handle]').textContent='@'+profile.username;
            const badge=dialog.querySelector('[data-member-badge]');badge.replaceChildren();if(staff.has(id))badge.append(staffBadge());
            if(trusted?.has(id)) badge.append(trustedTraderBadge());
            renderAvatar(dialog.querySelector('[data-member-avatar]'),client,profile.avatar_path,profile.display_name);
            dialog.querySelector('[data-member-bio]').textContent=profile.bio?.trim() || 'This member hasn’t added a bio yet.';
            const interests=dialog.querySelector('[data-member-interests]');interests.textContent=profile.trading_interests?.trim() || '';interests.parentElement.hidden=!interests.textContent;
            content.hidden=false;
            if (about) about.hidden=false;
            if (stats) { stats.hidden = false; initializeProfileStats(stats, client, id, requireSignIn); }
            status.textContent='';
            if (socials) renderSocialLinks(socials, client, id, () => request === generation);
            await initializeProfileActivity(dialog.querySelector('[data-profile-activity]'), client, id);
        } catch {if(request===generation)status.textContent='This profile could not load. Please refresh to try again.';}
    };
}
