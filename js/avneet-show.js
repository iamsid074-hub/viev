/* =========================================================================
   AVNEET — VIEV CINEMA 1 SCREENX 270° ORIGINAL SHOW ENGINE
   - Native 1.85:1 (1920x1040) OLED Cinema Canvas + Space Grotesk 600 Medium-Bold
   - Frame-Accurate Sync Across Voiceover Parts 1 & 2 + Dramatic Breath Pause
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

  const SCENES = [
    {
      id: 'avneet_p1',
      heading: null,
      audioSrc: 'assets/audio/avneet_p1.mp3',
      duration: 91.18,
      pauseAfterSec: 2.2,
      beats: [
        {
          start: 0.00,
          end: 2.15,
          lines: ['Kaisi ho dosto!']
        },
        {
          start: 2.15,
          end: 6.85,
          lines: [
            'Aaj hum log baat karne wale hain',
            'hum sabki favourite, sabki manpasand — *Avneet ki!*'
          ]
        },
        {
          start: 6.85,
          end: 10.35,
          lines: ['Beta, do you know aap sabse alag kyun ho?']
        },
        {
          start: 10.35,
          end: 13.65,
          lines: [
            'Janna chahti ho ki kyun',
            'maine aapko hi pasand kiya?'
          ]
        },
        {
          start: 13.65,
          end: 16.75,
          lines: ['Toh chalo, aaj de deta hoon *saare proofs!*']
        },
        {
          start: 16.75,
          end: 20.45,
          lines: [
            'Maine dekha tha ladki ko sote,',
            '*pyaar hua ek chehre se.*'
          ]
        },
        {
          start: 20.45,
          end: 25.15,
          lines: [
            'Socha toh tha tabhi bol doon,',
            'par mann bola, *abhi rehne de.*'
          ]
        },
        {
          start: 25.15,
          end: 29.05,
          lines: [
            'Koi ladka tha na dost tera,',
            '*main hi woh insaan tha.*'
          ]
        },
        {
          start: 29.05,
          end: 33.35,
          lines: [
            'Haasil hui mujhe woh jispe,',
            '*poora sansaar kurbaan tha.*'
          ]
        },
        {
          start: 33.35,
          end: 36.65,
          lines: [
            'Baby, main teri bahut tareef karta hoon,',
            'hamesha karta hoon.'
          ]
        },
        {
          start: 36.65,
          end: 40.45,
          lines: [
            'Aur abhi tak woh sab kuch bol chuka hoon',
            'jo mujhe bolna tha.'
          ]
        },
        {
          start: 40.45,
          end: 42.30,
          lines: ['Bata rakha hai maine ki,']
        },
        {
          start: 42.30,
          end: 45.65,
          lines: [
            '*Bhookhe ko tu khaana de,*',
            '*akele ka sahaara tu.*'
          ]
        },
        {
          start: 45.65,
          end: 49.55,
          lines: [
            '*Mera mann dekhe sabse pehle,*',
            '*apne mann ko maara kyun?*'
          ]
        },
        {
          start: 49.55,
          end: 53.55,
          lines: [
            'Arey, tu meri life ki *Devi* hai, *Devi!*',
            'Nahi chhodunga tujhe.'
          ]
        },
        {
          start: 53.55,
          end: 57.05,
          lines: [
            '*Chahe kitna bhi khafa ho jaaye,*',
            '*de de mujhe kasam,*'
          ]
        },
        {
          start: 57.05,
          end: 60.85,
          lines: [
            '*Mar jaaunga, mit jaaunga,*',
            '*Nahi jaane dunga sanam.*'
          ]
        },
        {
          start: 60.85,
          end: 64.85,
          lines: [
            'Pichhle 11 mahino mein kabhi',
            'khud ke baare mein bhi socha hai tune?'
          ]
        },
        {
          start: 64.85,
          end: 67.25,
          lines: ['Jo mere baare mein itna sochti hai.']
        },
        {
          start: 67.25,
          end: 72.35,
          lines: [
            'Kya re baby! Tera yeh ehsaan',
            'main kabhi nahi bhoolunga, *marte dum tak.*'
          ]
        },
        {
          start: 72.35,
          end: 77.15,
          lines: [
            'Bhagwan se bahut saari cheezein maangi,',
            'maanga saara jahaan bhi tha.'
          ]
        },
        {
          start: 77.15,
          end: 80.65,
          lines: [
            'Bhul gaya tha bachpan mein,',
            '*tera milna inaam hi tha.*'
          ]
        },
        {
          start: 80.65,
          end: 85.25,
          lines: [
            'Isi ke saath main apni vaani ko viraam deta hoon',
            'aur tera dil se dhanyavaad karta hoon —'
          ]
        },
        {
          start: 85.25,
          end: 89.05,
          lines: [
            'meri life ko sanwaarne,',
            'sudhaarne aur sajaane ke liye.'
          ]
        },
        {
          start: 89.05,
          end: 91.18,
          lines: ['*I LOVE YOU! ❤️*']
        }
      ]
    },
    {
      id: 'avneet_p2',
      heading: null,
      audioSrc: 'assets/audio/avneet_p2.mp3',
      duration: 40.14,
      pauseAfterSec: 1.6,
      beats: [
        {
          start: 0.00,
          end: 3.05,
          lines: [
            '*Ruk, ruk, ruk!*',
            'Abhi kahaan jaa rahi hai?'
          ]
        },
        {
          start: 3.05,
          end: 9.15,
          lines: [
            'Maine suna hai aajkal badi jaldi low feel karne lag jaati hai tu,',
            'ya phir badi jaldi affect ho rahi hai.'
          ]
        },
        {
          start: 9.15,
          end: 11.65,
          lines: ['Haan, ye main kya sun raha hoon?']
        },
        {
          start: 11.65,
          end: 15.15,
          lines: ['Arey, tu meri *sherni* hai, *SHERNI!*']
        },
        {
          start: 15.15,
          end: 20.75,
          lines: [
            'Apna haq jaanti hai tu, kaise lena hai',
            'aur kaise jeena hai, ye bhi achhe se jaanti hai.'
          ]
        },
        {
          start: 20.75,
          end: 23.35,
          lines: ['Toh bas, aakhiri baar kahunga main...']
        },
        {
          start: 23.35,
          end: 29.45,
          lines: [
            'Jab bhi koi pareshani aaye, ya koi kuch kahe,',
            'toh meri ye do lines yaad rakhna. *Bas do lines!*'
          ]
        },
        {
          start: 29.45,
          end: 33.05,
          lines: ['*1.*  Same time par react nahi karna hai.']
        },
        {
          start: 33.05,
          end: 37.35,
          lines: ['*2.*  Aur kisi ki bhi baat se khud ko affect nahi hone dena hai.']
        },
        {
          start: 37.35,
          end: 40.14,
          lines: ['*Bye, boo! Aata hoon. ❤️*']
        }
      ]
    }
  ];

  // Parse inline *italic / warm crimson-gold highlight* spans seamlessly
  function parseRuns(str) {
    const parts = String(str || '').split(/(\*[^*]+\*)/g);
    const runs = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p) continue;
      if (p.startsWith('*') && p.endsWith('*') && p.length > 2) {
        runs.push({ text: p.slice(1, -1), emph: true });
      } else {
        runs.push({ text: p, emph: false });
      }
    }
    return runs;
  }

  function drawRichLine(ctx, line, cx, cy, fontSize, alpha, boostGold) {
    const runs = parseRuns(line);
    const baseFont = `600 ${fontSize}px ${FONT_FAMILY}`;
    const emphFont = `italic 600 ${fontSize + 2}px ${FONT_FAMILY}`;

    let totalW = 0;
    const widths = runs.map((r) => {
      ctx.font = r.emph ? emphFont : baseFont;
      const w = ctx.measureText(r.text).width;
      totalW += w;
      return w;
    });

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    let curX = cx - totalW / 2;
    runs.forEach((r, idx) => {
      ctx.font = r.emph ? emphFont : baseFont;
      if (r.emph) {
        ctx.shadowColor = boostGold ? 'rgba(255, 196, 128, 0.65)' : 'rgba(255, 142, 168, 0.55)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = boostGold ? '#fde68a' : '#ffccd8';
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.90)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#f8f5f2';
      }
      ctx.fillText(r.text, curX, cy);
      curX += widths[idx];
    });
    ctx.restore();
  }

  function createHallState(hallNum, featherTex, onEndedCallback) {
    const THREE = window.THREE;

    const canvas = document.createElement('canvas');
    canvas.width = SHOW_W;
    canvas.height = SHOW_H;
    const ctx = canvas.getContext('2d');

    const tex = THREE ? new THREE.CanvasTexture(canvas) : null;
    if (tex && THREE) {
      if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
      else if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
    }

    const wingCanvas = featherTex ? document.createElement('canvas') : null;
    if (wingCanvas) {
      wingCanvas.width = WING_W;
      wingCanvas.height = WING_H;
    }
    const wingCtx = wingCanvas ? wingCanvas.getContext('2d') : null;
    const wingTex = (THREE && wingCanvas) ? new THREE.CanvasTexture(wingCanvas) : null;
    if (wingTex && THREE) {
      if (THREE.SRGBColorSpace !== undefined) wingTex.colorSpace = THREE.SRGBColorSpace;
      else if (THREE.sRGBEncoding !== undefined) wingTex.encoding = THREE.sRGBEncoding;
      wingTex.minFilter = THREE.LinearFilter;
      wingTex.magFilter = THREE.LinearFilter;
    }

    // Center & Wing drifting starlight embers + warm crimson bokeh particles
    const stars = Array.from({ length: 68 }, () => ({
      x: Math.random() * SHOW_W,
      y: Math.random() * SHOW_H,
      r: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.9,
      drift: 6 + Math.random() * 14
    }));

    const wingEmbers = Array.from({ length: 42 }, () => ({
      u: Math.random(),
      yFrac: 0.14 + Math.random() * 0.78,
      r: 4 + Math.random() * 18,
      speed: 0.032 + Math.random() * 0.048,
      alpha: 0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2
    }));

    const audios = SCENES.map((sc) => {
      const a = new Audio();
      a.preload = 'auto';
      a.src = sc.audioSrc;
      a.volume = 1.0;
      return a;
    });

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
      sceneIdx: 0,
      inGap: false,
      gapElapsed: 0,
      globalClock: 0,
      active: false,
      paused: false,
      elapsedFallback: 0,
      lastTickMs: 0,
      endedFired: false,
      bounceColor: [0.95, 0.48, 0.56],
      bounceIntensity: 0.24,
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
      state.lastTickMs = performance.now();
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
      audios.forEach((a) => {
        try { a.pause(); a.currentTime = 0; } catch (_) { }
      });
    };

    state.renderFrame = () => {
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

      if (state.inGap) {
        if (!state.paused) state.gapElapsed += dt;
        const gapTotal = scene.pauseAfterSec || 1.6;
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

      // Scene-adaptive crimson-rose & royal golden atmosphere across center + ScreenX 270° wings
      let skyTop = [9, 4, 8];
      let skyHoriz = [62, 18, 34];
      let glowCol = [255, 134, 166];
      let boostGold = false;
      let emberWarmth = 0.72;
      let horizonGain = 0.34;

      if (state.sceneIdx === 0) {
        const poetics = clamp01((t - 16.5) / 8.0);
        const deviGlow = clamp01((t - 49.0) / 8.0);
        const loveApex = clamp01((t - 86.0) / 4.8);
        const gapFade = state.inGap ? clamp01(1 - state.gapElapsed / 1.4) : 1;
        skyTop = [
          Math.round(lerp(9, 14, deviGlow)),
          Math.round(lerp(4, 7, deviGlow)),
          Math.round(lerp(8, 12, poetics))
        ];
        skyHoriz = [
          Math.round(lerp(56, 94, Math.max(deviGlow, loveApex)) * gapFade),
          Math.round(lerp(20, 42, deviGlow + loveApex * 0.4) * gapFade),
          Math.round(lerp(36, 46, poetics) * gapFade)
        ];
        glowCol = [
          255,
          Math.round(lerp(132, 198, Math.max(deviGlow * 0.7, loveApex))),
          Math.round(lerp(168, 142, loveApex))
        ];
        boostGold = t >= 49.0;
        emberWarmth = lerp(0.5, 1.0, poetics) * gapFade;
        horizonGain = lerp(0.28, 0.46, Math.max(deviGlow, loveApex)) * gapFade;
      } else {
        // Part 2 Encore: Warm Lioness Gold + Crimson Ember Glow ("Ruk, ruk, ruk!" -> "Bye, boo!")
        const sherniApex = clamp01((t - 11.0) / 5.0);
        const outroFade = state.inGap ? clamp01(1 - state.gapElapsed / (scene.pauseAfterSec || 1.6)) : 1;
        skyTop = [12, 7, 8];
        skyHoriz = [
          Math.round(lerp(74, 108, sherniApex) * outroFade),
          Math.round(lerp(34, 64, sherniApex) * outroFade),
          Math.round(lerp(24, 34, sherniApex) * outroFade)
        ];
        glowCol = [
          255,
          Math.round(lerp(178, 212, sherniApex)),
          Math.round(lerp(122, 148, sherniApex))
        ];
        boostGold = true;
        emberWarmth = 0.95 * outroFade;
        horizonGain = (0.34 + sherniApex * 0.20) * outroFade;
      }

      state.bounceColor[0] = lerp(state.bounceColor[0], glowCol[0] / 255, 0.08);
      state.bounceColor[1] = lerp(state.bounceColor[1], glowCol[1] / 255, 0.08);
      state.bounceColor[2] = lerp(state.bounceColor[2], glowCol[2] / 255, 0.08);
      state.bounceIntensity = lerp(state.bounceIntensity, 0.18 + horizonGain * 0.36, 0.08);

      // Dedicated ScreenX 270° Parallax Side Wings
      if (wingCtx && wingTex) {
        wingCtx.fillStyle = '#010102';
        wingCtx.fillRect(0, 0, WING_W, WING_H);

        const wingZones = [
          { x0: 0, w: 368, frontX: 368, dir: -1 },
          { x0: 912, w: 368, frontX: 912, dir: 1 }
        ];
        wingZones.forEach((wz) => {
          wingCtx.save();
          wingCtx.beginPath();
          wingCtx.rect(wz.x0, 0, wz.w, WING_H);
          wingCtx.clip();

          const horizY = Math.round(WING_H * 0.74);
          const skyG = wingCtx.createLinearGradient(0, 0, 0, WING_H);
          skyG.addColorStop(0.0, `rgb(${skyTop[0]}, ${skyTop[1]}, ${skyTop[2]})`);
          skyG.addColorStop(0.55, `rgb(${Math.round(skyTop[0] * 0.5 + skyHoriz[0] * 0.5)}, ${Math.round(skyTop[1] * 0.5 + skyHoriz[1] * 0.5)}, ${Math.round(skyTop[2] * 0.5 + skyHoriz[2] * 0.5)})`);
          skyG.addColorStop(0.75, `rgb(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]})`);
          skyG.addColorStop(0.79, 'rgb(8, 5, 9)');
          skyG.addColorStop(1.0, 'rgb(3, 2, 4)');
          wingCtx.fillStyle = skyG;
          wingCtx.fillRect(wz.x0, 0, wz.w, WING_H);

          // Soft Luminous Horizon Bloom extending from front screen edge backward along side walls
          const hGrad = wingCtx.createRadialGradient(wz.frontX, horizY, 10, wz.frontX, horizY, 340);
          hGrad.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(horizonGain * 0.65).toFixed(3)})`);
          hGrad.addColorStop(0.5, `rgba(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]}, ${(horizonGain * 0.35).toFixed(3)})`);
          hGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          wingCtx.fillStyle = hGrad;
          wingCtx.fillRect(wz.x0, 0, wz.w, WING_H);

          // Drifting Romantic Warm Rose & Gold Bokeh Embers gliding backward past the seats
          wingEmbers.forEach((em) => {
            const p = (em.u + totalClock * em.speed) % 1;
            const ex = wz.dir < 0 ? (wz.frontX - p * wz.w) : (wz.frontX + p * wz.w);
            const ey = em.yFrac * WING_H - Math.sin(totalClock * 0.9 + em.phase) * 14;
            const fadeEdge = Math.sin(p * Math.PI);
            const a = em.alpha * fadeEdge * emberWarmth;
            if (a <= 0.006) return;
            const eg = wingCtx.createRadialGradient(ex, ey, 0, ex, ey, em.r);
            eg.addColorStop(0.0, `rgba(255, 226, 178, ${a.toFixed(3)})`);
            eg.addColorStop(0.42, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(a * 0.55).toFixed(3)})`);
            eg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
            wingCtx.fillStyle = eg;
            wingCtx.beginPath();
            wingCtx.arc(ex, ey, em.r, 0, Math.PI * 2);
            wingCtx.fill();
          });

          wingCtx.restore();
        });
        wingTex.needsUpdate = true;
      }

      // 1. Center Screen Pure OLED Velvet Background + Radial Romantic Glow
      ctx.fillStyle = '#030205';
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      const centerAura = ctx.createRadialGradient(SHOW_W * 0.5, SHOW_H * 0.52, 40, SHOW_W * 0.5, SHOW_H * 0.52, 920);
      centerAura.addColorStop(0.0, `rgba(${glowCol[0]}, ${glowCol[1]}, ${glowCol[2]}, ${(0.12 * (horizonGain / 0.34)).toFixed(3)})`);
      centerAura.addColorStop(0.55, `rgba(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]}, ${(0.18 * (horizonGain / 0.34)).toFixed(3)})`);
      centerAura.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = centerAura;
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      // Soft Starlight Dust across Main Screen
      stars.forEach((s) => {
        const sy = (s.y - totalClock * s.drift + SHOW_H * 10) % SHOW_H;
        const tw = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(totalClock * s.speed + s.phase))) * Math.max(0.18, emberWarmth);
        ctx.fillStyle = boostGold
          ? `rgba(255, 224, 170, ${(tw * 0.36).toFixed(3)})`
          : `rgba(255, 194, 210, ${(tw * 0.34).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Quiet dramatic breathing silence pause between Part 1 & Part 2
      if (state.inGap) {
        tex.needsUpdate = true;
        return;
      }

      // 2. Find & Render Active Beat Lines with Smooth Crossfade & Subtle Rise
      let curBeat = null;
      for (let i = 0; i < scene.beats.length; i++) {
        const b = scene.beats[i];
        if (t >= b.start && t <= b.end) {
          curBeat = b;
          break;
        }
      }
      if (!curBeat && t > 0 && scene.beats.length > 0) {
        const lastB = scene.beats[scene.beats.length - 1];
        if (t >= lastB.start) curBeat = lastB;
      }

      if (curBeat) {
        const dur = Math.max(0.4, curBeat.end - curBeat.start);
        const fadeIn = Math.min(1, (t - curBeat.start) / 0.38);
        const fadeOut = Math.min(1, (curBeat.end - t) / 0.35);
        const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));
        const glideY = (1 - Math.min(1, (t - curBeat.start) / 0.45)) * 12;

        const lines = curBeat.lines || [];
        const isApexBeat = lines.length === 1 && (lines[0].includes('I LOVE YOU') || lines[0].includes('Bye, boo'));
        const fontSize = isApexBeat ? 76 : (lines.length === 1 ? 58 : 54);
        const lineGap = lines.length === 1 ? 0 : 88;
        const startY = SHOW_H * 0.50 - ((lines.length - 1) * lineGap) / 2 + glideY;

        for (let li = 0; li < lines.length; li++) {
          drawRichLine(ctx, lines[li], SHOW_W / 2, startY + li * lineGap, fontSize, alpha, boostGold || isApexBeat);
        }
      }

      tex.needsUpdate = true;
    };

    return state;
  }

  window.vievAvneetShow = {
    createHallState
  };
})();
