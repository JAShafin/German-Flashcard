// Web Audio API Station Chimes, Hall Reverb & German Web Speech API Engine

window.BahnApp = window.BahnApp || {};

(function () {
  let audioCtx = null;
  let ambienceNodes = [];
  let paConvolver = null;
  let germanVoices = [];
  let isSpeaking = false;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Create a synthetic train-hall impulse response for PA reverb
  function getPaDestination(ctx, paMode) {
    if (!paMode) return ctx.destination;

    if (!paConvolver) {
      const length = Math.floor(ctx.sampleRate * 1.15);
      const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
        }
      }
      paConvolver = ctx.createConvolver();
      paConvolver.buffer = impulse;
    }

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.68;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.45;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1150;
    bandpass.Q.value = 0.85;

    bandpass.connect(dryGain);
    bandpass.connect(paConvolver);
    paConvolver.connect(wetGain);
    dryGain.connect(ctx.destination);
    wetGain.connect(ctx.destination);

    return bandpass;
  }

  // Synthesize authentic DB 3-tone chime (soft triad: E5 -> G#5 -> B5)
  function playDbChime(paMode = false) {
    return new Promise((resolve) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return resolve();

      const dest = getPaDestination(ctx, paMode);
      const now = ctx.currentTime;
      const notes = [659.25, 830.61, 987.77]; // E5, G#5, B5
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.22;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, start);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.08, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(dest);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 0.75);
        overtone.stop(start + 0.75);
      });

      setTimeout(resolve, paMode ? 920 : 780);
    });
  }

  // S-Bahn door closing 3-pulse warning tone
  function playSbahnBeep(paMode = false) {
    return new Promise((resolve) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return resolve();

      const dest = getPaDestination(ctx, paMode);
      const now = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const start = now + i * 0.2;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1180, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 0.14);
      }
      setTimeout(resolve, 680);
    });
  }

  // High-alert signal for Zugdurchfahrt (train passing through)
  function playWarningBeep(paMode = false) {
    return new Promise((resolve) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return resolve();

      const dest = getPaDestination(ctx, paMode);
      const now = ctx.currentTime;
      [880, 660, 880, 660].forEach((freq, i) => {
        const start = now + i * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.07, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 0.15);
      });
      setTimeout(resolve, 700);
    });
  }

  // Station concourse ambient murmur (+ platform train rumble in PA Challenge mode)
  function startAmbience(paMode = false) {
    const ctx = ensureAudioCtx();
    if (!ctx || ambienceNodes.length > 0) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = paMode ? 620 : 520;
    filter.Q.value = 0.65;

    const gain = ctx.createGain();
    gain.gain.value = paMode ? 0.065 : 0.035;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    ambienceNodes.push(noise);

    if (paMode) {
      // Subtle low-frequency train/platform hum
      const rumble = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      rumble.type = 'triangle';
      rumble.frequency.value = 68;
      rumbleGain.gain.value = 0.02;
      rumble.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      rumble.start();
      ambienceNodes.push(rumble);
    }
  }

  function stopAmbience() {
    ambienceNodes.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch (e) {}
    });
    ambienceNodes = [];
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    const all = window.speechSynthesis.getVoices() || [];
    germanVoices = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
    germanVoices.sort((a, b) => {
      const score = (v) => {
        let s = 0;
        if (v.lang.toLowerCase() === 'de-de') s += 10;
        if (/natural|online|google|katja|conrad|hedda|stefan/i.test(v.name)) s += 5;
        return s;
      };
      return score(b) - score(a);
    });
    return germanVoices;
  }

  function stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    stopAmbience();
    isSpeaking = false;
  }

  async function speak(text, options = {}) {
    const state = window.BahnApp.Storage.getState();
    const useChime = options.chime !== undefined ? options.chime : state.settings.chime;
    const chimeType = options.chimeType || 'db-chime';
    const paMode = !!state.settings.paMode;
    const baseRate = options.rate || state.settings.rate || 0.88;
    const rate = paMode && !options.rate ? Math.min(1.22, baseRate + 0.08) : baseRate;
    const useAmbience = state.settings.ambience || paMode;

    stop();
    isSpeaking = true;

    if (useAmbience) {
      startAmbience(paMode);
    }

    if (useChime && chimeType !== 'none') {
      if (chimeType === 'sbahn-beep') await playSbahnBeep(paMode);
      else if (chimeType === 'warning') await playWarningBeep(paMode);
      else await playDbChime(paMode);
    }

    if (!isSpeaking) return;

    if (!('speechSynthesis' in window)) {
      stopAmbience();
      isSpeaking = false;
      if (options.onEnd) options.onEnd();
      return;
    }

    const voices = loadVoices();
    const chosen =
      voices.find((v) => v.name === state.settings.voiceName) ||
      voices[0] ||
      null;

    const cleanText = text
      .replace(/\[([^\]]+)\]/g, '$1')
      .replace(/\s*\/\s*/g, ', oder ');

    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = chosen ? chosen.lang : 'de-DE';
    if (chosen) utter.voice = chosen;
    utter.rate = rate;
    utter.pitch = paMode ? 0.94 + Math.random() * 0.12 : 1.0;

    if (options.onStart) options.onStart();

    utter.onend = () => {
      stopAmbience();
      isSpeaking = false;
      if (options.onEnd) options.onEnd();
    };
    utter.onerror = () => {
      stopAmbience();
      isSpeaking = false;
      if (options.onEnd) options.onEnd();
    };

    window.speechSynthesis.speak(utter);
  }

  window.BahnApp.Audio = {
    loadVoices,
    speak,
    stop,
    playDbChime,
    playSbahnBeep,
    playWarningBeep
  };
})();
