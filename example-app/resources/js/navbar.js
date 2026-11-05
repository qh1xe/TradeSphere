const navbar = document.querySelector('.navbar:has(.navbar-links)');
if (navbar) {
    const links = navbar.querySelector('.navbar-links');
    links.id = 'navigation-links';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'navbar-toggle';
    toggle.setAttribute('aria-label', 'Menu');
    const icon = document.createElement('span');
    icon.className = 'navbar-toggle-icon';
    icon.setAttribute('aria-hidden', 'true');
    toggle.append(icon);
    toggle.setAttribute('aria-controls', links.id);
    toggle.setAttribute('aria-expanded', 'false');
    navbar.prepend(toggle);
    function close() {
        navbar.classList.remove('navbar-open');
        toggle.setAttribute('aria-expanded', 'false');
    }
    toggle.addEventListener('click', () => {
        const open = navbar.classList.toggle('navbar-open');
        toggle.setAttribute('aria-expanded', String(open));
    });
    navbar.addEventListener('keydown', event => {
        if (event.key === 'Escape') { close(); toggle.focus(); }
    });
    document.addEventListener('click', event => { if (!navbar.contains(event.target)) close(); });
    links.addEventListener('click', close);
    const desktop = matchMedia('(min-width: 1101px)');
    desktop.addEventListener('change', close);
    function update() { navbar.classList.toggle('navbar-scrolled', scrollY > 40); }
    window.addEventListener('scroll', update, {passive: true});
    update();
}
