export const emojiGroups = {
    Faces: [['😀','grin happy'],['😃','smile happy'],['😄','laugh smile'],['😁','beaming grin'],['😅','sweat relief'],['😂','laugh tears'],['🤣','rolling laugh'],['😊','blush happy'],['🙂','smile'],['🙃','upside down'],['😉','wink'],['😍','heart eyes love'],['🥰','love hearts'],['🤩','star eyes'],['😎','cool sunglasses'],['🤔','thinking'],['🫡','salute'],['🤗','hug'],['🤭','giggle'],['😮','surprised wow'],['😲','astonished'],['😢','sad cry'],['😭','cry sob'],['😬','grimace'],['😴','sleep'],['😡','angry'],['🥳','party celebrate'],['🤯','mind blown']],
    Gestures: [['👍','thumbs up like'],['👎','thumbs down dislike'],['👏','clap applause'],['🙌','hooray raised hands'],['🤝','handshake agree'],['🙏','thanks pray'],['💪','strong muscle'],['👋','wave hello'],['👌','okay'],['✌️','peace'],['🤞','fingers crossed luck'],['🤟','love you'],['🫶','heart hands'],['👀','eyes looking']],
    Hearts: [['❤️','red heart love'],['🧡','orange heart'],['💛','yellow heart'],['💚','green heart'],['💙','blue heart'],['💜','purple heart'],['🖤','black heart'],['🤍','white heart'],['💔','broken heart'],['💕','two hearts']],
    Celebrate: [['🎉','party celebrate'],['🎊','confetti'],['🔥','fire hot'],['✨','sparkles'],['⭐','star'],['💯','hundred perfect'],['✅','check yes done'],['❌','cross no'],['🚀','rocket'],['🏆','trophy winner'],['🥇','gold medal'],['💡','idea light'],['📈','chart up growth'],['📉','chart down'],['💰','money'],['☕','coffee'],['🍀','luck clover'],['🌟','glowing star']]
};
export const reactionEmojis = new Set(Object.values(emojiGroups).flat().map(([emoji]) => emoji));
export const quickReactions = ['👍','❤️','😂','😮','😢','🎉'];
export function renderReactionPicker(container, current, onSelect) {
    const make = (tag, text, className) => { const el = document.createElement(tag); el.textContent = text; if(className) el.className = className; return el; };
    const quick = make('div', '', 'reaction-quick-row');
    function emojiButton(emoji, label) {
        const button = make('button', emoji, 'reaction-emoji'); button.type = 'button';
        button.title = label; button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(current === emoji));
        button.addEventListener('click', () => onSelect(current === emoji ? null : emoji));
        return button;
    }
    for(const emoji of quickReactions) quick.append(emojiButton(emoji, Object.values(emojiGroups).flat().find(row => row[0] === emoji)[1]));
    const more = make('button', '+', 'reaction-more'); more.type = 'button'; more.setAttribute('aria-label','More reactions'); more.setAttribute('aria-expanded','false');
    const gallery = make('div', '', 'reaction-gallery'); gallery.hidden = true;
    const search = make('input',''); search.type = 'search'; search.placeholder = 'Search emojis…'; search.setAttribute('aria-label','Search emojis');
    const filters = make('div', '', 'reaction-categories'); filters.setAttribute('aria-label','Emoji categories');
    const grid = make('div', '', 'reaction-emoji-grid'); grid.setAttribute('aria-label','Emojis');
    const count = make('p','','reaction-results'); count.setAttribute('role','status');
    let category = 'All';
    function render() {
        const term = search.value.trim().toLowerCase();
        const entries = (category === 'All' ? Object.values(emojiGroups).flat() : emojiGroups[category]).filter(([emoji,label])=> !term || label.includes(term) || emoji.includes(term));
        grid.replaceChildren(...entries.map(([emoji,label])=>emojiButton(emoji,label)));
        count.textContent = entries.length ? '' : 'No emojis found. Try another search.';
        filters.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.textContent === category)));
    }
    for(const name of ['All',...Object.keys(emojiGroups)]) {
        const button = make('button',name); button.type='button'; button.addEventListener('click',()=>{category=name; render();}); filters.append(button);
    }
    search.addEventListener('input',render);
    more.addEventListener('click',()=>{gallery.hidden=!gallery.hidden; more.setAttribute('aria-expanded',String(!gallery.hidden)); if(!gallery.hidden) search.focus();});
    quick.append(more); gallery.append(search,filters,grid,count); container.append(quick,gallery); render();
}
