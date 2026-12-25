(() => {
  const THEME_KEY = 'portfolio-theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  /* Centralized polite live region for subtle status updates */
  let announcer = document.getElementById('site-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'site-announcer';
    announcer.className = 'visually-hidden';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcer);
  }

  let announceTimer = null;
  function announce(message) {
    if (!announcer) return;
    window.clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = window.setTimeout(() => {
      announcer.textContent = message;
    }, 40);
  }

  /* 1. 3-Color E-Ink Display Mode */
  function syncColorSchemeMeta(isEink) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', isEink ? 'light' : 'dark');
    }
  }

  function triggerEinkSettle() {
    if (prefersReducedMotion.matches) return;
    let overlay = document.querySelector('.eink-flash');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'eink-flash';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);
    }
    overlay.classList.remove('is-refreshing');
    void overlay.offsetWidth;
    overlay.classList.add('is-refreshing');

    const anims = overlay.getAnimations ? overlay.getAnimations() : [];
    if (anims.length > 0) {
      anims[0].finished.then(() => overlay.classList.remove('is-refreshing')).catch(() => {});
    } else {
      window.setTimeout(() => overlay.classList.remove('is-refreshing'), 380);
    }
  }

  const einkToggle = document.getElementById('eink-toggle');
  if (einkToggle) {
    const initialEink = root.dataset.theme === 'eink';
    einkToggle.setAttribute('aria-pressed', String(initialEink));
    syncColorSchemeMeta(initialEink);

    einkToggle.addEventListener('click', () => {
      const nextIsEink = root.dataset.theme !== 'eink';
      triggerEinkSettle();
      if (nextIsEink) {
        root.dataset.theme = 'eink';
      } else {
        delete root.dataset.theme;
      }
      einkToggle.setAttribute('aria-pressed', String(nextIsEink));
      syncColorSchemeMeta(nextIsEink);
      try {
        localStorage.setItem(THEME_KEY, nextIsEink ? 'eink' : 'optics');
      } catch (_) {
        /* Ignore storage errors in private browsing */
      }
      announce(nextIsEink ? '3-color E-Ink display mode enabled' : 'Dark optics mode enabled');
    });
  }

  /* 2. Interactive Intro Words */
  // 2a. Smart glasses HUD reticle & subtle Focals status cycle
  const glassesBtn = document.querySelector('.toy-glasses');
  if (glassesBtn) {
    const hudTag = glassesBtn.querySelector('.toy-hud-tag');
    const readouts = [
      'FOCALS · 15° FOV',
      'LOOP · CONNECTED',
      'ALEXA · READY',
      'LENS · CALIBRATED'
    ];
    let readoutIdx = 0;
    let glassesTimer = null;

    glassesBtn.addEventListener('click', () => {
      readoutIdx = (readoutIdx + 1) % readouts.length;
      if (hudTag) hudTag.textContent = readouts[readoutIdx];
      glassesBtn.classList.add('is-active');
      window.clearTimeout(glassesTimer);
      glassesTimer = window.setTimeout(() => {
        glassesBtn.classList.remove('is-active');
      }, 2100);
      announce(`Smart glasses HUD: ${readouts[readoutIdx]}`);
    });
  }

  // 2b. Flexible displays cylindrical bend
  const flexBtn = document.querySelector('.toy-flex');
  if (flexBtn) {
    const labelText = flexBtn.textContent.trim();
    flexBtn.setAttribute('aria-label', labelText);
    flexBtn.textContent = '';

    const chars = [...labelText].map((ch) => {
      const span = document.createElement('span');
      span.className = 'flex-ch';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      flexBtn.appendChild(span);
      return span;
    });

    function applyBend(centerRatio, strength = 1) {
      if (prefersReducedMotion.matches) return;
      const n = chars.length;
      chars.forEach((span, i) => {
        const pos = n > 1 ? i / (n - 1) : 0.5;
        const dist = pos - centerRatio;
        const bell = Math.exp(-Math.pow(dist * 3.1, 2));
        const y = (-4.5 * bell * strength).toFixed(2);
        const r = (dist * 18 * bell * strength).toFixed(2);
        span.style.setProperty('--bend-y', `${y}px`);
        span.style.setProperty('--bend-r', `${r}deg`);
      });
    }

    function resetBend() {
      chars.forEach((span) => {
        span.style.setProperty('--bend-y', '0px');
        span.style.setProperty('--bend-r', '0deg');
      });
    }

    let flexClickTimer = null;
    flexBtn.addEventListener('pointermove', (e) => {
      const rect = flexBtn.getBoundingClientRect();
      const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) : 0.5;
      applyBend(ratio, 1);
    });

    flexBtn.addEventListener('pointerleave', resetBend);
    flexBtn.addEventListener('focus', () => applyBend(0.5, 0.9));
    flexBtn.addEventListener('blur', resetBend);
    flexBtn.addEventListener('click', () => {
      flexBtn.classList.add('is-active');
      applyBend(0.5, 1.35);
      window.clearTimeout(flexClickTimer);
      flexClickTimer = window.setTimeout(() => {
        flexBtn.classList.remove('is-active');
        resetBend();
      }, 650);
    });
  }

  // 2c. West Coast Swing elastic stretch-and-anchor
  const wcsBtn = document.querySelector('.toy-wcs');
  if (wcsBtn) {
    const countBadge = wcsBtn.querySelector('.toy-wcs-count');
    const cues = ['1 · 2 · 3&4 · 5&6', 'stretch → anchor', 'sugar push · 6ct'];
    let cueIdx = 0;
    let wcsTimer = null;

    wcsBtn.addEventListener('click', () => {
      cueIdx = (cueIdx + 1) % cues.length;
      if (countBadge) countBadge.textContent = cues[cueIdx];
      wcsBtn.classList.add('is-active');

      if (!prefersReducedMotion.matches) {
        wcsBtn.classList.remove('is-bouncing');
        void wcsBtn.offsetWidth;
        wcsBtn.classList.add('is-bouncing');
      }

      window.clearTimeout(wcsTimer);
      wcsTimer = window.setTimeout(() => {
        wcsBtn.classList.remove('is-active', 'is-bouncing');
      }, 1500);
      announce(`West Coast Swing: ${cues[cueIdx]}`);
    });
  }

  /* 3. Playable Rocky Chords (Web Audio API, silent until clicked) */
  const rockyButtons = [...document.querySelectorAll('[data-rocky-chord]')];
  if (rockyButtons.length > 0) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    const eridanianChords = [
      { label: 'Amaze!', notes: [261.63, 329.63, 392.0, 493.88, 587.33], stagger: 0.032 },
      { label: 'Question?', notes: [293.66, 369.99, 440.0, 554.37, 659.25], stagger: 0.045 },
      { label: 'Fist my bump!', notes: [174.61, 261.63, 440.0, 587.33], stagger: 0.024 },
      { label: 'Happy happy happy!', notes: [261.63, 329.63, 392.0, 523.25, 659.25], stagger: 0.075 },
      { label: 'Good good good', notes: [196.0, 293.66, 493.88, 587.33, 783.99], stagger: 0.036 }
    ];
    let chordIdx = 0;

    function playEridanianChord(chord) {
      if (!AudioCtx) return;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      const now = audioCtx.currentTime;
      const master = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.Q.setValueAtTime(0.8, now);

      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.15, now + 0.045);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      filter.connect(master);
      master.connect(audioCtx.destination);

      chord.notes.forEach((freq, idx) => {
        const start = now + idx * chord.stagger;
        const oscMain = audioCtx.createOscillator();
        const oscShimmer = audioCtx.createOscillator();
        const voiceGain = audioCtx.createGain();

        oscMain.type = 'triangle';
        oscMain.frequency.setValueAtTime(freq, start);

        oscShimmer.type = 'sine';
        oscShimmer.frequency.setValueAtTime(freq * 2, start);
        oscShimmer.detune.setValueAtTime(4, start);

        const perVoice = 0.7 / chord.notes.length;
        voiceGain.gain.setValueAtTime(0.0001, start);
        voiceGain.gain.exponentialRampToValueAtTime(perVoice, start + 0.035);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, start + 1.25);

        const shimmerGain = audioCtx.createGain();
        shimmerGain.gain.setValueAtTime(0.18, start);

        oscMain.connect(voiceGain);
        oscShimmer.connect(shimmerGain);
        shimmerGain.connect(voiceGain);
        voiceGain.connect(filter);

        oscMain.start(start);
        oscShimmer.start(start);
        oscMain.stop(start + 1.32);
        oscShimmer.stop(start + 1.32);
      });
    }

    rockyButtons.forEach((btn) => {
      const wrap = btn.closest('.rocky-chord-wrap');
      const phraseEl = wrap ? wrap.querySelector('.rocky-phrase') : null;
      let playTimer = null;
      let phraseTimer = null;

      btn.addEventListener('click', () => {
        const chord = eridanianChords[chordIdx];
        chordIdx = (chordIdx + 1) % eridanianChords.length;

        playEridanianChord(chord);

        btn.classList.remove('is-playing');
        void btn.offsetWidth;
        btn.classList.add('is-playing');
        window.clearTimeout(playTimer);
        playTimer = window.setTimeout(() => btn.classList.remove('is-playing'), 950);

        if (phraseEl) {
          phraseEl.textContent = chord.label;
          phraseEl.classList.add('is-visible');
          window.clearTimeout(phraseTimer);
          phraseTimer = window.setTimeout(() => phraseEl.classList.remove('is-visible'), 2200);
        }

        announce(`Rocky chord: ${chord.label}`);
      });
    });
  }

  /* 4. Subtle Tap-Tempo Rhythm Pulse (Cadence + WCS nod) */
  const tempoBtn = document.getElementById('tempo-btn');
  const tempoStop = document.getElementById('tempo-stop');
  const tempoLabel = document.getElementById('tempo-label');

  if (tempoBtn && tempoStop && tempoLabel) {
    let taps = [];
    let beatInterval = null;
    let beatOffTimer = null;

    function flashBeat() {
      root.dataset.beat = 'on';
      tempoBtn.dataset.beat = 'on';
      window.clearTimeout(beatOffTimer);
      beatOffTimer = window.setTimeout(() => {
        delete root.dataset.beat;
        delete tempoBtn.dataset.beat;
      }, 130);
    }

    function stopTempo(shouldAnnounce = true) {
      if (beatInterval) {
        window.clearInterval(beatInterval);
        beatInterval = null;
      }
      window.clearTimeout(beatOffTimer);
      taps = [];
      delete root.dataset.tempo;
      delete root.dataset.beat;
      delete tempoBtn.dataset.active;
      delete tempoBtn.dataset.beat;
      tempoLabel.textContent = 'Tap beat';
      tempoStop.hidden = true;
      if (shouldAnnounce) {
        announce('Tempo pulse stopped');
      }
    }

    function startTempo(bpm) {
      if (beatInterval) {
        window.clearInterval(beatInterval);
      }
      const periodMs = Math.round(60000 / bpm);
      const isSwingZone = bpm >= 86 && bpm <= 118;
      root.dataset.tempo = 'active';
      tempoBtn.dataset.active = 'true';
      tempoLabel.textContent = isSwingZone ? `${bpm} BPM · swing` : `${bpm} BPM`;
      tempoStop.hidden = false;

      flashBeat();
      beatInterval = window.setInterval(flashBeat, periodMs);
      announce(isSwingZone ? `Tempo set to ${bpm} BPM, swing groove` : `Tempo set to ${bpm} BPM`);
    }

    tempoBtn.addEventListener('click', () => {
      const now = performance.now();
      if (taps.length > 0 && now - taps[taps.length - 1] > 2200) {
        taps = [];
      }
      taps.push(now);
      if (taps.length > 6) {
        taps.shift();
      }

      if (taps.length === 1) {
        flashBeat();
        if (!beatInterval) {
          tempoLabel.textContent = 'Tap again…';
          tempoStop.hidden = false;
        }
        return;
      }

      let totalDiff = 0;
      for (let i = 1; i < taps.length; i += 1) {
        totalDiff += taps[i] - taps[i - 1];
      }
      const avgMs = totalDiff / (taps.length - 1);
      const bpm = Math.max(50, Math.min(180, Math.round(60000 / avgMs)));
      startTempo(bpm);
    });

    tempoStop.addEventListener('click', () => {
      stopTempo(true);
      tempoBtn.focus();
    });

    tempoBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !tempoStop.hidden) {
        stopTempo(true);
      }
    });
  }
})();
