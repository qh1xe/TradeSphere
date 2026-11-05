const topic = document.getElementById('contact-topic');
if (topic) {
    const field = document.getElementById('contact-other-topic-field');
    const input = document.getElementById('contact-other-topic');
    const update = () => {
        const other = topic.value === 'Other';
        field.hidden = !other;
        input.disabled = !other;
        input.required = other;
    };
    topic.addEventListener('change', update);
    update();
}
