// Listening Drills: Cloze Chunk Catch + Number & Platform Speed Drill

window.BahnApp = window.BahnApp || {};
window.BahnApp.Views = window.BahnApp.Views || {};

(function () {
  const local = {
    drillMode: 'cloze', // 'cloze' | 'numbers'
    clozeIdx: 0,
    typeMode: false,
    answered: null, // { correct, chosenText }
    numChallenge: null,
    numResult: null
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateNumberChallenge() {
    const trains = ['ICE 572', 'ICE 840', 'RE 1', 'RE 9', 'RB 26', 'S3', 'S7'];
    const cities = ['München Hauptbahnhof', 'Köln Hauptbahnhof', 'Frankfurt Hauptbahnhof', 'Berlin Ostbahnhof', 'Hamburg-Altona'];
    const delays = [10, 15, 20, 25, 35, 40, 45];
    const platforms = [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14];

    const train = trains[Math.floor(Math.random() * trains.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const delay = delays[Math.floor(Math.random() * delays.length)];
    const oldGleis = platforms[Math.floor(Math.random() * platforms.length)];
    let newGleis = platforms[Math.floor(Math.random() * platforms.length)];
    while (newGleis === oldGleis) {
      newGleis = platforms[Math.floor(Math.random() * platforms.length)];
    }
    const hour = 8 + Math.floor(Math.random() * 13);
    const min = [12, 18, 24, 35, 42, 55][Math.floor(Math.random() * 6)];

    const text = `Achtung am Gleis ${oldGleis}: Information zu ${train} nach ${city}, planmäßige Abfahrt ${hour} Uhr ${min}: heute circa ${delay} Minuten später und abweichend von Gleis ${newGleis}.`;

    return {
      text,
      train,
      city,
      delay,
      oldGleis,
      newGleis,
      time: `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`
    };
  }

  function renderCloze(container, refresh) {
    const drills = window.BahnData.CLOZE_DRILLS || [];
    if (local.clozeIdx >= drills.length) local.clozeIdx = 0;
    const item = drills[local.clozeIdx];
    const state = window.BahnApp.Storage.getState();

    // Stable order per item unless answered
    const choices = item._shuffled || (item._shuffled = shuffle(item.choices));

    container.innerHTML = `
      <div class="card" style="max-width:780px; margin:0 auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <span class="role-tag role-opening">Drill ${local.clozeIdx + 1} of ${drills.length} · Score: ${state.drillScore.correct}/${state.drillScore.total}</span>
          <div style="display:flex; gap:8px; align-items:center;">
            <label style="font-size:13px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:5px;">
              <input type="checkbox" id="cloze-type-toggle" ${local.typeMode ? 'checked' : ''} />
              ⌨️ Typing Mode
            </label>
            <button class="btn btn-sm" id="cloze-slow" type="button">🐢 0.72×</button>
            <button class="btn btn-sm btn-primary" id="cloze-play" type="button">🔊 Play Audio</button>
          </div>
        </div>

        <div style="font-size:21px; font-weight:700; color:var(--db-navy); background:var(--surface-2); padding:18px; border-radius:12px; border:1px solid var(--border); line-height:1.55;">
          ${escapeHtml(item.before)}
          <span style="display:inline-block; min-width:160px; border-bottom:3px solid var(--db-red); padding:0 8px; color:${local.answered ? (local.answered.correct ? '#0d6839' : '#b40013') : 'var(--muted)'};">
            ${local.answered ? escapeHtml(item.missing) : '________'}
          </span>
          ${escapeHtml(item.after)}
        </div>

        <div style="font-size:13px; color:var(--muted); margin-top:8px;">
          💡 Hint: ${escapeHtml(item.hint)}
        </div>

        ${
          local.typeMode
            ? `
              <form id="cloze-form" style="display:flex; gap:8px; margin-top:14px;">
                <input
                  id="cloze-input"
                  type="text"
                  class="search-input"
                  style="flex:1;"
                  placeholder="Type the missing German word or chunk..."
                  autocomplete="off"
                  ${local.answered ? 'disabled' : ''}
                />
                <button class="btn btn-navy" type="submit" ${local.answered ? 'disabled' : ''}>Check</button>
              </form>
            `
            : `
              <div class="quiz-options" style="margin-top:14px;">
                ${choices
                  .map((ch) => {
                    let cls = 'quiz-option';
                    if (local.answered) {
                      if (ch === item.missing) cls += ' correct';
                      else if (ch === local.answered.chosenText) cls += ' wrong';
                    }
                    return `<button class="${cls}" data-choice="${escapeHtml(ch)}" type="button" ${local.answered ? 'disabled' : ''}>${escapeHtml(ch)}</button>`;
                  })
                  .join('')}
              </div>
            `
        }

        ${
          local.answered
            ? `
              <div class="bridge-box" style="margin-top:14px;">
                <strong>${local.answered.correct ? '✅ Spot on!' : '❌ Answer:'}</strong>
                "<strong>${escapeHtml(item.missing)}</strong>"<br />
                <span style="color:var(--muted);">Full English: ${escapeHtml(item.english)}</span>
              </div>
              <div style="display:flex; justify-content:flex-end; gap:8px;">
                <button class="btn btn-primary" id="cloze-next" type="button">Next Drill →</button>
              </div>
            `
            : ''
        }
      </div>
    `;

    container.querySelector('#cloze-play').addEventListener('click', () => {
      window.BahnApp.Audio.speak(item.audio, { chime: false });
    });
    container.querySelector('#cloze-slow').addEventListener('click', () => {
      window.BahnApp.Audio.speak(item.audio, { chime: false, rate: 0.72 });
    });
    container.querySelector('#cloze-type-toggle').addEventListener('change', (e) => {
      local.typeMode = e.target.checked;
      refresh();
    });

    function submitAnswer(chosenText) {
      const normalizedA = chosenText.trim().toLowerCase();
      const normalizedB = item.missing.trim().toLowerCase();
      const correct = normalizedA === normalizedB;
      local.answered = { correct, chosenText };
      const st = window.BahnApp.Storage.getState();
      st.drillScore.total += 1;
      if (correct) st.drillScore.correct += 1;
      window.BahnApp.Storage.recordActivity();
      refresh();
    }

    container.querySelectorAll('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', () => submitAnswer(btn.dataset.choice));
    });

    const form = container.querySelector('#cloze-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = container.querySelector('#cloze-input').value;
        if (val.trim()) submitAnswer(val);
      });
    }

    const nextBtn = container.querySelector('#cloze-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        local.clozeIdx = (local.clozeIdx + 1) % drills.length;
        local.answered = null;
        refresh();
      });
    }
  }

  function renderNumbers(container, refresh) {
    if (!local.numChallenge) {
      local.numChallenge = generateNumberChallenge();
    }
    const ch = local.numChallenge;

    container.innerHTML = `
      <div class="card" style="max-width:780px; margin:0 auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <span class="role-tag role-event">Number &amp; Track Speed Catch</span>
            <p style="margin:6px 0 0; font-size:13.5px; color:var(--muted);">
              German reverses 2-digit numbers (<em>25 = fünfundzwanzig</em>) and mixes departure time with delay &amp; new Gleis. Catch the critical numbers!
            </p>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm" id="num-slow" type="button">🐢 0.72×</button>
            <button class="btn btn-primary" id="num-play" type="button">🔊 Play Announcement</button>
          </div>
        </div>

        <form id="num-form" class="grid-2" style="margin-top:12px;">
          <div>
            <label for="ans-delay" style="display:block; font-size:13px; font-weight:700; margin-bottom:5px;">
              How many minutes late? (Verspätung)
            </label>
            <input id="ans-delay" type="number" class="search-input" style="width:100%;" placeholder="e.g. 20" required ${local.numResult ? 'disabled' : ''} />
          </div>
          <div>
            <label for="ans-gleis" style="display:block; font-size:13px; font-weight:700; margin-bottom:5px;">
              Which NEW platform to run to? (abweichend von Gleis...)
            </label>
            <input id="ans-gleis" type="number" class="search-input" style="width:100%;" placeholder="e.g. 9" required ${local.numResult ? 'disabled' : ''} />
          </div>
          <div style="grid-column:1 / -1; display:flex; gap:10px; justify-content:flex-end;">
            ${
              !local.numResult
                ? `<button class="btn btn-navy" type="submit">Check Numbers</button>`
                : `<button class="btn btn-primary" id="num-next" type="button">Generate New Announcement →</button>`
            }
          </div>
        </form>

        ${
          local.numResult
            ? `
              <div class="bridge-box" style="margin-top:14px;">
                <strong>${local.numResult.bothOk ? '✅ Nailed both!' : '⚠️ Check the numbers:'}</strong>
                Delay: <strong>${ch.delay} min</strong> (you entered ${escapeHtml(local.numResult.delay)}) ·
                New Platform: <strong>Gleis ${ch.newGleis}</strong> (you entered ${escapeHtml(local.numResult.gleis)})
                <div style="margin-top:8px; font-weight:600; color:var(--db-navy);">
                  "${escapeHtml(ch.text)}"
                </div>
              </div>
            `
            : ''
        }
      </div>
    `;

    container.querySelector('#num-play').addEventListener('click', () => {
      window.BahnApp.Audio.speak(ch.text);
    });
    container.querySelector('#num-slow').addEventListener('click', () => {
      window.BahnApp.Audio.speak(ch.text, { rate: 0.72 });
    });

    const form = container.querySelector('#num-form');
    if (!local.numResult) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const delayVal = Number(container.querySelector('#ans-delay').value);
        const gleisVal = Number(container.querySelector('#ans-gleis').value);
        const bothOk = delayVal === ch.delay && gleisVal === ch.newGleis;
        local.numResult = { delay: delayVal, gleis: gleisVal, bothOk };
        const st = window.BahnApp.Storage.getState();
        st.drillScore.total += 1;
        if (bothOk) st.drillScore.correct += 1;
        window.BahnApp.Storage.recordActivity();
        refresh();
      });
    } else {
      container.querySelector('#num-next').addEventListener('click', () => {
        local.numChallenge = generateNumberChallenge();
        local.numResult = null;
        refresh();
      });
    }
  }

  function render(container) {
    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Listening &amp; Number Drills</h2>
          <p>Train rapid recognition of missing chunks and German platform/delay numbers.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn ${local.drillMode === 'cloze' ? 'btn-navy' : ''}" id="drill-tab-cloze" type="button">
            🎧 Missing Chunk Drill
          </button>
          <button class="btn ${local.drillMode === 'numbers' ? 'btn-navy' : ''}" id="drill-tab-numbers" type="button">
            🔢 Number &amp; Gleis Catch
          </button>
        </div>
      </div>
      <div id="drill-body"></div>
    `;

    const refresh = () => render(container);

    container.querySelector('#drill-tab-cloze').addEventListener('click', () => {
      local.drillMode = 'cloze';
      refresh();
    });
    container.querySelector('#drill-tab-numbers').addEventListener('click', () => {
      local.drillMode = 'numbers';
      refresh();
    });

    const body = container.querySelector('#drill-body');
    if (local.drillMode === 'cloze') renderCloze(body, refresh);
    else renderNumbers(body, refresh);
  }

  window.BahnApp.Views.drills = { render };
})();
