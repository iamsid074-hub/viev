/* =========================================================================
   VIEV + CINEMA TV OS (Apple tvOS-Inspired 3D Screen OS)
   - Spacebar Power Toggle (Opening/Closing Fade + "VIEV +" Boot Animation)
   - Home Tab: Recently Watching + Trending This Week (Play-count Ranked)
   - Base Tab: Full Vertical Archive with Date & Time
   - Smooth Spring Card Scaling + Dynamic Per-Show Ambient Background Glows
   - Sliding Home | Base Bottom Navigation Pill + WebAudio Apple TV Switch SFX
   ========================================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'viev_tv_os_stats_v1';
  const SCREEN_W = 1920;
  const SCREEN_H = 1080;

  const BASE_CATALOG = [
    {
      id: 'viev_tonight',
      title: 'VIEV Tonight Premiere',
      subtitle: 'Featured Cinema Cut · Today',
      duration: '04:12',
      src: 'video/WhatsApp%20Video%202026-12-15%20at%203.29.08%20AM.mp4',
      fallbackSrc: 'video/WhatsApp%20Video%202026-12-15%20at%203.29.08%20AM.mp4',
      poster: 'assets/digi_home.jpg',
      addedAt: '26 Dec 2026 · 03:29 AM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 35,
      defaultPlays: 7,
      glow: [[99, 102, 241], [56, 189, 248]] // Indigo + Sky
    },
    {
      id: 'drishyam_conclusion',
      title: 'Drishyam: The Conclusion',
      subtitle: '4K HEVC · Dolby Atmos',
      duration: '2h 28m',
      src: 'shows/drishyam_conclusion.mp4',
      fallbackSrc: 'video/WhatsApp%20Video%202026-12-15%20at%203.29.08%20AM.mp4',
      poster: 'assets/drishyam-poster.jpg',
      addedAt: '30 Nov 2026 · 10:00 PM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 5,
      defaultPlays: 14,
      glow: [[245, 158, 11], [234, 88, 12]] // Amber Gold
    },
    {
      id: 'exxclusive_special',
      title: 'Exxclusive',
      subtitle: 'VIEV Original · ScreenX 270°',
      duration: '03:48',
      src: 'video/exxclusive.mp4',
      fallbackSrc: 'video/exxclusive.mp4',
      poster: 'assets/nashe_note_poster.webp',
      addedAt: '24 Oct 2026 · 11:47 PM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 20,
      defaultPlays: 9,
      glow: [[244, 63, 94], [190, 24, 93]] // Rose Crimson
    },
    {
      id: 'days_300',
      title: '300 Days of Us',
      subtitle: 'Romantic Anthology · 270°',
      duration: '05:10',
      src: 'assets/video/corridor_led.mp4',
      fallbackSrc: 'assets/video/corridor_led.mp4',
      poster: 'assets/300-days-poster.jpg',
      addedAt: '18 Nov 2026 · 09:15 PM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 44,
      defaultPlays: 11,
      glow: [[236, 72, 153], [168, 85, 247]] // Pink Violet
    },
    {
      id: 'ramayana_epic',
      title: 'Ramayana: The Legend',
      subtitle: 'IMAX Special Edition',
      duration: '06:24',
      src: 'assets/video/shop2_led.mp4',
      fallbackSrc: 'assets/video/shop2_led.mp4',
      poster: 'assets/ramayana_logo.png',
      addedAt: '12 Dec 2026 · 08:30 PM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 72,
      defaultPlays: 5,
      glow: [[249, 115, 22], [234, 179, 8]] // Saffron Gold
    },
    {
      id: 'befikre_cut',
      title: 'Befikre',
      subtitle: 'Studio Cinema Cut',
      duration: '02:55',
      src: 'assets/ads/ad1.mp4',
      fallbackSrc: 'assets/ads/ad1.mp4',
      poster: 'assets/befikre_logo.png',
      addedAt: '05 Dec 2026 · 06:40 PM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 96,
      defaultPlays: 4,
      glow: [[16, 185, 129], [20, 184, 166]] // Emerald Teal
    },
    {
      id: 'luxe_visual',
      title: 'Luxe Promenade Visual',
      subtitle: 'Ambient Atelier Reel',
      duration: '02:18',
      src: 'assets/video/shop3_led.mp4',
      fallbackSrc: 'assets/video/shop3_led.mp4',
      poster: 'assets/video/shop3_poster.jpg',
      addedAt: '02 Dec 2026 · 05:10 PM',
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 120,
      defaultPlays: 3,
      glow: [[59, 130, 246], [37, 99, 235]] // Royal Azure
    }
  ];

  // Persistent watch stats
  let watchStats = {};
  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) watchStats = JSON.parse(raw) || {};
    } catch (_) {
      watchStats = {};
    }
    BASE_CATALOG.forEach((sh) => {
      if (!watchStats[sh.id]) {
        watchStats[sh.id] = {
          playCount: sh.defaultPlays,
          lastPlayedMs: sh.defaultLastPlayedMs
        };
      }
    });
  }
  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watchStats));
    } catch (_) { }
  }
  loadStats();

  // Preload poster images cleanly
  const posterCache = {};
  BASE_CATALOG.forEach((sh) => {
    if (!sh.poster) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = sh.poster;
    posterCache[sh.id] = img;
  });

  // -------------------------------------------------------------------------
  // Apple TV (tvOS) Tactile WebAudio Sound Synthesizer
  // -------------------------------------------------------------------------
  let sfxCtx = null;
  function getSfxCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sfxCtx) sfxCtx = new AC();
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => { });
    return sfxCtx;
  }

  function playTvSound(type) {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (type === 'move') {
      // Crisp ultra-subtle Apple TV wooden/glass tactile thock
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + 0.022);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.026);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    } else if (type === 'select') {
      // Warm silky crystal double chime
      [523.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const st = t + idx * 0.038;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(0.001, st);
        gain.gain.linearRampToValueAtTime(0.095, st + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0005, st + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.21);
      });
    } else if (type === 'boot') {
      // Luminous VIEV + startup chord swell
      [220, 329.63, 440, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx < 2 ? 'triangle' : 'sine';
        const st = t + idx * 0.06;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(0.0005, st);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.08 : 0.055, st + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0005, st + 1.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 1.2);
      });
    } else if (type === 'close') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.24);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    }
  }

  // -------------------------------------------------------------------------
  // Per-Hall OS State Factory
  // -------------------------------------------------------------------------
  function createHallOsState(hallNum, onPlayCallback) {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d');
    const THREE = window.THREE;
    const tex = THREE ? new THREE.CanvasTexture(canvas) : null;
    if (tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    if (tex && THREE.LinearFilter) {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
    }

    return {
      hallNum,
      onPlayCallback,
      canvas,
      ctx,
      tex,
      mat: THREE ? new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, fog: false, side: THREE.DoubleSide }) : null,
      mode: 'off', // 'off' | 'booting' | 'os' | 'closing' | 'playing'
      bootStartMs: 0,
      masterFade: 0,
      targetFade: 0,
      activeTab: 'home', // 'home' | 'base'
      tabSlideT: 0, // 0 = Home, 1 = Base
      homeRowFocus: 0, // 0 = Recently Watching, 1 = Trending, 2 = Bottom Nav
      recentIdx: 0,
      trendIdx: 0,
      navFocusIdx: 0, // 0 = Home, 1 = Base
      baseIdx: 0,
      recentScrollX: 0,
      trendScrollX: 0,
      baseScrollY: 0,
      glowC1: [99, 102, 241],
      glowC2: [56, 189, 248],
      cardScales: {},
      hitRegions: [],
      lastRenderMs: 0,
      activeShow: null
    };
  }

  function getRecentShows() {
    return [...BASE_CATALOG].sort((a, b) => {
      const sa = watchStats[a.id]?.lastPlayedMs || 0;
      const sb = watchStats[b.id]?.lastPlayedMs || 0;
      return sb - sa;
    });
  }

  function getTrendingShows() {
    return [...BASE_CATALOG].sort((a, b) => {
      const pa = watchStats[a.id]?.playCount || 0;
      const pb = watchStats[b.id]?.playCount || 0;
      if (pb !== pa) return pb - pa;
      return (watchStats[b.id]?.lastPlayedMs || 0) - (watchStats[a.id]?.lastPlayedMs || 0);
    });
  }

  function getBaseShows() {
    return [...BASE_CATALOG].sort((a, b) => {
      const ta = watchStats[a.id]?.lastPlayedMs || a.defaultLastPlayedMs || 0;
      const tb = watchStats[b.id]?.lastPlayedMs || b.defaultLastPlayedMs || 0;
      return tb - ta;
    });
  }

  function formatWatchedDate(ms) {
    if (!ms) return 'Added';
    const d = new Date(ms);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dd = String(d.getDate()).padStart(2, '0');
    const mon = months[d.getMonth()];
    const yyyy = d.getFullYear();
    const h24 = d.getHours();
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = (h24 % 12) || 12;
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${dd} ${mon} ${yyyy} · ${h12}:${mm} ${ampm}`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function getFocusedShow(st) {
    if (st.activeTab === 'base') {
      const list = getBaseShows();
      return list[Math.max(0, Math.min(list.length - 1, st.baseIdx))] || BASE_CATALOG[0];
    }
    if (st.homeRowFocus === 1) {
      const trend = getTrendingShows();
      return trend[Math.max(0, Math.min(trend.length - 1, st.trendIdx))] || BASE_CATALOG[0];
    }
    const recent = getRecentShows();
    return recent[Math.max(0, Math.min(recent.length - 1, st.recentIdx))] || BASE_CATALOG[0];
  }

  // -------------------------------------------------------------------------
  // Power & Navigation Actions
  // -------------------------------------------------------------------------
  function powerOn(st) {
    if (!st) return;
    st.mode = 'booting';
    st.bootStartMs = performance.now();
    st.masterFade = 0.01;
    st.targetFade = 1;
    playTvSound('boot');
  }

  function powerOff(st) {
    if (!st || st.mode === 'off' || st.mode === 'closing') return;
    st.mode = 'closing';
    st.targetFade = 0;
    playTvSound('close');
  }

  function returnToOsFromVideo(st) {
    if (!st) return;
    st.mode = 'os';
    st.masterFade = 0.08;
    st.targetFade = 1;
    playTvSound('select');
  }

  function recordShowPlay(showId) {
    if (!showId) return;
    const prev = watchStats[showId] || { playCount: 0, lastPlayedMs: 0 };
    watchStats[showId] = {
      playCount: (prev.playCount || 0) + 1,
      lastPlayedMs: Date.now()
    };
    saveStats();
  }

  function triggerSelectedShow(st, show) {
    const sh = show || getFocusedShow(st);
    if (!sh) return;
    playTvSound('select');
    recordShowPlay(sh.id);
    st.activeShow = sh;
    st.mode = 'playing';
    st.targetFade = 1;
    if (typeof st.onPlayCallback === 'function') {
      st.onPlayCallback(sh);
    }
  }

  function switchTab(st, tab) {
    if (st.activeTab === tab) return;
    st.activeTab = tab;
    st.navFocusIdx = tab === 'home' ? 0 : 1;
    playTvSound('select');
  }

  function handleNavKey(st, keyCode) {
    if (!st) return false;

    if (st.mode === 'booting') {
      if (keyCode === 'Space' || keyCode === 'Escape') {
        powerOff(st);
        return true;
      }
      return true;
    }

    if (st.mode !== 'os') return false;

    if (keyCode === 'ArrowLeft' || keyCode === 'KeyA') {
      if (st.activeTab === 'home') {
        if (st.homeRowFocus === 0 && st.recentIdx > 0) {
          st.recentIdx--;
          playTvSound('move');
        } else if (st.homeRowFocus === 1 && st.trendIdx > 0) {
          st.trendIdx--;
          playTvSound('move');
        } else if (st.homeRowFocus === 2 && st.navFocusIdx !== 0) {
          st.navFocusIdx = 0;
          switchTab(st, 'home');
        }
      } else {
        if (st.homeRowFocus === 2 && st.navFocusIdx !== 0) {
          st.navFocusIdx = 0;
          switchTab(st, 'home');
        }
      }
      return true;
    }

    if (keyCode === 'ArrowRight' || keyCode === 'KeyD') {
      if (st.activeTab === 'home') {
        const recent = getRecentShows();
        const trend = getTrendingShows();
        if (st.homeRowFocus === 0 && st.recentIdx < recent.length - 1) {
          st.recentIdx++;
          playTvSound('move');
        } else if (st.homeRowFocus === 1 && st.trendIdx < trend.length - 1) {
          st.trendIdx++;
          playTvSound('move');
        } else if (st.homeRowFocus === 2 && st.navFocusIdx !== 1) {
          st.navFocusIdx = 1;
          switchTab(st, 'base');
        }
      } else {
        if (st.homeRowFocus === 2 && st.navFocusIdx !== 1) {
          st.navFocusIdx = 1;
          switchTab(st, 'base');
        }
      }
      return true;
    }

    if (keyCode === 'ArrowUp' || keyCode === 'KeyW') {
      if (st.activeTab === 'home') {
        if (st.homeRowFocus > 0) {
          st.homeRowFocus--;
          playTvSound('move');
        }
      } else {
        if (st.homeRowFocus === 2) {
          st.homeRowFocus = 0;
          playTvSound('move');
        } else if (st.baseIdx > 0) {
          st.baseIdx--;
          playTvSound('move');
        }
      }
      return true;
    }

    if (keyCode === 'ArrowDown' || keyCode === 'KeyS') {
      if (st.activeTab === 'home') {
        if (st.homeRowFocus < 2) {
          st.homeRowFocus++;
          playTvSound('move');
        }
      } else {
        const baseList = getBaseShows();
        if (st.homeRowFocus !== 2) {
          if (st.baseIdx < baseList.length - 1) {
            st.baseIdx++;
            playTvSound('move');
          } else {
            st.homeRowFocus = 2;
            playTvSound('move');
          }
        }
      }
      return true;
    }

    if (keyCode === 'Enter') {
      if (st.homeRowFocus === 2) {
        switchTab(st, st.navFocusIdx === 0 ? 'home' : 'base');
      } else {
        triggerSelectedShow(st, getFocusedShow(st));
      }
      return true;
    }

    if (keyCode === 'Escape' || keyCode === 'Backspace') {
      powerOff(st);
      return true;
    }

    return false;
  }

  function handleCanvasClick(st, u, v) {
    if (!st) return false;
    if (st.mode === 'off') {
      powerOn(st);
      return true;
    }
    if (st.mode !== 'os') return false;

    const px = u * SCREEN_W;
    const py = (1 - v) * SCREEN_H;
    for (let i = st.hitRegions.length - 1; i >= 0; i--) {
      const r = st.hitRegions[i];
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        if (r.kind === 'tab') {
          st.homeRowFocus = 2;
          switchTab(st, r.tab);
          return true;
        }
        if (r.kind === 'card') {
          if (r.tab === 'home') {
            st.homeRowFocus = r.row;
            if (r.row === 0) st.recentIdx = r.idx;
            else st.trendIdx = r.idx;
          } else {
            st.homeRowFocus = 0;
            st.baseIdx = r.idx;
          }
          triggerSelectedShow(st, r.show);
          return true;
        }
      }
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // 60fps Apple TV Style Screen Renderer (1920x1080)
  // -------------------------------------------------------------------------
  function drawShowCard(ctx, st, show, x, y, w, h, isFocused, badgeText) {
    const scaleKey = `${show.id}_${badgeText || 'c'}`;
    const curScale = st.cardScales[scaleKey] || 1.0;
    const targetScale = isFocused ? 1.065 : 1.0;
    const nextScale = curScale + (targetScale - curScale) * 0.20;
    st.cardScales[scaleKey] = nextScale;

    const dw = w * nextScale;
    const dh = h * nextScale;
    const dx = x - (dw - w) / 2;
    const dy = y - (dh - h) / 2;
    const c1 = show.glow[0];
    const c2 = show.glow[1];

    ctx.save();
    if (isFocused) {
      ctx.shadowColor = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.58)`;
      ctx.shadowBlur = 38;
      ctx.shadowOffsetY = 16;
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 8;
    }

    roundRectPath(ctx, dx, dy, dw, dh, 24);
    ctx.fillStyle = '#181a22';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, dx, dy, dw, dh, 24);
    ctx.clip();

    // Rich card artwork or fallback gradient
    const img = posterCache[show.id];
    const grad = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    grad.addColorStop(0, `rgb(${Math.round(c1[0] * 0.45)}, ${Math.round(c1[1] * 0.45)}, ${Math.round(c1[2] * 0.45)})`);
    grad.addColorStop(1, `rgb(${Math.round(c2[0] * 0.25)}, ${Math.round(c2[1] * 0.25)}, ${Math.round(c2[2] * 0.25)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(dx, dy, dw, dh);

    if (img && img.complete && img.naturalWidth > 0) {
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = dw / dh;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (imgAspect > boxAspect) {
        sw = img.naturalHeight * boxAspect;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxAspect;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.globalAlpha = isFocused ? 0.96 : 0.84;
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Bottom cinematic scrim
    const scrim = ctx.createLinearGradient(dx, dy + dh * 0.35, dx, dy + dh);
    scrim.addColorStop(0, 'rgba(10, 12, 18, 0.0)');
    scrim.addColorStop(0.55, 'rgba(10, 12, 18, 0.48)');
    scrim.addColorStop(1, 'rgba(8, 10, 15, 0.92)');
    ctx.fillStyle = scrim;
    ctx.fillRect(dx, dy, dw, dh);

    // Subtle colored badge pill top-left
    if (badgeText) {
      ctx.fillStyle = isFocused ? `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.92)` : 'rgba(16, 18, 26, 0.72)';
      roundRectPath(ctx, dx + 18, dy + 16, ctx.measureText(badgeText).width + 32, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, dx + 34, dy + 31);
    }

    // Show Title & Subtitle
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.fillText(show.title, dx + 22, dy + dh - 44, dw - 44);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${show.subtitle}  ·  ${show.duration}`, dx + 22, dy + dh - 18, dw - 44);

    ctx.restore();

    // Specular rim border on focused card
    if (isFocused) {
      ctx.save();
      roundRectPath(ctx, dx, dy, dw, dh, 24);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    return { x: dx, y: dy, w: dw, h: dh };
  }

  function renderFrame(st) {
    if (!st || !st.ctx || !st.tex) return;
    if (st.mode === 'off' || st.mode === 'playing') return;

    const nowMs = performance.now();
    // Smooth fade interpolation
    st.masterFade += (st.targetFade - st.masterFade) * 0.14;
    if (st.mode === 'closing' && st.masterFade < 0.02) {
      st.masterFade = 0;
      st.mode = 'off';
      return;
    }

    const ctx = st.ctx;
    ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);

    // True black base for clean opening/closing fade
    ctx.fillStyle = '#030407';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    if (st.masterFade <= 0.005) {
      st.tex.needsUpdate = true;
      return;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, st.masterFade));

    // Phase 1: "VIEV +" Boot Animation (0 -> 1.95s)
    if (st.mode === 'booting') {
      const elapsed = (nowMs - st.bootStartMs) / 1000;
      const bootIn = Math.min(1, elapsed / 0.55);
      const bootOut = elapsed > 1.45 ? Math.max(0, 1 - (elapsed - 1.45) / 0.50) : 1;

      const bgGrad = ctx.createRadialGradient(SCREEN_W / 2, SCREEN_H / 2, 40, SCREEN_W / 2, SCREEN_H / 2, 920);
      bgGrad.addColorStop(0, `rgba(42, 48, 72, ${0.85 * bootIn})`);
      bgGrad.addColorStop(0.55, `rgba(14, 16, 24, ${0.95 * bootIn})`);
      bgGrad.addColorStop(1, '#040508');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

      // Subtle glowing halo behind VIEV +
      const halo = ctx.createRadialGradient(SCREEN_W / 2, SCREEN_H / 2, 10, SCREEN_W / 2, SCREEN_H / 2, 340 * (0.7 + 0.3 * bootIn));
      halo.addColorStop(0, `rgba(139, 92, 246, ${0.28 * bootIn * bootOut})`);
      halo.addColorStop(0.5, `rgba(56, 189, 248, ${0.14 * bootIn * bootOut})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

      const scale = 0.88 + 0.14 * (1 - Math.pow(1 - bootIn, 3));
      ctx.save();
      ctx.translate(SCREEN_W / 2, SCREEN_H / 2);
      ctx.scale(scale, scale);
      ctx.globalAlpha = bootIn * bootOut;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 132px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText('VIEV', -34, 0);
      ctx.fillStyle = '#a5b4fc';
      ctx.fillText('+', 164, -2);
      ctx.restore();

      if (elapsed >= 1.95) {
        st.mode = 'os';
      }
      ctx.restore();
      st.tex.needsUpdate = true;
      return;
    }

    // Phase 2: VIEV + TV OS Home / Base
    st.hitRegions = [];
    const focusedShow = getFocusedShow(st);
    const tc1 = focusedShow.glow[0];
    const tc2 = focusedShow.glow[1];
    for (let k = 0; k < 3; k++) {
      st.glowC1[k] += (tc1[k] - st.glowC1[k]) * 0.08;
      st.glowC2[k] += (tc2[k] - st.glowC2[k]) * 0.08;
    }
    const r1 = Math.round(st.glowC1[0]), g1 = Math.round(st.glowC1[1]), b1 = Math.round(st.glowC1[2]);
    const r2 = Math.round(st.glowC2[0]), g2 = Math.round(st.glowC2[1]), b2 = Math.round(st.glowC2[2]);

    // Frosted Apple TV silver-mist canvas infused with dynamic show-reactive ambient glows
    ctx.fillStyle = '#e5e7ec';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    const glowA = ctx.createRadialGradient(380, 260, 40, 460, 340, 1080);
    glowA.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, 0.34)`);
    glowA.addColorStop(0.55, `rgba(${r1}, ${g1}, ${b1}, 0.11)`);
    glowA.addColorStop(1, 'rgba(229, 231, 236, 0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    const glowB = ctx.createRadialGradient(1540, 820, 60, 1460, 740, 960);
    glowB.addColorStop(0, `rgba(${r2}, ${g2}, ${b2}, 0.30)`);
    glowB.addColorStop(0.6, `rgba(${r2}, ${g2}, ${b2}, 0.09)`);
    glowB.addColorStop(1, 'rgba(229, 231, 236, 0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    // Top-Right "VIEV +" Header + Top-Left Live Date/Time
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0e1015';
    ctx.font = '900 58px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.fillText('VIEV', SCREEN_W - 118, 84);
    ctx.fillStyle = `rgb(${r1}, ${g1}, ${b1})`;
    ctx.fillText('+', SCREEN_W - 72, 83);

    const nowDate = new Date();
    const clockStr = formatWatchedDate(nowDate.getTime());
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(18, 20, 28, 0.58)';
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.fillText(clockStr, 86, 84);

    // Smooth slide between Home (0) and Base (1)
    const tabTarget = st.activeTab === 'base' ? 1 : 0;
    st.tabSlideT += (tabTarget - st.tabSlideT) * 0.16;

    // -----------------------------------------------------------------------
    // HOME VIEW (slides out left as Base slides in)
    // -----------------------------------------------------------------------
    if (st.tabSlideT < 0.98) {
      ctx.save();
      ctx.globalAlpha = (1 - st.tabSlideT) * st.masterFade;
      ctx.translate(-st.tabSlideT * 180, 0);

      const recentShows = getRecentShows();
      const trendingShows = getTrendingShows();
      const cardW = 452;
      const cardH = 248;
      const cardGap = 38;
      const leftPad = 86;

      // Section 1: Recently Watching
      ctx.textAlign = 'left';
      ctx.fillStyle = '#14161e';
      ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText('Recently Watching', leftPad, 198);

      const targetRecentScroll = Math.max(0, st.recentIdx - 2) * (cardW + cardGap);
      st.recentScrollX += (targetRecentScroll - st.recentScrollX) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 212, SCREEN_W, 330);
      ctx.clip();
      recentShows.forEach((sh, i) => {
        const cx = leftPad + i * (cardW + cardGap) - st.recentScrollX;
        const cy = 232;
        if (cx + cardW < -60 || cx > SCREEN_W + 60) return;
        const isFoc = st.activeTab === 'home' && st.homeRowFocus === 0 && st.recentIdx === i;
        const badge = i === 0 ? 'TODAY · LAST PLAYED' : `RECENT #${i + 1}`;
        const box = drawShowCard(ctx, st, sh, cx, cy, cardW, cardH, isFoc, badge);
        st.hitRegions.push({ kind: 'card', tab: 'home', row: 0, idx: i, show: sh, ...box });
      });
      ctx.restore();

      // Section 2: Trending This Week
      ctx.fillStyle = '#14161e';
      ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText('Trending This Week', leftPad, 578);

      const targetTrendScroll = Math.max(0, st.trendIdx - 2) * (cardW + cardGap);
      st.trendScrollX += (targetTrendScroll - st.trendScrollX) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 592, SCREEN_W, 330);
      ctx.clip();
      trendingShows.forEach((sh, i) => {
        const cx = leftPad + i * (cardW + cardGap) - st.trendScrollX;
        const cy = 612;
        if (cx + cardW < -60 || cx > SCREEN_W + 60) return;
        const isFoc = st.activeTab === 'home' && st.homeRowFocus === 1 && st.trendIdx === i;
        const plays = watchStats[sh.id]?.playCount || sh.defaultPlays || 1;
        const badge = `#${i + 1} TRENDING · ${plays}× PLAYED`;
        const box = drawShowCard(ctx, st, sh, cx, cy, cardW, cardH, isFoc, badge);
        st.hitRegions.push({ kind: 'card', tab: 'home', row: 1, idx: i, show: sh, ...box });
      });
      ctx.restore();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // BASE VIEW (Vertical Archive of ALL Cinema Shows with Date & Time)
    // -----------------------------------------------------------------------
    if (st.tabSlideT > 0.02) {
      ctx.save();
      ctx.globalAlpha = st.tabSlideT * st.masterFade;
      ctx.translate((1 - st.tabSlideT) * 180, 0);

      const baseList = getBaseShows();
      const leftPad = 120;
      const listW = SCREEN_W - 240;
      const rowH = 124;
      const rowGap = 20;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#14161e';
      ctx.font = '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText(`Base Library · All Cinema Shows (${baseList.length})`, leftPad, 184);

      const targetScrollY = Math.max(0, st.baseIdx - 2) * (rowH + rowGap);
      st.baseScrollY += (targetScrollY - st.baseScrollY) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.rect(leftPad - 30, 210, listW + 60, 710);
      ctx.clip();

      baseList.forEach((sh, i) => {
        const ry = 224 + i * (rowH + rowGap) - st.baseScrollY;
        if (ry + rowH < 180 || ry > 950) return;
        const isFoc = st.activeTab === 'base' && st.homeRowFocus !== 2 && st.baseIdx === i;
        const sc = isFoc ? 1.022 : 1.0;
        const rw = listW * sc;
        const rx = leftPad - (rw - listW) / 2;
        const rh = rowH * sc;
        const c1 = sh.glow[0];

        ctx.save();
        if (isFoc) {
          ctx.shadowColor = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.42)`;
          ctx.shadowBlur = 28;
          ctx.shadowOffsetY = 10;
        }
        roundRectPath(ctx, rx, ry, rw, rh, 22);
        ctx.fillStyle = isFoc ? 'rgba(18, 20, 28, 0.94)' : 'rgba(255, 255, 255, 0.62)';
        ctx.fill();
        if (isFoc) {
          ctx.strokeStyle = `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();

        // Mini poster thumbnail
        const thumbW = 168;
        const thumbH = rh - 24;
        const tx = rx + 14;
        const ty = ry + 12;
        ctx.save();
        roundRectPath(ctx, tx, ty, thumbW, thumbH, 14);
        ctx.clip();
        ctx.fillStyle = `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})`;
        ctx.fillRect(tx, ty, thumbW, thumbH);
        const img = posterCache[sh.id];
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, tx, ty, thumbW, thumbH);
        }
        ctx.restore();

        // Show Title + Subtitle
        ctx.textAlign = 'left';
        ctx.fillStyle = isFoc ? '#ffffff' : '#111318';
        ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(sh.title, tx + thumbW + 26, ry + rh * 0.40);

        ctx.fillStyle = isFoc ? 'rgba(255,255,255,0.72)' : 'rgba(20,22,30,0.62)';
        ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(`${sh.subtitle}  ·  ${sh.duration}`, tx + thumbW + 26, ry + rh * 0.68);

        // Date, Time & Play Count aligned cleanly on the right
        const stat = watchStats[sh.id];
        const dateTimeText = stat && stat.lastPlayedMs ? formatWatchedDate(stat.lastPlayedMs) : sh.addedAt;
        const plays = (stat && stat.playCount) || sh.defaultPlays || 1;
        ctx.textAlign = 'right';
        ctx.fillStyle = isFoc ? '#fde68a' : '#1e2029';
        ctx.font = 'bold 20px "Courier New", monospace';
        ctx.fillText(dateTimeText, rx + rw - 30, ry + rh * 0.40);

        ctx.fillStyle = isFoc ? `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})` : 'rgba(20,22,30,0.58)';
        ctx.font = '700 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(`▶ ${plays}× played  ·  Added ${sh.addedAt}`, rx + rw - 30, ry + rh * 0.68);

        st.hitRegions.push({ kind: 'card', tab: 'base', row: 0, idx: i, show: sh, x: rx, y: ry, w: rw, h: rh });
      });

      ctx.restore();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // Bottom Sliding Navigation Capsule (Home | Base)
    // -----------------------------------------------------------------------
    const navW = 310;
    const navH = 66;
    const navX = (SCREEN_W - navW) / 2;
    const navY = SCREEN_H - 102;
    const halfW = navW / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundRectPath(ctx, navX, navY, navW, navH, navH / 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.fill();
    ctx.restore();

    roundRectPath(ctx, navX, navY, navW, navH, navH / 2);
    ctx.strokeStyle = st.homeRowFocus === 2 ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = st.homeRowFocus === 2 ? 3.5 : 2;
    ctx.stroke();

    // Sliding dark pill indicator
    const slideX = navX + 5 + st.tabSlideT * (halfW - 5);
    const pillW = halfW - 5;
    roundRectPath(ctx, slideX, navY + 5, pillW, navH - 10, (navH - 10) / 2);
    ctx.fillStyle = '#12141c';
    ctx.fill();

    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = st.tabSlideT < 0.5 ? '#ffffff' : '#1b1d26';
    ctx.fillText('Home', navX + halfW * 0.5, navY + navH / 2 + 1);

    ctx.fillStyle = st.tabSlideT >= 0.5 ? '#ffffff' : '#1b1d26';
    ctx.fillText('Base', navX + halfW * 1.5, navY + navH / 2 + 1);

    st.hitRegions.push({ kind: 'tab', tab: 'home', x: navX, y: navY, w: halfW, h: navH });
    st.hitRegions.push({ kind: 'tab', tab: 'base', x: navX + halfW, y: navY, w: halfW, h: navH });

    ctx.restore();
    st.tex.needsUpdate = true;
  }

  window.vievCinemaTvOs = {
    createHallOsState,
    powerOn,
    powerOff,
    returnToOsFromVideo,
    handleNavKey,
    handleCanvasClick,
    renderFrame,
    getCatalog: () => BASE_CATALOG,
    recordShowPlay
  };
})();
