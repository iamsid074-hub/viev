/* =========================================================================
   DID GREAT, DO AGAIN — VIEV CINEMA 1 SCREENX 270° MULTI-CHAPTER ENGINE
   - Native 1.85:1 (1920x1040) OLED Cinema Canvas + Space Grotesk 600 Medium-Bold
   - Frame-Accurate Sync Across Voiceover Chapters + Silent Breath Transitions
   ========================================================================= */
(function () {
  'use strict';

  const SHOW_W = 1920;
  const SHOW_H = 1040;
  const WING_W = 1280;
  const WING_H = 512;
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

  function createBlurredForestPlate() {
    const off = document.createElement('canvas');
    off.width = 512;
    off.height = 256;
    const oCtx = off.getContext('2d');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let ready = false;
    img.onload = () => {
      try {
        oCtx.filter = 'blur(18px) saturate(1.18) brightness(0.62)';
        const sw = Math.round((img.naturalWidth || 2000) * 0.52);
        const sx = (img.naturalWidth || 2000) - sw;
        const sh = img.naturalHeight || 750;
        oCtx.drawImage(img, sx, 0, sw, sh, -24, -24, 560, 304);
        ready = true;
      } catch (_) { }
    };
    img.src = 'assets/viev-hero-banner.jpg';
    return () => (ready ? off : null);
  }
  const getForestPlate = createBlurredForestPlate();

  function createHallState(hallNum, featherTex, onEndedCallback) {
    const canvas = document.createElement('canvas');
    canvas.width = SHOW_W;
    canvas.height = SHOW_H;
    const ctx = canvas.getContext('2d');

    const wingCanvas = document.createElement('canvas');
    wingCanvas.width = WING_W;
    wingCanvas.height = WING_H;
    const wingCtx = wingCanvas.getContext('2d');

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

    const wingTex = THREE ? new THREE.CanvasTexture(wingCanvas) : null;
    if (wingTex) {
      if (THREE.sRGBEncoding !== undefined) wingTex.encoding = THREE.sRGBEncoding;
      if (THREE.SRGBColorSpace) wingTex.colorSpace = THREE.SRGBColorSpace;
      if (THREE.LinearFilter) {
        wingTex.minFilter = THREE.LinearFilter;
        wingTex.magFilter = THREE.LinearFilter;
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

    // Organic out-of-focus atmospheric bokeh lenses for realistic ScreenX side-wall projection
    const wingBokeh = Array.from({ length: 18 }, (_, i) => ({
      side: i % 2,
      u: ((i * 137 + 29) % 1000) / 1000,
      v: 0.14 + (((i * 251 + 61) % 760) / 1000),
      rad: 26 + (i % 5) * 22,
      drift: 0.004 + (i % 4) * 0.0025,
      phase: i * 1.15
    }));

    const state = {
      hallNum,
      onEndedCallback,
      canvas,
      ctx,
      tex,
      wingCanvas,
      wingCtx,
      wingTex,
      audios,
      bgmAudio,
      bgmStarted: false,
      bgmVolCur: 0,
      motes,
      wingBokeh,
      bounceColor: [1.0, 0.78, 0.48],
      bounceIntensity: 0.22,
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
      leftWingMat: (THREE && featherTex && wingTex) ? new THREE.MeshBasicMaterial({
        map: wingTex, color: 0xffffff, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
      }) : null,
      rightWingMat: (THREE && featherTex && wingTex) ? new THREE.MeshBasicMaterial({
        map: wingTex, color: 0xffffff, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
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
      const clamp01 = (v) => Math.max(0, Math.min(1, v));
      const lerp = (a, b, k) => a + (b - a) * clamp01(k);

      // Photorealistic ScreenX 270° Atmospheric Horizon & Scene-Reactive Light Grade (1 + 2 combined)
      let skyTop = [6, 5, 7];
      let skyHoriz = [38, 24, 14];
      let glowCol = [255, 198, 128];
      let forestAlpha = 0.0;
      let bokehWarmth = 1.0;
      let horizonGain = 0.34;

      if (state.sceneIdx === 0) {
        // Safy Intro: Out-of-focus sunlit woodland dusk plate
        forestAlpha = state.inGap ? lerp(0.55, 0.14, state.gapElapsed / (scene.pauseAfterSec || 2.0)) : 0.55;
        skyTop = [14, 10, 8];
        skyHoriz = [74, 46, 22];
        glowCol = [255, 204, 134];
        bokehWarmth = 1.0;
        horizonGain = state.inGap ? 0.22 : 0.42;
      } else if (state.sceneIdx === 1) {
        // PROLOGUE: Sunset dusk fading to quiet twilight velvet + subtle golden breath on "together & forever"
        const p = clamp01(t / 47.0);
        forestAlpha = Math.max(0, 1 - p * 3.2) * 0.22;
        const togetherBoost = Math.sin(clamp01((t - 9.2) / 7.8) * Math.PI) * 0.55;
        skyTop = [Math.round(lerp(10, 5, p)), Math.round(lerp(9, 8, p)), Math.round(lerp(14, 18, p))];
        skyHoriz = [
          Math.round(lerp(42, 22, p) + togetherBoost * 42),
          Math.round(lerp(28, 28, p) + togetherBoost * 24),
          Math.round(lerp(24, 46, p) + togetherBoost * 10)
        ];
        glowCol = [
          Math.round(lerp(145, 238, togetherBoost)),
          Math.round(lerp(160, 186, togetherBoost)),
          Math.round(lerp(210, 135, togetherBoost))
        ];
        bokehWarmth = lerp(0.35, 0.85, togetherBoost);
        horizonGain = state.inGap ? 0.18 : 0.30;
      } else if (state.sceneIdx === 2) {
        // MY SAFY'S HANDS P1: Cool winter air mist shifting to warm hearth amber at "warm hands in winter"
        const warmShift = clamp01((t - 6.8) / 5.5);
        const callIntimacy = clamp01((t - 52.0) / 8.0);
        skyTop = [Math.round(lerp(7, 10, warmShift)), Math.round(lerp(10, 9, warmShift)), Math.round(lerp(18, 11, warmShift))];
        skyHoriz = [
          Math.round(lerp(24, 72, warmShift) - callIntimacy * 16),
          Math.round(lerp(36, 42, warmShift) - callIntimacy * 10),
          Math.round(lerp(56, 22, warmShift) - callIntimacy * 6)
        ];
        glowCol = [
          Math.round(lerp(140, 255, warmShift)),
          Math.round(lerp(175, 192, warmShift)),
          Math.round(lerp(225, 124, warmShift))
        ];
        bokehWarmth = lerp(0.15, 0.92, warmShift);
        horizonGain = state.inGap ? 0.28 : 0.38;
      } else {
        // MY SAFY'S HANDS P2: Quiet deep night shifting into pre-dawn champagne sunrise at "And that day was…"
        const dawn = clamp01((t - 34.0) / 11.5);
        const outroFade = state.inGap ? clamp01(1 - state.gapElapsed / (scene.pauseAfterSec || 1.4)) : 1;
        skyTop = [Math.round(lerp(6, 16, dawn)), Math.round(lerp(8, 11, dawn)), Math.round(lerp(14, 12, dawn))];
        skyHoriz = [
          Math.round(lerp(26, 98, dawn) * outroFade),
          Math.round(lerp(30, 68, dawn) * outroFade),
          Math.round(lerp(42, 34, dawn) * outroFade)
        ];
        glowCol = [
          Math.round(lerp(165, 255, dawn)),
          Math.round(lerp(182, 222, dawn)),
          Math.round(lerp(215, 164, dawn))
        ];
        forestAlpha = dawn * 0.38 * outroFade;
        bokehWarmth = lerp(0.4, 1.0, dawn);
        horizonGain = (0.30 + dawn * 0.28) * outroFade;
      }

      state.bounceColor[0] = lerp(state.bounceColor[0], glowCol[0] / 255, 0.06);
      state.bounceColor[1] = lerp(state.bounceColor[1], glowCol[1] / 255, 0.06);
      state.bounceColor[2] = lerp(state.bounceColor[2], glowCol[2] / 255, 0.06);
      state.bounceIntensity = lerp(state.bounceIntensity, 0.16 + horizonGain * 0.34, 0.06);

      // Dedicated Multi-Layer Perspective Parallax ScreenX 270° Wings (Front Screen -> Behind Seats)
      if (wingCtx && wingTex) {
        wingCtx.fillStyle = '#010102';
        wingCtx.fillRect(0, 0, WING_W, WING_H);

        const plate = getForestPlate();
        const wingZones = [
          { x0: 0, w: 368, frontX: 368, dir: -1 },
          { x0: 912, w: 368, frontX: 912, dir: 1 }
        ];
        wingZones.forEach((wz, zi) => {
          wingCtx.save();
          wingCtx.beginPath();
          wingCtx.rect(wz.x0, 0, wz.w, WING_H);
          wingCtx.clip();

          // 1. Deep Atmospheric Sky Gradient
          const horizY = Math.round(WING_H * 0.74);
          const skyG = wingCtx.createLinearGradient(0, 0, 0, WING_H);
          skyG.addColorStop(0.0, `rgb(${skyTop[0]}, ${skyTop[1]}, ${skyTop[2]})`);
          skyG.addColorStop(0.54, `rgb(${Math.round(skyTop[0] * 0.55 + skyHoriz[0] * 0.45)}, ${Math.round(skyTop[1] * 0.55 + skyHoriz[1] * 0.45)}, ${Math.round(skyTop[2] * 0.55 + skyHoriz[2] * 0.45)})`);
          skyG.addColorStop(0.75, `rgb(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]})`);
          skyG.addColorStop(0.78, 'rgb(9, 9, 13)');
          skyG.addColorStop(1.0, 'rgb(3, 3, 5)');
          wingCtx.fillStyle = skyG;
          wingCtx.fillRect(wz.x0, 0, wz.w, WING_H);

          // 2. Parallax Blurred Woodland Plate (slides slowly front -> rear)
          if (plate && forestAlpha > 0.01) {
            const tileOffset = ((totalClock * 24) % wz.w);
            wingCtx.save();
            wingCtx.globalAlpha = forestAlpha;
            for (let tile = -1; tile <= 1; tile++) {
              const tx = wz.dir < 0
                ? (wz.frontX - (tile + 1) * wz.w - tileOffset)
                : (wz.frontX + tile * wz.w + tileOffset);
              if (tx + wz.w < wz.x0 - 20 || tx > wz.x0 + wz.w + 20) continue;
              wingCtx.save();
              if (zi === 0) {
                wingCtx.translate(tx + wz.w, 0);
                wingCtx.scale(-1, 1);
                wingCtx.drawImage(plate, 0, 0, wz.w + 2, WING_H);
              } else {
                wingCtx.drawImage(plate, tx, 0, wz.w + 2, WING_H);
              }
              wingCtx.restore();
            }
            wingCtx.restore();
          }

          // 3. Far Parallax Rolling Horizon Silhouette Ridge & Pines (scrolls smoothly backwards)
          const hillScroll = totalClock * 0.42;
          wingCtx.save();
          wingCtx.fillStyle = 'rgb(6, 7, 11)';
          wingCtx.beginPath();
          wingCtx.moveTo(wz.x0, WING_H);
          const steps = 28;
          for (let s = 0; s <= steps; s++) {
            const frac = s / steps;
            const px = wz.x0 + frac * wz.w;
            const worldDist = wz.dir < 0 ? (1 - frac) : frac;
            const wCoord = worldDist * 4.5 + hillScroll;
            const ridge = Math.sin(wCoord * 1.4 + zi) * 18 + Math.sin(wCoord * 3.1 + 0.7) * 9 + Math.cos(wCoord * 7.2) * 4;
            wingCtx.lineTo(px, horizY - 22 - ridge);
          }
          wingCtx.lineTo(wz.x0 + wz.w, WING_H);
          wingCtx.closePath();
          wingCtx.fill();
          wingCtx.restore();

          // 4. Slow Drifting Layered Clouds / Mist Banks across Upper Sky
          for (let ci = 0; ci < 5; ci++) {
            const cPhase = ((totalClock * (0.042 + ci * 0.008) + ci * 0.21 + zi * 0.37) % 1);
            const cx = wz.frontX + wz.dir * (cPhase * wz.w);
            const cy = WING_H * (0.20 + (ci % 3) * 0.14);
            const cw = 95 + (ci % 3) * 42;
            const ch = 22 + (ci % 2) * 10;
            const cAlpha = Math.sin(cPhase * Math.PI) * (0.14 + horizonGain * 0.18);
            const cG = wingCtx.createRadialGradient(cx, cy, 4, cx, cy, cw);
            cG.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${cAlpha.toFixed(3)})`);
            cG.addColorStop(0.55, `rgba(${skyHoriz[0] + 22}, ${skyHoriz[1] + 22}, ${skyHoriz[2] + 28}, ${(cAlpha * 0.55).toFixed(3)})`);
            cG.addColorStop(1.0, 'rgba(0,0,0,0)');
            wingCtx.save();
            wingCtx.translate(cx, cy);
            wingCtx.scale(1, ch / cw);
            wingCtx.fillStyle = cG;
            wingCtx.beginPath();
            wingCtx.arc(0, 0, cw, 0, Math.PI * 2);
            wingCtx.fill();
            wingCtx.restore();
          }

          // 5. Perspective-Scaled Passing Foreground Scenery (Trees / Streetlamps sliding Front -> Seats!)
          const itemCount = state.sceneIdx >= 2 ? 4 : 5;
          const speed = state.sceneIdx === 0 ? 0.13 : (state.sceneIdx === 1 ? 0.095 : 0.155);
          for (let ii = 0; ii < itemCount; ii++) {
            const rawP = ((totalClock * speed + ii / itemCount + zi * 0.12) % 1);
            const travel = Math.pow(rawP, 1.22); // accelerates slightly as it nears viewer seat
            const scale = 0.58 + travel * 0.92;  // natural 3D perspective size growth
            const ix = wz.frontX + wz.dir * (travel * (wz.w + 30));
            const fadeEdge = Math.min(1, rawP / 0.10) * Math.min(1, (1 - rawP) / 0.12);

            if (state.sceneIdx === 0) {
              // Safy Intro: Warm sunlit woodland trunks + diagonal golden sunbeam shafts
              const trunkW = (11 + (ii % 3) * 4) * scale;
              const trunkTop = horizY - 360 * scale;
              const trunkBot = WING_H;
              wingCtx.save();
              wingCtx.globalAlpha = 0.72 * fadeEdge;
              wingCtx.fillStyle = '#070505';
              wingCtx.fillRect(ix - trunkW / 2, trunkTop, trunkW, trunkBot - trunkTop);

              // Slanted soft sun-shaft peeking beside trunk
              const rayG = wingCtx.createLinearGradient(ix, trunkTop + 40, ix + wz.dir * 85 * scale, trunkBot);
              rayG.addColorStop(0.0, `rgba(255, 212, 146, ${(0.22 * fadeEdge).toFixed(3)})`);
              rayG.addColorStop(1.0, 'rgba(255, 195, 110, 0)');
              wingCtx.fillStyle = rayG;
              wingCtx.beginPath();
              wingCtx.moveTo(ix + trunkW * 0.4, trunkTop + 25);
              wingCtx.lineTo(ix + trunkW * 0.4 + 26 * scale, trunkTop + 25);
              wingCtx.lineTo(ix + wz.dir * 92 * scale + 55 * scale, trunkBot);
              wingCtx.lineTo(ix + wz.dir * 92 * scale, trunkBot);
              wingCtx.closePath();
              wingCtx.fill();
              wingCtx.restore();
            } else if (state.sceneIdx === 1) {
              // Prologue: Quiet passing pine silhouettes + subtle distant ground horizon lights
              const treeH = (75 + (ii % 3) * 28) * scale;
              const treeW = 24 * scale;
              wingCtx.save();
              wingCtx.globalAlpha = 0.75 * fadeEdge;
              wingCtx.fillStyle = '#040508';
              wingCtx.beginPath();
              wingCtx.moveTo(ix, horizY - treeH);
              wingCtx.lineTo(ix + treeW * 0.6, horizY + 24);
              wingCtx.lineTo(ix - treeW * 0.6, horizY + 24);
              wingCtx.closePath();
              wingCtx.fill();

              // Distant warm horizon ember/village light near road base
              const dGlow = wingCtx.createRadialGradient(ix + 12, horizY + 8, 0, ix + 12, horizY + 8, 18 * scale);
              dGlow.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(0.45 * fadeEdge).toFixed(3)})`);
              dGlow.addColorStop(1.0, 'rgba(0,0,0,0)');
              wingCtx.fillStyle = dGlow;
              wingCtx.beginPath();
              wingCtx.arc(ix + 12, horizY + 8, 18 * scale, 0, Math.PI * 2);
              wingCtx.fill();
              wingCtx.restore();
            } else {
              // Chapter 1 (MY SAFY'S HANDS): Realistic Winter Streetlamps gliding calmly along dark road
              const baseRoadY = horizY + 22 * scale + 18;
              const postH = 148 * scale;
              const headY = baseRoadY - postH;
              const lampX = ix + (-wz.dir) * 14 * scale;

              wingCtx.save();
              wingCtx.globalAlpha = fadeEdge;

              // Warm amber glow halo & realistic downward foggy light cone
              const coneR = 115 * scale;
              const haloG = wingCtx.createRadialGradient(lampX, headY + 4 * scale, 2, lampX, headY + 4 * scale, 34 * scale);
              haloG.addColorStop(0.0, `rgba(255, 240, 200, ${(0.88 * fadeEdge).toFixed(3)})`);
              haloG.addColorStop(0.30, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(0.46 * fadeEdge).toFixed(3)})`);
              haloG.addColorStop(1.0, 'rgba(0,0,0,0)');
              wingCtx.fillStyle = haloG;
              wingCtx.beginPath();
              wingCtx.arc(lampX, headY + 4 * scale, 34 * scale, 0, Math.PI * 2);
              wingCtx.fill();

              const coneG = wingCtx.createRadialGradient(lampX, headY + 8 * scale, 4, lampX, baseRoadY - 6 * scale, coneR);
              coneG.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(0.24 * fadeEdge).toFixed(3)})`);
              coneG.addColorStop(0.55, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(0.08 * fadeEdge).toFixed(3)})`);
              coneG.addColorStop(1.0, 'rgba(0,0,0,0)');
              wingCtx.fillStyle = coneG;
              wingCtx.beginPath();
              wingCtx.moveTo(lampX - 4 * scale, headY + 4 * scale);
              wingCtx.lineTo(lampX + 4 * scale, headY + 4 * scale);
              wingCtx.lineTo(lampX + coneR * 0.65, baseRoadY + 34 * scale);
              wingCtx.lineTo(lampX - coneR * 0.65, baseRoadY + 34 * scale);
              wingCtx.closePath();
              wingCtx.fill();

              // Crisp dark-iron pole + curved arm silhouette
              wingCtx.strokeStyle = 'rgba(10, 11, 16, 0.92)';
              wingCtx.lineWidth = Math.max(2, 3.2 * scale);
              wingCtx.beginPath();
              wingCtx.moveTo(ix, WING_H);
              wingCtx.lineTo(ix, headY + 14 * scale);
              wingCtx.quadraticCurveTo(ix, headY, lampX, headY);
              wingCtx.stroke();

              // Tiny bright bulb core
              wingCtx.fillStyle = '#fff5dc';
              wingCtx.beginPath();
              wingCtx.arc(lampX, headY + 3 * scale, Math.max(1.8, 3.0 * scale), 0, Math.PI * 2);
              wingCtx.fill();
              wingCtx.restore();
            }
          }

          // 6. Optical Side-Screen Spill & Subtle Winter Mist / Dust Streaks Moving With Travel
          const spill = wingCtx.createRadialGradient(wz.frontX, WING_H * 0.56, 8, wz.frontX, WING_H * 0.56, 320);
          spill.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(horizonGain * 0.42).toFixed(3)})`);
          spill.addColorStop(0.55, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(horizonGain * 0.14).toFixed(3)})`);
          spill.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          wingCtx.fillStyle = spill;
          wingCtx.fillRect(wz.x0, 0, wz.w, WING_H);

          wingBokeh.forEach((bk) => {
            if (bk.side !== zi) return;
            const travelP = ((bk.u + totalClock * (0.04 + bk.drift * 4.5)) % 1);
            const bx = wz.frontX + wz.dir * (travelP * wz.w);
            const by = ((bk.v + Math.sin(totalClock * 0.4 + bk.phase) * 0.04) % 1) * WING_H;
            const a = (0.05 + 0.06 * Math.sin(travelP * Math.PI)) * Math.min(1, horizonGain * 2.2);
            const br = Math.round(lerp(170, glowCol[0], bokehWarmth));
            const bg = Math.round(lerp(195, glowCol[1], bokehWarmth));
            const bb = Math.round(lerp(235, glowCol[2], bokehWarmth));
            const bGrad = wingCtx.createRadialGradient(bx, by, 0, bx, by, bk.rad * 0.55);
            bGrad.addColorStop(0.0, `rgba(${br}, ${bg}, ${bb}, ${a.toFixed(3)})`);
            bGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
            wingCtx.fillStyle = bGrad;
            wingCtx.beginPath();
            wingCtx.arc(bx, by, bk.rad * 0.55, 0, Math.PI * 2);
            wingCtx.fill();
          });

          const vigV = wingCtx.createLinearGradient(0, 0, 0, WING_H);
          vigV.addColorStop(0.0, 'rgba(1, 1, 2, 0.65)');
          vigV.addColorStop(0.22, 'rgba(1, 1, 2, 0.0)');
          vigV.addColorStop(0.86, 'rgba(1, 1, 2, 0.0)');
          vigV.addColorStop(1.0, 'rgba(1, 1, 2, 0.55)');
          wingCtx.fillStyle = vigV;
          wingCtx.fillRect(wz.x0, 0, wz.w, WING_H);
          wingCtx.restore();
        });
        wingTex.needsUpdate = true;
      }

      // 1. Deep OLED Cinema Pitch-Black Canvas + Delicate Mood-Matched Center Aura
      ctx.fillStyle = '#020204';
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      const breathe = 0.5 + 0.5 * Math.sin(totalClock * 1.1);
      const bgGlow = ctx.createRadialGradient(SHOW_W / 2, SHOW_H / 2, 30, SHOW_W / 2, SHOW_H / 2, 780);
      bgGlow.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(state.inGap ? 0.028 : (0.045 + breathe * 0.022)).toFixed(3)})`);
      bgGlow.addColorStop(0.48, `rgba(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]}, 0.032)`);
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
