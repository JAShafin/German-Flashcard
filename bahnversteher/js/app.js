// Main Application Controller

window.BahnApp = window.BahnApp || {};

(function () {
  let activeView = 'dashboard';

  function updateDueBadge() {
    const badge = document.getElementById('due-badge');
    if (!badge) return;
    const stats = window.BahnApp.SRS.getStats();
    badge.textContent = String(stats.dueCount);
  }

  function navigate(viewName) {
    if (!window.BahnApp.Views[viewName]) return;
    activeView = viewName;

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.view === viewName);
    });

    const main = document.getElementById('app-main');
    window.BahnApp.Views[viewName].render(main, navigate);
    updateDueBadge();
  }

  function populateVoices() {
    const select = document.getElementById('voice-select');
    const warning = document.getElementById('voice-warning');
    if (!select) return;

    const voices = window.BahnApp.Audio.loadVoices();
    const state = window.BahnApp.Storage.getState();

    select.innerHTML = '';
    if (voices.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Default (de-DE)';
      select.appendChild(opt);
      if (warning) warning.classList.remove('hidden');
      return;
    }

    if (warning) warning.classList.add('hidden');
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.name === state.settings.voiceName) opt.selected = true;
      select.appendChild(opt);
    });

    if (!state.settings.voiceName && voices[0]) {
      state.settings.voiceName = voices[0].name;
      window.BahnApp.Storage.saveState();
    }
  }

  function initAudioControls() {
    const state = window.BahnApp.Storage.getState();
    const voiceSelect = document.getElementById('voice-select');
    const speedSelect = document.getElementById('speed-select');
    const chimeBtn = document.getElementById('toggle-chime');
    const ambienceBtn = document.getElementById('toggle-ambience');
    const paBtn = document.getElementById('toggle-pa');
    const stopBtn = document.getElementById('stop-audio');

    populateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    speedSelect.value = String(state.settings.rate || 0.88);
    chimeBtn.classList.toggle('active', !!state.settings.chime);
    chimeBtn.textContent = `🔔 Gong: ${state.settings.chime ? 'ON' : 'OFF'}`;
    ambienceBtn.classList.toggle('active', !!state.settings.ambience);
    ambienceBtn.textContent = `🚉 Hall Noise: ${state.settings.ambience ? 'ON' : 'OFF'}`;
    paBtn.classList.toggle('active', !!state.settings.paMode);
    paBtn.textContent = `📢 PA Challenge: ${state.settings.paMode ? 'ON' : 'OFF'}`;

    voiceSelect.addEventListener('change', (e) => {
      state.settings.voiceName = e.target.value;
      window.BahnApp.Storage.saveState();
    });

    speedSelect.addEventListener('change', (e) => {
      state.settings.rate = Number(e.target.value);
      window.BahnApp.Storage.saveState();
    });

    chimeBtn.addEventListener('click', () => {
      state.settings.chime = !state.settings.chime;
      chimeBtn.classList.toggle('active', state.settings.chime);
      chimeBtn.textContent = `🔔 Gong: ${state.settings.chime ? 'ON' : 'OFF'}`;
      window.BahnApp.Storage.saveState();
    });

    ambienceBtn.addEventListener('click', () => {
      state.settings.ambience = !state.settings.ambience;
      ambienceBtn.classList.toggle('active', state.settings.ambience);
      ambienceBtn.textContent = `🚉 Hall Noise: ${state.settings.ambience ? 'ON' : 'OFF'}`;
      window.BahnApp.Storage.saveState();
    });

    paBtn.addEventListener('click', () => {
      state.settings.paMode = !state.settings.paMode;
      paBtn.classList.toggle('active', state.settings.paMode);
      paBtn.textContent = `📢 PA Challenge: ${state.settings.paMode ? 'ON' : 'OFF'}`;
      window.BahnApp.Storage.saveState();
    });

    stopBtn.addEventListener('click', () => {
      window.BahnApp.Audio.stop();
    });
  }

  function initFooterActions() {
    document.getElementById('export-progress').addEventListener('click', () => {
      const json = window.BahnApp.Storage.exportJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bahnversteher-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    const importFile = document.getElementById('import-file');
    document.getElementById('import-progress').addEventListener('click', () => {
      importFile.click();
    });

    importFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          window.BahnApp.Storage.importJson(reader.result);
          navigate(activeView);
        } catch (err) {
          alert('Invalid backup JSON file.');
        }
      };
      reader.readAsText(file);
      importFile.value = '';
    });

    document.getElementById('reset-progress').addEventListener('click', () => {
      if (confirm('Reset all SRS cards, streaks, and scores?')) {
        window.BahnApp.Storage.resetAll();
        navigate(activeView);
      }
    });
  }

  function bootstrap() {
    window.BahnApp.updateDueBadge = updateDueBadge;
    initAudioControls();
    initFooterActions();

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => navigate(tab.dataset.view));
    });

    navigate('dashboard');
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
