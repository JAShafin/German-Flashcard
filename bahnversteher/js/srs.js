// Spaced Repetition Scheduler (SM-2 adapted for quick German chunk mastery)

window.BahnApp = window.BahnApp || {};

(function () {
  const MIN_MS = 60 * 1000;
  const HOUR_MS = 60 * MIN_MS;
  const DAY_MS = 24 * HOUR_MS;

  function getAllCards() {
    const words = (window.BahnData.WORDS || []).map((w) => ({
      ...w,
      itemType: 'word',
      frontText: w.german,
      spokenText: w.example,
      subBadge: w.level
    }));
    const chunks = (window.BahnData.CHUNKS || []).map((c) => ({
      ...c,
      itemType: 'chunk',
      frontText: c.german,
      spokenText: c.spoken || c.example,
      subBadge: c.role
    }));
    return { words, chunks, all: [...chunks, ...words] };
  }

  function getCardProgress(id) {
    const state = window.BahnApp.Storage.getState();
    return state.srs[id] || null;
  }

  function isDue(id, now = Date.now()) {
    const prog = getCardProgress(id);
    if (!prog) return true; // unseen card is due
    return prog.dueAt <= now;
  }

  function isMastered(id) {
    const prog = getCardProgress(id);
    return !!(prog && prog.intervalDays >= 3);
  }

  // Quality: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy
  function computeNext(prog, quality, now = Date.now()) {
    const current = prog || { reps: 0, intervalDays: 0, ease: 2.5, dueAt: now };
    let { reps, intervalDays, ease } = current;

    if (quality === 1) {
      reps = 0;
      intervalDays = 0;
      ease = Math.max(1.3, ease - 0.2);
      return {
        reps,
        intervalDays,
        ease,
        dueAt: now + 1 * MIN_MS,
        label: '1 min',
        lastReviewedAt: now
      };
    }

    if (quality === 2) {
      reps = Math.max(1, reps);
      intervalDays = reps <= 1 ? 0.5 : Math.max(1, Math.round(intervalDays * 1.2 * 10) / 10);
      ease = Math.max(1.3, ease - 0.15);
    } else if (quality === 3) {
      reps += 1;
      if (reps === 1) intervalDays = 1;
      else if (reps === 2) intervalDays = 3;
      else intervalDays = Math.round(intervalDays * ease);
    } else if (quality === 4) {
      reps += 1;
      if (reps === 1) intervalDays = 4;
      else if (reps === 2) intervalDays = 7;
      else intervalDays = Math.round(intervalDays * ease * 1.3);
      ease = Math.min(3.0, ease + 0.1);
    }

    const label =
      intervalDays < 1
        ? `${Math.round(intervalDays * 24)} hrs`
        : intervalDays === 1
        ? '1 day'
        : `${intervalDays} days`;

    return {
      reps,
      intervalDays,
      ease,
      dueAt: now + intervalDays * DAY_MS,
      label,
      lastReviewedAt: now
    };
  }

  function rateCard(id, quality) {
    const state = window.BahnApp.Storage.getState();
    const next = computeNext(state.srs[id], quality);
    state.srs[id] = next;
    window.BahnApp.Storage.recordActivity();
    return next;
  }

  function previewLabels(id) {
    const prog = getCardProgress(id);
    return {
      1: computeNext(prog, 1).label,
      2: computeNext(prog, 2).label,
      3: computeNext(prog, 3).label,
      4: computeNext(prog, 4).label
    };
  }

  function getStats() {
    const { words, chunks, all } = getAllCards();
    const now = Date.now();
    const state = window.BahnApp.Storage.getState();

    const dueCount = all.filter((c) => isDue(c.id, now)).length;
    const seenCount = all.filter((c) => !!state.srs[c.id]).length;
    const masteredWords = words.filter((w) => isMastered(w.id)).length;
    const masteredChunks = chunks.filter((c) => isMastered(c.id)).length;

    return {
      totalWords: words.length,
      totalChunks: chunks.length,
      dueCount,
      seenCount,
      masteredWords,
      masteredChunks
    };
  }

  window.BahnApp.SRS = {
    getAllCards,
    getCardProgress,
    isDue,
    isMastered,
    rateCard,
    previewLabels,
    getStats
  };
})();
