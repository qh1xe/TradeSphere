(() => {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const slides = [...hero.querySelectorAll('.hero-slide')];
    const buttons = [...hero.querySelectorAll('[data-slide]')];
    const pause = hero.querySelector('[data-slideshow-pause]');
    let current = 0, timer;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = motion.matches;
    function show(index) {
        current = index;
        slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
    function schedule() {
        clearInterval(timer);
        if (!paused && !document.hidden && !hero.contains(document.activeElement)) {
            timer = setInterval(() => show((current + 1) % slides.length), 6000);
        }
        pause.textContent = paused ? 'Play' : 'Pause';
        pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => { show(i); schedule(); }));
    pause.addEventListener('click', () => { paused = !paused; schedule(); });
    hero.addEventListener('focusin', () => clearInterval(timer));
    hero.addEventListener('focusout', () => setTimeout(schedule, 0));
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
    show(0); schedule();
})();
