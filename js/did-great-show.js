/* =========================================================================
   DID GREAT, DO AGAIN — VIEV CINEMA 1 SCREENX 270° ORIGINAL STORY ENGINE
   - Native 1.85:1 (1920x1040) OLED Cinema Canvas + Space Grotesk 600 Medium-Bold
   - Frame-Accurate Sync with Creator Voiceover (assets/audio/did_great_intro.mp3)
   ========================================================================= */
(function () {
  'use strict';

  const SHOW_W = 1920;
  const SHOW_H = 1040;
  const FONT_FAMILY = '"Space Grotesk", "Outfit", -apple-system, BlinkMacSystemFont, sans-serif';
  const AUDIO_SRC = 'assets/audio/did_great_intro.mp3';

  if (document.fonts && document.fonts.load) {
    try {
      document.fonts.load('600 60px "Space Grotesk"').catch(() => { });
    } catch (_) { }
  }

  // Opening Scene 1 Beats synced accurately to did_great_intro.mp3 (00:00 -> 00:13.2)
  const SCENE_1_BEATS = [
    {
      start: 0.00,
      end: 4.35,
      lines: [
        'For my caring and loving Safy,',
        'who is one year older than me.'
      ]
    },
    {
      start: 4.35,
      end: 8.65,
      lines: [
        'She may be older than me in age,',
        'but in love, I’m the older one.'
      ]
    },
    {
      start: 8.65,
      end: 13.45,
      lines: [
        'Let’s see what has happened',
        'and what the future holds.'
      ]
    }
  ];
  const TOTAL_DURATION_SEC = 13.45;

  function createHallState(hallNum, featherTex, onEndedCallback) {
    const canvas = document.createElement('canvas');
    canvas.width = SHOW_W;
    canvas.height = SHOW_H;
    const ctx = canvas.getContext('2d');

    const THREE = window.THREE;
    const tex = THREE ? new THREE.CanvasTexture(canvas) : null;
    if (tex) {
      if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      if (THREE.LinearFilter) {
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
      }
    }

    const audio = document.createElement('audio');
    audio.src = AUDIO_SRC;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audio.style.display = 'none';
    if (document.body) document.body.appendChild(audio);

    // Subtle drifting warm golden dust motes for living OLED depth
    const motes = Array.from({ length: 26 }, (_, i) => ({
      x: ((i * 197 + 41) % 1000) / 1000,
      y: ((i * 313 + 73) % 1000) / 1000,
      r: 1.1 + (i % 4) * 0.65,
      speed: 0.008 + (i % 5) * 0.004,
      phase: i * 0.7
    }));

    const state = {
      hallNum,
      onEndedCallback,
      canvas,
      ctx,
      tex,
      audio,
      motes,
      active: false,
      paused: false,
      elapsedFallback: 0,
      lastTickMs: 0,
      endedFired: false,
      mainMat: THREE ? new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, fog: false, side: THREE.DoubleSide }) : null,
      leftWingMat: (THREE && featherTex) ? new THREE.MeshBasicMaterial({
        map: tex, color: 0x8f7450, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
      }) : null,
      rightWingMat: (THREE && featherTex) ? new THREE.MeshBasicMaterial({
        map: tex, color: 0x8f7450, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
      }) : null
    };

    audio.addEventListener('ended', () => {
      if (state.active && !state.endedFired) {
        finishShow();
      }
    });

    function finishShow() {
      if (state.endedFired) return;
      state.endedFired = true;
      state.active = false;
      state.paused = false;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (_) { }
      if (typeof state.onEndedCallback === 'function') {
        state.onEndedCallback();
      }
    }

    state.prepareGesture = () => {
      state.endedFired = false;
      state.paused = false;
      state.elapsedFallback = 0;
      state.lastTickMs = performance.now();
      // Unlock audio safely inside user gesture while Physical 4D V intro runs
      try {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (!state.active) {
              audio.pause();
              audio.currentTime = 0;
            }
          }).catch(() => { });
        }
      } catch (_) { }
    };

    state.startPlayback = () => {
      state.active = true;
      state.paused = false;
      state.endedFired = false;
      state.elapsedFallback = 0;
      state.lastTickMs = performance.now();
      try {
        audio.currentTime = 0;
        audio.volume = 1.0;
        audio.play().catch(() => { });
      } catch (_) { }
      renderFrame();
    };

    state.togglePause = () => {
      if (!state.active) return false;
      state.paused = !state.paused;
      state.lastTickMs = performance.now();
      if (state.paused) {
        try { audio.pause(); } catch (_) { }
      } else {
        try { audio.play().catch(() => { }); } catch (_) { }
      }
      return !state.paused;
    };

    state.stop = () => {
      state.active = false;
      state.paused = false;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (_) { }
    };

    function renderFrame() {
      if (!state.active || !ctx || !tex) return;

      const nowMs = performance.now();
      const dt = Math.min(0.08, Math.max(0, (nowMs - state.lastTickMs) / 1000));
      state.lastTickMs = nowMs;

      if (!state.paused) {
        if (audio && !audio.paused && isFinite(audio.currentTime) && audio.currentTime > 0) {
          state.elapsedFallback = audio.currentTime;
        } else {
          state.elapsedFallback += dt;
        }
      }

      const t = state.elapsedFallback;
      if (t >= TOTAL_DURATION_SEC && audio.paused) {
        finishShow();
        return;
      }

      // 1. Deep OLED Cinema Pitch-Black Canvas + Delicate Warm Golden Center Aura
      ctx.fillStyle = '#020204';
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      const breathe = 0.5 + 0.5 * Math.sin(t * 1.15);
      const bgGlow = ctx.createRadialGradient(SHOW_W / 2, SHOW_H / 2, 30, SHOW_W / 2, SHOW_H / 2, 760);
      bgGlow.addColorStop(0.0, `rgba(255, 206, 138, ${(0.055 + breathe * 0.025).toFixed(3)})`);
      bgGlow.addColorStop(0.48, 'rgba(180, 110, 52, 0.025)');
      bgGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      // 2. Subtle Floating Warm Gold Dust Motes
      ctx.save();
      motes.forEach((m) => {
        const my = ((m.y - t * m.speed) % 1 + 1) % 1;
        const mx = m.x + Math.sin(t * 0.6 + m.phase) * 0.008;
        const ma = 0.14 + 0.14 * Math.sin(t * 1.4 + m.phase);
        ctx.fillStyle = `rgba(255, 224, 170, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx * SHOW_W, my * SHOW_H, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 3. Active Voice-Synced Beat Typography (Medium-Bold, Centered)
      let activeBeat = null;
      for (let i = 0; i < SCENE_1_BEATS.length; i++) {
        if (t >= SCENE_1_BEATS[i].start && t < SCENE_1_BEATS[i].end) {
          activeBeat = SCENE_1_BEATS[i];
          break;
        }
      }

      if (activeBeat) {
        const localT = t - activeBeat.start;
        const dur = activeBeat.end - activeBeat.start;
        const fadeIn = Math.min(1, localT / 0.52);
        const fadeOut = localT > dur - 0.45 ? Math.max(0, (dur - localT) / 0.45) : 1;
        const easeIn = 1 - Math.pow(1 - fadeIn, 3);
        const alpha = easeIn * fadeOut;
        const slideY = (1 - easeIn) * 20;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 58px ${FONT_FAMILY}`;
        ctx.shadowColor = 'rgba(255, 212, 148, 0.34)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#fffbf4';

        const lines = activeBeat.lines;
        const lineGap = 86;
        const blockStartY = SHOW_H / 2 - ((lines.length - 1) * lineGap) / 2 + slideY;
        lines.forEach((line, idx) => {
          // Slight gentle per-line stagger on second line
          const lineFade = Math.max(0, Math.min(1, (localT - idx * 0.22) / 0.42));
          const lineEase = 1 - Math.pow(1 - lineFade, 3);
          ctx.save();
          ctx.globalAlpha = alpha * lineEase;
          ctx.fillText(line, SHOW_W / 2, blockStartY + idx * lineGap + (1 - lineEase) * 10);
          ctx.restore();
        });
        ctx.restore();
      }

      tex.needsUpdate = true;
    }

    state.renderFrame = renderFrame;
    return state;
  }

  window.vievDidGreatShow = {
    createHallState,
    SHOW_W,
    SHOW_H,
    AUDIO_SRC
  };
})();
