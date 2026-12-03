function renderPreview(target, text) {
    const fragment = document.createDocumentFragment();
    const formatting = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g;
    let offset = 0;
    for (const match of text.matchAll(formatting)) {
        fragment.append(text.slice(offset, match.index));
        const element = document.createElement(match[1] ? 'strong' : match[2] ? 'em' : 'code');
        element.textContent = match[1] ?? match[2] ?? match[3];
        fragment.append(element);
        offset = match.index + match[0].length;
    }
    fragment.append(text.slice(offset));
    target.replaceChildren(fragment);
}

export function initializeDiscussionComposer(form) {
    const field = name => form.elements.namedItem(name);
    const title = field('title');
    const body = field('body');
    const tags = [...form.querySelectorAll('[name="tags"]')];
    const scores = [...form.querySelectorAll('[name="score"]')];
    const preview = form.querySelector('[data-preview-content]');
    const previewButton = form.querySelector('[data-discussion-preview]');
    const draftStatus = form.querySelector('[data-draft-status]');
    const textFields = ['title', 'body', 'asset', 'risk', 'invalidation'];
    const checkedTags = () => tags.filter(tag => tag.checked).map(tag => tag.value);
    let draftKey;

    function sync() {
        form.querySelector('#discussion-title-count').textContent = `${title.value.length} / 120`;
        const limitReached = checkedTags().length >= 3;
        tags.forEach(tag => tag.setAttribute('aria-disabled', String(limitReached && !tag.checked)));
        scores.forEach(score => score.parentElement.classList.toggle('is-rated', Number(score.value) <= Number(field('score').value)));
        renderPreview(preview, body.value.trim() || 'Your content preview will appear here.');
    }

    form.addEventListener('input', event => {
        if (event.target.name === 'tags' && checkedTags().length > 3) event.target.checked = false;
        sync();
    });
    previewButton.addEventListener('click', () => {
        preview.hidden = !preview.hidden;
        previewButton.setAttribute('aria-pressed', String(!preview.hidden));
    });
    const formats = {
        bold: ['**', '**', 'bold text'],
        italic: ['*', '*', 'italic text'],
        code: ['`', '`', 'code'],
        list: ['\n- ', '', 'list item'],
        mention: ['@', '', 'username'],
    };
    form.querySelectorAll('[data-format]').forEach(button => button.addEventListener('click', () => {
        const [prefix, suffix, placeholder] = formats[button.dataset.format];
        const {selectionStart: start, selectionEnd: end} = body;
        const selected = body.value.slice(start, end) || placeholder;
        const replacement = prefix + selected + suffix;
        if (body.value.length - (end - start) + replacement.length > body.maxLength) return;
        body.setRangeText(replacement, start, end);
        body.focus();
        body.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
        sync();
    }));
    form.querySelector('[data-attach-chart]').addEventListener('click', () => form.querySelector('#post-photo').click());
    form.querySelector('[data-close-discussion]').addEventListener('click', () => form.closest('dialog').close());

    form.querySelector('[data-save-discussion]').addEventListener('click', () => {
        if (!draftKey) return;
        try {
            const draft = Object.fromEntries(textFields.map(name => [name, field(name).value]));
            Object.assign(draft, {
                type: field('discussionType').value, score: field('score').value,
                tags: checkedTags(), community: form.querySelector('#post-topic').value,
                communityName: form.querySelector('#post-community-picker-search').value,
            });
            localStorage.setItem(draftKey, JSON.stringify(draft));
            draftStatus.textContent = 'Draft saved on this device. Reattach any chart before publishing.';
        } catch {
            draftStatus.textContent = 'This browser could not save the draft.';
        }
    });

    return {
        restore(userId, selectCommunity) {
            if (draftKey) return;
            draftKey = `tradesphere:discussion-draft:${userId}`;
            try {
                const draft = JSON.parse(localStorage.getItem(draftKey));
                if (!draft) return;
                textFields.forEach(name => { field(name).value = String(draft[name] ?? '').slice(0, field(name).maxLength); });
                field('discussionType').value = draft.type;
                if (!field('discussionType').value) field('discussionType')[0].checked = true;
                field('score').value = draft.score;
                const savedTags = Array.isArray(draft.tags) ? draft.tags.slice(0, 3) : [];
                tags.forEach(tag => { tag.checked = savedTags.includes(tag.value); });
                if (draft.community && draft.communityName) selectCommunity({slug: draft.community, name: draft.communityName});
                draftStatus.textContent = 'Saved draft restored.';
            } catch {
                draftStatus.textContent = 'This browser could not restore the draft.';
            }
        },
        sync,
        formatBody() {
            const value = name => field(name).value.trim();
            const metrics = [
                ['Ticker / Asset', value('asset')],
                ['Risk Multiple (R)', value('risk')],
                ['Invalidation Rule', value('invalidation')],
                ['Discipline Score', value('score') && `${value('score')}/5`],
            ].filter(([, metric]) => metric).map(([label, metric]) => `${label}: ${metric}`);
            const selectedTags = checkedTags();
            const metadata = [`Type: ${value('discussionType')}`];
            if (selectedTags.length) metadata.push(`Topics: ${selectedTags.join(', ')}`);
            return [value('title'), [...metadata, ...metrics].join('\n'), value('body')].join('\n\n');
        },
        published() {
            try { localStorage.removeItem(draftKey); } catch { /* Storage may be unavailable. */ }
            draftStatus.textContent = '';
            preview.hidden = true;
            previewButton.setAttribute('aria-pressed', 'false');
            sync();
        },
    };
}
