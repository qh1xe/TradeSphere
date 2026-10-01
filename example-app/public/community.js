const search = document.querySelector('#community-search');
const post = document.querySelector('[data-community-post]');
const empty = document.querySelector('.community-empty');

search?.addEventListener('input', () => {
    const matches = post.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
    post.hidden = !matches;
    empty.hidden = matches;
});

document.querySelector('[data-like-post]')?.addEventListener('click', (event) => {
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
});
