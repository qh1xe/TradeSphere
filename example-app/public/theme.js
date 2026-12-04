(() => {
    const root = document.documentElement;
    const key = 'tradesphere-theme';
    const legacyKey = 'tradesphere-community-theme';
    let theme = 'dark';

    try {
        theme = (localStorage.getItem(key) ?? localStorage.getItem(legacyKey)) === 'light' ? 'light' : 'dark';
    } catch {
        // Private or restricted browsing can block storage.
    }

    root.dataset.theme = theme;

    document.addEventListener('DOMContentLoaded', () => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'site-theme-toggle';
        button.setAttribute('aria-label', 'Dark mode');
        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        button.append(icon);

        function apply(nextTheme) {
            root.dataset.theme = nextTheme;
            const dark = nextTheme === 'dark';
            button.setAttribute('aria-pressed', String(dark));
            button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
            icon.textContent = dark ? '☼' : '☾';
        }

        apply(theme);
        button.addEventListener('click', event => {
            event.stopPropagation();
            const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            apply(nextTheme);
            try {
                localStorage.setItem(key, nextTheme);
            } catch {
                // The toggle still works for this page.
            }
        });
        window.addEventListener('storage', event => {
            if (event.key === key || event.key === null) {
                apply(event.newValue === 'light' ? 'light' : 'dark');
            }
        });

        const messageSlot = document.querySelector('[data-theme-control]');
        if (messageSlot) {
            const messaging = messageSlot.closest('#member-messaging');
            function placeMessageToggle() {
                (messaging.hidden ? document.body : messageSlot).append(button);
            }
            placeMessageToggle();
            new MutationObserver(placeMessageToggle).observe(messaging, { attributeFilter: ['hidden'] });
            return;
        }

        const sidebar = document.querySelector('.terminal-info-sidebar nav');
        const menu = document.querySelector('.terminal-info .navbar-links');
        if (!sidebar || !menu) {
            document.body.append(button);
            return;
        }

        const mobile = window.matchMedia('(max-width: 860px)');
        const menuItem = document.createElement('li');
        menuItem.className = 'site-theme-menu-item';
        function placeToggle() {
            if (mobile.matches) {
                menuItem.append(button);
                menu.append(menuItem);
            } else {
                sidebar.append(button);
                menuItem.remove();
            }
        }
        placeToggle();
        mobile.addEventListener('change', placeToggle);
    });
})();
