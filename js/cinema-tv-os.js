/* =========================================================================
   VIEV + CINEMA TV OS (OLED Black Apple tvOS-Inspired 3D Screen OS)
   - True OLED Black Background (#05060a) with Vivid Per-Show Ambient Glows
   - Real Video Frame Thumbnails Extracted Directly From Actual Show Videos
   - Spacebar Power Toggle (Opening/Closing Fade + "VIEV +" Boot Animation)
   - Home Tab: Recently Watching + Trending This Week (Play-count Ranked)
   - Base Tab: Full Vertical Archive with Date & Time
   - Sliding Home | Base Bottom Navigation Pill + Apple TV Switch SFX
   ========================================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'viev_tv_os_stats_v4';
  const SCREEN_W = 1920;
  const SCREEN_H = 1080;
  const DISPLAY_FONT_FAMILY = '"Space Grotesk", "Outfit", -apple-system, BlinkMacSystemFont, sans-serif';
  const REDUCED_MOTION = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (document.fonts && document.fonts.load) {
    try {
      document.fonts.load('600 116px "Space Grotesk"').catch(() => { });
      document.fonts.load('600 50px "Space Grotesk"').catch(() => { });
    } catch (_) { }
  }

  const BASE_CATALOG = [
    {
      id: 'did_great_do_again',
      title: 'Did Great, Do Again',
      subtitle: 'A Booklet by Anshu · ScreenX 270°',
      duration: '03:00',
      customShowId: 'did_great_do_again',
      src: 'assets/audio/did_great_intro.mp3',
      fallbackSrc: 'video/WhatsApp%20Video%202026-12-15%20at%203.29.08%20AM.mp4',
      posterFallback: 'assets/did-great-thumb.jpg',
      basePoster: 'assets/viev-hero-banner.jpg?v=2',
      hasSeriesPage: true,
      seasons: [1],
      episodes: [
        {
          id: 'did_great_do_again_ch1',
          epBadge: 'ep1',
          title: 'My Safy’s Hands',
          duration: '3min 2sec',
          thumb: 'assets/did-great-thumb.jpg',
          playable: true
        }
      ],
      skipFrameExtract: true,
      addedAt: '27 Dec 2026 · 12:27 AM',
      addedAtMs: Date.parse('2026-12-27T00:27:00+05:30'),
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 4,
      defaultPlays: 16,
      glow: [[255, 210, 140], [255, 178, 120]] // Warm Golden Hour Glow
    },
    {
      id: 'viev_tonight',
      title: '2026 FAREWELL',
      subtitle: 'Today Feature · ScreenX 270°',
      duration: '02:01',
      src: 'video/WhatsApp%20Video%202026-12-15%20at%203.29.08%20AM.mp4',
      fallbackSrc: 'video/exxclusive.mp4',
      seekSec: 46.0,
      addedAt: '15 Dec 2026 · 03:33 AM',
      addedAtMs: Date.parse('2026-12-15T03:33:00+05:30'),
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 18,
      defaultPlays: 14,
      glow: [[255, 168, 212], [255, 200, 232]] // Light Pink
    },
    {
      id: 'drishyam_conclusion',
      title: 'Drishyam: The Conclusion',
      subtitle: '4K HEVC · Dolby Atmos',
      duration: '2h 27m',
      src: 'shows/drishyam_conclusion.mp4',
      fallbackSrc: 'assets/drishyam-poster.jpg',
      posterFallback: 'assets/drishyam-poster.jpg',
      skipFrameExtract: true,
      seekSec: 620.0,
      addedAt: '30 Nov 2026 · 10:00 PM',
      addedAtMs: Date.parse('2026-11-30T22:00:00+05:30'),
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 3,
      defaultPlays: 15,
      glow: [[255, 180, 112], [255, 208, 156]] // Light Orange
    },
    {
      id: 'cinema_feature_atmos',
      title: 'Fairy',
      subtitle: 'Cinema Feature · Dolby Atmos',
      duration: '03:13',
      src: 'song/cinema_feature.mp4',
      fallbackSrc: 'video/exxclusive.mp4',
      seekSec: 36.0,
      addedAt: '29 Nov 2026 · 05:19 PM',
      addedAtMs: Date.parse('2026-11-29T17:19:00+05:30'),
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 24,
      defaultPlays: 6,
      glow: [[245, 248, 255], [220, 228, 242]] // Soft White
    },
    {
      id: 'main_singer_khaandani',
      title: 'Main Singer Khaandani',
      subtitle: '1080p Cinema Cut · Dolby Atmos',
      duration: '05:39',
      src: 'song/main_singer_khaandani.mp4',
      fallbackSrc: 'video/exxclusive.mp4',
      seekSec: 42.0,
      addedAt: '29 Nov 2026 · 02:56 AM',
      addedAtMs: Date.parse('2026-11-29T02:56:00+05:30'),
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 10,
      defaultPlays: 12,
      glow: [[204, 160, 255], [224, 195, 255]] // Light Purple
    },
    {
      id: 'mangal_rang',
      title: 'Mangal Rang · Ramayana',
      subtitle: 'ScreenX 270° · Dolby Atmos',
      duration: '02:25',
      src: 'song/mangal_rang.mp4',
      fallbackSrc: 'video/exxclusive.mp4',
      posterFallback: 'assets/ramayana_logo.png',
      seekSec: 32.0,
      addedAt: '16 Nov 2026 · 10:38 PM',
      addedAtMs: Date.parse('2026-11-16T22:38:00+05:30'),
      defaultLastPlayedMs: Date.now() - 1000 * 60 * 60 * 62,
      defaultPlays: 10,
      glow: [[255, 188, 120], [255, 214, 164]] // Light Orange-Gold
    }
  ];

  // Preload Top Hero Banner (exact 2000x750) + crush dark JPEG macroblocks to pure #010103 OLED black
  let heroCleanCanvas = null;
  const heroBannerImg = new Image();
  heroBannerImg.crossOrigin = 'anonymous';
  heroBannerImg.onload = () => {
    try {
      const cw = heroBannerImg.naturalWidth || 2000;
      const ch = heroBannerImg.naturalHeight || 750;
      const hc = document.createElement('canvas');
      hc.width = cw;
      hc.height = ch;
      const hCtx = hc.getContext('2d', { willReadFrequently: true });
      hCtx.drawImage(heroBannerImg, 0, 0, cw, ch);
      const imgData = hCtx.getImageData(0, 0, cw, ch);
      const px = imgData.data;
      for (let i = 0; i < px.length; i += 4) {
        const mx = Math.max(px[i], px[i + 1], px[i + 2]);
        if (mx <= 12) {
          px[i] = 0; px[i + 1] = 0; px[i + 2] = 0;
        } else if (mx < 34) {
          const t = (mx - 12) / 22;
          const k = t * t * (3 - 2 * t);
          px[i] = Math.round(px[i] * k);
          px[i + 1] = Math.round(px[i + 1] * k);
          px[i + 2] = Math.round(px[i + 2] * k);
        }
      }
      hCtx.putImageData(imgData, 0, 0);
      heroCleanCanvas = hc;
    } catch (_) { }
  };
  heroBannerImg.src = 'assets/viev-hero-banner.jpg?v=2';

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

  // -------------------------------------------------------------------------
  // Real Video-Frame Thumbnail Extractor + Auto Dominant Glow Sampler
  // -------------------------------------------------------------------------
  const realThumbCache = {}; // showId -> HTMLCanvasElement
  const fallbackPosterCache = {};
  const basePosterCache = {};
  const episodeThumbCache = {};

  function boostRgb(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max < 25) return [99, 102, 241];
    const scale = 235 / Math.max(1, max);
    return [
      Math.min(255, Math.max(30, Math.round(r * scale - min * 0.25))),
      Math.min(255, Math.max(30, Math.round(g * scale - min * 0.25))),
      Math.min(255, Math.max(30, Math.round(b * scale - min * 0.25)))
    ];
  }

  function extractShowGlowFromCanvas(show, cCtx, w, h) {
    try {
      const d = cCtx.getImageData(0, 0, w, h).data;
      let r1 = 0, g1 = 0, b1 = 0, n1 = 0;
      let r2 = 0, g2 = 0, b2 = 0, n2 = 0;
      for (let y = 0; y < h; y += 6) {
        for (let x = 0; x < w; x += 6) {
          const idx = (y * w + x) * 4;
          const r = d[idx], g = d[idx + 1], b = d[idx + 2];
          if (r + g + b < 45) continue;
          if (x < w * 0.5) { r1 += r; g1 += g; b1 += b; n1++; }
          else { r2 += r; g2 += g; b2 += b; n2++; }
        }
      }
      if (n1 > 10 && n2 > 10) {
        show.glow = [
          boostRgb(r1 / n1, g1 / n1, b1 / n1),
          boostRgb(r2 / n2, g2 / n2, b2 / n2)
        ];
      }
    } catch (_) { }
  }

  function captureRealFramesSequentially(index) {
    if (index >= BASE_CATALOG.length) return;
    const show = BASE_CATALOG[index];
    if (show.posterFallback) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { fallbackPosterCache[show.id] = im; };
      im.src = show.posterFallback;
      fallbackPosterCache[show.id] = im;
    }
    if (show.basePoster) {
      const bm = new Image();
      bm.crossOrigin = 'anonymous';
      bm.onload = () => { basePosterCache[show.id] = bm; };
      bm.src = show.basePoster;
      basePosterCache[show.id] = bm;
    }
    if (Array.isArray(show.episodes)) {
      show.episodes.forEach((ep) => {
        if (ep && ep.thumb) {
          const em = new Image();
          em.crossOrigin = 'anonymous';
          em.onload = () => { episodeThumbCache[ep.id] = em; };
          em.src = ep.thumb;
          episodeThumbCache[ep.id] = em;
        }
      });
    }

    if (show.skipFrameExtract) {
      setTimeout(() => captureRealFramesSequentially(index + 1), 30);
      return;
    }

    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;
    vid.crossOrigin = 'anonymous';
    vid.preload = 'metadata';

    let usedFallback = false;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      try {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      } catch (_) { }
      setTimeout(() => captureRealFramesSequentially(index + 1), 60);
    };

    const failTimer = setTimeout(done, 8500);
    let seekAttempt = 0;
    let seekCandidates = [];

    vid.addEventListener('error', () => {
      if (!usedFallback && show.fallbackSrc && show.fallbackSrc !== show.src && !show.fallbackSrc.match(/\.(jpg|jpeg|png|webp)$/i)) {
        usedFallback = true;
        vid.src = show.fallbackSrc;
        vid.load();
      } else {
        clearTimeout(failTimer);
        done();
      }
    });

    vid.addEventListener('loadedmetadata', () => {
      const dur = isFinite(vid.duration) && vid.duration > 2 ? vid.duration : 10;
      seekCandidates = [
        Math.max(1.5, Math.min(dur * 0.45, show.seekSec || 24.0)),
        Math.max(2.0, dur * 0.25),
        Math.max(2.0, dur * 0.62),
        Math.max(2.0, dur * 0.78)
      ];
      try {
        vid.currentTime = seekCandidates[0];
      } catch (_) {
        clearTimeout(failTimer);
        done();
      }
    });

    vid.addEventListener('seeked', () => {
      try {
        const tc = document.createElement('canvas');
        tc.width = 640;
        tc.height = 360;
        const tCtx = tc.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(vid, 0, 0, 640, 360);
        // Check if captured frame is completely dark/black fade and retry another timestamp if needed
        const sample = tCtx.getImageData(80, 60, 480, 240).data;
        let lumSum = 0, cnt = 0;
        for (let p = 0; p < sample.length; p += 64) {
          lumSum += Math.max(sample[p], sample[p + 1], sample[p + 2]);
          cnt++;
        }
        const avgLum = cnt ? lumSum / cnt : 0;
        if (avgLum < 14 && seekAttempt + 1 < seekCandidates.length) {
          seekAttempt++;
          vid.currentTime = seekCandidates[seekAttempt];
          return;
        }
        if (avgLum < 12 && !usedFallback && show.fallbackSrc && show.fallbackSrc !== show.src && !show.fallbackSrc.match(/\.(jpg|jpeg|png|webp)$/i)) {
          usedFallback = true;
          seekAttempt = 0;
          vid.src = show.fallbackSrc;
          vid.load();
          return;
        }
        realThumbCache[show.id] = tc;
      } catch (_) { }
      clearTimeout(failTimer);
      done();
    });

    vid.src = show.src;
    vid.load();
  }

  // Kick off real video-frame capture smoothly right after page settle
  setTimeout(() => captureRealFramesSequentially(0), 600);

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
    } else if (type === 'vdum') {
      // Signature Netflix-style deep sub-bass "Ta-Dum" double hit + warm crimson chord
      const sub1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      sub1.type = 'triangle';
      sub1.frequency.setValueAtTime(68, t);
      sub1.frequency.exponentialRampToValueAtTime(42, t + 0.28);
      g1.gain.setValueAtTime(0.001, t);
      g1.gain.linearRampToValueAtTime(0.32, t + 0.014);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      sub1.connect(g1);
      g1.connect(ctx.destination);
      sub1.start(t);
      sub1.stop(t + 0.38);

      const t2 = t + 0.24;
      const sub2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      sub2.type = 'sine';
      sub2.frequency.setValueAtTime(55, t2);
      sub2.frequency.exponentialRampToValueAtTime(36, t2 + 1.25);
      g2.gain.setValueAtTime(0.001, t2);
      g2.gain.linearRampToValueAtTime(0.38, t2 + 0.02);
      g2.gain.exponentialRampToValueAtTime(0.0006, t2 + 1.45);
      sub2.connect(g2);
      g2.connect(ctx.destination);
      sub2.start(t2);
      sub2.stop(t2 + 1.5);

      [146.83, 220.00, 293.66].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o.type = 'sine';
        const st = t2 + 0.08 + idx * 0.025;
        o.frequency.setValueAtTime(freq, st);
        f.type = 'lowpass';
        f.frequency.setValueAtTime(980, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.075, st + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0005, st + 1.35);
        o.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        o.start(st);
        o.stop(st + 1.4);
      });
    } else if (type === 'voutro') {
      // Soft reverse velvet bass swell + gentle descending harmonic close
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(62, t);
      sub.frequency.exponentialRampToValueAtTime(38, t + 0.72);
      sg.gain.setValueAtTime(0.001, t);
      sg.gain.linearRampToValueAtTime(0.18, t + 0.08);
      sg.gain.exponentialRampToValueAtTime(0.0005, t + 0.75);
      sub.connect(sg);
      sg.connect(ctx.destination);
      sub.start(t);
      sub.stop(t + 0.78);

      [329.63, 246.94, 164.81].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        const st = t + idx * 0.09;
        o.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.055, st + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0005, st + 0.55);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(st);
        o.stop(st + 0.58);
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
  function createHallOsState(hallNum, onPlayCallback, onVIntroDoneCallback) {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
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

    return {
      hallNum,
      onPlayCallback,
      onVIntroDoneCallback,
      canvas,
      ctx,
      tex,
      mat: THREE ? new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, fog: false, side: THREE.DoubleSide }) : null,
      mode: 'off',
      bootStartMs: 0,
      vIntroStartMs: 0,
      vOutroStartMs: 0,
      loadingStartMs: 0,
      masterFade: 0,
      targetFade: 0,
      activeTab: 'home',
      tabSlideT: 0,
      homeRowFocus: 0,
      recentIdx: 0,
      trendIdx: 0,
      navFocusIdx: 0,
      baseIdx: 0,
      recentScrollX: 0,
      trendScrollX: 0,
      homeScrollY: 0,
      lastHomeCardRow: 0,
      baseScrollY: 0,
      glowC1: [99, 102, 241],
      glowC2: [56, 189, 248],
      glowX: 296,
      glowY: 810,
      cardScales: {},
      hitRegions: [],
      activeShow: null,
      openSeriesId: null,
      seriesSlideT: 0,
      seriesScrollY: 0,
      seriesFocus: 'ep',
      seriesEpIdx: 0,
      seriesSeason: 1,
      seasonMenuOpen: false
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
    // Pure chronological upload timeline: oldest at bottom, newest at top (no recent reordering)
    return [...BASE_CATALOG].sort((a, b) => (b.addedAtMs || 0) - (a.addedAtMs || 0));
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
    st.masterFade = 1;
    st.targetFade = 1;
    st.bootLight = null;
    playVievPlusSound(st);
  }

  function powerOff(st) {
    if (!st || st.mode === 'off' || st.mode === 'closing') return;
    if (st.mode === 'booting') {
      stopVievPlusSound(st);
      st.masterFade = 0.02; // skip the fade: the menu has not been shown yet
    }
    st.bootLight = null;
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

  function startShowOutro(st) {
    if (!st) return;
    st.mode = 'v_outro';
    st.vOutroStartMs = performance.now();
    st.masterFade = 1;
    st.targetFade = 1;
    playTvSound('voutro');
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
    recordShowPlay(sh.id);
    st.activeShow = sh;
    st.mode = 'v_intro';
    st.vIntroStartMs = performance.now();
    st.masterFade = 1;
    st.targetFade = 1;
    playTvSound('vdum');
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

  function getOpenSeries(st) {
    if (!st || !st.openSeriesId) return null;
    return BASE_CATALOG.find(s => s.id === st.openSeriesId) || null;
  }

  function openSeriesPage(st, showId) {
    if (!st) return;
    st.openSeriesId = showId || 'did_great_do_again';
    st.seriesFocus = 'ep';
    st.seriesEpIdx = 0;
    st.seriesSeason = 1;
    st.seasonMenuOpen = false;
    playTvSound('select');
  }

  function closeSeriesPage(st) {
    if (!st || !st.openSeriesId) return;
    st.openSeriesId = null;
    st.seasonMenuOpen = false;
    playTvSound('move');
  }

  function handleNavKey(st, keyCode) {
    if (!st) return false;

    if (st.mode === 'v_intro' || st.mode === 'loading') {
      if (keyCode === 'Escape' || keyCode === 'Backspace') {
        startShowOutro(st);
        return true;
      }
      return true;
    }

    if (st.mode === 'v_outro') {
      return true;
    }

    if (st.mode === 'booting') {
      if (keyCode === 'Space' || keyCode === 'Escape' || keyCode === 'Backspace') {
        powerOff(st);
        return true;
      }
      if (keyCode === 'Enter') { // skip the intro
        stopVievPlusSound(st);
        finishBoot(st);
      }
      return true;
    }

    if (st.mode !== 'os') return false;

    // Navigation inside Special Series Page (e.g. Did Great, Do Again)
    const openSeries = getOpenSeries(st);
    if (openSeries) {
      const eps = Array.isArray(openSeries.episodes) ? openSeries.episodes : [];
      if (keyCode === 'Escape' || keyCode === 'Backspace') {
        if (st.seasonMenuOpen) {
          st.seasonMenuOpen = false;
          playTvSound('move');
        } else {
          closeSeriesPage(st);
        }
        return true;
      }
      if (keyCode === 'KeyP') {
        powerOff(st);
        return true;
      }
      if (keyCode === 'ArrowUp' || keyCode === 'KeyW') {
        if (st.seriesFocus === 'ep') {
          if (st.seriesEpIdx > 0) {
            st.seriesEpIdx--;
          } else {
            st.seriesFocus = 'season';
          }
          playTvSound('move');
        } else if (st.seriesFocus === 'season') {
          st.seriesFocus = 'back';
          st.seasonMenuOpen = false;
          playTvSound('move');
        }
        return true;
      }
      if (keyCode === 'ArrowDown' || keyCode === 'KeyS') {
        if (st.seriesFocus === 'back') {
          st.seriesFocus = 'season';
          playTvSound('move');
        } else if (st.seriesFocus === 'season' && eps.length > 0) {
          st.seasonMenuOpen = false;
          st.seriesFocus = 'ep';
          st.seriesEpIdx = 0;
          playTvSound('move');
        } else if (st.seriesFocus === 'ep' && st.seriesEpIdx < eps.length - 1) {
          st.seriesEpIdx++;
          playTvSound('move');
        }
        return true;
      }
      if (keyCode === 'ArrowLeft' || keyCode === 'KeyA') {
        if (st.seriesFocus === 'season') {
          st.seasonMenuOpen = false;
          st.seriesFocus = 'back';
          playTvSound('move');
        }
        return true;
      }
      if (keyCode === 'ArrowRight' || keyCode === 'KeyD') {
        if (st.seriesFocus === 'back') {
          st.seriesFocus = 'season';
          playTvSound('move');
        }
        return true;
      }
      if (keyCode === 'Enter' || keyCode === 'Space') {
        if (st.seriesFocus === 'back') {
          closeSeriesPage(st);
        } else if (st.seriesFocus === 'season') {
          st.seasonMenuOpen = !st.seasonMenuOpen;
          playTvSound('select');
        } else {
          const ep = eps[st.seriesEpIdx] || eps[0];
          if (ep && ep.playable) triggerSelectedShow(st, openSeries);
          else playTvSound('move');
        }
        return true;
      }
      return true;
    }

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

    if (keyCode === 'Enter' || keyCode === 'Space') {
      if (st.homeRowFocus === 2) {
        switchTab(st, st.navFocusIdx === 0 ? 'home' : 'base');
      } else {
        const focused = getFocusedShow(st);
        if (st.activeTab === 'base' && focused && focused.hasSeriesPage) {
          openSeriesPage(st, focused.id);
        } else {
          triggerSelectedShow(st, focused);
        }
      }
      return true;
    }

    if (keyCode === 'Escape' || keyCode === 'Backspace' || keyCode === 'KeyP') {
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
        if (r.kind === 'power') {
          powerOff(st);
          return true;
        }
        if (r.kind === 'series_back') {
          closeSeriesPage(st);
          return true;
        }
        if (r.kind === 'series_season') {
          st.seriesFocus = 'season';
          st.seasonMenuOpen = !st.seasonMenuOpen;
          playTvSound('select');
          return true;
        }
        if (r.kind === 'series_season_opt') {
          st.seriesSeason = r.season || 1;
          st.seasonMenuOpen = false;
          st.seriesFocus = 'ep';
          playTvSound('select');
          return true;
        }
        if (r.kind === 'series_ep') {
          st.seasonMenuOpen = false;
          st.seriesEpIdx = r.epIdx;
          st.seriesFocus = 'ep';
          if (r.ep && r.ep.playable) {
            triggerSelectedShow(st, r.show);
          } else {
            playTvSound('move');
          }
          return true;
        }
        if (r.kind === 'hero') {
          const heroShow = BASE_CATALOG.find(s => s.id === 'did_great_do_again') || BASE_CATALOG[0];
          triggerSelectedShow(st, heroShow);
          return true;
        }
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
            triggerSelectedShow(st, r.show);
          } else {
            st.homeRowFocus = 0;
            st.baseIdx = r.idx;
            if (r.show && r.show.hasSeriesPage) {
              openSeriesPage(st, r.show.id);
            } else {
              triggerSelectedShow(st, r.show);
            }
          }
          return true;
        }
      }
    }
    return false;
  }

  function drawThumbArtwork(ctx, show, dx, dy, dw, dh, alphaVal, variant) {
    if (variant === 'base') {
      const bImg = basePosterCache[show.id];
      if (bImg && bImg.complete && bImg.naturalWidth > 0) {
        const bwOrig = bImg.naturalWidth;
        const bhOrig = bImg.naturalHeight;
        const fitScale = Math.min(dw / bwOrig, dh / bhOrig);
        const rw = bwOrig * fitScale;
        const rh = bhOrig * fitScale;
        ctx.save();
        ctx.globalAlpha = alphaVal;
        ctx.drawImage(bImg, 0, 0, bwOrig, bhOrig, dx + (dw - rw) * 0.5, dy + (dh - rh) * 0.5, rw, rh);
        ctx.restore();
        return true;
      }
    }
    const thumbCanvas = realThumbCache[show.id];
    const fallbackImg = fallbackPosterCache[show.id];
    const source = thumbCanvas || (fallbackImg && fallbackImg.complete && fallbackImg.naturalWidth > 0 ? fallbackImg : null);
    if (!source) return false;

    const swOrig = source.width || source.naturalWidth;
    const shOrig = source.height || source.naturalHeight;
    const imgAspect = swOrig / shOrig;
    const boxAspect = dw / dh;
    let sx = 0, sy = 0, sw = swOrig, sh = shOrig;
    if (imgAspect > boxAspect) {
      sw = shOrig * boxAspect;
      sx = (swOrig - sw) / 2;
    } else {
      sh = swOrig / boxAspect;
      sy = (shOrig - sh) / 2;
    }
    ctx.save();
    ctx.globalAlpha = alphaVal;
    ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.restore();
    return true;
  }

  // -------------------------------------------------------------------------
  // 60fps Extreme OLED Black Apple TV Renderer (Clean Cards + Below-Card Text)
  // -------------------------------------------------------------------------
  function drawShowCard(ctx, st, show, x, y, w, h, isFocused, rowKey) {
    const scaleKey = `${show.id}_${rowKey || 'c'}`;
    const curScale = st.cardScales[scaleKey] || 1.0;
    const targetScale = isFocused ? 1.05 : 1.0;
    const nextScale = curScale + (targetScale - curScale) * 0.20;
    st.cardScales[scaleKey] = nextScale;

    const dw = w * nextScale;
    const dh = h * nextScale;
    const dx = x - (dw - w) / 2;
    const dy = y - (dh - h) / 2;
    const c1 = show.glow[0];

    const cardRadius = 8;

    ctx.save();
    if (isFocused) {
      // Multi-pass rectangular silhouette outer glow (matches card rectangle, not a circle)
      const c2 = show.glow[1] || c1;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#000000';

      ctx.shadowColor = `rgba(${c2[0]}, ${c2[1]}, ${c2[2]}, 0.26)`;
      ctx.shadowBlur = 54;
      roundRectPath(ctx, dx, dy, dw, dh, cardRadius);
      ctx.fill();

      ctx.shadowColor = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.48)`;
      ctx.shadowBlur = 24;
      roundRectPath(ctx, dx, dy, dw, dh, cardRadius);
      ctx.fill();
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#000000';
      roundRectPath(ctx, dx, dy, dw, dh, cardRadius);
      ctx.fill();
    }
    ctx.restore();

    // Pure clean artwork inside the crisp rectangle card (NO text or badges inside)
    ctx.save();
    roundRectPath(ctx, dx, dy, dw, dh, cardRadius);
    ctx.clip();

    ctx.fillStyle = '#000000';
    ctx.fillRect(dx, dy, dw, dh);
    drawThumbArtwork(ctx, show, dx, dy, dw, dh, isFocused ? 1.0 : 0.84);
    ctx.restore();

    // Crisp rim border on card
    ctx.save();
    roundRectPath(ctx, dx, dy, dw, dh, cardRadius);
    if (isFocused) {
      ctx.strokeStyle = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.92)`;
      ctx.lineWidth = 3.2;
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1.2;
    }
    ctx.stroke();
    ctx.restore();

    // Title & Subtitle cleanly BELOW the card with comfortable gap
    const labelBaseY = Math.round(dy + dh + 34);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = isFocused ? '#ffffff' : 'rgba(255, 255, 255, 0.88)';
    ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.fillText(show.title, x + 2, labelBaseY, w - 4);

    ctx.fillStyle = isFocused ? `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.88)` : 'rgba(255, 255, 255, 0.50)';
    ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${show.subtitle} · ${show.duration}`, x + 2, labelBaseY + 26, w - 4);
    ctx.restore();

    return { x: dx, y: dy, w: dw, h: dh + 68 };
  }

  // -------------------------------------------------------------------------
  // VIEV + signature intro
  // 0.0 spark -> 0.35 a "+" of light opens across the whole screen -> 1.95 it
  // collapses and hits -> 2.35 the "+" slides right and pulls V I E V out from
  // behind it -> 3.75 light sweep -> 4.75 fly through the "+" into the OS
  // -------------------------------------------------------------------------
  const BOOT_DUR = 5.7;
  const BOOT_HIT = 1.95;
  const BOOT_EXIT = 4.75;
  const BOOT_PLUS_X = 353;
  const BOOT_LETTERS = [
    { ch: 'V', x: -352 },
    { ch: 'I', x: -192 },
    { ch: 'E', x: -47 },
    { ch: 'V', x: 138 }
  ];
  const BOOT_DUST = Array.from({ length: 110 }, (_, i) => {
    const r = (n) => {
      const v = Math.sin((i + 1) * n) * 43758.5453;
      return v - Math.floor(v);
    };
    return { a: r(12.9898) * Math.PI * 2, d: 260 + r(78.233) * 900, s: 1.2 + r(37.719) * 2.6, k: r(93.989), c: i % 3 };
  });
  const BOOT_RGB = ['129,140,248', '56,189,248', '217,180,254'];

  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const smooth01 = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
  const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
  const inCubic = (x) => Math.pow(clamp01(x), 3);

  function bootGlow(ctx, x, y, radius, rgb, alpha) {
    if (alpha <= 0.003 || radius <= 1) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(${rgb},${alpha.toFixed(3)})`);
    g.addColorStop(0.35, `rgba(${rgb},${(alpha * 0.38).toFixed(3)})`);
    g.addColorStop(0.7, `rgba(${rgb},${(alpha * 0.08).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function bootBeam(ctx, half, thick, rgb, alpha, vertical) {
    if (alpha <= 0.003 || half <= 1) return;
    ctx.save();
    if (vertical) ctx.rotate(Math.PI / 2);
    const g = ctx.createLinearGradient(-half, 0, half, 0);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.5, `rgba(${rgb},${alpha.toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(0, -thick / 2);
    ctx.lineTo(half, 0);
    ctx.lineTo(0, thick / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function bootPlusPath(ctx, r, w) {
    ctx.beginPath();
    [[-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w]]
      .forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  }

  function bootLockup(ctx, plusX, plusRot, wordT, sweepX, alpha) {
    // Letters travel out from behind the "+", which acts as the moving edge of the reveal
    if (wordT > 0.001) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-1200, -260);
      ctx.lineTo(plusX - 62, -260);
      ctx.lineTo(plusX - 62, 260);
      ctx.lineTo(-1200, 260);
      ctx.closePath();
      ctx.clip();
      ctx.font = `600 210px ${DISPLAY_FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      BOOT_LETTERS.forEach((lt, i) => {
        const e = outExpo((wordT - (3 - i) * 0.05) / 0.85);
        const x = lt.x + (1 - e) * 640;
        const g = ctx.createLinearGradient(0, -80, 0, 80);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.52, '#dfe5ff');
        g.addColorStop(1, '#8f9bd8');
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.fillText(lt.ch, x, 6);
        const lit = Math.max(0, 1 - Math.abs(sweepX - x) / 170);
        if (lit > 0.01) {
          ctx.globalAlpha = alpha * lit;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(lt.ch, x, 6);
        }
      });
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(plusX, 0);
    ctx.rotate(plusRot);
    const pg = ctx.createLinearGradient(-72, -72, 72, 72);
    pg.addColorStop(0, '#7dd3fc');
    pg.addColorStop(0.5, '#ffffff');
    pg.addColorStop(1, '#a78bfa');
    ctx.fillStyle = pg;
    bootPlusPath(ctx, 72, 11);
    ctx.fill();
    ctx.restore();
  }

  function drawVievPlusIntro(ctx, t, st) {
    const open = outExpo((t - 0.35) / 1.0);
    const collapse = inCubic((t - 1.25) / (BOOT_HIT - 1.25));
    const since = t - BOOT_HIT;
    const hit = since >= 0 ? Math.exp(-since * 3.2) : 0;
    const wordT = clamp01((t - 2.35) / 1.25);
    const slide = smooth01((t - 2.35) / 0.95);
    const exit = clamp01((t - BOOT_EXIT) / (BOOT_DUR - BOOT_EXIT));
    const fade = 1 - smooth01((exit - 0.45) / 0.55);
    const plusX = BOOT_PLUS_X * slide;
    const sweepX = -620 + ((t - 3.55) / 0.95) * 1300;

    // Colour and strength of the light the screen throws into the real hall
    const settled = smooth01((t - 2.2) / 0.8);
    st.bootLight = {
      i: (0.35 * open * (1 - collapse) * (t < BOOT_HIT ? 1 : 0) + 3.0 * hit + 0.55 * settled + 1.6 * Math.sin(exit * Math.PI)) * fade,
      r: 0.55 + 0.45 * hit, g: 0.66 + 0.30 * hit, b: 1.0
    };

    ctx.save();
    ctx.translate(SCREEN_W / 2, SCREEN_H / 2);
    ctx.globalCompositeOperation = 'lighter';

    // Slow aurora behind everything
    const aur = (0.10 * open + 0.30 * settled) * fade;
    bootGlow(ctx, -430 + Math.sin(t * 0.9) * 120, 60 + Math.cos(t * 0.7) * 50, 760, '79,70,229', aur);
    bootGlow(ctx, 470 + Math.cos(t * 0.8) * 110, -40 + Math.sin(t * 1.1) * 50, 720, '14,140,210', aur * 0.9);
    bootGlow(ctx, Math.sin(t * 0.6) * 160, 260, 620, '147,51,234', aur * 0.55);

    // Dust is drawn in by the collapse, then thrown out by the hit
    BOOT_DUST.forEach((p) => {
      let dist;
      let a;
      let tail;
      if (t < BOOT_HIT) {
        dist = p.d * (1 - 0.97 * inCubic((t - 0.5 - p.k * 0.35) / (BOOT_HIT - 0.55 - p.k * 0.35)));
        a = 0.75 * smooth01((t - 0.35 - p.k * 0.5) / 0.6);
        tail = 6 + 120 * collapse;
      } else {
        dist = 30 + p.d * 1.05 * outExpo(since / 2.6) + since * 12;
        a = 0.8 * Math.max(0, 1 - since / (1.2 + p.k * 1.9));
        tail = 90 * hit;
      }
      a *= fade;
      if (a <= 0.01) return;
      const cx = Math.cos(p.a);
      const cy = Math.sin(p.a);
      ctx.fillStyle = `rgba(${BOOT_RGB[p.c]},${a.toFixed(3)})`;
      const nx = -cy * p.s;
      const ny = cx * p.s;
      ctx.beginPath();
      ctx.moveTo(cx * dist + nx, cy * dist + ny);
      ctx.lineTo(cx * (dist + tail + p.s * 2), cy * (dist + tail + p.s * 2));
      ctx.lineTo(cx * dist - nx, cy * dist - ny);
      ctx.lineTo(cx * (dist - p.s * 2), cy * (dist - p.s * 2));
      ctx.closePath();
      ctx.fill();
    });

    // Screen-filling "+" of light
    if (t < BOOT_HIT) {
      const spark = smooth01(t / 0.3);
      const len = 1 - 0.93 * collapse;
      const pulse = 0.85 + 0.15 * Math.sin(t * 16);
      bootBeam(ctx, 1150 * open * len, 60 + 70 * collapse, '79,110,248', 0.55 * open, false);
      bootBeam(ctx, 700 * open * len, 60 + 70 * collapse, '79,110,248', 0.55 * open, true);
      bootBeam(ctx, 1080 * open * len, 9 + 10 * collapse, '235,244,255', open, false);
      bootBeam(ctx, 650 * open * len, 9 + 10 * collapse, '235,244,255', open, true);
      bootGlow(ctx, 0, 0, 60 + 190 * open + 90 * collapse, '140,170,255', (0.35 + 0.5 * collapse) * spark * pulse);
      bootGlow(ctx, 0, 0, 16 + 24 * open + 40 * collapse, '255,255,255', spark);
    } else {
      // Hit: flash, wide lens streak, two shockwaves
      bootGlow(ctx, 0, 0, 1150, '150,170,255', 0.95 * hit);
      bootGlow(ctx, 0, 0, 420, '255,255,255', 0.9 * hit * hit);
      bootBeam(ctx, 1300 * (0.5 + 0.5 * outExpo(since / 0.4)), 26, '200,220,255', 0.95 * hit, false);
      [0, 0.12].forEach((lag, i) => {
        const q = clamp01((since - lag) / 1.15);
        if (q <= 0 || q >= 1) return;
        ctx.strokeStyle = `rgba(${i ? '125,211,252' : '196,181,253'},${((1 - q) * 0.6).toFixed(3)})`;
        ctx.lineWidth = 2 + 16 * (1 - q) * (1 - q);
        ctx.beginPath();
        ctx.arc(0, 0, 60 + 980 * outExpo(q * 0.55), 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    // The logo
    if (since >= 0) {
      const punch = 1 + 0.55 * Math.exp(-since * 7);
      const drift = 1 + 0.035 * smooth01((t - 2.4) / 2.4);
      const fly = Math.pow(26, inCubic(exit));
      const plusRot = Math.PI * slide;
      ctx.save();
      // The camera flies at the "+", so it stays in frame while the letters rush past
      ctx.translate(-BOOT_PLUS_X * smooth01(exit / 0.6), 0);
      ctx.translate(plusX, 0);
      ctx.scale(punch * drift * fly, punch * drift * fly);
      ctx.translate(-plusX, 0);

      const breathe = 0.42 + 0.08 * Math.sin(t * 4.2);
      bootGlow(ctx, plusX, 0, 210, '99,140,255', (breathe + 0.5 * hit) * fade);

      ctx.globalCompositeOperation = 'source-over';
      if (exit <= 0) {
        // Floor reflection
        ctx.save();
        ctx.translate(0, 196);
        ctx.scale(1, -0.8);
        bootLockup(ctx, plusX, plusRot, wordT, sweepX, 0.10 * settled);
        ctx.restore();
      }
      bootLockup(ctx, plusX, plusRot, wordT, sweepX, fade);

      // Glint at the heart of the "+" as the sweep arrives
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(plusX, 0);
      const glint = Math.max(0, 1 - Math.abs(sweepX - BOOT_PLUS_X) / 260) * (exit > 0 ? 0 : 1);
      bootBeam(ctx, 430 * glint, 10, '220,236,255', glint, false);
      bootBeam(ctx, 230 * glint, 8, '220,236,255', glint, true);
      bootGlow(ctx, 0, 0, 46, '255,255,255', (0.35 + 0.55 * glint) * fade);
      ctx.restore();
    }
    ctx.restore();
  }

  function playVievPlusSound(st) {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    const bus = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    bus.gain.setValueAtTime(0.85, t);
    bus.connect(comp);
    comp.connect(ctx.destination);
    st.bootBus = bus;

    const tone = (type, f0, f1, at, attack, dur, vol) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t + at);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + at + dur);
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.exponentialRampToValueAtTime(vol, t + at + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
      o.connect(g);
      g.connect(bus);
      o.start(t + at);
      o.stop(t + at + dur + 0.05);
    };
    const air = (at, dur, peak, f0, f1, vol) => {
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      s.buffer = buf;
      f.type = 'bandpass';
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(f0, t + at);
      f.frequency.exponentialRampToValueAtTime(f1, t + at + dur);
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.exponentialRampToValueAtTime(vol, t + at + peak);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
      s.connect(f);
      f.connect(g);
      g.connect(bus);
      s.start(t + at);
    };

    tone('sine', 1318.5, 1318.5, 0, 0.02, 0.9, 0.05);               // spark
    air(0.35, 1.62, 1.55, 180, 5200, 0.20);                          // riser
    tone('sawtooth', 55, 110, 0.6, 1.25, 1.36, 0.045);
    tone('sine', 92, 31, BOOT_HIT, 0.012, 1.9, 0.75);                // hit
    tone('triangle', 60, 40, BOOT_HIT, 0.01, 0.6, 0.35);
    air(BOOT_HIT, 0.9, 0.012, 2600, 240, 0.22);
    [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {           // A major bloom under the word
      tone(i < 2 ? 'triangle' : 'sine', f, f, 2.3 + i * 0.05, 0.55, 3.0, 0.085);
      tone('sine', f * 1.004, f * 1.004, 2.3 + i * 0.05, 0.6, 3.0, 0.05);
    });
    [659.25, 880, 1108.73, 1318.5].forEach((f, i) => tone('sine', f, f, 2.45 + i * 0.14, 0.01, 0.9, 0.05));
    tone('sine', 1760, 1760, 4.22, 0.01, 1.1, 0.045);                // glint on the "+"
    air(BOOT_EXIT - 0.05, 0.95, 0.6, 300, 3200, 0.13);               // fly-through
  }

  function stopVievPlusSound(st) {
    const ctx = sfxCtx;
    if (!st.bootBus || !ctx) return;
    st.bootBus.gain.cancelScheduledValues(ctx.currentTime);
    st.bootBus.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    st.bootBus = null;
  }

  function finishBoot(st) {
    st.mode = 'os';
    st.masterFade = 0.02; // the OS rises out of black
    st.targetFade = 1;
    st.bootLight = null;
  }

  // -------------------------------------------------------------------------
  // VIEV + per-show intro
  // 0.0  anamorphic streak snaps on -> 0.55 the "+" of light appears ->
  // 1.45 it collapses, hits, and a red horizon is torn open -> 2.35 the torn
  // slit becomes the V, the wordmark flies up and the whole screen expands
  // into the show. Honours prefers-reduced-motion with a calm cross-fade.
  // -------------------------------------------------------------------------
  const SHOW_DUR = 3.0;
  const SHOW_HIT = 1.45;
  const SHOW_WORD = 2.35;

  function showIntroReduced(st, p, out) {
    const black = clamp01(1 - p * 2.6);
    const glow = Math.sin(p * Math.PI);
    ctx_glow(st.ctx, SCREEN_W / 2, SCREEN_H / 2, 620, '229,20,40', glow * 0.5 * (1 - out));
    const logo = smooth01((p - 0.22) / 0.5) * (1 - smooth01((p - 0.78) / 0.22));
    ctx_lockup_red(st.ctx, 0, 0, 1.5, logo);
    if (black > 0.01) {
      st.ctx.fillStyle = `rgba(0,0,0,${black.toFixed(3)})`;
      st.ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    }
  }

  function ctx_glow(c, x, y, r, rgb, a) {
    if (a <= 0.004) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`);
    g.addColorStop(0.4, `rgba(${rgb},${(a * 0.32).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function ctx_lockup_red(c, x, y, s, a) {
    if (a <= 0.004) return;
    c.save();
    c.globalAlpha = a;
    c.translate(x, y);
    c.scale(s, s);
    c.font = `600 118px ${DISPLAY_FONT_FAMILY}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const word = 'VIEV';
    let w = 0;
    const offs = [];
    for (let i = 0; i < word.length; i++) { offs.push(w); w += c.measureText(word[i]).width + 6; }
    const total = w - 6 + 96;
    let px = -total / 2 + w / 2;
    const grad = c.createLinearGradient(0, -60, 0, 60);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#ffd9d2');
    grad.addColorStop(1, '#ff5a45');
    for (let i = 0; i < word.length; i++) {
      c.fillStyle = grad;
      c.fillText(word[i], px + offs[i] - w / 2 + c.measureText(word[i]).width / 2, 0);
    }
    c.fillStyle = '#e50914';
    c.fillRect(px + w / 2 + 26, -6, 74, 12);
    c.fillRect(px + w / 2 + 57, -37, 12, 74);
    c.restore();
  }

  function drawVievShowIntro(ctx, t, st, reduced) {
    const open = outExpo(t / 0.7);
    const collapse = inCubic((t - 0.45) / (SHOW_HIT - 0.45));
    const since = t - SHOW_HIT;
    const hit = since >= 0 ? Math.exp(-since * 4.0) : 0;
    const torn = smooth01((t - SHOW_HIT) / 0.8);
    const wordT = smooth01((t - SHOW_WORD) / 1.0);
    const exit = smooth01((t - SHOW_WORD - 0.7) / (SHOW_DUR - SHOW_WORD - 0.7));
    const fade = 1 - smooth01((t - 2.72) / 0.28);

    if (reduced) {
      showIntroReduced(st, clamp01(t / SHOW_DUR), 0);
      st.showLight = { i: 0.35 + 2.2 * hit, r: 1.0, g: 0.22, b: 0.18 };
      return;
    }

    // Red light thrown into the real hall, and a slow drift while the wordmark holds
    st.showLight = {
      i: (0.30 * open * (1 - collapse) + 3.2 * hit + (0.55 + 0.35 * Math.sin(t * 2.0)) * wordT * (1 - exit)) * fade,
      r: 1.0, g: 0.20 + 0.3 * hit, b: 0.17
    };

    ctx.save();
    ctx.translate(SCREEN_W / 2, SCREEN_H / 2);
    ctx.scale(1 + 0.04 * Math.sin(t * 2.4), 1 + 0.04 * Math.sin(t * 2.4));
    ctx.globalCompositeOperation = 'lighter';

    ctx_glow(ctx, 0, 40, 700 + 600 * torn, '229,9,20', (0.10 + 0.34 * torn) * fade * (0.6 + 0.4 * open));
    ctx_glow(ctx, 0, 0, 260 * open, '255,90,70', 0.35 * open * (1 - collapse) * fade);

    // The tear in the screen
    const slitW = 1500 * torn * (1 - 0.55 * wordT);
    const slitH = 7 + 34 * torn + 42 * hit;
    if (torn > 0.01) {
      ctx.save();
      if (wordT > 0.001) {
        // Two halves hinge apart into the V as the wordmark rises
        const hinge = wordT * 190;
        [-1, 1].forEach((sd) => {
          ctx.save();
          ctx.translate(0, hinge);
          ctx.rotate(sd * wordT * 0.40);
          ctx.translate(0, -hinge);
          const g = ctx.createLinearGradient(-slitW / 2, 0, slitW / 2, 0);
          g.addColorStop(0, 'rgba(255,120,90,0)');
          g.addColorStop(0.5, 'rgba(255,255,255,1)');
          g.addColorStop(1, 'rgba(255,120,90,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-slitW / 2, 0);
          ctx.lineTo(0, 0);
          ctx.lineTo(0, sd * slitH);
          ctx.lineTo(-slitW / 2 + sd * 60, sd * slitH);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      } else {
        const g = ctx.createLinearGradient(-slitW / 2, 0, slitW / 2, 0);
        g.addColorStop(0, 'rgba(255,120,90,0)');
        g.addColorStop(0.5, 'rgba(255,255,255,1)');
        g.addColorStop(1, 'rgba(255,120,90,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-slitW / 2, 0); ctx.lineTo(-slitW / 2, -slitH);
        ctx.lineTo(slitW / 2, slitH); ctx.lineTo(slitW / 2, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Anamorphic streak: a thin flare first, then a wide one on the hit
    const streak = 1500 * (0.35 * open * (1 - collapse) + outExpo(since / 0.45) * (since > 0 ? 1 : 0));
    const streakA = (0.5 * open * (1 - collapse) + 0.95 * hit) * fade;
    if (streak > 1 && streakA > 0.004) {
      const sg = ctx.createLinearGradient(-streak, 0, streak, 0);
      sg.addColorStop(0, 'rgba(229,9,20,0)');
      sg.addColorStop(0.42, `rgba(229,20,32,${(0.55 * streakA).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(255,236,200,${streakA.toFixed(3)})`);
      sg.addColorStop(0.58, `rgba(229,20,32,${(0.55 * streakA).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(229,9,20,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-streak / 2, -2 - 3 * hit, streak, 4 + 8 * hit);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    // Wordmark lockup
    if (t > SHOW_WORD) {
      ctx.save();
      ctx.translate(SCREEN_W / 2, SCREEN_H / 2 + (1 - wordT) * 26);
      ctx.scale(Math.pow(1.9, exit), Math.pow(1.9, exit));
      ctx.globalAlpha = fade;
      if (exit <= 0) {
        ctx.save();
        ctx.translate(0, 96);
        ctx.scale(1, -0.7);
        ctx_lockup_red(ctx, 0, 0, 1.5, 0.10 * wordT);
        ctx.restore();
      }
      ctx_lockup_red(ctx, 0, 0, 1.5, 1);
      ctx.restore();
    }
    if (fade <= 0.01 || t >= SHOW_DUR) {
      ctx.save();
      ctx.fillStyle = `rgba(0,0,0,${(1 - fade).toFixed(3)})`;
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      ctx.restore();
    }
  }

  function drawNetflixStyleV(ctx, timelineT, isReverse) {
    // Sculpted Two-Ribbon V Emblem -> Physical V-Aperture Cinema Portal Split (NO stripes)
    const t = Math.max(0, Math.min(1, timelineT));
    const easeOut = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
    const easeIn = (x) => Math.pow(Math.max(0, Math.min(1, x)), 2.15);

    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    const leftDraw = easeOut(t / 0.24);
    const rightDraw = easeOut((t - 0.12) / 0.25);
    const glowPhase = Math.sin(Math.min(1, Math.max(0, (t - 0.26) / 0.34)) * Math.PI);
    const splitPhase = Math.max(0, Math.min(1, (t - 0.54) / 0.46));
    const splitEase = easeIn(splitPhase);

    let edgeAlpha = 1;
    if (!isReverse && t > 0.86) {
      edgeAlpha = Math.max(0, 1 - (t - 0.86) / 0.14);
    } else if (isReverse && t < 0.10) {
      edgeAlpha = Math.max(0, t / 0.10);
    }

    // Center crimson-gold aura + expanding V-portal horizon depth (no vertical lines)
    const haloAlpha = (0.14 + 0.30 * glowPhase) * (1 - splitPhase * 0.45) * edgeAlpha;
    if (haloAlpha > 0.005) {
      const bgGlow = ctx.createRadialGradient(SCREEN_W / 2, SCREEN_H / 2 + 12, 20, SCREEN_W / 2, SCREEN_H / 2 + 12, 520 + splitEase * 440);
      bgGlow.addColorStop(0.0, `rgba(255, 210, 140, ${(haloAlpha * 0.42).toFixed(3)})`);
      bgGlow.addColorStop(0.28, `rgba(229, 9, 20, ${haloAlpha.toFixed(3)})`);
      bgGlow.addColorStop(0.65, `rgba(120, 4, 14, ${(haloAlpha * 0.38).toFixed(3)})`);
      bgGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    }

    // Subtle horizontal anamorphic cinema lens flare across apex during launch impulse
    if (t > 0.36 && t < 0.82) {
      const flareT = Math.sin(((t - 0.36) / 0.46) * Math.PI);
      const flareW = 480 + flareT * 1160;
      const fx = SCREEN_W / 2 - flareW / 2;
      const fy = SCREEN_H / 2 + 140 - splitEase * 120;
      const fGrad = ctx.createLinearGradient(fx, fy, fx + flareW, fy);
      fGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      fGrad.addColorStop(0.35, `rgba(229, 20, 32, ${(0.24 * flareT * edgeAlpha).toFixed(3)})`);
      fGrad.addColorStop(0.50, `rgba(255, 232, 185, ${(0.62 * flareT * edgeAlpha).toFixed(3)})`);
      fGrad.addColorStop(0.65, `rgba(229, 20, 32, ${(0.24 * flareT * edgeAlpha).toFixed(3)})`);
      fGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(fx, fy - 4, flareW, 8);
    }

    const baseScale = 0.96 + easeOut(Math.min(1, t / 0.54)) * 0.12 + splitEase * 0.95;
    const armSplitX = splitEase * 940;
    const ribbonOpacity = Math.max(0, (1 - Math.pow(splitPhase, 1.55)) * edgeAlpha);

    const apexY = 205;
    const topY = -205;
    const leftOuterTopX = -168;
    const leftInnerTopX = -96;
    const apexOuterL = -36;
    const apexOuterR = 36;
    const rightInnerTopX = 96;
    const rightOuterTopX = 168;

    // 1. Left Crimson Arm (\) - opens smoothly leftward like a physical V-aperture blast wing
    if (leftDraw > 0.01 && ribbonOpacity > 0.01) {
      ctx.save();
      ctx.translate(SCREEN_W / 2 - armSplitX, SCREEN_H / 2);
      ctx.scale(baseScale, baseScale);
      ctx.globalAlpha = ribbonOpacity;
      const curBotY = topY + (apexY - topY) * leftDraw;
      const curApexOuter = leftOuterTopX + (apexOuterL - leftOuterTopX) * leftDraw;
      const curApexInner = leftInnerTopX + (apexOuterR - leftInnerTopX) * leftDraw;

      const gradL = ctx.createLinearGradient(leftOuterTopX, topY, apexOuterR, apexY);
      gradL.addColorStop(0.0, '#c80711');
      gradL.addColorStop(0.55, '#9d050c');
      gradL.addColorStop(1.0, '#6a0307');

      ctx.beginPath();
      ctx.moveTo(leftOuterTopX, topY);
      ctx.lineTo(leftInnerTopX, topY);
      ctx.lineTo(curApexInner, curBotY);
      ctx.lineTo(curApexOuter, curBotY);
      ctx.closePath();
      ctx.fillStyle = gradL;
      ctx.fill();
      ctx.restore();
    }

    // 2. Folded 3D Crease Shadow near V-apex before aperture splits open
    if (rightDraw > 0.02 && splitPhase < 0.25 && ribbonOpacity > 0.01) {
      ctx.save();
      ctx.translate(SCREEN_W / 2, SCREEN_H / 2);
      ctx.scale(baseScale, baseScale);
      ctx.globalAlpha = Math.min(1, rightDraw * 1.4) * ribbonOpacity * (1 - splitPhase * 4) * 0.72;
      ctx.beginPath();
      ctx.moveTo(apexOuterL, apexY);
      ctx.lineTo(apexOuterR, apexY);
      ctx.lineTo(-2, 115);
      ctx.lineTo(-54, 138);
      ctx.closePath();
      const shadowG = ctx.createLinearGradient(-15, 195, -45, 110);
      shadowG.addColorStop(0, 'rgba(0,0,0,0.88)');
      shadowG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shadowG;
      ctx.fill();
      ctx.restore();
    }

    // 3. Right Luminous Vermilion Arm (/) - opens smoothly rightward like twin V-wing
    if (rightDraw > 0.01 && ribbonOpacity > 0.01) {
      ctx.save();
      ctx.translate(SCREEN_W / 2 + armSplitX, SCREEN_H / 2);
      ctx.scale(baseScale, baseScale);
      ctx.globalAlpha = ribbonOpacity;
      const curTopY = apexY - (apexY - topY) * rightDraw;
      const curTopInnerX = apexOuterL + (rightInnerTopX - apexOuterL) * rightDraw;
      const curTopOuterX = apexOuterR + (rightOuterTopX - apexOuterR) * rightDraw;

      ctx.shadowColor = 'rgba(229, 9, 20, 0.55)';
      ctx.shadowBlur = 26 + 24 * glowPhase;

      const gradR = ctx.createLinearGradient(apexOuterL, apexY, rightOuterTopX, topY);
      gradR.addColorStop(0.0, '#b50710');
      gradR.addColorStop(0.45, '#e50914');
      gradR.addColorStop(1.0, '#ff2634');

      ctx.beginPath();
      ctx.moveTo(apexOuterL, apexY);
      ctx.lineTo(apexOuterR, apexY);
      ctx.lineTo(curTopOuterX, curTopY);
      ctx.lineTo(curTopInnerX, curTopY);
      ctx.closePath();
      ctx.fillStyle = gradR;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 224, 190, 0.36)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(apexOuterR, apexY);
      ctx.lineTo(curTopOuterX, curTopY);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function renderFrame(st) {
    if (!st || !st.ctx || !st.tex) return;
    if (st.mode === 'off' || st.mode === 'playing') {
      st.vAnimT = 0;
      return;
    }

    const nowMs = performance.now();

    // Signature Physical 4D Opening "V" Animation (~2.65s) before show playback
    if (st.mode === 'v_intro') {
      const elapsed = (nowMs - st.vIntroStartMs) / 1000;
      const dur = SHOW_DUR;
      const progress = Math.max(0, Math.min(1, elapsed / dur));
      st.vAnimT = progress;
      drawVievShowIntro(st.ctx, elapsed, st, REDUCED_MOTION);
      st.tex.needsUpdate = true;
      if (elapsed >= dur) {
        st.mode = 'loading';
        st.vAnimT = 0;
        st.loadingStartMs = nowMs;
        if (typeof st.onVIntroDoneCallback === 'function') {
          st.onVIntroDoneCallback(st.activeShow);
        }
      }
      return;
    }

    // Reverse Physical 4D Closing "V" Animation (~1.45s) back to VIEV + OS
    if (st.mode === 'v_outro') {
      const elapsed = (nowMs - st.vOutroStartMs) / 1000;
      const dur = REDUCED_MOTION ? 0.7 : 1.3;
      const revTimeline = Math.max(0, Math.min(1, 1 - elapsed / dur));
      st.vAnimT = revTimeline;
      drawVievShowIntro(st.ctx, revTimeline * SHOW_DUR * 0.8, st, REDUCED_MOTION);
      st.tex.needsUpdate = true;
      if (elapsed >= dur) {
        st.vAnimT = 0;
        returnToOsFromVideo(st);
      }
      return;
    }
    st.vAnimT = 0;

    st.masterFade += (st.targetFade - st.masterFade) * 0.14;
    if (st.mode === 'closing' && st.masterFade < 0.02) {
      st.masterFade = 0;
      st.mode = 'off';
      return;
    }

    const ctx = st.ctx;
    ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);

    // Pure pitch black base
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    if (st.masterFade <= 0.005) {
      st.tex.needsUpdate = true;
      return;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, st.masterFade));

    // Phase 1: VIEV + signature intro
    if (st.mode === 'booting') {
      const elapsed = (nowMs - st.bootStartMs) / 1000;
      drawVievPlusIntro(ctx, Math.min(elapsed, BOOT_DUR), st);
      ctx.restore();
      if (elapsed >= BOOT_DUR) finishBoot(st);
      st.tex.needsUpdate = true;
      return;
    }

    // Phase 2: OLED Black VIEV + TV OS with Vivid Dynamic Show Glows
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

    // Smooth slide between Home (0) and Base (1) + smooth Home vertical scroll for Hero Banner
    const tabTarget = st.activeTab === 'base' ? 1 : 0;
    st.tabSlideT += (tabTarget - st.tabSlideT) * 0.16;
    if (st.activeTab === 'home') {
      if (st.homeRowFocus === 0) st.lastHomeCardRow = 0;
      else if (st.homeRowFocus === 1) st.lastHomeCardRow = 1;
    }
    const targetHomeScrollY = st.lastHomeCardRow === 1 ? 404 : 0;
    st.homeScrollY += (targetHomeScrollY - st.homeScrollY) * 0.16;

    const HERO_H = 650;
    const hCardW = 476, hCardH = 258, hCardGap = 34, hLeftPad = 86;
    const RECENT_HEAD_Y = 598;
    const RECENT_CARD_Y = 622;
    const TREND_HEAD_Y = 998;
    const TREND_CARD_Y = 1024;

    // True Pitch-Black #000000 OLED Canvas (zero navy tint)
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    // Draw De-blocked Top Hero Banner smoothly scrolling out as user moves down to Trending
    if (st.tabSlideT < 0.98) {
      ctx.save();
      ctx.globalAlpha = (1 - st.tabSlideT) * st.masterFade;
      ctx.translate(-st.tabSlideT * 180, -st.homeScrollY);
      const heroSrc = heroCleanCanvas || (heroBannerImg.complete && heroBannerImg.naturalWidth > 0 ? heroBannerImg : null);
      if (heroSrc) {
        ctx.drawImage(heroSrc, 0, 0, SCREEN_W, 720);
      }
      // Smooth bottom fade into pure #000000 black
      const heroFade = ctx.createLinearGradient(0, HERO_H - 220, 0, HERO_H + 34);
      heroFade.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)');
      heroFade.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)');
      heroFade.addColorStop(1.0, 'rgba(0, 0, 0, 1.0)');
      ctx.fillStyle = heroFade;
      ctx.fillRect(0, HERO_H - 220, SCREEN_W, 256);
      ctx.restore();
      if (st.activeTab === 'home' && st.homeScrollY < 180) {
        st.hitRegions.push({ kind: 'hero', x: 0, y: 110, w: SCREEN_W, h: Math.max(0, HERO_H - 165 - st.homeScrollY) });
      }
    }

    // Smoothly track focused card center for subtle localized glow
    let targetGx = SCREEN_W * 0.5;
    let targetGy = SCREEN_H - 69;
    if (st.activeTab === 'home') {
      if (st.homeRowFocus === 0) {
        targetGx = hLeftPad + st.recentIdx * (hCardW + hCardGap) - st.recentScrollX + hCardW * 0.5;
        targetGy = RECENT_CARD_Y - st.homeScrollY + hCardH * 0.5;
      } else if (st.homeRowFocus === 1) {
        targetGx = hLeftPad + st.trendIdx * (hCardW + hCardGap) - st.trendScrollX + hCardW * 0.5;
        targetGy = TREND_CARD_Y - st.homeScrollY + hCardH * 0.5;
      }
    } else if (st.homeRowFocus !== 2) {
      targetGx = SCREEN_W * 0.5;
      targetGy = Math.max(200, Math.min(880, 142 + st.baseIdx * 256 - st.baseScrollY + 114));
    }
    st.glowX += (targetGx - st.glowX) * 0.16;
    st.glowY += (targetGy - st.glowY) * 0.16;

    // Circular background radial glow removed so focused glow stays strictly in the card's rectangular silhouette

    // -----------------------------------------------------------------------
    // HOME VIEW (Recently Watching + Trending This Week below Hero Banner)
    // -----------------------------------------------------------------------
    if (st.tabSlideT < 0.98) {
      ctx.save();
      ctx.globalAlpha = (1 - st.tabSlideT) * st.masterFade;
      ctx.translate(-st.tabSlideT * 180, 0);

      const recentShows = getRecentShows();
      const trendingShows = getTrendingShows();

      const rHeadY = RECENT_HEAD_Y - st.homeScrollY;
      const rCardY = RECENT_CARD_Y - st.homeScrollY;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText('Recently Watching', hLeftPad, rHeadY);

      const targetRecentScroll = Math.max(0, st.recentIdx - 2) * (hCardW + hCardGap);
      st.recentScrollX += (targetRecentScroll - st.recentScrollX) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, Math.max(96, rCardY - 46), SCREEN_W, hCardH + 150);
      ctx.clip();
      recentShows.forEach((sh, i) => {
        const cx = hLeftPad + i * (hCardW + hCardGap) - st.recentScrollX;
        if (cx + hCardW < -60 || cx > SCREEN_W + 60) return;
        const isFoc = st.activeTab === 'home' && st.homeRowFocus === 0 && st.recentIdx === i;
        const box = drawShowCard(ctx, st, sh, cx, rCardY, hCardW, hCardH, isFoc, 'recent');
        st.hitRegions.push({ kind: 'card', tab: 'home', row: 0, idx: i, show: sh, ...box });
      });
      ctx.restore();

      const tHeadY = TREND_HEAD_Y - st.homeScrollY;
      const tCardY = TREND_CARD_Y - st.homeScrollY;
      if (tHeadY < SCREEN_H - 30) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText('Trending This Week', hLeftPad, tHeadY);

        const targetTrendScroll = Math.max(0, st.trendIdx - 2) * (hCardW + hCardGap);
        st.trendScrollX += (targetTrendScroll - st.trendScrollX) * 0.18;

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, tCardY - 46, SCREEN_W, hCardH + 150);
        ctx.clip();
        trendingShows.forEach((sh, i) => {
          const cx = hLeftPad + i * (hCardW + hCardGap) - st.trendScrollX;
          if (cx + hCardW < -60 || cx > SCREEN_W + 60) return;
          const isFoc = st.activeTab === 'home' && st.homeRowFocus === 1 && st.trendIdx === i;
          const box = drawShowCard(ctx, st, sh, cx, tCardY, hCardW, hCardH, isFoc, 'trend');
          st.hitRegions.push({ kind: 'card', tab: 'home', row: 1, idx: i, show: sh, ...box });
        });
        ctx.restore();
      }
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
      const leftPad = 140;
      const listW = SCREEN_W - 280;
      const baseStartY = 142;
      const rowH = 228;
      const rowGap = 28;

      const maxScroll = Math.max(0, baseList.length * (rowH + rowGap) - rowGap - 758);
      const targetScrollY = Math.min(maxScroll, Math.max(0, st.baseIdx - 1) * (rowH + rowGap));
      st.baseScrollY += (targetScrollY - st.baseScrollY) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.rect(leftPad - 44, 120, listW + 88, 816);
      ctx.clip();

      baseList.forEach((sh, i) => {
        const ry = baseStartY + i * (rowH + rowGap) - st.baseScrollY;
        if (ry + rowH < 90 || ry > 960) return;
        const isFoc = st.activeTab === 'base' && st.homeRowFocus !== 2 && st.baseIdx === i;
        const sc = isFoc ? 1.018 : 1.0;
        const rw = listW * sc;
        const rx = leftPad - (rw - listW) / 2;
        const rh = rowH * sc;
        const c1 = sh.glow[0];

        ctx.save();
        if (isFoc) {
          ctx.shadowColor = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0.55)`;
          ctx.shadowBlur = 34;
          ctx.shadowOffsetY = 12;
        }
        roundRectPath(ctx, rx, ry, rw, rh, 16);
        ctx.fillStyle = isFoc ? 'rgba(16, 16, 18, 0.96)' : 'rgba(255, 255, 255, 0.05)';
        ctx.fill();
        ctx.strokeStyle = isFoc ? `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})` : 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = isFoc ? 3 : 1.2;
        ctx.stroke();
        ctx.restore();

        // Large 1.85:1 cinema thumbnail on the left
        const thumbH = rh - 32;
        const thumbW = Math.round(thumbH * 1.85);
        const tx = rx + 18;
        const ty = ry + 16;
        ctx.save();
        roundRectPath(ctx, tx, ty, thumbW, thumbH, 10);
        ctx.clip();
        ctx.fillStyle = '#000000';
        ctx.fillRect(tx, ty, thumbW, thumbH);
        drawThumbArtwork(ctx, sh, tx, ty, thumbW, thumbH, isFoc ? 1.0 : 0.85, 'base');
        ctx.restore();

        // Show Title + Subtitle with generous spacing from the left image
        const textX = tx + thumbW + 48;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(sh.title, textX, ry + rh * 0.37);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(`${sh.subtitle}  ·  ${sh.duration}`, textX, ry + rh * 0.65);

        // Pure Upload / Added Date & Time (no recent lastPlayed shifting)
        const stat = watchStats[sh.id];
        const plays = (stat && stat.playCount) || sh.defaultPlays || 1;
        ctx.textAlign = 'right';
        ctx.fillStyle = isFoc ? '#fde68a' : 'rgba(255, 255, 255, 0.85)';
        ctx.font = '700 22px "Courier New", monospace';
        ctx.fillText(sh.addedAt, rx + rw - 38, ry + rh * 0.39);

        ctx.fillStyle = isFoc ? `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})` : 'rgba(255, 255, 255, 0.55)';
        ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(`Uploaded · ▶ ${plays}× played`, rx + rw - 38, ry + rh * 0.65);

        st.hitRegions.push({ kind: 'card', tab: 'base', row: 0, idx: i, show: sh, x: rx, y: ry, w: rw, h: rh });
      });

      ctx.restore();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // SPECIAL SERIES SHOWCASE PAGE (e.g. Did Great, Do Again — Chapters Hub)
    // -----------------------------------------------------------------------
    const seriesTarget = st.openSeriesId ? 1 : 0;
    st.seriesSlideT += (seriesTarget - st.seriesSlideT) * 0.16;
    const seriesShow = getOpenSeries(st) || BASE_CATALOG.find(s => s.id === 'did_great_do_again');
    if (st.seriesSlideT > 0.02 && seriesShow) {
      if (st.seriesSlideT > 0.35) {
        st.hitRegions = [];
      }
      ctx.save();
      ctx.globalAlpha = st.seriesSlideT * st.masterFade;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      ctx.translate((1 - st.seriesSlideT) * 140, 0);

      // Top Car-Headlights Hero Showcase Backdrop
      const sHeroSrc = heroCleanCanvas || (heroBannerImg.complete && heroBannerImg.naturalWidth > 0 ? heroBannerImg : null);
      if (sHeroSrc) {
        const sHeroH = 540;
        const bw = sHeroSrc.width || sHeroSrc.naturalWidth || 2000;
        const bh = sHeroSrc.height || sHeroSrc.naturalHeight || 750;
        const drawH = Math.min(sHeroH, SCREEN_W * (bh / bw));
        ctx.drawImage(sHeroSrc, 0, 0, bw, bh, 0, 34, SCREEN_W, drawH);
      }

      // Smooth Pitch-Black Gradient Fade under Hero Artwork
      const sHeroFade = ctx.createLinearGradient(0, 310, 0, 560);
      sHeroFade.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)');
      sHeroFade.addColorStop(0.55, 'rgba(0, 0, 0, 0.75)');
      sHeroFade.addColorStop(1.0, 'rgba(0, 0, 0, 1.0)');
      ctx.fillStyle = sHeroFade;
      ctx.fillRect(0, 310, SCREEN_W, 250);

      // Back to Base Glass Pill placed cleanly at top-left (where clock used to be)
      const backX = 86, backY = 44, backW = 196, backH = 46;
      const isBackFoc = st.seriesFocus === 'back';
      ctx.save();
      if (isBackFoc) {
        ctx.shadowColor = 'rgba(255, 210, 140, 0.55)';
        ctx.shadowBlur = 22;
      }
      roundRectPath(ctx, backX, backY, backW, backH, backH / 2);
      ctx.fillStyle = isBackFoc ? 'rgba(255, 210, 140, 0.24)' : 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
      ctx.strokeStyle = isBackFoc ? '#fde68a' : 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = isBackFoc ? 2.4 : 1.2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('←  Back to Base', backX + backW * 0.5, backY + backH * 0.5 + 1);
      ctx.restore();
      st.hitRegions.push({ kind: 'series_back', x: backX, y: backY, w: backW, h: backH });

      // Season Selector Option Pill (currently Season 1)
      const seaX = 140, seaY = 492, seaW = 216, seaH = 54;
      const isSeaFoc = st.seriesFocus === 'season' || st.seasonMenuOpen;
      ctx.save();
      if (isSeaFoc) {
        ctx.shadowColor = 'rgba(255, 200, 120, 0.45)';
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 6;
      }
      roundRectPath(ctx, seaX, seaY, seaW, seaH, 27);
      const seaGrad = ctx.createLinearGradient(seaX, seaY, seaX, seaY + seaH);
      seaGrad.addColorStop(0.0, isSeaFoc ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.14)');
      seaGrad.addColorStop(1.0, isSeaFoc ? 'rgba(255, 255, 255, 0.11)' : 'rgba(255, 255, 255, 0.06)');
      ctx.fillStyle = seaGrad;
      ctx.fill();
      ctx.strokeStyle = isSeaFoc ? '#fde68a' : 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = isSeaFoc ? 2.2 : 1.3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 21px ${DISPLAY_FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Season ${st.seriesSeason || 1}   ▾`, seaX + seaW * 0.5, seaY + seaH * 0.5 + 1);
      ctx.restore();
      st.hitRegions.push({ kind: 'series_season', x: seaX, y: seaY, w: seaW, h: seaH });

      // Optional Season Dropdown Menu when toggled open
      if (st.seasonMenuOpen) {
        const seasonsList = Array.isArray(seriesShow.seasons) && seriesShow.seasons.length ? seriesShow.seasons : [1];
        const optH = 48;
        const menuY = seaY + seaH + 10;
        const menuH = seasonsList.length * optH + 12;
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
        ctx.shadowBlur = 24;
        roundRectPath(ctx, seaX, menuY, seaW, menuH, 18);
        ctx.fillStyle = 'rgba(18, 18, 22, 0.96)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        seasonsList.forEach((sNum, sIdx) => {
          const oy = menuY + 6 + sIdx * optH;
          const active = (st.seriesSeason || 1) === sNum;
          ctx.fillStyle = active ? '#fde68a' : '#ffffff';
          ctx.font = `600 19px ${DISPLAY_FONT_FAMILY}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(active ? `✓   Season ${sNum}` : `     Season ${sNum}`, seaX + 22, oy + optH * 0.5);
          st.hitRegions.push({ kind: 'series_season_opt', season: sNum, x: seaX, y: oy, w: seaW, h: optH });
        });
        ctx.restore();
      }

      // Vertical Episode Cards Stack (spacious gap below Season option, clean minimal details)
      const eps = Array.isArray(seriesShow.episodes) ? seriesShow.episodes : [];
      const sLeftPad = 140;
      const sListW = SCREEN_W - 280;
      const sStartY = 648;
      const sRowH = 228;
      const sRowGap = 28;
      const sMaxScroll = Math.max(0, eps.length * (sRowH + sRowGap) - sRowGap - 380);
      const sTargetScroll = Math.min(sMaxScroll, Math.max(0, st.seriesEpIdx) * (sRowH + sRowGap));
      st.seriesScrollY += (sTargetScroll - st.seriesScrollY) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.rect(sLeftPad - 44, 624, sListW + 88, SCREEN_H - 644);
      ctx.clip();

      eps.forEach((ep, idx) => {
        const ry = sStartY + idx * (sRowH + sRowGap) - st.seriesScrollY;
        if (ry + sRowH < 600 || ry > SCREEN_H + 40) return;
        const isEpFoc = st.seriesFocus === 'ep' && st.seriesEpIdx === idx;
        const sc = isEpFoc ? 1.018 : 1.0;
        const rw = sListW * sc;
        const rx = sLeftPad - (rw - sListW) / 2;
        const rh = sRowH * sc;

        ctx.save();
        if (isEpFoc) {
          ctx.shadowColor = 'rgba(255, 210, 140, 0.55)';
          ctx.shadowBlur = 34;
          ctx.shadowOffsetY = 12;
        }
        roundRectPath(ctx, rx, ry, rw, rh, 16);
        ctx.fillStyle = isEpFoc ? 'rgba(16, 16, 18, 0.96)' : 'rgba(255, 255, 255, 0.05)';
        ctx.fill();
        ctx.strokeStyle = isEpFoc ? '#fde68a' : 'rgba(255, 255, 255, 0.10)';
        ctx.lineWidth = isEpFoc ? 3 : 1.2;
        ctx.stroke();
        ctx.restore();

        // Large 1.85:1 Left Episode Thumbnail
        const thumbH = rh - 32;
        const thumbW = Math.round(thumbH * 1.85);
        const tx = rx + 18;
        const ty = ry + 16;
        ctx.save();
        roundRectPath(ctx, tx, ty, thumbW, thumbH, 10);
        ctx.clip();
        ctx.fillStyle = '#000000';
        ctx.fillRect(tx, ty, thumbW, thumbH);
        const epImg = ep.thumb ? episodeThumbCache[ep.id] : null;
        if (epImg && epImg.complete && epImg.naturalWidth > 0) {
          const swO = epImg.naturalWidth, shO = epImg.naturalHeight;
          const imgA = swO / shO, boxA = thumbW / thumbH;
          let sx = 0, sy = 0, sw = swO, sh = shO;
          if (imgA > boxA) { sw = shO * boxA; sx = (swO - sw) / 2; }
          else { sh = swO / boxA; sy = (shO - sh) / 2; }
          ctx.globalAlpha = isEpFoc ? 1.0 : 0.88;
          ctx.drawImage(epImg, sx, sy, sw, sh, tx, ty, thumbW, thumbH);
          ctx.globalAlpha = 1.0;
        }
        ctx.restore();

        // Episode Title + Clean Duration Only (`3min 2sec`)
        const textX = tx + thumbW + 48;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(ep.title, textX, ry + rh * 0.37);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
        ctx.fillText(ep.duration || '', textX, ry + rh * 0.65);

        // Large Medium-Bold "ep1" on Right Side
        ctx.textAlign = 'right';
        ctx.fillStyle = isEpFoc ? '#fde68a' : 'rgba(255, 255, 255, 0.72)';
        ctx.font = `600 58px ${DISPLAY_FONT_FAMILY}`;
        ctx.fillText(ep.epBadge || `ep${idx + 1}`, rx + rw - 44, ry + rh * 0.50);

        st.hitRegions.push({ kind: 'series_ep', epIdx: idx, ep, show: seriesShow, x: rx, y: ry, w: rw, h: rh });
      });

      ctx.restore();
      ctx.restore();
    }

    // Floating Top Header ("VIEV +" top-right + Date/Time top-left) hidden cleanly on Series Page
    if (st.seriesSlideT < 0.98) {
      ctx.save();
      ctx.globalAlpha = (1 - st.seriesSlideT) * st.masterFade;
      const topScrim = ctx.createLinearGradient(0, 0, 0, 128);
      topScrim.addColorStop(0.0, 'rgba(0, 0, 0, 0.72)');
      topScrim.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, SCREEN_W, 128);

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 50px ${DISPLAY_FONT_FAMILY}`;
      ctx.fillText('V I E V', SCREEN_W - 118, 66);
      ctx.save();
      ctx.shadowColor = `rgba(${r1}, ${g1}, ${b1}, 0.95)`;
      ctx.shadowBlur = 18;
      ctx.fillStyle = `rgb(${r1}, ${g1}, ${b1})`;
      ctx.font = `600 54px ${DISPLAY_FONT_FAMILY}`;
      ctx.fillText('+', SCREEN_W - 72, 65);
      ctx.restore();

      const nowDate = new Date();
      const clockStr = formatWatchedDate(nowDate.getTime());
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText(clockStr, 86, 66);
      ctx.restore();
    }

    // Subtle bottom fade vignette behind Home | Base capsule
    const botScrim = ctx.createLinearGradient(0, SCREEN_H - 145, 0, SCREEN_H);
    botScrim.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)');
    botScrim.addColorStop(0.75, 'rgba(0, 0, 0, 0.85)');
    botScrim.addColorStop(1.0, 'rgba(0, 0, 0, 1.0)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, SCREEN_H - 145, SCREEN_W, 145);

    // -----------------------------------------------------------------------
    // Bottom Sliding Navigation Capsule — Apple Liquid Glass (Home | Base)
    // -----------------------------------------------------------------------
    if (st.seriesSlideT < 0.98) {
      ctx.save();
      ctx.globalAlpha = (1 - st.seriesSlideT) * st.masterFade;
      const navW = 316;
      const navH = 66;
      const navX = (SCREEN_W - navW) / 2;
      const navY = SCREEN_H - 102;
      const halfW = navW / 2;

      // 1. Ambient Elevation Shadow + Subtle Translucent Frosted Base
      ctx.save();
      ctx.shadowColor = st.homeRowFocus === 2 ? `rgba(${r1}, ${g1}, ${b1}, 0.34)` : 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = st.homeRowFocus === 2 ? 28 : 22;
      ctx.shadowOffsetY = 10;
      roundRectPath(ctx, navX, navY, navW, navH, navH / 2);
      const outerGlassGrad = ctx.createLinearGradient(navX, navY, navX, navY + navH);
      outerGlassGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.14)');
      outerGlassGrad.addColorStop(0.45, 'rgba(22, 24, 30, 0.52)');
      outerGlassGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.08)');
      ctx.fillStyle = outerGlassGrad;
      ctx.fill();
      ctx.restore();

      // 2. Curved Upper Specular Sheen inside Outer Glass Capsule
      ctx.save();
      roundRectPath(ctx, navX + 1, navY + 1, navW - 2, navH - 2, (navH - 2) / 2);
      ctx.clip();
      const outerDome = ctx.createLinearGradient(navX, navY, navX, navY + navH * 0.55);
      outerDome.addColorStop(0.0, 'rgba(255, 255, 255, 0.16)');
      outerDome.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = outerDome;
      ctx.fillRect(navX, navY, navW, navH * 0.55);
      ctx.restore();

      // 3. Outer Glass Caustic Edge Rim
      ctx.save();
      roundRectPath(ctx, navX, navY, navW, navH, navH / 2);
      const outerRimGrad = ctx.createLinearGradient(navX, navY, navX + navW, navY + navH);
      if (st.homeRowFocus === 2) {
        outerRimGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)');
        outerRimGrad.addColorStop(0.5, `rgba(${r1}, ${g1}, ${b1}, 0.85)`);
        outerRimGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.55)');
        ctx.lineWidth = 2.4;
      } else {
        outerRimGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.44)');
        outerRimGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.10)');
        outerRimGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.28)');
        ctx.lineWidth = 1.5;
      }
      ctx.strokeStyle = outerRimGrad;
      ctx.stroke();
      ctx.restore();

      // 4. Sliding Liquid Glass Lens Pill (translucent refracted droplet + top specular crescent)
      const stretch = Math.sin(Math.max(0, Math.min(1, st.tabSlideT)) * Math.PI) * 18;
      const basePillW = halfW - 6;
      const pillW = basePillW + stretch;
      const pillH = navH - 10;
      const pillR = pillH / 2;
      const slideX = navX + 5 + st.tabSlideT * (halfW - 4) - stretch * 0.5;
      const pillY = navY + 5;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      roundRectPath(ctx, slideX, pillY, pillW, pillH, pillR);
      const lensGrad = ctx.createLinearGradient(slideX, pillY, slideX, pillY + pillH);
      lensGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.30)');
      lensGrad.addColorStop(0.52, `rgba(${Math.round(215 + r1 * 0.15)}, ${Math.round(220 + g1 * 0.12)}, ${Math.round(230 + b1 * 0.10)}, 0.14)`);
      lensGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.22)');
      ctx.fillStyle = lensGrad;
      ctx.fill();
      ctx.restore();

      // Glossy Liquid Top Arc Highlight inside the Sliding Glass Lens
      ctx.save();
      roundRectPath(ctx, slideX + 2, pillY + 2, pillW - 4, pillH - 4, pillR - 2);
      ctx.clip();
      const lensArc = ctx.createLinearGradient(slideX, pillY, slideX, pillY + pillH * 0.52);
      lensArc.addColorStop(0.0, 'rgba(255, 255, 255, 0.42)');
      lensArc.addColorStop(0.65, 'rgba(255, 255, 255, 0.06)');
      lensArc.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = lensArc;
      ctx.fillRect(slideX, pillY, pillW, pillH * 0.52);
      ctx.restore();

      // Crisp Crystal Bevel Rim around Sliding Lens
      ctx.save();
      roundRectPath(ctx, slideX, pillY, pillW, pillH, pillR);
      const lensRim = ctx.createLinearGradient(slideX, pillY, slideX, pillY + pillH);
      lensRim.addColorStop(0.0, 'rgba(255, 255, 255, 0.78)');
      lensRim.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
      lensRim.addColorStop(1.0, 'rgba(255, 255, 255, 0.46)');
      ctx.strokeStyle = lensRim;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Crisp Labels over Liquid Glass
      ctx.save();
      ctx.font = `600 23px ${DISPLAY_FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = st.tabSlideT < 0.5 ? '#ffffff' : 'rgba(255, 255, 255, 0.56)';
      ctx.fillText('Home', navX + halfW * 0.5, navY + navH / 2 + 1);

      ctx.fillStyle = st.tabSlideT >= 0.5 ? '#ffffff' : 'rgba(255, 255, 255, 0.56)';
      ctx.fillText('Base', navX + halfW * 1.5, navY + navH / 2 + 1);
      ctx.restore();

      if (!st.openSeriesId) {
        st.hitRegions.push({ kind: 'tab', tab: 'home', x: navX, y: navY, w: halfW, h: navH });
        st.hitRegions.push({ kind: 'tab', tab: 'base', x: navX + halfW, y: navY, w: halfW, h: navH });
      }
      ctx.restore();
    }
    if (!st.openSeriesId) {
      st.hitRegions.push({ kind: 'power', x: SCREEN_W - 260, y: 24, w: 210, h: 78 });
    }

    // If a show is currently buffering before first decoded frame, draw sleek loading bar overlay
    if (st.mode === 'loading' && st.activeShow) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.006);
      const shC = st.activeShow.glow[0] || [255, 255, 255];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText(`Starting ${st.activeShow.title}...`, SCREEN_W / 2, SCREEN_H / 2 - 22);
      ctx.fillStyle = `rgba(${shC[0]}, ${shC[1]}, ${shC[2]}, ${0.55 + 0.4 * pulse})`;
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
      ctx.fillText(`${st.activeShow.subtitle} · Press ESC to return`, SCREEN_W / 2, SCREEN_H / 2 + 28);
    }

    ctx.restore();
    st.tex.needsUpdate = true;
  }

  window.vievCinemaTvOs = {
    createHallOsState,
    powerOn,
    powerOff,
    returnToOsFromVideo,
    startShowOutro,
    handleNavKey,
    handleCanvasClick,
    renderFrame,
    getCatalog: () => BASE_CATALOG,
    recordShowPlay
  };
})();
