(() => {
  'use strict';
  // Stable IDs preserve progress saved by the previous learning page.
  const modules = [
    { title: 'The basics', lessons: [
      ['markets', 'What is a market?', 'A market connects buyers and sellers to exchange assets. Prices can rise or fall; future prices are not guaranteed.', 'Who does a market connect?', ['Buyers and sellers', 'Only profitable traders'], 0],
      ['orders', 'Orders & execution', 'A market order seeks the best available price. A limit order sets a price limit but may remain unfilled.', 'A limit order…', ['Always fills', 'May remain unfilled'], 1],
      ['bid-ask', 'Bid & ask', 'The bid is a buyer’s offered price. The ask is a seller’s requested price. Their difference is the spread.', 'What is the spread?', ['The difference between bid and ask', 'Guaranteed profit'], 0],
      ['volume', 'Trading volume', 'Volume measures the quantity traded during a period. It does not predict the next price.', 'Volume measures…', ['Future profit', 'Quantity traded'], 1]
    ] },
    { title: 'Reading the chart', lessons: [
      ['candles', 'Candlestick basics', 'A candle summarizes open, high, low and close. The body connects open and close; wicks extend to the high and low.', 'The body connects…', ['Open and close', 'Only high and low'], 0],
      ['timeframes', 'Understanding timeframes', 'Each candle covers the chart’s selected period. A five-minute candle summarizes five minutes of price activity.', 'A five-minute candle represents…', ['Five trades', 'Five minutes'], 1],
      ['chart-highs', 'Highs & lows', 'The high is the highest traded price in the period. The low is the lowest. The close can fall anywhere in this range.', 'The high is…', ['The highest price in the period', 'The next opening price'], 0],
      ['chart-range', 'Price range', 'A candle’s price range is its high minus its low. This does not tell you whether it closed above its open.', 'A high of 50 and low of 46 give a range of…', ['96', '4'], 1]
    ] },
    { title: 'Risk & good habits', lessons: [
      ['risk', 'Understanding exposure', 'For the same price move, a larger position produces a larger monetary gain or loss. Leverage magnifies both gains and losses.', 'Larger exposure…', ['Magnifies gains and losses', 'Removes risk'], 0],
      ['journal', 'Keep a learning journal', 'Record your reasoning, conditions and outcome. Reviewing your process alongside results can help reveal repeated mistakes.', 'What should a journal record?', ['Only wins', 'Reasoning, conditions and outcomes'], 1],
      ['uncertainty', 'Uncertainty', 'A prediction describes an expectation, not a guarantee. Past results do not guarantee future results.', 'A prediction…', ['May be wrong', 'Is guaranteed'], 0],
      ['review', 'Review & reflect', 'Compare your original reasoning with what happened. Review both positive and negative outcomes and identify what to study next.', 'A useful review includes…', ['Only successes', 'Reasoning and outcomes'], 1]
    ] }
  ];
  const lessons = modules.flatMap(module => module.lessons);
  const key = 'tradesphere.learning.v1';
  let completed = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) completed = new Set(saved.filter(id => lessons.some(lesson => lesson[0] === id)));
  } catch {
    document.getElementById('save-status').textContent = 'Progress is available for this visit; browser storage could not be read.';
  }
  const dialog = document.getElementById('lesson-dialog');
  let current;
  function refresh() {
    document.getElementById('progress-label').textContent = `${completed.size} of ${lessons.length} lessons complete`;
    document.getElementById('course-progress').value = completed.size;
    document.querySelectorAll('[data-lesson]').forEach(button => {
      const lesson = lessons.find(item => item[0] === button.dataset.lesson);
      button.textContent = `${completed.has(lesson[0]) ? '✓ ' : ''}${lesson[1]}`;
    });
  }
  modules.forEach(module => {
    const section = document.createElement('section');
    section.className = 'course-module';
    const heading = document.createElement('h2');
    heading.textContent = module.title;
    const buttons = document.createElement('div');
    buttons.className = 'lesson-buttons';
    module.lessons.forEach(lesson => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lesson-button';
      button.dataset.lesson = lesson[0];
      button.addEventListener('click', () => {
        current = lesson;
        document.getElementById('lesson-title').textContent = lesson[1];
        document.getElementById('lesson-content').textContent = lesson[2];
        document.getElementById('quiz-question').textContent = lesson[3];
        const options = document.getElementById('quiz-options');
        options.replaceChildren();
        lesson[4].forEach((text, index) => {
          const label = document.createElement('label');
          const input = document.createElement('input');
          input.type = 'radio'; input.name = 'answer'; input.value = index; input.required = true;
          label.append(input, ` ${text}`); options.append(label);
        });
        document.getElementById('quiz-feedback').textContent = '';
        dialog.showModal();
      });
      buttons.append(button);
    });
    section.append(heading, buttons);
    document.getElementById('course-list').append(section);
  });
  document.getElementById('close-lesson').addEventListener('click', () => dialog.close());
  document.getElementById('lesson-quiz').addEventListener('submit', event => {
    event.preventDefault();
    const answer = new FormData(event.currentTarget).get('answer');
    if (answer === null || !current) return;
    const correct = Number(answer) === current[5];
    document.getElementById('quiz-feedback').textContent = correct ? 'Correct! Lesson completed.' : 'Not quite. Read the lesson and try again.';
    if (!correct) return;
    completed.add(current[0]);
    try { localStorage.setItem(key, JSON.stringify([...completed])); }
    catch { document.getElementById('save-status').textContent = 'Progress is saved for this visit only.'; }
    refresh();
  });
  refresh();
})();
