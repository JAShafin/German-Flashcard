// Word & Chunk Trainer View (SRS Flashcards + Browse/Search Reference)

window.BahnApp = window.BahnApp || {};
window.BahnApp.Views = window.BahnApp.Views || {};

(function () {
  const local = {
    mode: 'srs', // 'srs' | 'browse'
    deck: 'all', // 'all' | 'chunk' | 'word'
    category: 'all',
    search: '',
    earFirst: false,
    practiceAhead: false,
    revealed: false,
    currentCardId: null
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatSlots(text) {
    return escapeHtml(text).replace(/\[([^\]]+)\]/g, '<span class="slot-pill">[$1]</span>');
  }

  function getFilteredCards() {
    const { all } = window.BahnApp.SRS.getAllCards();
    return all.filter((item) => {
      if (local.deck !== 'all' && item.itemType !== local.deck) return false;
      if (local.category !== 'all') {
        if (item.itemType === 'word' && item.category !== local.category) return false;
        if (item.itemType === 'chunk' && item.role !== local.category) return false;
      }
      if (local.search.trim()) {
        const q = local.search.trim().toLowerCase();
        const hay = `${item.german} ${item.english} ${item.example || ''} ${item.a2Bridge || ''} ${item.a2Note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function pickNextCard(filtered) {
    const now = Date.now();
    const due = filtered.filter((c) => window.BahnApp.SRS.isDue(c.id, now));
    const pool = due.length > 0 ? due : local.practiceAhead ? filtered : [];
    if (pool.length === 0) return { card: null, dueCount: 0 };

    // Keep current card if still in pool and not rated yet
    if (local.currentCardId) {
      const existing = pool.find((c) => c.id === local.currentCardId);
      if (existing) return { card: existing, dueCount: due.length };
    }
    const chosen = pool[0];
    local.currentCardId = chosen.id;
    return { card: chosen, dueCount: due.length };
  }

  function roleBadgeHtml(card) {
    if (card.itemType === 'chunk') {
      const labels = {
        opening: 'Chunk · 1. Opening',
        event: 'Chunk · 2. Event/Change',
        reason: 'Chunk · 3. Reason',
        action: 'Chunk · 4. Action/Safety'
      };
      return `<span class="role-tag role-${card.role}">${labels[card.role] || 'Chunk'}</span>`;
    }
    return `<span class="role-tag role-neutral">Word · ${escapeHtml(card.level || 'A2+')}</span>`;
  }

  function renderSubFilters() {
    if (local.deck === 'word') {
      return (window.BahnData.CATEGORIES || [])
        .map(
          (cat) => `
          <button class="chip ${local.category === cat.id ? 'active' : ''}" data-cat="${cat.id}" type="button">
            ${cat.icon} ${cat.label}
          </button>`
        )
        .join('');
    }
    if (local.deck === 'chunk') {
      return (window.BahnData.CHUNK_ROLES || [])
        .map(
          (r) => `
          <button class="chip ${local.category === r.id ? 'active' : ''}" data-cat="${r.id}" type="button">
            ${r.label}
          </button>`
        )
        .join('');
    }
    return '';
  }

  function renderSrsView(container, filtered, refresh) {
    const { card, dueCount } = pickNextCard(filtered);

    if (!card) {
      container.innerHTML = `
        <div class="flashcard-wrap">
          <div class="flashcard" style="text-align:center; padding:36px 24px;">
            <div style="font-size:44px;">🎉</div>
            <h3 style="margin:10px 0 6px;">All due cards in this deck are finished!</h3>
            <p style="color:var(--muted); margin:0 0 18px;">
              Spaced repetition works best when you return tomorrow—or you can practice ahead right now.
            </p>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <button class="btn btn-primary" id="practice-ahead-btn" type="button">Practice Ahead (${filtered.length} cards)</button>
              <button class="btn" id="switch-browse-btn" type="button">Browse All Reference</button>
            </div>
          </div>
        </div>
      `;
      container.querySelector('#practice-ahead-btn').addEventListener('click', () => {
        local.practiceAhead = true;
        local.currentCardId = null;
        local.revealed = false;
        refresh();
      });
      container.querySelector('#switch-browse-btn').addEventListener('click', () => {
        local.mode = 'browse';
        refresh();
      });
      return;
    }

    const previews = window.BahnApp.SRS.previewLabels(card.id);
    const frontHint = card.itemType === 'word' ? card.chunkHint : 'Announcement Chunk (Textbaustein)';
    const meaningText = card.english;
    const actionText = card.actionTip || card.patternMeaning;
    const bridgeText = card.a2Bridge || card.a2Note;

    container.innerHTML = `
      <div class="flashcard-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
          <span style="font-size:13px; color:var(--muted); font-weight:600;">
            ${dueCount > 0 ? `${dueCount} due in current filter` : `Practice Ahead mode (${filtered.length} total)`}
          </span>
          <label style="font-size:13px; font-weight:600; display:flex; align-items:center; gap:6px; cursor:pointer;">
            <input type="checkbox" id="ear-first-toggle" ${local.earFirst ? 'checked' : ''} />
            🎧 Ear-First Mode (hide German until revealed)
          </label>
        </div>

        <div class="flashcard">
          <div class="flashcard-meta">
            ${roleBadgeHtml(card)}
            <div style="display:flex; gap:6px;">
              <button class="btn btn-sm" id="card-play-slow" type="button">🐢 0.72×</button>
              <button class="btn btn-sm btn-navy" id="card-play-normal" type="button">🔊 Listen</button>
            </div>
          </div>

          ${
            local.earFirst && !local.revealed
              ? `
                <div style="padding:22px 12px; text-align:center; background:var(--surface-2); border-radius:12px; margin:10px 0 16px;">
                  <div style="font-size:32px; margin-bottom:6px;">🎧</div>
                  <div style="font-weight:700; color:var(--db-navy);">Listen carefully, then reveal to check!</div>
                  <div style="font-size:13px; color:var(--muted); margin-top:4px;">Click "Listen" or press Spacebar</div>
                </div>
              `
              : `
                <div class="flashcard-german">${formatSlots(card.frontText)}</div>
                <div class="flashcard-hint">
                  <strong>Pattern:</strong> ${formatSlots(frontHint)}
                </div>
              `
          }

          ${
            !local.revealed
              ? `
                <button class="btn btn-primary" id="reveal-card-btn" style="width:100%; padding:12px;" type="button">
                  Show Meaning &amp; Action Tip
                </button>
              `
              : `
                <div class="flashcard-answer">
                  ${local.earFirst ? `<div class="flashcard-german" style="font-size:22px;">${formatSlots(card.frontText)}</div>` : ''}
                  <p class="meaning-en">${escapeHtml(meaningText)}</p>

                  <div class="action-box">
                    <strong>⚡ What this means for you:</strong> ${escapeHtml(actionText)}
                  </div>

                  ${
                    bridgeText
                      ? `<div class="bridge-box"><strong>💡 A2 Bridge:</strong> ${escapeHtml(bridgeText)}</div>`
                      : ''
                  }

                  <div class="example-box">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                      <div>
                        <div style="font-weight:700; color:var(--db-navy);">${escapeHtml(card.example)}</div>
                        <div style="font-size:13px; color:var(--muted); margin-top:2px;">${escapeHtml(card.exampleEn)}</div>
                      </div>
                      <button class="btn btn-sm" id="play-example-btn" type="button">🔊 Example</button>
                    </div>
                  </div>

                  <div class="srs-buttons">
                    <button class="srs-btn srs-again" data-q="1" type="button">Again<small>${previews[1]}</small></button>
                    <button class="srs-btn srs-hard"  data-q="2" type="button">Hard<small>${previews[2]}</small></button>
                    <button class="srs-btn srs-good"  data-q="3" type="button">Good<small>${previews[3]}</small></button>
                    <button class="srs-btn srs-easy"  data-q="4" type="button">Easy<small>${previews[4]}</small></button>
                  </div>
                </div>
              `
          }
        </div>
      </div>
    `;

    container.querySelector('#ear-first-toggle').addEventListener('change', (e) => {
      local.earFirst = e.target.checked;
      refresh();
    });

    const playMain = (rateOverride) => {
      const text = card.itemType === 'chunk' ? (card.spoken || card.frontText) : card.frontText;
      window.BahnApp.Audio.speak(text, { chime: false, rate: rateOverride });
    };

    container.querySelector('#card-play-normal').addEventListener('click', () => playMain());
    container.querySelector('#card-play-slow').addEventListener('click', () => playMain(0.72));

    if (!local.revealed) {
      container.querySelector('#reveal-card-btn').addEventListener('click', () => {
        local.revealed = true;
        refresh();
      });
    } else {
      container.querySelector('#play-example-btn').addEventListener('click', () => {
        window.BahnApp.Audio.speak(card.example, { chime: false });
      });

      container.querySelectorAll('.srs-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const q = Number(btn.dataset.q);
          window.BahnApp.SRS.rateCard(card.id, q);
          local.revealed = false;
          local.currentCardId = null;
          window.BahnApp.updateDueBadge();
          refresh();
        });
      });
    }

    if (local.earFirst && !local.revealed) {
      playMain();
    }
  }

  function renderBrowseView(container, filtered) {
    if (filtered.length === 0) {
      container.innerHTML = `<div class="card">No words or chunks match your filter/search.</div>`;
      return;
    }

    container.innerHTML = `
      <div class="ref-grid">
        ${filtered
          .map(
            (item) => `
          <div class="ref-item">
            <div class="ref-top">
              ${roleBadgeHtml(item)}
              <button class="btn btn-sm ref-play-btn" data-id="${item.id}" type="button">🔊 Play</button>
            </div>
            <div class="ref-de">${formatSlots(item.frontText)}</div>
            <div class="ref-en">${escapeHtml(item.english)}</div>
            <div class="ref-note"><strong>Action:</strong> ${escapeHtml(item.actionTip || item.patternMeaning)}</div>
            <div class="ref-note" style="border-top:1px solid var(--border); padding-top:6px; margin-top:4px;">
              <em>"${escapeHtml(item.example)}"</em>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('.ref-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = filtered.find((i) => i.id === btn.dataset.id);
        if (found) {
          window.BahnApp.Audio.speak(found.example || found.spoken || found.frontText, { chime: false });
        }
      });
    });
  }

  function render(container) {
    const filtered = getFilteredCards();

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Words &amp; Chunks Trainer</h2>
          <p>Master individual DB words and high-frequency announcement chunks (<em>Textbausteine</em>).</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn ${local.mode === 'srs' ? 'btn-navy' : ''}" id="mode-srs" type="button">🧠 Flashcard SRS</button>
          <button class="btn ${local.mode === 'browse' ? 'btn-navy' : ''}" id="mode-browse" type="button">📖 Browse All (${filtered.length})</button>
        </div>
      </div>

      <div class="filter-bar">
        <button class="chip ${local.deck === 'all' ? 'active' : ''}" data-deck="all" type="button">All Cards</button>
        <button class="chip ${local.deck === 'chunk' ? 'active' : ''}" data-deck="chunk" type="button">🧱 Chunks Only</button>
        <button class="chip ${local.deck === 'word' ? 'active' : ''}" data-deck="word" type="button">📝 Words Only</button>
        ${renderSubFilters()}
        <input
          type="search"
          id="trainer-search"
          class="search-input"
          placeholder="Search German or English..."
          value="${escapeHtml(local.search)}"
        />
      </div>

      <div id="trainer-body"></div>
    `;

    const refresh = () => render(container);

    container.querySelector('#mode-srs').addEventListener('click', () => {
      local.mode = 'srs';
      refresh();
    });
    container.querySelector('#mode-browse').addEventListener('click', () => {
      local.mode = 'browse';
      refresh();
    });

    container.querySelectorAll('[data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        local.deck = btn.dataset.deck;
        local.category = 'all';
        local.currentCardId = null;
        local.revealed = false;
        refresh();
      });
    });

    container.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        local.category = btn.dataset.cat;
        local.currentCardId = null;
        local.revealed = false;
        refresh();
      });
    });

    const searchInput = container.querySelector('#trainer-search');
    searchInput.addEventListener('input', (e) => {
      local.search = e.target.value;
      local.currentCardId = null;
      local.revealed = false;
      const body = container.querySelector('#trainer-body');
      const nextFiltered = getFilteredCards();
      if (local.mode === 'srs') renderSrsView(body, nextFiltered, refresh);
      else renderBrowseView(body, nextFiltered);
    });

    const body = container.querySelector('#trainer-body');
    if (local.mode === 'srs') {
      renderSrsView(body, filtered, refresh);
    } else {
      renderBrowseView(body, filtered);
    }
  }

  window.BahnApp.Views.trainer = { render };
})();
