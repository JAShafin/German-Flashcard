// Interactive Announcement Chunk Builder (LEGO Satzbausteine)

window.BahnApp = window.BahnApp || {};
window.BahnApp.Views = window.BahnApp.Views || {};

(function () {
  const slots = window.BahnData.BUILDER_SLOTS;
  const selected = {
    opening: slots.opening[0].id,
    event: slots.event[1].id,
    reason: slots.reason[1].id,
    action: slots.action[0].id
  };

  function getItem(role) {
    return (slots[role] || []).find((i) => i.id === selected[role]) || slots[role][0];
  }

  function render(container) {
    const op = getItem('opening');
    const ev = getItem('event');
    const rs = getItem('reason');
    const ac = getItem('action');

    const fullGerman = [op.text, ev.text, rs.text, ac.text].filter(Boolean).join(' ');
    const fullEnglish = [op.en, ev.en, rs.id === 'b-rs-0' ? '' : rs.en, ac.en].filter(Boolean).join(' ');

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Announcement Chunk Builder</h2>
          <p>See how DB stitches 4 independent chunks together. Mix &amp; match blocks and hear the full announcement.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn" id="builder-random" type="button">🎲 Random Combo</button>
          <button class="btn btn-primary" id="builder-play" type="button">🔊 Play Announcement</button>
        </div>
      </div>

      <!-- Live Assembled Announcement -->
      <div class="builder-output">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#8eb2e5; font-weight:700; margin-bottom:8px;">
          Assembled DB Announcement
        </div>
        <div style="font-size:19px; font-weight:700; line-height:1.55;">
          <span class="chunk-inline role-opening" style="color:#0a2f73;">${op.text}</span>
          <span class="chunk-inline role-event" style="color:#8f000e;">${ev.text}</span>
          ${rs.text ? `<span class="chunk-inline role-reason" style="color:#6d3e00;">${rs.text}</span>` : ''}
          <span class="chunk-inline role-action" style="color:#084e2a;">${ac.text}</span>
        </div>
        <div style="margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.16); color:#c9d8ef; font-size:14px;">
          <strong>English:</strong> ${fullEnglish}
        </div>
      </div>

      <!-- 4 LEGO Columns -->
      <div class="grid-4">
        ${[
          { key: 'opening', title: '1. Opening & Train', cls: 'role-opening' },
          { key: 'event', title: '2. Event / Change', cls: 'role-event' },
          { key: 'reason', title: '3. Reason (Grund)', cls: 'role-reason' },
          { key: 'action', title: '4. Action / Closing', cls: 'role-action' }
        ]
          .map(
            (col) => `
          <div class="builder-column">
            <span class="role-tag ${col.cls}">${col.title}</span>
            ${slots[col.key]
              .map(
                (item) => `
              <button
                class="builder-option ${selected[col.key] === item.id ? 'selected' : ''}"
                data-role="${col.key}"
                data-id="${item.id}"
                type="button"
              >
                <div>${item.text || '<em>(Skip reason)</em>'}</div>
                <div style="font-size:11.5px; color:var(--muted); margin-top:3px; font-weight:400;">${item.en}</div>
              </button>
            `
              )
              .join('')}
          </div>
        `
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('.builder-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected[btn.dataset.role] = btn.dataset.id;
        render(container);
      });
    });

    container.querySelector('#builder-random').addEventListener('click', () => {
      ['opening', 'event', 'reason', 'action'].forEach((role) => {
        const list = slots[role];
        selected[role] = list[Math.floor(Math.random() * list.length)].id;
      });
      render(container);
    });

    container.querySelector('#builder-play').addEventListener('click', () => {
      window.BahnApp.Audio.speak(fullGerman);
    });
  }

  window.BahnApp.Views.builder = { render };
})();
