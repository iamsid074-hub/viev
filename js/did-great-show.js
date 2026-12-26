/* =========================================================================
   DID GREAT, DO AGAIN — VIEV CINEMA 1 SCREENX 270° MULTI-CHAPTER ENGINE
   - Native 1.85:1 (1920x1040) OLED Cinema Canvas + Space Grotesk 600 Medium-Bold
   - Frame-Accurate Sync Across Voiceover Chapters + Silent Breath Transitions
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

  // Multi-Chapter Timeline with Smooth Breathing Silence Gaps (`pauseAfterSec`)
  const SCENES = [
    {
      id: 'intro',
      heading: null,
      audioSrc: 'assets/audio/did_great_intro.mp3',
      duration: 12.60,
      pauseAfterSec: 2.0,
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
          end: 12.60,
          lines: [
            'Let’s see what has happened',
            'and what the future holds.'
          ]
        }
      ]
    },
    {
      id: 'prologue',
      heading: 'P R O L O G U E',
      audioSrc: 'assets/audio/did_great_prologue.mp3',
      duration: 47.00,
      pauseAfterSec: 2.4,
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
          end: 47.00,
          lines: [
            'So…',
            'let the story begin.'
          ]
        }
      ]
    },
    {
      id: 'ch1_p1',
      heading: 'VERSION ONE : MY SAFY’S HANDS',
      audioSrc: 'assets/audio/did_great_ch1_p1.mp3',
      duration: 68.85,
      pauseAfterSec: 1.5,
      beats: [
        {
          start: 0.00,
          end: 3.45,
          lines: [
            '*VERSION ONE :*',
            '*MY SAFY’S HANDS*'
          ]
        },
        {
          start: 3.45,
          end: 7.35,
          lines: ['Holding her hand doesn’t feel strange to me at all']
        },
        {
          start: 7.35,
          end: 12.60,
          lines: [
            'because warm hands in winter…',
            'wow, who wouldn’t love that?'
          ]
        },
        {
          start: 12.60,
          end: 18.60,
          lines: [
            'It’s funny, really. But it feels so good',
            'that I never want to let go.'
          ]
        },
        {
          start: 18.60,
          end: 21.00,
          lines: ['Yes, seriously.']
        },
        {
          start: 21.00,
          end: 25.80,
          lines: [
            'I usually come just to meet her,',
            'and then I sit there holding her hand.'
          ]
        },
        {
          start: 25.80,
          end: 32.80,
          lines: [
            'She doesn’t really say anything about it.',
            'She simply gives me & really nice like that, isn’t she?'
          ]
        },
        {
          start: 32.80,
          end: 35.80,
          lines: ['Hmm… I like her a lot.']
        },
        {
          start: 35.80,
          end: 41.20,
          lines: [
            'In a way, she’s the one raising me,',
            'feeding me food from outside,'
          ]
        },
        {
          start: 41.20,
          end: 46.50,
          lines: [
            'getting me the things I like,',
            'and listening patiently to all my useless stuff.'
          ]
        },
        {
          start: 46.50,
          end: 53.50,
          lines: [
            'Sometimes it feels like all the conversations of a lifetime',
            'were saved just for today.'
          ]
        },
        {
          start: 53.50,
          end: 58.60,
          lines: ['Yes, we stay on call for 4-5 hours every day.']
        },
        {
          start: 58.60,
          end: 63.60,
          lines: [
            'And we keep talking…',
            'about absolutely anything and everything.'
          ]
        },
        {
          start: 63.60,
          end: 68.85,
          lines: [
            'There’s a very long story behind all this.',
            'Come on, let me tell you.'
          ]
        }
      ]
    },
    {
      id: 'ch1_p2',
      heading: 'VERSION ONE : MY SAFY’S HANDS',
      keepHeadingFromPrev: true,
      audioSrc: 'assets/audio/did_great_ch1_p2.mp3',
      duration: 45.75,
      pauseAfterSec: 1.4,
      beats: [
        {
          start: 0.00,
          end: 7.10,
          lines: [
            'Hmm… During the first few days of our beginning,',
            'I used to find Safy’s hair a little strange,'
          ]
        },
        {
          start: 7.10,
          end: 11.40,
          lines: ['or maybe I simply never paid much attention to it.']
        },
        {
          start: 11.40,
          end: 17.50,
          lines: [
            'But I valued our friendship more,',
            'so I never really bothered to notice such things.'
          ]
        },
        {
          start: 17.50,
          end: 24.00,
          lines: [
            'And besides, I only got to sit with her once a week.',
            'Most of that time would just pass by talking to her.'
          ]
        },
        {
          start: 24.00,
          end: 30.20,
          lines: [
            'It’s not that I didn’t want to spend more time with her.',
            'I was just a little different back then.'
          ]
        },
        {
          start: 30.20,
          end: 37.10,
          lines: [
            'I wasn’t someone who made time for people easily,',
            'nor did I have much interest in going out anywhere.'
          ]
        },
        {
          start: 37.10,
          end: 43.00,
          lines: [
            'But one day, something happened that proved my eyes wrong',
            'and changed the way I looked at things.'
          ]
        },
        {
          start: 43.00,
          end: 45.75,
          lines: ['*And that day was…*']
        }
      ]
    }
  ];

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

    const bgmAudio = document.createElement('audio');
    bgmAudio.src = 'assets/audio/hale_dil_backtrack.mp3';
    bgmAudio.loop = true;
    bgmAudio.preload = 'auto';
    bgmAudio.crossOrigin = 'anonymous';
    bgmAudio.style.display = 'none';
    if (document.body) document.body.appendChild(bgmAudio);
    const BGM_START_SEC = 53.0;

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
      bgmAudio,
      bgmStarted: false,
      bgmVolCur: 0,
      motes,
      sceneIdx: 0,
      inGap: false,
      gapElapsed: 0,
      globalClock: 0,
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

    function enterNextGapOrAdvance() {
      if (!state.active || state.endedFired) return;
      const curAud = audios[state.sceneIdx];
      try { if (curAud) curAud.pause(); } catch (_) { }
      const sc = SCENES[state.sceneIdx];
      const gap = (sc && sc.pauseAfterSec) || 0;
      if (gap > 0) {
        state.inGap = true;
        state.gapElapsed = 0;
      } else {
        startNextScene();
      }
    }

    function startNextScene() {
      state.inGap = false;
      state.gapElapsed = 0;
      if (state.sceneIdx + 1 < SCENES.length) {
        state.sceneIdx += 1;
        state.elapsedFallback = 0;
        state.lastTickMs = performance.now();
        // Kick in Hale Dil backtrack smoothly at 0:53 right after Prologue finishes (Chapter 1+)
        if (state.sceneIdx >= 2 && !state.bgmStarted) {
          state.bgmStarted = true;
          state.bgmVolCur = 0.01;
          try {
            bgmAudio.currentTime = BGM_START_SEC;
            bgmAudio.volume = 0.01;
            bgmAudio.play().catch(() => { });
          } catch (_) { }
        }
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
        if (state.active && !state.endedFired && !state.inGap && state.sceneIdx === idx) {
          enterNextGapOrAdvance();
        }
      });
    });

    function finishShow() {
      if (state.endedFired) return;
      state.endedFired = true;
      state.active = false;
      state.paused = false;
      state.inGap = false;
      state.bgmStarted = false;
      state.bgmVolCur = 0;
      try { bgmAudio.pause(); bgmAudio.currentTime = BGM_START_SEC; } catch (_) { }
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
      state.inGap = false;
      state.gapElapsed = 0;
      state.globalClock = 0;
      state.sceneIdx = 0;
      state.elapsedFallback = 0;
      state.bgmStarted = false;
      state.bgmVolCur = 0;
      state.lastTickMs = performance.now();
      try {
        bgmAudio.volume = 0;
        bgmAudio.currentTime = BGM_START_SEC;
        const bp = bgmAudio.play();
        if (bp && typeof bp.then === 'function') {
          bp.then(() => {
            if (!state.bgmStarted) {
              bgmAudio.pause();
              bgmAudio.currentTime = BGM_START_SEC;
            }
          }).catch(() => { });
        }
      } catch (_) { }
      audios.forEach((a) => {
        try {
          a.currentTime = 0;
          const p = a.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (!state.active || state.inGap || audios[state.sceneIdx] !== a) {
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
      state.inGap = false;
      state.gapElapsed = 0;
      state.globalClock = 0;
      state.endedFired = false;
      state.sceneIdx = 0;
      state.elapsedFallback = 0;
      state.bgmStarted = false;
      state.bgmVolCur = 0;
      try { bgmAudio.pause(); bgmAudio.currentTime = BGM_START_SEC; bgmAudio.volume = 0; } catch (_) { }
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
      if (state.bgmStarted) {
        if (state.paused) {
          try { bgmAudio.pause(); } catch (_) { }
        } else {
          try { bgmAudio.play().catch(() => { }); } catch (_) { }
        }
      }
      if (!state.inGap) {
        const curAud = audios[state.sceneIdx];
        if (curAud) {
          if (state.paused) {
            try { curAud.pause(); } catch (_) { }
          } else {
            try { curAud.play().catch(() => { }); } catch (_) { }
          }
        }
      }
      return !state.paused;
    };

    state.stop = () => {
      state.active = false;
      state.paused = false;
      state.inGap = false;
      state.bgmStarted = false;
      state.bgmVolCur = 0;
      try { bgmAudio.pause(); bgmAudio.currentTime = BGM_START_SEC; bgmAudio.volume = 0; } catch (_) { }
      audios.forEach((a) => {
        try { a.pause(); a.currentTime = 0; } catch (_) { }
      });
    };

    function drawHeadingBanner(headingText, alpha) {
      if (!headingText || alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 36px ${FONT_FAMILY}`;
      ctx.shadowColor = 'rgba(255, 212, 148, 0.40)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#fde6bc';
      ctx.fillText(headingText, SHOW_W / 2, 122);

      const ruleW = Math.min(340, headingText.length * 10 + 90);
      const rGrad = ctx.createLinearGradient(SHOW_W / 2 - ruleW, 168, SHOW_W / 2 + ruleW, 168);
      rGrad.addColorStop(0.0, 'rgba(253, 230, 188, 0)');
      rGrad.addColorStop(0.5, 'rgba(253, 230, 188, 0.60)');
      rGrad.addColorStop(1.0, 'rgba(253, 230, 188, 0)');
      ctx.strokeStyle = rGrad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(SHOW_W / 2 - ruleW, 168);
      ctx.lineTo(SHOW_W / 2 + ruleW, 168);
      ctx.stroke();

      ctx.fillStyle = '#fde6bc';
      ctx.translate(SHOW_W / 2, 168);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }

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
      if (!state.paused) state.globalClock += dt;

      // Smoothly mix & duck Hale Dil background music behind voiceover (never overshadows speech)
      if (state.bgmStarted && !state.paused) {
        const isLastFade = (state.sceneIdx === SCENES.length - 1 && state.inGap);
        const targetBgmVol = isLastFade ? 0.0 : (state.inGap ? 0.19 : 0.11);
        state.bgmVolCur += (targetBgmVol - state.bgmVolCur) * Math.min(1, dt * 3.0);
        try { bgmAudio.volume = Math.max(0, Math.min(1, state.bgmVolCur)); } catch (_) { }
      }

      // Handle calm silence breath pause between chapters
      if (state.inGap) {
        // Gently fade in backtrack during the final 0.55s of Prologue's exit gap
        if (state.sceneIdx === 1 && !state.bgmStarted && state.gapElapsed >= ((scene.pauseAfterSec || 2.4) - 0.55)) {
          state.bgmStarted = true;
          state.bgmVolCur = 0.01;
          try {
            bgmAudio.currentTime = BGM_START_SEC;
            bgmAudio.volume = 0.01;
            bgmAudio.play().catch(() => { });
          } catch (_) { }
        }
        if (!state.paused) state.gapElapsed += dt;
        const gapTotal = scene.pauseAfterSec || 1.5;
        if (state.gapElapsed >= gapTotal) {
          startNextScene();
          return;
        }
      } else {
        if (!state.paused) {
          if (curAud && !curAud.paused && isFinite(curAud.currentTime) && curAud.currentTime > 0) {
            state.elapsedFallback = curAud.currentTime;
          } else {
            state.elapsedFallback += dt;
          }
        }
        if (state.elapsedFallback >= scene.duration && (!curAud || curAud.paused)) {
          enterNextGapOrAdvance();
          return;
        }
      }

      const t = state.elapsedFallback;
      const totalClock = state.globalClock;

      // 1. Deep OLED Cinema Pitch-Black Canvas + Delicate Warm Golden Center Aura
      ctx.fillStyle = '#020204';
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      const breathe = 0.5 + 0.5 * Math.sin(totalClock * 1.1);
      const bgGlow = ctx.createRadialGradient(SHOW_W / 2, SHOW_H / 2, 30, SHOW_W / 2, SHOW_H / 2, 780);
      bgGlow.addColorStop(0.0, `rgba(255, 206, 138, ${(state.inGap ? 0.032 : (0.055 + breathe * 0.025)).toFixed(3)})`);
      bgGlow.addColorStop(0.48, 'rgba(180, 110, 52, 0.022)');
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

      // 3. Top Heading (kept steady across multi-part chapters; smoothly fades out during chapter change gaps)
      const nextScene = SCENES[state.sceneIdx + 1];
      const nextSharesHeading = Boolean(nextScene && nextScene.keepHeadingFromPrev);
      if (state.inGap) {
        if (scene.heading && nextSharesHeading) {
          drawHeadingBanner(scene.heading, 1);
        } else if (scene.heading) {
          const gOut = Math.max(0, 1 - state.gapElapsed / 0.55);
          drawHeadingBanner(scene.heading, gOut);
        }
        tex.needsUpdate = true;
        return;
      }

      if (scene.heading) {
        const hIn = scene.keepHeadingFromPrev ? 1 : Math.min(1, t / 0.85);
        const hEase = 1 - Math.pow(1 - hIn, 3);
        drawHeadingBanner(scene.heading, hEase);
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
        const fadeIn = Math.min(1, localT / 0.42);
        const fadeOut = localT > dur - 0.34 ? Math.max(0, (dur - localT) / 0.34) : 1;
        const easeIn = 1 - Math.pow(1 - fadeIn, 3);
        const alpha = easeIn * fadeOut;
        const slideY = (1 - easeIn) * 18;

        ctx.save();
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(255, 212, 148, 0.34)';
        ctx.shadowBlur = 22;

        const lines = activeBeat.lines;
        const maxLen = Math.max(...lines.map(l => l.replace(/\*/g, '').length));
        const fontSize = maxLen > 52 ? 45 : (maxLen > 40 ? 50 : 56);
        const lineGap = 80;
        const centerY = scene.heading ? (SHOW_H / 2 + 24) : (SHOW_H / 2);
        const blockStartY = centerY - ((lines.length - 1) * lineGap) / 2 + slideY;

        lines.forEach((line, idx) => {
          const lineFade = Math.max(0, Math.min(1, (localT - idx * 0.18) / 0.36));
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
