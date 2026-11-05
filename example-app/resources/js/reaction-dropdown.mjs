import { renderReactionPicker } from './reaction-picker.mjs';
import { positionMessagePopover } from './message-menu.mjs';
let active;
export function closeReactionDropdown() { active?.(); }
export function openReactionDropdown(trigger, current, onSelect) {
    closeReactionDropdown();
    const panel = document.createElement('div');
    panel.className = 'message-action-dialog message-reaction-dropdown';
    panel.setAttribute('popover', 'auto');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'React to message');
    panel.id = 'message-reaction-dropdown';
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-controls', panel.id);
    const feedback = document.createElement('p'); feedback.setAttribute('role', 'status');
    let busy = false;
    const position = () => positionMessagePopover(panel, trigger);
    const close = () => {
        observer.disconnect();
        window.removeEventListener('resize', close);
        window.removeEventListener('scroll', onScroll, true);
        window.visualViewport?.removeEventListener('resize', close);
        trigger.setAttribute('aria-expanded', 'false');
        panel.remove();
        if (active === close) active = null;
    };
    const onScroll = event => { if (!panel.contains(event.target)) close(); };
    const observer = new ResizeObserver(position);
    renderReactionPicker(panel, current, async emoji => {
        if (busy) return;
        busy = true; feedback.textContent = 'Saving…';
        panel.querySelectorAll('button').forEach(button => { button.disabled = true; });
        try { await onSelect(emoji); close(); trigger.focus(); }
        catch (error) { feedback.textContent = error.message; }
        finally { busy = false; panel.querySelectorAll('button').forEach(button => { button.disabled = false; }); }
    });
    panel.append(feedback);
    document.body.append(panel);
    panel.addEventListener('toggle', event => { if (event.newState === 'closed') close(); });
    panel.addEventListener('keydown', event => { if (event.key === 'Escape') { close(); trigger.focus(); } });
    panel.showPopover(); position(); observer.observe(panel);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', onScroll, true);
    window.visualViewport?.addEventListener('resize', close);
    active = close;
    panel.querySelector('button')?.focus();
}
