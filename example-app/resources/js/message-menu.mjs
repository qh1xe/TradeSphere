export function positionMessagePopover(actions, trigger, container = trigger) {
        const viewport = window.visualViewport;
        const viewportLeft = viewport?.offsetLeft || 0;
        const viewportTop = viewport?.offsetTop || 0;
        const boundary = container.closest('[data-message-thread]')?.getBoundingClientRect();
        const left = Math.max(viewportLeft, boundary?.left ?? viewportLeft);
        const top = Math.max(viewportTop, boundary?.top ?? viewportTop);
        const right = Math.min(viewportLeft + (viewport?.width || window.innerWidth), boundary?.right ?? Infinity);
        const bottom = Math.min(viewportTop + (viewport?.height || window.innerHeight), boundary?.bottom ?? Infinity);
        const width = right - left;
        const height = bottom - top;
        const anchor = trigger.getBoundingClientRect();
        const gap = 8;
        actions.style.maxWidth = `${Math.max(0, width - gap * 2)}px`;
        const below = Math.max(0, top + height - anchor.bottom - gap * 2);
        const above = Math.max(0, anchor.top - top - gap * 2);
        actions.style.maxHeight = `${Math.max(above, below)}px`;
        const box = actions.getBoundingClientRect();
        const y = below >= box.height || below >= above ? anchor.bottom + gap : anchor.top - gap - box.height;
        actions.style.left = `${Math.max(left + gap, Math.min(anchor.right - box.width, left + width - gap - box.width))}px`;
        actions.style.top = `${Math.max(top + gap, Math.min(y, top + height - gap - box.height))}px`;
    }

export function attachMessageMenu(menu, trigger, actions) {
    actions.setAttribute('popover', 'manual');
    const close = () => { menu.open = false; };
    const position = () => positionMessagePopover(actions, trigger, menu);
    menu.addEventListener('toggle', () => {
        if (menu.open) {
            actions.showPopover();
            position();
            window.addEventListener('resize', close);
            window.addEventListener('scroll', close, true);
            window.visualViewport?.addEventListener('resize', close);
        } else {
            actions.hidePopover();
            window.removeEventListener('resize', close);
            window.removeEventListener('scroll', close, true);
            window.visualViewport?.removeEventListener('resize', close);
        }
    });
}
