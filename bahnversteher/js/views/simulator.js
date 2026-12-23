// Live Station & Onboard Announcement Simulator

window.BahnApp = window.BahnApp || {};
window.BahnApp.Views = window.BahnApp.Views || {};

(function () {
  const local = {
    modeFilter: 'all',
    currentIdx: 0,
    revealed: false,
    selectedAnswer: null,
    activeChunkNote: null
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function getFiltered() {
    const all = window.BahnData.ANNOUNCEMENTS || [];
    if (local.modeFilter === 'all') return all;
    return all.filter((a) => a.mode === local.modeFilter);
  }

  function highlightChunksInText(text, chunks) {
    let html = escapeHtml(text);
    (chunks || []).forEach((ch, idx) => {
      const target = escapeHtml(ch.phrase);
      if (html.includes(target)) {
        html = html.replace(
          target,
          `<span class="chunk-inline role-${ch.role}" data-chunk-idx="${idx}" title="Click to decode chunk">${target}</span>`
        );
      }
    });
    return html;
  }

  function modeLabel(mode) {
    const map = {
      station: '🚉 Bahnhof PA',
      ice: '🚄 ICE Onboard',
      regional: '🚆 RE / RB Regional',
      sbahn: '🟢 S-Bahn',
      private: '🟡 eurobahn / RRX / Private'
    };
    return map[mode] || mode;
  }

  function render(container) {
    const list = getFiltered();
    if (local.currentIdx >= list.length) local.currentIdx = 0;
    const item = list[local.currentIdx];
    const state = window.BahnApp.Storage.getState();
    const isSolved = !!state.completedSim[item.id];

    const hasPlatformChange = !!item.board.newPlatform;
    const isAlert = hasPlatformChange || item.board.delay === 'Ausfall' || item.chime === 'warning' || /entfällt|umgeleitet|geteilt|Umgekehrte/i.test(item.board.status);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Station &amp; Train Simulator</h2>
          <p>Listen to the announcement first, answer what happened, then click any chunk in the transcript to inspect it.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn" id="sim-prev" type="button">← Previous</button>
          <button class="btn" id="sim-random" type="button">🎲 Random</button>
          <button class="btn btn-navy" id="sim-next" type="button">Next →</button>
        </div>
      </div>

      <div class="filter-bar">
        ${[
          { id: 'all', label: 'All Scenarios' },
          { id: 'station', label: '🚉 Bahnhof PA' },
          { id: 'ice', label: '🚄 ICE Onboard' },
          { id: 'regional', label: '🚆 Regional (RE/RB)' },
          { id: 'private', label: '🟡 eurobahn / RRX / Private' },
          { id: 'sbahn', label: '🟢 S-Bahn' }
        ]
          .map(
            (f) => `
          <button class="chip ${local.modeFilter === f.id ? 'active' : ''}" data-filter="${f.id}" type="button">
            ${f.label}
          </button>`
          )
          .join('')}
        <span style="margin-left:auto; font-size:13px; color:var(--muted); font-weight:600;">
          Scenario ${local.currentIdx + 1} of ${list.length} ${isSolved ? '· ✅ Solved' : ''}
        </span>
      </div>

      <!-- DB Departure Display -->
      <div class="db-board" style="margin-bottom:16px;">
        <div class="db-board-header">
          <span>${modeLabel(item.mode)} · ${escapeHtml(item.title)}</span>
          <span>Live Audio Simulation</span>
        </div>

        <div class="db-board-row">
          <div class="db-time">${escapeHtml(item.board.time)}</div>
          <div class="db-train">${escapeHtml(item.board.train)}</div>
          <div>
            <div class="db-dest">${escapeHtml(item.board.destination)}</div>
            <div class="db-via">${escapeHtml(item.board.via)}</div>
          </div>
          <div class="db-gleis-box">
            <div style="font-size:11px; color:#8eb2e5;">GLEIS</div>
            <div class="db-gleis-num">
              ${
                hasPlatformChange
                  ? `<span class="db-gleis-changed">${escapeHtml(item.board.platform)}</span><span style="color:var(--db-yellow);">${escapeHtml(item.board.newPlatform)}</span>`
                  : escapeHtml(item.board.platform)
              }
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:14px;">
          <div class="db-ticker ${isAlert ? 'alert' : ''}">
            ${escapeHtml(item.board.status)}${item.board.delay && item.board.delay !== '0' && item.board.delay !== 'Ausfall' ? ` (${escapeHtml(item.board.delay)} Min.)` : ''}
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm" id="sim-play-slow" type="button" style="background:#19355e; color:#fff; border-color:#345992;">🐢 Slow (0.72×)</button>
            <button class="btn btn-primary" id="sim-play" type="button">🔊 Play Announcement</button>
          </div>
        </div>
      </div>

      <!-- Comprehension Check + Transcript -->
      <div class="grid-2">
        <div class="card">
          <h3 style="margin:0 0 6px; font-size:17px;">Step 1: Listen &amp; Decide</h3>
          <p style="margin:0 0 10px; font-size:14px; font-weight:700; color:var(--db-navy);">${escapeHtml(item.question)}</p>

          <div class="quiz-options">
            ${item.options
              .map((opt, idx) => {
                let cls = 'quiz-option';
                if (local.selectedAnswer !== null) {
                  if (idx === item.correctIndex) cls += ' correct';
                  else if (idx === local.selectedAnswer) cls += ' wrong';
                }
                return `<button class="${cls}" data-opt="${idx}" type="button" ${local.selectedAnswer !== null ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
              })
              .join('')}
          </div>

          ${
            local.selectedAnswer !== null
              ? `
            <div class="bridge-box" style="margin-top:12px; margin-bottom:0;">
              <strong>${local.selectedAnswer === item.correctIndex ? '✅ Correct!' : '❌ Not quite —'}</strong>
              ${escapeHtml(item.explanation)}
            </div>
          `
              : ''
          }
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h3 style="margin:0; font-size:17px;">Step 2: Chunk-by-Chunk Transcript</h3>
            <button class="btn btn-sm" id="sim-toggle-transcript" type="button">
              ${local.revealed ? 'Hide Text' : 'Reveal Transcript'}
            </button>
          </div>

          ${
            !local.revealed
              ? `
                <div style="padding:28px 14px; text-align:center; background:var(--surface-2); border-radius:10px; color:var(--muted);">
                  <div style="font-size:28px; margin-bottom:6px;">👂</div>
                  Transcript is hidden so your ear does the work first.<br />
                  Click <strong>Play Announcement</strong> above, then answer Step 1!
                </div>
              `
              : `
                <div style="font-size:16px; line-height:1.75; color:var(--db-navy); margin-bottom:12px;">
                  ${highlightChunksInText(item.text, item.chunks)}
                </div>

                ${
                  local.activeChunkNote
                    ? `
                  <div class="action-box" style="margin-bottom:10px;">
                    <strong>Chunk decoded:</strong> "${escapeHtml(local.activeChunkNote.phrase)}" → <strong>${escapeHtml(local.activeChunkNote.meaning)}</strong>
                    <button class="btn btn-sm" id="sim-play-chunk" style="margin-left:8px;" type="button">🔊 Hear chunk</button>
                  </div>
                `
                    : `<div style="font-size:12.5px; color:var(--muted); margin-bottom:10px;">💡 Click any highlighted chunk above to decode &amp; hear it alone.</div>`
                }

                <div class="example-box">
                  <strong>Full English:</strong> ${escapeHtml(item.english)}
                </div>
              `
          }
        </div>
      </div>
    `;

    const refresh = () => render(container);

    container.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        local.modeFilter = btn.dataset.filter;
        local.currentIdx = 0;
        local.revealed = false;
        local.selectedAnswer = null;
        local.activeChunkNote = null;
        refresh();
      });
    });

    container.querySelector('#sim-prev').addEventListener('click', () => {
      local.currentIdx = (local.currentIdx - 1 + list.length) % list.length;
      local.revealed = false;
      local.selectedAnswer = null;
      local.activeChunkNote = null;
      refresh();
    });

    container.querySelector('#sim-next').addEventListener('click', () => {
      local.currentIdx = (local.currentIdx + 1) % list.length;
      local.revealed = false;
      local.selectedAnswer = null;
      local.activeChunkNote = null;
      refresh();
    });

    container.querySelector('#sim-random').addEventListener('click', () => {
      local.currentIdx = Math.floor(Math.random() * list.length);
      local.revealed = false;
      local.selectedAnswer = null;
      local.activeChunkNote = null;
      refresh();
    });

    container.querySelector('#sim-play').addEventListener('click', () => {
      window.BahnApp.Audio.speak(item.text, { chimeType: item.chime });
    });

    container.querySelector('#sim-play-slow').addEventListener('click', () => {
      window.BahnApp.Audio.speak(item.text, { chimeType: item.chime, rate: 0.72 });
    });

    container.querySelector('#sim-toggle-transcript').addEventListener('click', () => {
      local.revealed = !local.revealed;
      refresh();
    });

    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.opt);
        local.selectedAnswer = chosen;
        local.revealed = true;
        if (chosen === item.correctIndex) {
          const st = window.BahnApp.Storage.getState();
          st.completedSim[item.id] = true;
          window.BahnApp.Storage.recordActivity();
        }
        refresh();
      });
    });

    container.querySelectorAll('[data-chunk-idx]').forEach((span) => {
      span.addEventListener('click', () => {
        const ch = item.chunks[Number(span.dataset.chunkIdx)];
        if (ch) {
          local.activeChunkNote = ch;
          refresh();
        }
      });
    });

    const playChunkBtn = container.querySelector('#sim-play-chunk');
    if (playChunkBtn && local.activeChunkNote) {
      playChunkBtn.addEventListener('click', () => {
        window.BahnApp.Audio.speak(local.activeChunkNote.phrase, { chime: false });
      });
    }
  }

  window.BahnApp.Views.simulator = { render };
})();
