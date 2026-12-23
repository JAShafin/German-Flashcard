// Dashboard / Overview View

window.BahnApp = window.BahnApp || {};
window.BahnApp.Views = window.BahnApp.Views || {};

(function () {
  function render(container, navigate) {
    const state = window.BahnApp.Storage.getState();
    const srsStats = window.BahnApp.SRS.getStats();
    const simTotal = (window.BahnData.ANNOUNCEMENTS || []).length;
    const simDone = Object.keys(state.completedSim || {}).length;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Willkommen bei BahnVersteher</h2>
          <p>Stop translating word-by-word. Train your ear to catch DB <strong>chunks</strong> &amp; take action fast.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary" id="dash-start-srs" type="button">
            🧠 Review Due Cards (${srsStats.dueCount})
          </button>
          <button class="btn btn-navy" id="dash-start-sim" type="button">
            🚉 Open Station Simulator
          </button>
        </div>
      </div>

      <!-- Progress Stats -->
      <div class="grid-4" style="margin-bottom:20px;">
        <div class="stat-card">
          <div class="stat-label">Daily Streak</div>
          <div class="stat-value">${state.stats.streak} ${state.stats.streak === 1 ? 'day' : 'days'}</div>
          <div class="stat-sub">${state.stats.reviewsToday} cards reviewed today</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Chunks Mastered</div>
          <div class="stat-value">${srsStats.masteredChunks} / ${srsStats.totalChunks}</div>
          <div class="stat-sub">Formulaic DB building blocks</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Words Mastered</div>
          <div class="stat-value">${srsStats.masteredWords} / ${srsStats.totalWords}</div>
          <div class="stat-sub">Key rail &amp; disruption terms</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Station Scenarios</div>
          <div class="stat-value">${simDone} / ${simTotal}</div>
          <div class="stat-sub">Listening drills: ${state.drillScore.correct}/${state.drillScore.total}</div>
        </div>
      </div>

      <!-- The 4-Part Formula -->
      <div class="card" style="margin-bottom:20px;">
        <div class="section-header" style="margin-bottom:8px;">
          <div>
            <h2 style="font-size:18px;">Why DB Announcements Sound Hard — And the 4-Chunk Secret</h2>
            <p>Even with A2 German, announcements feel fast because stations stitch 4 predictable blocks together. Hear the blocks:</p>
          </div>
          <button class="btn btn-sm btn-navy" id="dash-play-formula" type="button">🔊 Play Sample Formula</button>
        </div>

        <div class="formula-strip">
          <div class="formula-box role-opening">
            <h4>1. Opening &amp; Train ID</h4>
            <p><em>"Information zu ICE 572 nach München..."</em></p>
            <p style="margin-top:4px; opacity:0.85;">Check: Is this MY train &amp; direction?</p>
          </div>
          <div class="formula-box role-event">
            <h4>2. Event / Change (Crucial!)</h4>
            <p><em>"...fährt heute abweichend von Gleis 7."</em></p>
            <p style="margin-top:4px; opacity:0.85;">Catch the verb/number: delay, cancel, or new track!</p>
          </div>
          <div class="formula-box role-reason">
            <h4>3. Reason (Optional)</h4>
            <p><em>"Grund dafür ist eine Stellwerkstörung."</em></p>
            <p style="margin-top:4px; opacity:0.85;">Don't panic on long nouns—this just explains why.</p>
          </div>
          <div class="formula-box role-action">
            <h4>4. Action &amp; Safety</h4>
            <p><em>"Ausstieg rechts / Bitte nutzen Sie..."</em></p>
            <p style="margin-top:4px; opacity:0.85;">What you actually need to do next.</p>
          </div>
        </div>

        <div class="bridge-box" style="margin-top:14px; margin-bottom:0;">
          <strong>🚆 DB vs. eurobahn, National Express (RRX), Metronom, ODEG &amp; others:</strong>
          In Germany, <strong>DB</strong> runs the <em>stations and tracks</em> (so platform announcements like RB 89 at Paderborn, Hamm, or Münster are always DB's <em>Blechelse</em>). Inside regional trains, private operators like <strong>eurobahn (RB 89)</strong>, <strong>RRX</strong>, <strong>Metronom</strong>, or <strong>ODEG</strong> use their own welcome &amp; connection wording (e.g., <em>"Herzlich willkommen in der eurobahn..."</em>, <em>"Sie haben Anschluss an... in Richtung..."</em>, <em>"Kundenbetreuer"</em>, <em>"Aushänge am Bahnsteig"</em>)—all included in this trainer!
        </div>
      </div>

      <!-- Quick Modes + Survival Cheat Sheet -->
      <div class="grid-2">
        <div class="card">
          <h3 style="margin:0 0 12px;">Your 4-Step Training System</h3>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="ref-item" style="flex-direction:row; align-items:center; justify-content:space-between;">
              <div>
                <div class="ref-de">1. Words &amp; Chunks (SRS)</div>
                <div class="ref-note">Memorize ${srsStats.totalChunks} chunks + ${srsStats.totalWords} words with spaced repetition.</div>
              </div>
              <button class="btn btn-sm" data-nav="trainer" type="button">Train →</button>
            </div>
            <div class="ref-item" style="flex-direction:row; align-items:center; justify-content:space-between;">
              <div>
                <div class="ref-de">2. Chunk Builder</div>
                <div class="ref-note">Snap LEGO announcement chunks together &amp; hear them aloud.</div>
              </div>
              <button class="btn btn-sm" data-nav="builder" type="button">Build →</button>
            </div>
            <div class="ref-item" style="flex-direction:row; align-items:center; justify-content:space-between;">
              <div>
                <div class="ref-de">3. Station &amp; Train Simulator</div>
                <div class="ref-note">Audio-first departure boards: decode the message before reading.</div>
              </div>
              <button class="btn btn-sm" data-nav="simulator" type="button">Listen →</button>
            </div>
            <div class="ref-item" style="flex-direction:row; align-items:center; justify-content:space-between;">
              <div>
                <div class="ref-de">4. Cloze Listening Drills</div>
                <div class="ref-note">Catch missing chunks &amp; numbers under realistic playback speed.</div>
              </div>
              <button class="btn btn-sm" data-nav="drills" type="button">Drill →</button>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 12px;">Platform Survival Top 6 (Tap to Hear)</h3>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${[
              { de: 'fährt heute abweichend von Gleis 7', en: 'Platform changed! Move to Track 7.' },
              { de: 'fällt heute leider aus', en: 'Train cancelled! Find another train or SEV.' },
              { de: 'verkehrt heute in umgekehrter Wagenreihung', en: 'Coaches reversed! Walk to opposite end.' },
              { de: 'Dieser Zug wird heute in Hamm geteilt', en: 'Train splits! Check front vs. rear coach.' },
              { de: 'Ihre Zugbindung ist aufgehoben', en: 'Sparpreis ticket is now valid on ANY DB train!' },
              { de: 'Ausstieg in Fahrtrichtung links', en: 'Doors open on the LEFT facing travel direction.' }
            ]
              .map(
                (item, i) => `
              <div class="ref-item" style="padding:10px 12px; flex-direction:row; align-items:center; justify-content:space-between; gap:10px;">
                <div>
                  <div style="font-weight:700; color:var(--db-navy); font-size:14px;">${item.de}</div>
                  <div style="font-size:12.5px; color:var(--muted);">${item.en}</div>
                </div>
                <button class="btn btn-sm survival-play" data-idx="${i}" type="button">🔊</button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#dash-start-srs').addEventListener('click', () => navigate('trainer'));
    container.querySelector('#dash-start-sim').addEventListener('click', () => navigate('simulator'));

    container.querySelector('#dash-play-formula').addEventListener('click', () => {
      window.BahnApp.Audio.speak(
        'Information zu ICE 572 nach München Hauptbahnhof: fährt heute abweichend von Gleis 7. Grund dafür ist eine Stellwerkstörung. Bitte nutzen Sie die Unterführung zu Gleis 7.'
      );
    });

    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    const survivalItems = [
      'fährt heute abweichend von Gleis 7',
      'Dieser Zug fällt heute leider aus',
      'Dieser Zug verkehrt heute in umgekehrter Wagenreihung',
      'Dieser Zug wird heute in Hamm geteilt',
      'Ihre Zugbindung ist aufgehoben',
      'Ausstieg in Fahrtrichtung links'
    ];
    container.querySelectorAll('.survival-play').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = survivalItems[Number(btn.dataset.idx)];
        window.BahnApp.Audio.speak(text, { chime: false });
      });
    });
  }

  window.BahnApp.Views.dashboard = { render };
})();
