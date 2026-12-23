(() => {
    const faq = document.querySelector('main.faq');
    const tools = faq.querySelector('.faq-tools');
    const search = tools.querySelector('input');
    const buttons = tools.querySelectorAll('button');
    let topic = '0';

    function filter() {
        const query = search.value.trim().toLowerCase();
        let total = 0;
        for (const section of faq.querySelectorAll('section')) {
            let count = 0;
            for (const item of section.querySelectorAll('details')) {
                item.hidden = (topic !== '0' && item.dataset.topic !== topic)
                    || !item.textContent.toLowerCase().includes(query);
                if (!item.hidden) count++;
            }
            section.hidden = !count;
            section.querySelector('small').textContent =
                String(count).padStart(2, '0') + (count === 1 ? ' QUESTION' : ' QUESTIONS');
            total += count;
        }
        faq.querySelector('[role="status"]').hidden = total > 0;
    }

    for (const button of buttons) {
        button.addEventListener('click', () => {
            topic = button.value;
            for (const option of buttons) option.setAttribute('aria-pressed', option === button);
            filter();
        });
    }
    search.addEventListener('input', filter);
    tools.hidden = false;
    filter();
})();
