// Local persistence layer using localStorage + JSON export/import

window.BahnApp = window.BahnApp || {};

(function () {
  const STORAGE_KEY = 'bahnversteher_state_v1';

  function todayStr() {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }

  function defaultState() {
    return {
      srs: {}, // id -> { reps, intervalDays, ease, dueAt, lastReviewedAt }
      completedSim: {}, // announcementId -> true
      drillScore: { correct: 0, total: 0 },
      stats: {
        streak: 0,
        lastActiveDate: null,
        reviewsToday: 0,
        reviewsDate: todayStr(),
        totalReviews: 0
      },
      settings: {
        voiceName: '',
        rate: 0.88,
        chime: true,
        ambience: false,
        paMode: false
      }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...(parsed.stats || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        drillScore: { ...base.drillScore, ...(parsed.drillScore || {}) }
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save state to localStorage', e);
    }
  }

  function recordActivity() {
    const today = todayStr();
    if (state.stats.reviewsDate !== today) {
      state.stats.reviewsDate = today;
      state.stats.reviewsToday = 0;
    }
    state.stats.reviewsToday += 1;
    state.stats.totalReviews += 1;

    if (state.stats.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (state.stats.lastActiveDate === yesterday) {
        state.stats.streak += 1;
      } else {
        state.stats.streak = 1;
      }
      state.stats.lastActiveDate = today;
    }
    saveState();
  }

  function getState() {
    const today = todayStr();
    if (state.stats.reviewsDate !== today) {
      state.stats.reviewsDate = today;
      state.stats.reviewsToday = 0;
    }
    return state;
  }

  function resetAll() {
    state = defaultState();
    saveState();
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    const base = defaultState();
    state = {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      drillScore: { ...base.drillScore, ...(parsed.drillScore || {}) }
    };
    saveState();
  }

  window.BahnApp.Storage = {
    getState,
    saveState,
    recordActivity,
    resetAll,
    exportJson,
    importJson
  };
})();
