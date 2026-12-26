/* =========================================================================
   DID GREAT, DO AGAIN — VIEV CINEMA 1 SCREENX 270° MULTI-SCENE STORY ENGINE
   - Native 1.85:1 (1920x1040) OLED Cinema Canvas + Space Grotesk 600 Medium-Bold
   - Frame-Accurate Sync Across Sequential Voiceover Chapters
   ========================================================================= */
(function () {
  'use strict';

  const SHOW_W = 1920;
  const SHOW_H = 1040;
  const FONT_FAMILY = '"Space Grotesk", "Outfit", -apple-system, BlinkMacSystemFont, sans-serif';

  if (document.fonts && document.fonts.load) {
    try {
      document.fonts.load('600 60px "Space Grotesk"').catch(() => { });
      document.fonts.load('italic 600 58px "Space Grotesk"').catch(() => { });
    } catch (_) { }
  }

  // Multi-Scene Chapter Timeline
  const SCENES = [
    {
      id: 'intro',
      heading: null,
      audioSrc: 'assets/audio/did_great_intro.mp3',
      duration: 13.45,
      beats: [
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
      ]
    },
    {
      id: 'prologue',
      heading: 'PROLOGUE',
      audioSrc: 'assets/audio/did_great_prologue.mp3',
      duration: 47.40,
      beats: [
        {
          start: 0.00,
          end: 2.35,
          lines: ['The troubles haven’t arrived yet.']
        },
        {
          start: 2.35,
          end: 6.80,
          lines: [
            'They’re waiting somewhere ahead,',
            'quietly sharpening their edges.'
          ]
        },
        {
          start: 6.80,
          end: 9.65,
          lines: ['For now, it’s just the two of us.']
        },
        {
          start: 9.65,
          end: 16.55,
          lines: [
            'Standing close. Choosing each other.',
            'Dreaming of *together* and *forever*.'
          ]
        },
        {
          start: 16.55,
          end: 23.75,
          lines: [
            'This story will be fun for you to read',
            'because real stories are never simple, only honest.'
          ]
        },
        {
          start: 23.75,
          end: 27.30,
          lines: ['It took me six months to fall in love.']
        },
        {
          start: 27.30,
          end: 32.85,
          lines: [
            'Six months to realize that some feelings',
            'don’t ask for permission.'
          ]
        },
        {
          start: 32.85,
          end: 35.60,
          lines: ['I’ve already spoken my truth.']
        },
        {
          start: 35.60,
          end: 39.20,
          lines: ['Now, I wait to see what answer she gives.']
        },
        {
          start: 39.20,
          end: 43.75,
          lines: [
            'And yes',
            'I’ve sworn to always stay by her side.'
          ]
        },
        {
          start: 43.75,
          end: 47.40,
          lines: [
            'So…',
            'let the story begin.'
          ]
        }
      ]
    }
  ];

  // Draws a line centered horizontally supporting inline *italic* spans cleanly
  function drawStyledCenteredLine(ctx, text, cx, cy, fontSize, normalColor, italicColor) {
    const parts = [];
    const rx = /\*([^*]+)\*/g;
    let last = 0;
    let m;
    while ((m = rx.exec(text)) !== null) {
      if (m.index > last) parts.push({ txt: text.slice(last, m.index), italic: false });
      parts.push({ txt: m[1], italic: true });
      last = rx.lastIndex;
    }
    if (last < text.length) parts.push({ txt: text.slice(last), italic: false });

    const normalFont = `600 ${fontSize}px ${FONT_FAMILY}`;
    const italicFont = `italic 600 ${fontSize}px ${FONT_FAMILY}`;

    if (parts.length === 1 && !parts[0].italic) {
      ctx.font = normalFont;
      ctx.fillStyle = normalColor;
      ctx.textAlign = 'center';
      ctx.fillText(parts[0].txt, cx, cy);
      return;
    }

    let totalW = 0;
    for (let i = 0; i < parts.length; i++) {
      ctx.font = parts[i].italic ? italicFont : normalFont;
      parts[i].w = ctx.measureText(parts[i].txt).width;
      totalW += parts[i].w;
    }

    let curX = cx - totalW / 2;
    ctx.textAlign = 'left';
    for (let i = 0; i < parts.length; i++) {
      ctx.font = parts[i].italic ? italicFont : normalFont;
      ctx.fillStyle = parts[i].italic ? italicColor : normalColor;
      ctx.fillText(parts[i].txt, curX, cy);
      curX += parts[i].w;
    }
  }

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

    const audios = SCENES.map((sc) => {
      const a = document.createElement('audio');
      a.src = sc.audioSrc;
      a.preload = 'auto';
      a.crossOrigin = 'anonymous';
      a.style.display = 'none';
      if (document.body) document.body.appendChild(a);
      return a;
    });

    const motes = Array.from({ length: 28 }, (_, i) => ({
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
      audios,
      motes,
      sceneIdx: 0,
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

    function advanceOrFinishScene() {
      if (!state.active || state.endedFired) return;
      const curAud = audios[state.sceneIdx];
      try { if (curAud) curAud.pause(); } catch (_) { }
      if (state.sceneIdx + 1 < SCENES.length) {
        state.sceneIdx += 1;
        state.elapsedFallback = 0;
        state.lastTickMs = performance.now();
        const nextAud = audios[state.sceneIdx];
        if (nextAud) {
          try {
            nextAud.currentTime = 0;
            nextAud.volume = 1.0;
            nextAud.play().catch(() => { });
          } catch (_) { }
        }
      } else {
        finishShow();
      }
    }

    audios.forEach((a, idx) => {
      a.addEventListener('ended', () => {
        if (state.active && !state.endedFired && state.sceneIdx === idx) {
          advanceOrFinishScene();
        }
      });
    });

    function finishShow() {
      if (state.endedFired) return;
      state.endedFired = true;
      state.active = false;
      state.paused = false;
      audios.forEach((a) => {
        try { a.pause(); a.currentTime = 0; } catch (_) { }
      });
      if (typeof state.onEndedCallback === 'function') {
        state.onEndedCallback();
      }
    }

    state.prepareGesture = () => {
      state.endedFired = false;
      state.paused = false;
      state.sceneIdx = 0;
      state.elapsedFallback = 0;
      state.lastTickMs = performance.now();
      // Unlock all chapter audio elements inside user gesture while Physical 4D V intro runs
      audios.forEach((a) => {
        try {
          a.currentTime = 0;
          const p = a.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (!state.active || audios[state.sceneIdx] !== a) {
                a.pause();
                a.currentTime = 0;
              }
            }).catch(() => { });
          }
        } catch (_) { }
      });
    };

    state.startPlayback = () => {
      state.active = true;
      state.paused = false;
      state.endedFired = false;
      state.sceneIdx = 0;
      state.elapsedFallback = 0;
      state.lastTickMs = performance.now();
      audios.forEach((a, idx) => {
        try {
          if (idx === 0) {
            a.currentTime = 0;
            a.volume = 1.0;
            a.play().catch(() => { });
          } else {
            a.pause();
            a.currentTime = 0;
          }
        } catch (_) { }
      });
      renderFrame();
    };

    state.togglePause = () => {
      if (!state.active) return false;
      state.paused = !state.paused;
      state.lastTickMs = performance.now();
      const curAud = audios[state.sceneIdx];
      if (curAud) {
        if (state.paused) {
          try { curAud.pause(); } catch (_) { }
        } else {
          try { curAud.play().catch(() => { }); } catch (_) { }
        }
      }
      return !state.paused;
    };

    state.stop = () => {
      state.active = false;
      state.paused = false;
      audios.forEach((a) => {
        try { a.pause(); a.currentTime = 0; } catch (_) { }
      });
    };

    function renderFrame() {
      if (!state.active || !ctx || !tex) return;

      const scene = SCENES[state.sceneIdx];
      const curAud = audios[state.sceneIdx];
      if (!scene) {
        finishShow();
        return;
      }

      const nowMs = performance.now();
      const dt = Math.min(0.08, Math.max(0, (nowMs - state.lastTickMs) / 1000));
      state.lastTickMs = nowMs;

      if (!state.paused) {
        if (curAud && !curAud.paused && isFinite(curAud.currentTime) && curAud.currentTime > 0) {
          state.elapsedFallback = curAud.currentTime;
        } else {
          state.elapsedFallback += dt;
        }
      }

      const t = state.elapsedFallback;
      if (t >= scene.duration && (!curAud || curAud.paused)) {
        advanceOrFinishScene();
        return;
      }

      const totalClock = t + state.sceneIdx * 13.45;

      // 1. Deep OLED Cinema Pitch-Black Canvas + Delicate Warm Golden Center Aura
      ctx.fillStyle = '#020204';
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      const breathe = 0.5 + 0.5 * Math.sin(totalClock * 1.1);
      const bgGlow = ctx.createRadialGradient(SHOW_W / 2, SHOW_H / 2, 30, SHOW_W / 2, SHOW_H / 2, 780);
      bgGlow.addColorStop(0.0, `rgba(255, 206, 138, ${(0.055 + breathe * 0.025).toFixed(3)})`);
      bgGlow.addColorStop(0.48, 'rgba(180, 110, 52, 0.025)');
      bgGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      // 2. Subtle Floating Warm Gold Dust Motes
      ctx.save();
      motes.forEach((m) => {
        const my = ((m.y - totalClock * m.speed) % 1 + 1) % 1;
        const mx = m.x + Math.sin(totalClock * 0.55 + m.phase) * 0.008;
        const ma = 0.14 + 0.14 * Math.sin(totalClock * 1.35 + m.phase);
        ctx.fillStyle = `rgba(255, 224, 170, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx * SHOW_W, my * SHOW_H, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 3. Top Heading (e.g. "PROLOGUE") anchored cleanly at top-center
      if (scene.heading) {
        const hIn = Math.min(1, t / 0.85);
        const hOut = t > scene.duration - 0.75 ? Math.max(0, (scene.duration - t) / 0.75) : 1;
        const hEase = 1 - Math.pow(1 - hIn, 3);
        const hAlpha = hEase * hOut;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, hAlpha));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 42px ${FONT_FAMILY}`;
        ctx.shadowColor = 'rgba(255, 212, 148, 0.40)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#fde6bc';
        ctx.fillText('P R O L O G U E', SHOW_W / 2, 126 + (1 - hEase) * 10);

        // Minimal champagne hairline + diamond accent beneath PROLOGUE heading
        const ruleW = 240 * hEase;
        const rGrad = ctx.createLinearGradient(SHOW_W / 2 - ruleW, 172, SHOW_W / 2 + ruleW, 172);
        rGrad.addColorStop(0.0, 'rgba(253, 230, 188, 0)');
        rGrad.addColorStop(0.5, 'rgba(253, 230, 188, 0.65)');
        rGrad.addColorStop(1.0, 'rgba(253, 230, 188, 0)');
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(SHOW_W / 2 - ruleW, 172);
        ctx.lineTo(SHOW_W / 2 + ruleW, 172);
        ctx.stroke();

        ctx.fillStyle = '#fde6bc';
        ctx.translate(SHOW_W / 2, 172);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }

      // 4. Active Voice-Synced Beat Typography (Medium-Bold, Centered)
      let activeBeat = null;
      for (let i = 0; i < scene.beats.length; i++) {
        if (t >= scene.beats[i].start && t < scene.beats[i].end) {
          activeBeat = scene.beats[i];
          break;
        }
      }

      if (activeBeat) {
        const localT = t - activeBeat.start;
        const dur = activeBeat.end - activeBeat.start;
        const fadeIn = Math.min(1, localT / 0.45);
        const fadeOut = localT > dur - 0.36 ? Math.max(0, (dur - localT) / 0.36) : 1;
        const easeIn = 1 - Math.pow(1 - fadeIn, 3);
        const alpha = easeIn * fadeOut;
        const slideY = (1 - easeIn) * 18;

        ctx.save();
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(255, 212, 148, 0.34)';
        ctx.shadowBlur = 22;

        const lines = activeBeat.lines;
        const fontSize = lines.some(l => l.length > 44) ? 50 : 56;
        const lineGap = 82;
        const centerY = scene.heading ? (SHOW_H / 2 + 24) : (SHOW_H / 2);
        const blockStartY = centerY - ((lines.length - 1) * lineGap) / 2 + slideY;

        lines.forEach((line, idx) => {
          const lineFade = Math.max(0, Math.min(1, (localT - idx * 0.20) / 0.38));
          const lineEase = 1 - Math.pow(1 - lineFade, 3);
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, alpha * lineEase));
          drawStyledCenteredLine(
            ctx,
            line,
            SHOW_W / 2,
            blockStartY + idx * lineGap + (1 - lineEase) * 8,
            fontSize,
            '#fffbf4',
            '#fde6bc'
          );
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
    SHOW_H
  };
})();
