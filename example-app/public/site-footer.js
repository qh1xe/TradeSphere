(() => {
    const form = document.querySelector('[data-footer-updates]');
    if (!form) return;
    form.addEventListener('submit', event => {
        event.preventDefault();
        const email = new FormData(form).get('email');
        const message = encodeURIComponent(`Please add ${email} to TradeSphere community updates.`);
        window.location.href = `${form.action}&body=${message}`;
    });

    document.querySelector('[data-footer-updates-link]').hidden = true;
    form.hidden = false;
})();
