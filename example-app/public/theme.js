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
        button.addEventListener('click', () => {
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

        document.body.append(button);
    });
})();
