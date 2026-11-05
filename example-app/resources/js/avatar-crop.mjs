export function cropRectangle(width, height, zoom = 1, horizontal = 50, vertical = 50) {
    const size = Math.min(width, height) / Math.max(1, Math.min(3, zoom));
    return { x: (width - size) * Math.max(0, Math.min(100, horizontal)) / 100,
        y: (height - size) * Math.max(0, Math.min(100, vertical)) / 100, size };
}

export function createAvatarCropper(before, preview) {
    const panel = document.createElement('fieldset');
    panel.className = 'avatar-cropper';
    panel.hidden = true;
    const legend = document.createElement('legend');
    legend.textContent = 'Adjust your picture';
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Profile picture crop preview');
    const context = canvas.getContext('2d');
    panel.append(legend, canvas);
    let source;
    const sliders = [];
    const thumbnail = document.createElement('canvas');
    thumbnail.width = thumbnail.height = 128;
    const draw = () => {
        if (!source) return;
        const {x, y, size} = cropRectangle(source.naturalWidth, source.naturalHeight, ...sliders.map(slider => Number(slider.value)));
        context.clearRect(0, 0, 512, 512);
        context.drawImage(source, x, y, size, size, 0, 0, 512, 512);
        const thumb = thumbnail.getContext('2d');
        thumb.clearRect(0, 0, 128, 128);
        thumb.drawImage(canvas, 0, 0, 128, 128);
    };
    for (const [text, min, max, step, value] of [['Zoom', 1, 3, .01, 1], ['Left / right', 0, 100, 1, 50], ['Up / down', 0, 100, 1, 50]]) {
        const label = document.createElement('label');
        label.textContent = text;
        const slider = document.createElement('input');
        slider.type = 'range';
        Object.assign(slider, {min, max, step, value});
        slider.addEventListener('input', draw);
        sliders.push(slider);
        label.append(slider);
        panel.append(label);
    }
    before.before(panel);
    return {
        setImage(image) {
            source = image;
            sliders.forEach((slider, index) => { slider.value = index ? 50 : 1; });
            panel.hidden = false;
            preview.avatarRequest = {};
            preview.replaceChildren(thumbnail);
            draw();
        },
        clear() { source = undefined; panel.hidden = true; },
        disable(value) { panel.disabled = value; },
        async file() {
            if (!source) throw new Error('Choose a picture and wait for the preview to load.');
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error('Your picture could not be prepared. Please select it again.');
            return new File([blob], 'profile-picture.png', {type: 'image/png'});
        },
    };
}
