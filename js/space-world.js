/* =========================================================
   SPACE 3D WORLD: ULTRA-PREMIUM LUXURY MALL LANE
   Open Walkable Boutiques • Low-Opacity Analog Joystick
   Built with Three.js • VisionOS Aesthetics
   ========================================================= */

(function () {
  'use strict';

  let container = null;
  let stageElement = null;
  let canvasWrap = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let animFrameId = null;
  let isRunning = false;

  // First-Person Camera State
  const cameraY = 1.7; // Human standing eye level
  let targetYaw = 0;
  let targetPitch = 0;
  let currentYaw = 0;
  let currentPitch = 0;

  // Movement & Joystick State
  const joystickVector = { x: 0, y: 0 };
  let isJoystickActive = false;
  let joystickTouchId = null;
  let joystickCenter = { x: 0, y: 0 };
  const JOYSTICK_MAX_RADIUS = 36;
  let walkStepTime = 0;
  const isMobileDevice = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (('ontouchstart' in window || navigator.maxTouchPoints > 0) && Math.min(window.innerWidth, window.innerHeight) <= 950);
  const WALK_SPEED = isMobileDevice ? 0.175 : 0.24; // Crisp brisk speed directly on W/A/S/D with zero Shift needed
  let lastMovePerfMs = performance.now();

  // Keyboard Movement State (Desktop / Laptop)
  const keysPressed = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false
  };

  // Touch Look-Around State
  let isDraggingLook = false;
  const SENSITIVITY_STORAGE_KEY = 'viev_space_look_sensitivity';
  let lookSensitivity = 1.6; // Increased default mobile touch sensitivity
  try {
    const savedSens = parseFloat(localStorage.getItem(SENSITIVITY_STORAGE_KEY));
    if (isFinite(savedSens) && savedSens >= 0.5 && savedSens <= 3.0) {
      lookSensitivity = savedSens;
    }
  } catch (_) { }

  // First Shop Interactive OLED TV Audio Player & Dim-Yellow Mood Lighting State
  const firstShopAudioState = {
    audio: null,
    audioCtx: null,
    analyser: null,
    freqData: null,
    isPlaying: false,
    ledCanvas: null,
    ledCtx: null,
    ledTex: null,
    normalLight: null,
    dimYellowLight: null,
    shop0Mats: null,
    tvPos: { x: -13.9, z: -3.0 },
    lightFadeCurrent: 0,
    lightFadeTarget: 0,
    lastDrawTime: 0,
    btnBound: false
  };

  // Corridor Wall OLED LEDs Shared Looping Video & Proximity Audio State
  const corridorVideoState = {
    video: null,
    tex: null,
    tvZList: [],
    tvX: 5.91,
    unlocked: false
  };

  // Shop 2 Back-Wall OLED LED Video & Proximity Audio State
  const shop2VideoState = {
    video: null,
    tex: null,
    posterTex: null,
    mat: null,
    tvPos: { x: -13.9, z: -21.0 },
    isPlaying: false
  };

  // Shop 3 (LED3) Back-Wall OLED LED Video & Proximity Audio State
  const shop3VideoState = {
    video: null,
    tex: null,
    posterTex: null,
    mat: null,
    tvPos: { x: -13.9, z: -39.0 },
    isPlaying: false
  };

  // Per-Shop Smooth Lighting Fade State (Shops 0, 1, 2)
  const shopLightingStates = {
    0: { mats: null, normalLight: null, dimYellowLight: null, fadeCur: 0, fadeTarget: 0 },
    1: { mats: null, normalLight: null, dimYellowLight: null, fadeCur: 0, fadeTarget: 0 },
    2: { mats: null, normalLight: null, dimYellowLight: null, fadeCur: 0, fadeTarget: 0 }
  };

  // Far-End Premium Wood Wall Automatic Single Door State
  const cinemaDoorState = {
    doorGroup: null,
    doorX: 0.8,
    doorZ: -76.0,
    openProgress: 0,
    targetProgress: 0
  };
  // Left Corridor-Tail Wood Wall Automatic Glass Double Door State
  const leftRoomDoorState = {
    frontLeaf: null,
    backLeaf: null,
    doorX: -6.0,
    doorZ: -71.0,
    openProgress: 0,
    targetProgress: 0
  };
  const gate2State = {
    doorGroup: null,
    doorX: 6.0,
    doorZ: -72.8,
    openProgress: 0,
    targetProgress: 0
  };
  const cinemaSeatColliders = [];
  const cinemaSeats = [];
  const cinemaHalls = [];
  function hallLocalToWorld(hall, lx, lz) {
    const cosR = Math.cos(hall.rotY);
    const sinR = Math.sin(hall.rotY);
    return {
      x: hall.originX + lx * cosR + lz * sinR,
      z: hall.originZ - lx * sinR + lz * cosR
    };
  }
  function worldToHallLocal(hall, wx, wz) {
    const dx = wx - hall.originX;
    const dz = wz - hall.originZ;
    const cosR = Math.cos(hall.rotY);
    const sinR = Math.sin(hall.rotY);
    return {
      lx: dx * cosR - dz * sinR,
      lz: dx * sinR + dz * cosR
    };
  }
  const seatedState = { active: false, seat: null };
  let lastSeatBarKey = '';
  const DEFAULT_CINEMA_VIDEO_SRC = 'video/WhatsApp%20Video%202026-12-15%20at%203.29.08%20AM.mp4';
  function createCinemaScreenXState() {
    return {
      video: null,
      tex: null,
      mainMesh: null,
      leftWing: null,
      rightWing: null,
      idleMat: null,
      wingIdleMat: null,
      bassLevel: 0,
      bassPulse: 0,
      videoMainMat: null,
      videoLeftWingMat: null,
      videoRightWingMat: null,
      videoWingMat: null,
      preShowCtx: null,
      preShowTex: null,
      preShowMat: null,
      preShowDoneSlots: null,
      preShowStartMs: 0,
      activeSlotKey: null,
      activeShowId: null,
      completedSlots: null,
      adsList: null,
      isPlaying: false,
      bumperActive: false,
      bumperStartMs: 0,
      adIndex: -1,
      adsDone: false,
      featureSrc: DEFAULT_CINEMA_VIDEO_SRC,
      inIntermission: false,
      intermissionDone: false,
      intermissionStartMs: 0,
      screenXEnabled: true,
      fxEnabled: true,
      fx4D: null,
      screenBounceLight: null,
      dimCur: 0,
      lights: [],
      hallBleedLights: [],
      coveMat: null,
      downlightMat: null,
      stepLedMat: null,
      ceilPanelMat: null,
      seatArmLedMat: null,
      projGlassMat: null,
      globalAmbient: null,
      globalDir: null,
      audioEngine: null,
      tvOs: null,
      screenWorldPos: { x: -8.8, y: 13.0, z: -104.8 }
    };
  }
  const cinemaScreenXState = createCinemaScreenXState();
  const cinema2ScreenXState = createCinemaScreenXState();
  let lookTouchId = null;
  let prevPointerX = 0;
  let prevPointerY = 0;

  // Mall Dimensions
  const MALL_WIDTH = 12;
  const MALL_HEIGHT = 6.4;
  const MALL_LENGTH = 84;
  const SHOP_DEPTH = 8; // Depth inside open shops (extends from x = -6 to x = -14)

  /**
   * Procedural High-Gloss Nero Marquina & Gold Marble Floor Texture
   * Deep charcoal-black marble with delicate gold/white veins & grid inlays
   */
  function createNeroMarquinaMarbleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0a0c12';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1200; i++) {
      const s = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.18)';
      ctx.fillStyle = s;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(230, 195, 120, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 90);
    ctx.bezierCurveTo(140, 60, 290, 210, 512, 170);
    ctx.moveTo(40, 410);
    ctx.bezierCurveTo(210, 290, 360, 460, 512, 360);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 0);
    ctx.bezierCurveTo(130, 190, 220, 140, 320, 512);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, 512, 512);
    ctx.strokeRect(0, 0, 256, 256);
    ctx.strokeRect(256, 0, 256, 256);
    ctx.strokeRect(0, 256, 256, 256);
    ctx.strokeRect(256, 256, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 18);
    return texture;
  }

  /**
   * Procedural Polished White Calacatta Marble Apron Texture
   * Bright white marble with soft grey & warm gold veins outside boutique fronts
   */
  function createCalacattaWhiteMarbleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#f2f4f8');
    grad.addColorStop(0.5, '#f8f9fb');
    grad.addColorStop(1, '#edf0f5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(180,188,200,0.08)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(120, 130, 145, 0.22)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.bezierCurveTo(160, 100, 325, 300, 512, 250);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.18)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.bezierCurveTo(200, 225, 350, 175, 450, 512);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, 512, 512);
    ctx.strokeRect(0, 0, 256, 256);
    ctx.strokeRect(256, 256, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 18);
    return texture;
  }

  /**
   * Procedural Warm Parquet Wood Floor for Inside Boutiques
   */
  function createBoutiqueInteriorFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Warm French oak chevron parquet
    ctx.fillStyle = '#261b14';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 32) {
      const shade = 35 + ((y % 64 === 0) ? 10 : 0);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade}, ${shade - 6})`;
      ctx.fillRect(0, y, 512, 30);
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 5);
    return texture;
  }

  /**
   * Procedural Boutique Interior Back Display Wall
   */
  function createBoutiqueBackWallTexture(brandName) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Rich architectural backdrop
    ctx.fillStyle = '#14161f';
    ctx.fillRect(0, 0, 1024, 512);

    // Warm golden illuminated display arch with cove lighting
    const archGrad = ctx.createRadialGradient(512, 280, 40, 512, 280, 440);
    archGrad.addColorStop(0, 'rgba(255, 235, 180, 0.45)');
    archGrad.addColorStop(0.5, 'rgba(212, 175, 55, 0.22)');
    archGrad.addColorStop(1, 'rgba(20, 22, 31, 0.95)');
    ctx.fillStyle = archGrad;
    ctx.fillRect(50, 50, 924, 440);

    // Luxury display shelving
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(50, 50, 924, 440);
    ctx.strokeRect(160, 200, 704, 180);

    // Illuminated brand logo on back wall
    ctx.fillStyle = '#ffd778';
    ctx.shadowColor = '#d4af37';
    ctx.shadowBlur = 14;
    ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(brandName, 512, 130);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  /**
   * Procedural Entrance Fascia Header Band (Above open entrance)
   */
  function createBoutiqueHeaderTexture(brandName) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Dark architectural facade
    ctx.fillStyle = '#11131a';
    ctx.fillRect(0, 0, 1024, 256);

    // Champagne brass border
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 1000, 232);

    // Brand name illuminated in warm gold / white
    ctx.fillStyle = '#fff4db';
    ctx.shadowColor = '#ffd27d';
    ctx.shadowBlur = 16;
    ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brandName, 512, 128);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  /**
   * Procedural Coffered Ceiling with Linear Warm LED Coves
   */
  function createArchitecturalCeilingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#11131a';
    ctx.fillRect(0, 0, 1024, 1024);

    // Left cove slot
    const gradL = ctx.createLinearGradient(80, 0, 160, 0);
    gradL.addColorStop(0, 'rgba(255, 220, 140, 0)');
    gradL.addColorStop(0.5, 'rgba(255, 235, 180, 1)');
    gradL.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = gradL;
    ctx.fillRect(80, 0, 80, 1024);

    // Right cove slot
    const gradR = ctx.createLinearGradient(1024 - 160, 0, 1024 - 80, 0);
    gradR.addColorStop(0, 'rgba(255, 220, 140, 0)');
    gradR.addColorStop(0.5, 'rgba(255, 235, 180, 1)');
    gradR.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = gradR;
    ctx.fillRect(1024 - 160, 0, 80, 1024);

    // Center skylight slot
    const gradC = ctx.createLinearGradient(460, 0, 564, 0);
    gradC.addColorStop(0, 'rgba(255, 210, 120, 0.1)');
    gradC.addColorStop(0.5, 'rgba(255, 245, 215, 0.95)');
    gradC.addColorStop(1, 'rgba(255, 210, 120, 0.1)');
    ctx.fillStyle = gradC;
    ctx.fillRect(460, 0, 104, 1024);

    // Embedded circular downlight spotlights
    ctx.fillStyle = '#fff4db';
    ctx.shadowColor = '#ffd27d';
    ctx.shadowBlur = 18;
    for (let y = 128; y < 1024; y += 256) {
      ctx.beginPath();
      ctx.arc(320, y, 16, 0, Math.PI * 2);
      ctx.arc(704, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 14);
    return texture;
  }

  /**
   * Procedural Far End Architectural Feature Wall Texture
   * "VIEV - Explore More" with Ambient Halo Backlight
   */
  function createFarEndFeatureTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Deep matte anthracite architectural feature panel
    ctx.fillStyle = '#0a0c12';
    ctx.fillRect(0, 0, 1024, 512);

    // Warm architectural perimeter halo illumination
    const glowGrad = ctx.createRadialGradient(512, 230, 60, 512, 230, 480);
    glowGrad.addColorStop(0, 'rgba(255, 235, 190, 0.32)');
    glowGrad.addColorStop(0.5, 'rgba(212, 175, 55, 0.14)');
    glowGrad.addColorStop(1, 'rgba(10, 12, 18, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Architectural vertical slat dividers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let x = 128; x < 1024; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, 492);
      ctx.stroke();
    }

    // Outer subtle gold frame
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 944, 432);

    // Illuminated "VIEV" Signature Branding
    ctx.fillStyle = '#fff4db';
    ctx.shadowColor = '#ffd27d';
    ctx.shadowBlur = 24;
    ctx.font = 'bold 84px -apple-system, BlinkMacSystemFont, "Playfair Display", "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V I E V', 512, 210);

    // "Explore More" Subtitle
    ctx.shadowBlur = 8;
    ctx.font = '500 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255, 235, 190, 0.85)';
    ctx.fillText('E X P L O R E   M O R E', 512, 280);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  // High-Resolution Photorealistic Planter Texture from User's PNG
  let planterTexture = null;
  function getPlanterTexture() {
    if (!planterTexture) {
      planterTexture = new THREE.TextureLoader().load('assets/luxury_planter.png');
      planterTexture.encoding = THREE.sRGBEncoding;
    }
    return planterTexture;
  }

  /**
   * Photorealistic Luxury Square White Planter with Lush Green Tree
   * Built from user's provided PNG asset with natural floor grounding & multi-angle cross-planes
   */
  function createLuxuryPlanter(x, z) {
    const planterGroup = new THREE.Group();

    // 1. Subtle Circular Ambient Contact Shadow on Floor
    const shadowGeo = new THREE.CircleGeometry(0.55, 18);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.35
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.005;
    planterGroup.add(shadow);

    // 2. High-Res Photorealistic Tree & Pot using User's PNG on Cross-Planes
    const foliageTex = getPlanterTexture();
    const foliageMat = new THREE.MeshStandardMaterial({
      map: foliageTex,
      transparent: true,
      alphaTest: 0.18,
      roughness: 0.65,
      metalness: 0.04,
      side: THREE.DoubleSide
    });

    const planeH = 2.1;
    const planeW = 1.74; // Matches 848x1024 aspect ratio
    const planeGeo = new THREE.PlaneGeometry(planeW, planeH);

    // Plane 1 (Facing Z)
    const m1 = new THREE.Mesh(planeGeo, foliageMat);
    m1.position.y = planeH / 2;
    planterGroup.add(m1);

    // Plane 2 (Facing X - 90 deg rotation for full 3D volumetric depth)
    const m2 = new THREE.Mesh(planeGeo, foliageMat);
    m2.rotation.y = Math.PI / 2;
    m2.position.y = planeH / 2;
    planterGroup.add(m2);

    // Plane 3 & 4 (Diagonals for full lush 3D foliage density)
    const m3 = new THREE.Mesh(planeGeo, foliageMat);
    m3.rotation.y = Math.PI / 4;
    m3.position.y = planeH / 2;
    planterGroup.add(m3);

    const m4 = new THREE.Mesh(planeGeo, foliageMat);
    m4.rotation.y = -Math.PI / 4;
    m4.position.y = planeH / 2;
    planterGroup.add(m4);

    planterGroup.position.set(x, 0, z);
    return planterGroup;
  }

  /**
   * Procedural Premium White Gallery Wall Texture with Continuous Quote
   * "WE WILL DEFINETLY GET EACH OTHER" in Deep Solid Jet-Black Typography
   * with Fluted Architectural Paneling & Floating Backlit Lightbox Displays
   */
  function createWhiteWallWithTextTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
    bgGrad.addColorStop(0, '#e8dcc6');
    bgGrad.addColorStop(0.12, '#f3e9d6');
    bgGrad.addColorStop(0.88, '#f3e9d6');
    bgGrad.addColorStop(1, '#e2d4ba');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 2048, 256);

    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,105,80,0.04)';
      ctx.fillRect(Math.random() * 2048, Math.random() * 256, 2, 2);
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.035)';
    ctx.lineWidth = 1;
    for (let x = 16; x < 2048; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 7);
      ctx.lineTo(x, 249);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 1.5;
    for (let x = 512; x < 2048; x += 512) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255, 235, 180, 0.45)';
    ctx.fillRect(0, 0, 2048, 5);
    ctx.fillStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.fillRect(0, 251, 2048, 5);

    ctx.font = '900 40px -apple-system, BlinkMacSystemFont, "Montserrat", "Cinzel", "Arial Black", "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const words = [
      { text: 'W E', x: 190 },
      { text: 'W I L L', x: 490 },
      { text: 'D E F I N E T L Y', x: 940 },
      { text: 'G E T', x: 1350 },
      { text: 'E A C H', x: 1670 },
      { text: 'O T H E R', x: 1925 }
    ];

    const eyeLevelY = 175;

    words.forEach(w => {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 0.5;
      ctx.shadowOffsetY = 1;

      ctx.fillStyle = '#050608';
      ctx.strokeStyle = '#050608';
      ctx.lineWidth = 2.5;
      ctx.strokeText(w.text, w.x, eyeLevelY);
      ctx.fillText(w.text, w.x, eyeLevelY);
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  /**
   * Build the 3D Mall Corridor Scene with Walkable Open Boutiques
   * Upgraded to Match Modern Architectural Luxury Promenade
   */
  function buildMallCorridor() {
    const halfW = MALL_WIDTH / 2; // 6 meters
    const halfH = MALL_HEIGHT / 2;
    const textureLoader = new THREE.TextureLoader();

    function setupTexture(tex) {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 16;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      return tex;
    }

    // 1. DUAL-TONE LUXURY MARBLE FLOOR (Honed finish with minimal, silky reflection)
    // A) Central & Right Walking Lane: Honed Nero Marquina Marble (Subtle, refined reflection)
    const darkFloorWidth = 8.8;
    const darkFloorGeo = new THREE.PlaneGeometry(darkFloorWidth, MALL_LENGTH);
    darkFloorGeo.rotateX(-Math.PI / 2);
    const darkFloorMat = new THREE.MeshStandardMaterial({
      map: createNeroMarquinaMarbleTexture(),
      roughness: 0.38,
      metalness: 0.08,
      side: THREE.DoubleSide
    });
    const darkFloor = new THREE.Mesh(darkFloorGeo, darkFloorMat);
    darkFloor.position.set(halfW - darkFloorWidth / 2, 0, -MALL_LENGTH / 2 + 8);
    scene.add(darkFloor);

    // B) Left Storefront Apron: Warm Cream Marble Apron
    const whiteFloorWidth = 3.2;
    const whiteFloorGeo = new THREE.PlaneGeometry(whiteFloorWidth, MALL_LENGTH);
    whiteFloorGeo.rotateX(-Math.PI / 2);
    const whiteFloorMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead8,
      map: createCalacattaWhiteMarbleTexture(),
      roughness: 0.40,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    const whiteFloor = new THREE.Mesh(whiteFloorGeo, whiteFloorMat);
    whiteFloor.position.set(-halfW + whiteFloorWidth / 2, 0.001, -MALL_LENGTH / 2 + 8);
    scene.add(whiteFloor);

    // C) Continuous Illuminated Brass Inlay Transition Strip (Separating White & Dark Floors)
    const brassStripGeo = new THREE.PlaneGeometry(0.14, MALL_LENGTH);
    brassStripGeo.rotateX(-Math.PI / 2);
    const brassStripMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.25,
      metalness: 0.85,
      emissive: new THREE.Color(0xc89d30),
      emissiveIntensity: 0.25
    });
    const brassStrip = new THREE.Mesh(brassStripGeo, brassStripMat);
    brassStrip.position.set(-halfW + whiteFloorWidth, 0.003, -MALL_LENGTH / 2 + 8);
    scene.add(brassStrip);

    // 2. Upgraded Architectural Corridor Ceiling (with Linear AC Vents & Acoustic Sound Bars)
    const corridorCeilingTex = textureLoader.load('assets/corridor_ceiling_ultra.png');
    corridorCeilingTex.encoding = THREE.sRGBEncoding;
    corridorCeilingTex.wrapS = THREE.RepeatWrapping;
    corridorCeilingTex.wrapT = THREE.RepeatWrapping;
    corridorCeilingTex.repeat.set(1, 8); // 8 seamless repeats along the 84m length
    corridorCeilingTex.anisotropy = 16;
    corridorCeilingTex.minFilter = THREE.LinearMipmapLinearFilter;
    corridorCeilingTex.magFilter = THREE.LinearFilter;

    const ceilingGeo = new THREE.PlaneGeometry(MALL_WIDTH, MALL_LENGTH);
    ceilingGeo.rotateX(Math.PI / 2);
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0xf6ecda,
      map: corridorCeilingTex,
      roughness: 0.84,
      metalness: 0.04,
      emissive: new THREE.Color(0xf5e2be),
      emissiveIntensity: 0.14, // soft warm cream ceiling without blowing out
      side: THREE.DoubleSide
    });
    const ceilingMesh = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceilingMesh.position.set(0, MALL_HEIGHT, -MALL_LENGTH / 2 + 8);
    scene.add(ceilingMesh);

    // 3. OPEN WALKABLE LUXURY BOUTIQUES ON LEFT SIDE (SOLID 3D ARCHITECTURAL MODEL)
    const boutiqueBrands = [
      'ARANY & CO.',
      'ZARA',
      'APPLE',
      'CARTIER'
    ];
    const shopSpan = 18; // Each shop is 18m long along Z (Contiguous: +6 to -66)
    const shopWidth = SHOP_DEPTH; // Extends 8m to the left: from x = -6 to x = -14
    const xFront = -halfW; // -6.0m (promenade portal line)
    const xBack = -halfW - shopWidth; // -14.0m (rear display wall)

    // Load High-Resolution Modular Shop Textures
    const shopFloorTexture = setupTexture(textureLoader.load('assets/shop_model/shop_floor.png'));
    const shopCeilingTexture = setupTexture(textureLoader.load('assets/shop_model/shop_ceiling.png'));
    const shopBackWallTexture = setupTexture(textureLoader.load('assets/shop_model/shop_back_wall.png'));
    const shopSideWallTexture = setupTexture(textureLoader.load('assets/shop_model/shop_side_wall.png'));
    const pillarFaceTexture = setupTexture(textureLoader.load('assets/shop_model/pillar_face.png'));

    const shopFasciaTextures = {
      'ARANY & CO.': setupTexture(textureLoader.load('assets/shop_model/fascia_arany.png')),
      'ZARA': setupTexture(textureLoader.load('assets/shop_model/fascia_zara.png')),
      'APPLE': setupTexture(textureLoader.load('assets/shop_model/fascia_apple.png')),
      'CARTIER': setupTexture(textureLoader.load('assets/shop_model/fascia_cartier.png'))
    };

    const shopFloorMat = new THREE.MeshStandardMaterial({
      map: shopFloorTexture,
      roughness: 0.15,
      metalness: 0.22,
      side: THREE.FrontSide
    });

    const shopCeilingMat = new THREE.MeshStandardMaterial({
      map: shopCeilingTexture,
      roughness: 0.35,
      metalness: 0.15,
      emissive: new THREE.Color(0xffedd0),
      emissiveIntensity: 0.45,
      side: THREE.FrontSide
    });

    // Pure Clean Matte Cream Ceiling for All Shops (No Yellow Strips, No Spotlight Blobs)
    function createFirstShopCleanCeilingTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      // Clean smooth warm cream architectural ceiling base
      ctx.fillStyle = '#efe5d2';
      ctx.fillRect(0, 0, 2048, 1024);

      // Ultra-subtle recessed architectural shadow-line perimeter reveal (no yellow light strips)
      ctx.strokeStyle = 'rgba(130, 110, 82, 0.22)';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, 1952, 928);

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 16;
      return tex;
    }

    const firstShopCeilingTex = createFirstShopCleanCeilingTexture();
    const firstShopCeilingMat = new THREE.MeshStandardMaterial({
      map: firstShopCeilingTex,
      roughness: 0.88,
      metalness: 0.02,
      emissive: new THREE.Color(0xefe2ca),
      emissiveIntensity: 0.08,
      side: THREE.FrontSide
    });

    // Refined Luxury 3-Wall Designs for All Shops (Tonal Parisian Boiserie, Sculpted Fluted Walnut, Satin-Bronze Trim — No Yellow Strips)
    function createFirstShopBackWallTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      // 1. Honed Cream Travertine Base
      const bg = ctx.createLinearGradient(0, 0, 0, 1024);
      bg.addColorStop(0, '#e6dac4');
      bg.addColorStop(0.5, '#f0e6d3');
      bg.addColorStop(1, '#e1d3ba');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 2048, 1024);

      // Subtle horizontal travertine stone veining
      for (let i = 0; i < 65; i++) {
        const vy = Math.random() * 940;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(150, 128, 94, 0.07)' : 'rgba(255, 250, 240, 0.08)';
        ctx.fillRect(0, vy, 2048, 1 + Math.random() * 2);
      }

      // 2. Left & Right Sculpted Fluted Smoked-Oak Columns
      const fluteRegions = [[90, 420], [1628, 1958]];
      fluteRegions.forEach(([xStart, xEnd]) => {
        ctx.fillStyle = '#332b22';
        ctx.fillRect(xStart, 60, xEnd - xStart, 890);
        for (let fx = xStart + 6; fx < xEnd - 4; fx += 14) {
          const fg = ctx.createLinearGradient(fx, 0, fx + 12, 0);
          fg.addColorStop(0, '#221c15');
          fg.addColorStop(0.45, '#685743');
          fg.addColorStop(0.7, '#473a2c');
          fg.addColorStop(1, '#1e1812');
          ctx.fillStyle = fg;
          ctx.fillRect(fx, 64, 11, 882);
        }
        // Slim satin-bronze trim
        ctx.strokeStyle = '#b89b5e';
        ctx.lineWidth = 3;
        ctx.strokeRect(xStart, 60, xEnd - xStart, 890);
      });

      // 3. Center Architectural Tonal Boiserie & Arched Niche Feature (No Yellow Strip)
      const cx1 = 500, cx2 = 1548, cy1 = 75, cy2 = 905;
      ctx.fillStyle = '#eae0cc';
      ctx.fillRect(cx1, cy1, cx2 - cx1, cy2 - cy1);

      // Soft sculpted stone moulding frame
      ctx.strokeStyle = 'rgba(135, 115, 85, 0.45)';
      ctx.lineWidth = 5;
      ctx.strokeRect(cx1, cy1, cx2 - cx1, cy2 - cy1);
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx1 + 6, cy1 + 6, (cx2 - cx1) - 12, (cy2 - cy1) - 12);

      // Subtle inner satin-bronze hairline frame
      ctx.strokeStyle = '#b89b5e';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx1 + 28, cy1 + 28, (cx2 - cx1) - 56, (cy2 - cy1) - 56);

      // 4. Dark Nero Marble Baseboard Plinth & Satin-Bronze Hairline Reveal
      ctx.fillStyle = '#141312';
      ctx.fillRect(0, 954, 2048, 70);
      ctx.fillStyle = '#b89b5e';
      ctx.fillRect(0, 950, 2048, 4);

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 16;
      return tex;
    }

    function createFirstShopSideWallTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      // 1. Matching Honed Cream Travertine Base
      const bg = ctx.createLinearGradient(0, 0, 0, 1024);
      bg.addColorStop(0, '#e6dac4');
      bg.addColorStop(0.5, '#f0e6d3');
      bg.addColorStop(1, '#e1d3ba');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 1024);

      for (let i = 0; i < 40; i++) {
        const vy = Math.random() * 940;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(150, 128, 94, 0.07)' : 'rgba(255, 250, 240, 0.08)';
        ctx.fillRect(0, vy, 1024, 1 + Math.random() * 2);
      }

      // 2. Sculpted Tonal Parisian Boiserie Panels (Clean Recessed Relief, No Heavy Black Boxes, No Yellow Strips)
      const bays = [[52, 290], [354, 670], [734, 972]];
      bays.forEach(([bx1, bx2], idx) => {
        const bw = bx2 - bx1;
        // Upper tall panel & lower dado wainscot panel
        const sections = [
          [75, 635],  // upper panel
          [695, 210]  // lower dado panel
        ];
        sections.forEach(([sy, sh]) => {
          ctx.fillStyle = '#eae0cc';
          ctx.fillRect(bx1, sy, bw, sh);

          // Soft stone shadow & highlight bevel
          ctx.strokeStyle = 'rgba(135, 115, 85, 0.42)';
          ctx.lineWidth = 4;
          ctx.strokeRect(bx1, sy, bw, sh);
          ctx.strokeStyle = 'rgba(255, 250, 240, 0.65)';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx1 + 5, sy + 5, bw - 10, sh - 10);

          // Delicate satin-bronze inner hairline
          ctx.strokeStyle = 'rgba(184, 155, 94, 0.65)';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx1 + 18, sy + 18, bw - 36, sh - 36);
        });
      });

      // 3. Two Slim Vertical Fluted Smoked-Oak Pilasters between Bays (No Yellow Strips)
      [310, 690].forEach(px => {
        ctx.fillStyle = '#332b22';
        ctx.fillRect(px, 60, 24, 890);
        for (let fx = px + 2; fx < px + 22; fx += 7) {
          ctx.fillStyle = '#5a4b3a';
          ctx.fillRect(fx, 64, 4, 882);
        }
        ctx.strokeStyle = '#b89b5e';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, 60, 24, 890);
      });

      // 4. Matching Dark Nero Marble Baseboard Plinth & Satin-Bronze Hairline Reveal
      ctx.fillStyle = '#141312';
      ctx.fillRect(0, 954, 1024, 70);
      ctx.fillStyle = '#b89b5e';
      ctx.fillRect(0, 950, 1024, 4);

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 16;
      return tex;
    }

    const firstShopBackWallMat = new THREE.MeshStandardMaterial({
      map: createFirstShopBackWallTexture(),
      roughness: 0.72,
      metalness: 0.08,
      emissive: new THREE.Color(0x2b2010),
      emissiveIntensity: 0.08,
      side: THREE.FrontSide
    });

    const firstShopSideWallMat = new THREE.MeshStandardMaterial({
      map: createFirstShopSideWallTexture(),
      roughness: 0.74,
      metalness: 0.06,
      emissive: new THREE.Color(0x2b2010),
      emissiveIntensity: 0.08,
      side: THREE.FrontSide
    });

    const shopBackWallMat = new THREE.MeshStandardMaterial({
      map: shopBackWallTexture,
      roughness: 0.3,
      metalness: 0.2,
      emissive: new THREE.Color(0xffdfa0),
      emissiveIntensity: 0.28,
      side: THREE.FrontSide
    });

    const shopSideWallMat = new THREE.MeshStandardMaterial({
      map: shopSideWallTexture,
      roughness: 0.35,
      metalness: 0.2,
      emissive: new THREE.Color(0xffe8ba),
      emissiveIntensity: 0.22,
      side: THREE.FrontSide
    });

    // Solid dark marble material for structural pillar returns, soffits & returns
    const darkPillarMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.22,
      metalness: 0.35
    });

    const pillarFaceMat = new THREE.MeshStandardMaterial({
      map: pillarFaceTexture,
      roughness: 0.2,
      metalness: 0.3,
      emissive: new THREE.Color(0xffdf9e),
      emissiveIntensity: 0.35
    });

    // Black Tinted Luxury Architectural Glass & Hardware Materials
    const tintedGlassMat = new THREE.MeshStandardMaterial({
      color: 0x07090e, // sleek midnight smoked black tint
      roughness: 0.05,
      metalness: 0.90,
      transparent: true,
      opacity: 0.40,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const glassFrameMat = new THREE.MeshStandardMaterial({
      color: 0x161820,
      roughness: 0.28,
      metalness: 0.85
    });

    const goldHandleMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.18,
      metalness: 0.92,
      emissive: new THREE.Color(0xb58e28),
      emissiveIntensity: 0.35
    });

    // Cream Textured Woven Jute Curtain Material & Pleated 3D Drapery Helper
    function createCreamJuteCurtainTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Warm cream natural jute base
      ctx.fillStyle = '#eadec9';
      ctx.fillRect(0, 0, 512, 512);

      // Subtle vertical drapery shading bands
      for (let x = 0; x < 512; x += 32) {
        const g = ctx.createLinearGradient(x, 0, x + 32, 0);
        g.addColorStop(0, 'rgba(135, 112, 78, 0.14)');
        g.addColorStop(0.5, 'rgba(255, 250, 240, 0.10)');
        g.addColorStop(1, 'rgba(135, 112, 78, 0.14)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 32, 512);
      }

      // Authentic woven jute warp & weft cross-hatch threads
      for (let y = 0; y < 512; y += 3) {
        ctx.fillStyle = (y % 6 === 0) ? 'rgba(165, 140, 102, 0.22)' : 'rgba(255, 248, 235, 0.16)';
        ctx.fillRect(0, y, 512, 1.5);
      }
      for (let x = 0; x < 512; x += 3) {
        ctx.fillStyle = (x % 6 === 0) ? 'rgba(150, 126, 90, 0.20)' : 'rgba(250, 242, 224, 0.14)';
        ctx.fillRect(x, 0, 1.5, 512);
      }

      // Organic jute slub fibers for tactile fabric realism
      for (let i = 0; i < 450; i++) {
        const sx = Math.random() * 512;
        const sy = Math.random() * 512;
        const len = 6 + Math.random() * 18;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(140, 115, 78, 0.24)' : 'rgba(255, 250, 238, 0.22)';
        if (Math.random() > 0.5) {
          ctx.fillRect(sx, sy, len, 1);
        } else {
          ctx.fillRect(sx, sy, 1, len);
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 3);
      tex.anisotropy = 16;
      return tex;
    }

    const creamJuteCurtainMat = new THREE.MeshStandardMaterial({
      map: createCreamJuteCurtainTexture(),
      color: 0xf2e7d3,
      roughness: 0.94,
      metalness: 0.0,
      side: THREE.DoubleSide
    });

    function createPleatedCurtainGeometry(widthZ, heightY, pleats) {
      const segZ = pleats * 6;
      const geo = new THREE.PlaneGeometry(widthZ, heightY, segZ, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i); // along curtain width
        const norm = (px / widthZ) + 0.5;
        const depthWave = Math.sin(norm * pleats * Math.PI * 2) * 0.085;
        pos.setZ(i, depthWave);
      }
      geo.rotateY(Math.PI / 2); // span along Z, waves along X
      geo.computeVertexNormals();
      return geo;
    }

    // Helper: Build seamless mathematical quad buffer geometry joining all 4 corners perfectly
    function createModularQuad(pTL, pTR, pBL, pBR) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array([
        pTL[0], pTL[1], pTL[2],
        pBL[0], pBL[1], pBL[2],
        pTR[0], pTR[1], pTR[2],

        pTR[0], pTR[1], pTR[2],
        pBL[0], pBL[1], pBL[2],
        pBR[0], pBR[1], pBR[2]
      ]);
      const uvs = new Float32Array([
        0, 1, // TL
        0, 0, // BL
        1, 1, // TR

        1, 1, // TR
        0, 0, // BL
        1, 0  // BR
      ]);
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      return geo;
    }

    const fasciaHeight = 1.6; // from y = 4.8m to y = 6.4m
    const fasciaDepth = 0.5;  // from x = -6.0m to x = -6.5m
    const pillarWidth = 1.0;  // 1m wide pillars along Z
    const openEntranceHeight = MALL_HEIGHT - fasciaHeight; // 4.8m clear walking height

    // Contiguous shop placement: each shop joins the next with ZERO GAP
    for (let i = 0; i < boutiqueBrands.length; i++) {
      const brand = boutiqueBrands[i];
      const zStart = 6 - i * shopSpan; // 6, -12, -30, -48
      const zEnd = zStart - shopSpan;  // -12, -30, -48, -66
      const zCenter = (zStart + zEnd) / 2;

      // Shops 0, 1, 2 use cloned materials so each shop's lights/surfaces can fade independently
      let curFloorMat = shopFloorMat;
      let curCeilingMat = firstShopCeilingMat;
      let curBackWallMat = firstShopBackWallMat;
      let curSideWallMat = firstShopSideWallMat;
      if (i <= 2) {
        curFloorMat = shopFloorMat.clone();
        curCeilingMat = firstShopCeilingMat.clone();
        curBackWallMat = firstShopBackWallMat.clone();
        curSideWallMat = firstShopSideWallMat.clone();
        shopLightingStates[i].mats = {
          floor: curFloorMat,
          ceiling: curCeilingMat,
          backWall: curBackWallMat,
          sideWall: curSideWallMat
        };
      }

      // A) Boutique Interior Polished Marble Floor (Perfect joint at y = 0.01)
      const floorGeo = createModularQuad(
        [xBack, 0.01, zStart], // TL: Back-North
        [xBack, 0.01, zEnd],   // TR: Back-South
        [xFront, 0.01, zStart],// BL: Front-North
        [xFront, 0.01, zEnd]   // BR: Front-South
      );
      const shopFloor = new THREE.Mesh(floorGeo, curFloorMat);
      scene.add(shopFloor);

      // B) Boutique Interior Recessed Tray Ceiling (Perfect joint at y = MALL_HEIGHT)
      const ceilGeo = createModularQuad(
        [xFront, MALL_HEIGHT, zStart],// TL: Front-North
        [xFront, MALL_HEIGHT, zEnd],  // TR: Front-South
        [xBack, MALL_HEIGHT, zStart], // BL: Back-North
        [xBack, MALL_HEIGHT, zEnd]    // BR: Back-South
      );
      const shopCeiling = new THREE.Mesh(ceilGeo, curCeilingMat);
      scene.add(shopCeiling);

      // C) Boutique Back Display Wall at x = xBack (-14.0m)
      const backWallGeo = createModularQuad(
        [xBack, MALL_HEIGHT, zStart], // TL: Top-North
        [xBack, MALL_HEIGHT, zEnd],   // TR: Top-South
        [xBack, 0, zStart],           // BL: Bottom-North
        [xBack, 0, zEnd]              // BR: Bottom-South
      );
      const backWall = new THREE.Mesh(backWallGeo, curBackWallMat);
      scene.add(backWall);

      // C.1. Large Wall-Mounted OLED LED Screen Centered on Each Shop's Back Wall
      const shopLedW = 7.6;
      const shopLedH = 3.6;
      const shopLedY = 3.1;
      const shopLedRimT = 0.055;
      const shopLedRimD = 0.065;
      const shopLedChassisMat = new THREE.MeshStandardMaterial({
        color: 0x101218,
        roughness: 0.22,
        metalness: 0.88
      });
      const shopLedGlassMat = new THREE.MeshStandardMaterial({
        color: 0x040508,
        roughness: 0.06,
        metalness: 0.88
      });
      const shopLedDotMat = new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        emissive: new THREE.Color(0xffb800),
        emissiveIntensity: 1.4,
        roughness: 0.2
      });

      // Recessed wall-mount spacer bracket
      const shopLedMount = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, shopLedH * 0.55, shopLedW * 0.65),
        shopLedChassisMat
      );
      shopLedMount.position.set(xBack + 0.025, shopLedY, zCenter);
      scene.add(shopLedMount);

      // Brushed dark-metal backing chassis (spaced cleanly behind screen to prevent mobile Z-fighting)
      const shopLedChassis = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, shopLedH, shopLedW),
        shopLedChassisMat
      );
      shopLedChassis.position.set(xBack + 0.055, shopLedY, zCenter);
      scene.add(shopLedChassis);

      // Raised slim 4-sided perimeter bezel frame
      const sTopRim = new THREE.Mesh(new THREE.BoxGeometry(shopLedRimD, shopLedRimT, shopLedW + shopLedRimT * 2), shopLedChassisMat);
      sTopRim.position.set(xBack + 0.078, shopLedY + shopLedH / 2 + shopLedRimT / 2, zCenter);
      scene.add(sTopRim);

      const sBotRim = new THREE.Mesh(new THREE.BoxGeometry(shopLedRimD, shopLedRimT, shopLedW + shopLedRimT * 2), shopLedChassisMat);
      sBotRim.position.set(xBack + 0.078, shopLedY - shopLedH / 2 - shopLedRimT / 2, zCenter);
      scene.add(sBotRim);

      const sLeftRim = new THREE.Mesh(new THREE.BoxGeometry(shopLedRimD, shopLedH, shopLedRimT), shopLedChassisMat);
      sLeftRim.position.set(xBack + 0.078, shopLedY, zCenter + shopLedW / 2 + shopLedRimT / 2);
      scene.add(sLeftRim);

      const sRightRim = new THREE.Mesh(new THREE.BoxGeometry(shopLedRimD, shopLedH, shopLedRimT), shopLedChassisMat);
      sRightRim.position.set(xBack + 0.078, shopLedY, zCenter - shopLedW / 2 - shopLedRimT / 2);
      scene.add(sRightRim);

      // Large OLED glass panel facing +X (Shop 1: Audio Visualizer, Shop 2: Video, Shops 3-4: Blank OLED)
      const shopLedScreenGeo = new THREE.PlaneGeometry(shopLedW, shopLedH);
      shopLedScreenGeo.rotateY(Math.PI / 2);
      let activeScreenMat = shopLedGlassMat;
      if (i === 0) {
        initFirstShopTvAudio();
        activeScreenMat = new THREE.MeshStandardMaterial({
          map: firstShopAudioState.ledTex,
          emissiveMap: firstShopAudioState.ledTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.95,
          roughness: 0.08,
          metalness: 0.15,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        });
      } else if (i === 1) {
        if (!shop2VideoState.video) {
          const s2Poster = setupTexture(textureLoader.load('assets/video/shop2_poster.jpg'));
          const s2Vid = document.createElement('video');
          s2Vid.src = 'assets/video/shop2_led.mp4';
          s2Vid.loop = true;
          s2Vid.muted = false;
          s2Vid.playsInline = true;
          s2Vid.setAttribute('playsinline', '');
          s2Vid.preload = 'metadata';
          s2Vid.volume = 0.45;

          const s2Tex = new THREE.VideoTexture(s2Vid);
          s2Tex.encoding = THREE.sRGBEncoding;
          s2Tex.minFilter = THREE.LinearFilter;
          s2Tex.magFilter = THREE.LinearFilter;

          shop2VideoState.video = s2Vid;
          shop2VideoState.tex = s2Tex;
          shop2VideoState.posterTex = s2Poster;
          shop2VideoState.tvPos = { x: xBack + 0.098, z: zCenter };

          s2Vid.addEventListener('playing', () => {
            if (shop2VideoState.mat && shop2VideoState.tex) {
              shop2VideoState.mat.map = shop2VideoState.tex;
              shop2VideoState.mat.emissiveMap = shop2VideoState.tex;
              shop2VideoState.mat.needsUpdate = true;
            }
          });
        }
        activeScreenMat = new THREE.MeshStandardMaterial({
          map: shop2VideoState.posterTex,
          emissiveMap: shop2VideoState.posterTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.92,
          roughness: 0.08,
          metalness: 0.15,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        });
        shop2VideoState.mat = activeScreenMat;
      } else if (i === 2) {
        if (!shop3VideoState.video) {
          const s3Poster = setupTexture(textureLoader.load('assets/video/shop3_poster.jpg'));
          const s3Vid = document.createElement('video');
          s3Vid.src = 'assets/video/shop3_led.mp4';
          s3Vid.loop = true;
          s3Vid.muted = false;
          s3Vid.playsInline = true;
          s3Vid.setAttribute('playsinline', '');
          s3Vid.preload = 'metadata';
          s3Vid.volume = 0.45;

          const s3Tex = new THREE.VideoTexture(s3Vid);
          s3Tex.encoding = THREE.sRGBEncoding;
          s3Tex.minFilter = THREE.LinearFilter;
          s3Tex.magFilter = THREE.LinearFilter;

          shop3VideoState.video = s3Vid;
          shop3VideoState.tex = s3Tex;
          shop3VideoState.posterTex = s3Poster;
          shop3VideoState.tvPos = { x: xBack + 0.098, z: zCenter };

          s3Vid.addEventListener('playing', () => {
            if (shop3VideoState.mat && shop3VideoState.tex) {
              shop3VideoState.mat.map = shop3VideoState.tex;
              shop3VideoState.mat.emissiveMap = shop3VideoState.tex;
              shop3VideoState.mat.needsUpdate = true;
            }
          });
        }
        activeScreenMat = new THREE.MeshStandardMaterial({
          map: shop3VideoState.posterTex,
          emissiveMap: shop3VideoState.posterTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.92,
          roughness: 0.08,
          metalness: 0.15,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        });
        shop3VideoState.mat = activeScreenMat;
      }
      const shopLedScreen = new THREE.Mesh(shopLedScreenGeo, activeScreenMat);
      shopLedScreen.position.set(xBack + 0.098, shopLedY, zCenter);
      scene.add(shopLedScreen);

      // Tiny standby indicator LED dot on bottom-right bezel
      const shopLedDot = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.02, 0.05),
        shopLedDotMat
      );
      shopLedDot.position.set(xBack + 0.112, shopLedY - shopLedH / 2 - shopLedRimT / 2, zCenter - shopLedW / 2 + 0.22);
      scene.add(shopLedDot);

      // D) Boutique Dividing Side Walls
      // North Side Wall (at z = zStart)
      const northWallGeo = createModularQuad(
        [xFront, MALL_HEIGHT, zStart], // TL: Front-Top
        [xBack, MALL_HEIGHT, zStart],  // TR: Back-Top
        [xFront, 0, zStart],           // BL: Front-Bottom
        [xBack, 0, zStart]             // BR: Back-Bottom
      );
      const northSideWall = new THREE.Mesh(northWallGeo, curSideWallMat);
      scene.add(northSideWall);

      // South Side Wall (at z = zEnd)
      const southWallGeo = createModularQuad(
        [xBack, MALL_HEIGHT, zEnd],    // TL: Back-Top
        [xFront, MALL_HEIGHT, zEnd],   // TR: Front-Top
        [xBack, 0, zEnd],              // BL: Back-Bottom
        [xFront, 0, zEnd]              // BR: Front-Bottom
      );
      const southSideWall = new THREE.Mesh(southWallGeo, curSideWallMat);
      scene.add(southSideWall);

      // E) Solid 3D Overhead Fascia Beam across entrance (y = 4.8 to 6.4, x = -6.0 to -6.5)
      // Front face is 4K crystal-clear brand signage; other faces are deep polished dark marble
      const fasciaTexture = shopFasciaTextures[brand] || shopFasciaTextures['ARANY & CO.'];
      const fasciaFrontMat = new THREE.MeshStandardMaterial({
        map: fasciaTexture,
        roughness: 0.2,
        metalness: 0.25,
        emissive: new THREE.Color(0xffdf9e),
        emissiveIntensity: 0.28
      });

      // Box materials: [+x, -x, +y, -y, +z, -z]
      const fasciaBoxMats = [
        fasciaFrontMat, // +X: facing corridor (crystal clear 4K brand fascia)
        darkPillarMat,  // -X: facing into boutique
        darkPillarMat,  // +Y: top meeting ceiling
        darkPillarMat,  // -Y: underside entrance soffit
        darkPillarMat,  // +Z: north end
        darkPillarMat   // -Z: south end
      ];
      const fasciaGeo = new THREE.BoxGeometry(fasciaDepth, fasciaHeight, shopSpan);
      const fasciaMesh = new THREE.Mesh(fasciaGeo, fasciaBoxMats);
      fasciaMesh.position.set(xFront - fasciaDepth / 2, MALL_HEIGHT - fasciaHeight / 2, zCenter);
      scene.add(fasciaMesh);

      // F) Solid Architectural Left & Right Pillars with Vertical Warm LED Channels
      // Pillar materials: [+x, -x, +y, -y, +z, -z]
      const pillarMats = [
        pillarFaceMat, // +X: front face with vertical warm LED channel
        darkPillarMat, // -X: back return
        darkPillarMat, // +Y: top
        darkPillarMat, // -Y: bottom
        darkPillarMat, // +Z: side
        darkPillarMat  // -Z: inner entrance jamb
      ];
      const pillarGeo = new THREE.BoxGeometry(fasciaDepth, MALL_HEIGHT, pillarWidth);

      // Left Pillar (North side of entrance)
      const leftPillar = new THREE.Mesh(pillarGeo, pillarMats);
      leftPillar.position.set(xFront - fasciaDepth / 2, halfH, zStart - pillarWidth / 2);
      scene.add(leftPillar);

      // Right Pillar (South side of entrance)
      const rightPillar = new THREE.Mesh(pillarGeo, pillarMats);
      rightPillar.position.set(xFront - fasciaDepth / 2, halfH, zEnd + pillarWidth / 2);
      scene.add(rightPillar);

      // G) Black Tinted Glass Storefront & Open Glass Doors (Walkable Interior Entrance)
      const xGlass = xFront - 0.12; // 12cm recessed behind front portal face
      const doorWidth = 2.0;        // width of each door leaf
      const doorwayWidth = 4.4;     // 4.4m wide central entrance
      const doorHeight = 3.6;       // 3.6m tall glass doors
      const transomHeight = openEntranceHeight - doorHeight; // 1.2m glass transom
      const paneZSpan = (shopSpan - 2.0 * pillarWidth - doorwayWidth) / 2; // 5.8m each pane

      // 1. North Fixed Tinted Glass Pane
      const northPaneCenterZ = zCenter + doorwayWidth / 2 + paneZSpan / 2;
      const northPaneGeo = new THREE.PlaneGeometry(paneZSpan, openEntranceHeight);
      northPaneGeo.rotateY(Math.PI / 2);
      const northPane = new THREE.Mesh(northPaneGeo, tintedGlassMat);
      northPane.position.set(xGlass, openEntranceHeight / 2, northPaneCenterZ);
      scene.add(northPane);

      // North Pane Slim Metal Frames (bottom runner, top runner, doorway mullion)
      const northBottomRunner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, paneZSpan), glassFrameMat);
      northBottomRunner.position.set(xGlass, 0.04, northPaneCenterZ);
      scene.add(northBottomRunner);

      const northTopRunner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, paneZSpan), glassFrameMat);
      northTopRunner.position.set(xGlass, openEntranceHeight - 0.04, northPaneCenterZ);
      scene.add(northTopRunner);

      const northDoorJamb = new THREE.Mesh(new THREE.BoxGeometry(0.06, openEntranceHeight, 0.06), glassFrameMat);
      northDoorJamb.position.set(xGlass, openEntranceHeight / 2, zCenter + doorwayWidth / 2);
      scene.add(northDoorJamb);

      // 2. South Fixed Tinted Glass Pane
      const southPaneCenterZ = zCenter - doorwayWidth / 2 - paneZSpan / 2;
      const southPaneGeo = new THREE.PlaneGeometry(paneZSpan, openEntranceHeight);
      southPaneGeo.rotateY(Math.PI / 2);
      const southPane = new THREE.Mesh(southPaneGeo, tintedGlassMat);
      southPane.position.set(xGlass, openEntranceHeight / 2, southPaneCenterZ);
      scene.add(southPane);

      // South Pane Slim Metal Frames
      const southBottomRunner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, paneZSpan), glassFrameMat);
      southBottomRunner.position.set(xGlass, 0.04, southPaneCenterZ);
      scene.add(southBottomRunner);

      const southTopRunner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, paneZSpan), glassFrameMat);
      southTopRunner.position.set(xGlass, openEntranceHeight - 0.04, southPaneCenterZ);
      scene.add(southTopRunner);

      const southDoorJamb = new THREE.Mesh(new THREE.BoxGeometry(0.06, openEntranceHeight, 0.06), glassFrameMat);
      southDoorJamb.position.set(xGlass, openEntranceHeight / 2, zCenter - doorwayWidth / 2);
      scene.add(southDoorJamb);

      // 2.5. Interior Cream Textured Jute Curtains Behind Fixed Tinted Glass Panes (Leaving Main Doorway Clear!)
      const xCurtain = xGlass - 0.16; // mounted cleanly inside the shop behind the tinted glass
      const curtainHeight = openEntranceHeight - 0.08;
      const curtainGeo = createPleatedCurtainGeometry(paneZSpan - 0.08, curtainHeight, 16);

      // North Interior Cream Jute Curtain & Top Track
      const northCurtain = new THREE.Mesh(curtainGeo, creamJuteCurtainMat);
      northCurtain.position.set(xCurtain, curtainHeight / 2 + 0.02, northPaneCenterZ);
      scene.add(northCurtain);

      const northCurtainTrack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, paneZSpan), glassFrameMat);
      northCurtainTrack.position.set(xCurtain, openEntranceHeight - 0.04, northPaneCenterZ);
      scene.add(northCurtainTrack);

      // South Interior Cream Jute Curtain & Top Track
      const southCurtain = new THREE.Mesh(curtainGeo, creamJuteCurtainMat);
      southCurtain.position.set(xCurtain, curtainHeight / 2 + 0.02, southPaneCenterZ);
      scene.add(southCurtain);

      const southCurtainTrack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, paneZSpan), glassFrameMat);
      southCurtainTrack.position.set(xCurtain, openEntranceHeight - 0.04, southPaneCenterZ);
      scene.add(southCurtainTrack);

      // 3. Overhead Glass Transom Panel (above open doors: y = 3.6m to 4.8m)
      const transomGeo = new THREE.PlaneGeometry(doorwayWidth, transomHeight);
      transomGeo.rotateY(Math.PI / 2);
      const transomMesh = new THREE.Mesh(transomGeo, tintedGlassMat);
      transomMesh.position.set(xGlass, doorHeight + transomHeight / 2, zCenter);
      scene.add(transomMesh);

      const transomBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, doorwayWidth), glassFrameMat);
      transomBar.position.set(xGlass, doorHeight, zCenter);
      scene.add(transomBar);

      // 4. Grand Open Glass Doors (Swung open inwards into the boutique interior!)
      // A) North Glass Door (swung inward)
      const northDoorGroup = new THREE.Group();
      northDoorGroup.position.set(xGlass, 0, zCenter + doorwayWidth / 2 - 0.04);
      northDoorGroup.rotation.y = -Math.PI * 0.36; // 65 degrees swung open into store

      const northDoorLeafGeo = new THREE.PlaneGeometry(doorWidth, doorHeight - 0.04);
      northDoorLeafGeo.rotateY(Math.PI / 2);
      const northDoorLeaf = new THREE.Mesh(northDoorLeafGeo, tintedGlassMat);
      northDoorLeaf.position.set(0, doorHeight / 2, -doorWidth / 2);
      northDoorGroup.add(northDoorLeaf);

      const northDoorTop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, doorWidth), glassFrameMat);
      northDoorTop.position.set(0, doorHeight - 0.03, -doorWidth / 2);
      northDoorGroup.add(northDoorTop);

      const northDoorBot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, doorWidth), glassFrameMat);
      northDoorBot.position.set(0, 0.04, -doorWidth / 2);
      northDoorGroup.add(northDoorBot);

      const northDoorEdge = new THREE.Mesh(new THREE.BoxGeometry(0.04, doorHeight, 0.04), glassFrameMat);
      northDoorEdge.position.set(0, doorHeight / 2, -doorWidth + 0.02);
      northDoorGroup.add(northDoorEdge);

      // Luxury vertical gold tubular pull handle
      const handleGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.4, 16);
      const northHandle = new THREE.Mesh(handleGeo, goldHandleMat);
      northHandle.position.set(0.035, 1.4, -doorWidth + 0.22);
      northDoorGroup.add(northHandle);

      scene.add(northDoorGroup);

      // B) South Glass Door (swung inward)
      const southDoorGroup = new THREE.Group();
      southDoorGroup.position.set(xGlass, 0, zCenter - doorwayWidth / 2 + 0.04);
      southDoorGroup.rotation.y = Math.PI * 0.36; // 65 degrees swung open into store

      const southDoorLeafGeo = new THREE.PlaneGeometry(doorWidth, doorHeight - 0.04);
      southDoorLeafGeo.rotateY(Math.PI / 2);
      const southDoorLeaf = new THREE.Mesh(southDoorLeafGeo, tintedGlassMat);
      southDoorLeaf.position.set(0, doorHeight / 2, doorWidth / 2);
      southDoorGroup.add(southDoorLeaf);

      const southDoorTop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, doorWidth), glassFrameMat);
      southDoorTop.position.set(0, doorHeight - 0.03, doorWidth / 2);
      southDoorGroup.add(southDoorTop);

      const southDoorBot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, doorWidth), glassFrameMat);
      southDoorBot.position.set(0, 0.04, doorWidth / 2);
      southDoorGroup.add(southDoorBot);

      const southDoorEdge = new THREE.Mesh(new THREE.BoxGeometry(0.04, doorHeight, 0.04), glassFrameMat);
      southDoorEdge.position.set(0, doorHeight / 2, doorWidth - 0.02);
      southDoorGroup.add(southDoorEdge);

      const southHandle = new THREE.Mesh(handleGeo, goldHandleMat);
      southHandle.position.set(0.035, 1.4, doorWidth - 0.22);
      southDoorGroup.add(southHandle);

      scene.add(southDoorGroup);

      // H) 3D Luxury Green Planter outside each Boutique Pillar
      const boutiquePlanter = createLuxuryPlanter(-halfW + 0.85, zStart - pillarWidth / 2);
      scene.add(boutiquePlanter);

      // H) Warm Glowing Boutique Interior Lighting (Uniform across all shops)
      const shopLight = new THREE.PointLight(0xfff0d4, 1.15, 22, 1.8);
      shopLight.position.set(-halfW - shopWidth / 2, MALL_HEIGHT - 1.0, zCenter);
      scene.add(shopLight);

      if (i <= 2) {
        shopLightingStates[i].normalLight = shopLight;
        const dimYellowLight = new THREE.PointLight(0xffb41f, 0, 18, 2.0);
        dimYellowLight.position.set(-halfW - shopWidth / 2, MALL_HEIGHT - 1.2, zCenter);
        scene.add(dimYellowLight);
        shopLightingStates[i].dimYellowLight = dimYellowLight;
      }
    }

    // 4. RIGHT ARCHITECTURAL GALLERY WALL WITH JET-BLACK QUOTE & BACKLIT FRAMES
    // Built with exact left-to-right UV mapping & normal facing into corridor ([-1, 0, 0])
    // so text is 100% upright, un-mirrored, and reads naturally from left to right!
    const rightWallGeo = new THREE.BufferGeometry();
    const halfL = MALL_LENGTH / 2; // 42m
    const wallPositions = new Float32Array([
      // Triangle 1: TL, TR, BL
      0, halfH, halfL, // TL (x=0, y=3.2, z=+42)
      0, halfH, -halfL, // TR (x=0, y=3.2, z=-42)
      0, -halfH, halfL, // BL (x=0, y=-3.2, z=+42)

      // Triangle 2: TR, BR, BL
      0, halfH, -halfL, // TR (x=0, y=3.2, z=-42)
      0, -halfH, -halfL, // BR (x=0, y=-3.2, z=-42)
      0, -halfH, halfL  // BL (x=0, y=-3.2, z=+42)
    ]);

    const wallUVs = new Float32Array([
      // Triangle 1: TL (z=+42), TR (z=-42), BL (z=+42)
      1, 1, // TL (entrance)
      0, 1, // TR (far end)
      1, 0, // BL (entrance)

      // Triangle 2: TR (z=-42), BR (z=-42), BL (z=+42)
      0, 1, // TR (far end)
      0, 0, // BR (far end)
      1, 0  // BL (entrance)
    ]);

    rightWallGeo.setAttribute('position', new THREE.BufferAttribute(wallPositions, 3));
    rightWallGeo.setAttribute('uv', new THREE.BufferAttribute(wallUVs, 2));
    rightWallGeo.computeVertexNormals();

    const rightWallMat = new THREE.MeshStandardMaterial({
      color: 0xf5ead6,
      map: createWhiteWallWithTextTexture(),
      roughness: 0.88,
      metalness: 0.01,
      side: THREE.FrontSide
    });
    // Split Right Wall cleanly around Gate 2 doorway (z = -74.0 to -71.6, y = 0..4.4)
    const addRightWallPanel = (zMin, zMax, yMin, yMax) => {
      const w = zMax - zMin;
      const h = yMax - yMin;
      const geo = new THREE.PlaneGeometry(w, h);
      geo.rotateY(-Math.PI / 2);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        const v = uv.getY(i);
        const worldZ = zMin + u * w;
        const uWall = (worldZ - (-MALL_LENGTH + 8)) / MALL_LENGTH;
        const vWall = (yMin + v * h) / MALL_HEIGHT;
        uv.setXY(i, uWall, vWall);
      }
      uv.needsUpdate = true;
      const mesh = new THREE.Mesh(geo, rightWallMat);
      mesh.position.set(halfW, (yMin + yMax) / 2, (zMin + zMax) / 2);
      scene.add(mesh);
    };
    addRightWallPanel(-71.6, 8.0, 0, MALL_HEIGHT);
    addRightWallPanel(-76.0, -74.0, 0, MALL_HEIGHT);
    addRightWallPanel(-74.0, -71.6, 4.4, MALL_HEIGHT);

    // 4.1. Right Wall & Ceiling Junction: Glowing Yellow Architectural Cove & Sconce Lamps
    const corniceZ = -MALL_LENGTH / 2 + 8;
    const corniceHousingMat = new THREE.MeshStandardMaterial({
      color: 0x1a1814,
      roughness: 0.35,
      metalness: 0.65
    });
    const yellowLampGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffdc5e,
      emissive: new THREE.Color(0xffbe1a),
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.05
    });

    // Slim backing rail along the right wall-ceiling seam (behind/above lamp so lamp glows clearly into corridor)
    const rightCorniceRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.04, MALL_LENGTH),
      corniceHousingMat
    );
    rightCorniceRail.position.set(halfW - 0.03, MALL_HEIGHT - 0.03, corniceZ);
    scene.add(rightCorniceRail);

    // Continuous glowing yellow linear cove lamp facing directly into the corridor & downward
    const rightCoveLamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.055, MALL_LENGTH),
      yellowLampGlowMat
    );
    rightCoveLamp.position.set(halfW - 0.06, MALL_HEIGHT - 0.08, corniceZ);
    scene.add(rightCoveLamp);

    // Minimal linear architectural sconce lamps with downward/forward glowing yellow diffusers
    const rightLampZList = [2, -12, -26, -40, -54, -68];
    const sconceBodyGeo = new THREE.BoxGeometry(0.10, 0.045, 1.5);
    const sconceGlowGeo = new THREE.BoxGeometry(0.11, 0.055, 1.44);
    rightLampZList.forEach((lz, li) => {
      const sconceBody = new THREE.Mesh(sconceBodyGeo, corniceHousingMat);
      sconceBody.position.set(halfW - 0.055, MALL_HEIGHT - 0.24, lz);
      scene.add(sconceBody);

      // Glowing yellow lamp tube placed below & in front of the bracket so it visibly glows yellow
      const sconceGlow = new THREE.Mesh(sconceGlowGeo, yellowLampGlowMat);
      sconceGlow.position.set(halfW - 0.075, MALL_HEIGHT - 0.29, lz);
      scene.add(sconceGlow);

      // Warm yellow ambient wash onto the upper right cream wall & ceiling corner (3 balanced lights)
      if (li % 2 === 1) {
        const yellowWash = new THREE.PointLight(0xffc93c, 0.70, 18, 1.8);
        yellowWash.position.set(halfW - 0.55, MALL_HEIGHT - 0.45, lz);
        scene.add(yellowWash);
      }
    });

    // 4.2. Sleek Wall-Mounted Obsidian Glass OLED Panels on Right Wall (ad video removed)
    corridorVideoState.video = null;
    corridorVideoState.tex = null;

    const oledMountMat = new THREE.MeshStandardMaterial({
      color: 0x16181e,
      roughness: 0.45,
      metalness: 0.75
    });
    const oledChassisMat = new THREE.MeshStandardMaterial({
      color: 0x101218,
      roughness: 0.22,
      metalness: 0.88
    });
    const oledGlassMat = new THREE.MeshStandardMaterial({
      color: 0x050609,
      roughness: 0.08,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const oledStandbyDotMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: new THREE.Color(0xffb800),
      emissiveIntensity: 1.4,
      roughness: 0.2
    });

    const ledWidth = 5.0;
    const ledHeight = 2.4;
    const ledCenterY = 4.25; // Cleanly above eye-level quote (y ~ 2.0m) and below yellow lamps (y ~ 6.1m)
    const rimT = 0.045;      // Slim 4.5cm outer bezel rim thickness
    const rimD = 0.055;      // Chassis depth

    corridorVideoState.tvZList = [];
    boutiqueBrands.forEach((brand, i) => {
      const zStart = 6 - i * shopSpan;
      const zEnd = zStart - shopSpan;
      const zCenter = (zStart + zEnd) / 2;
      corridorVideoState.tvZList.push(zCenter);

      // 1. Recessed Wall-Mount Bracket (gives authentic floating shadow gap off the cream wall)
      const wallMount = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, ledHeight * 0.55, ledWidth * 0.65),
        oledMountMat
      );
      wallMount.position.set(halfW - 0.025, ledCenterY, zCenter);
      scene.add(wallMount);

      // 2. Main Ultra-Slim Brushed Metal Backing Chassis (spaced cleanly behind glass to prevent mobile Z-fighting)
      const chassisBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, ledHeight, ledWidth),
        oledChassisMat
      );
      chassisBox.position.set(halfW - 0.055, ledCenterY, zCenter);
      scene.add(chassisBox);

      // 3. Raised Slim Perimeter Bezel Frame (Top, Bottom, Left, Right)
      const topRim = new THREE.Mesh(new THREE.BoxGeometry(rimD, rimT, ledWidth + rimT * 2), oledChassisMat);
      topRim.position.set(halfW - 0.078, ledCenterY + ledHeight / 2 + rimT / 2, zCenter);
      scene.add(topRim);

      const botRim = new THREE.Mesh(new THREE.BoxGeometry(rimD, rimT, ledWidth + rimT * 2), oledChassisMat);
      botRim.position.set(halfW - 0.078, ledCenterY - ledHeight / 2 - rimT / 2, zCenter);
      scene.add(botRim);

      const leftRim = new THREE.Mesh(new THREE.BoxGeometry(rimD, ledHeight, rimT), oledChassisMat);
      leftRim.position.set(halfW - 0.078, ledCenterY, zCenter + ledWidth / 2 + rimT / 2);
      scene.add(leftRim);

      const rightRim = new THREE.Mesh(new THREE.BoxGeometry(rimD, ledHeight, rimT), oledChassisMat);
      rightRim.position.set(halfW - 0.078, ledCenterY, zCenter - ledWidth / 2 - rimT / 2);
      scene.add(rightRim);

      // 4. Glossy OLED Video Panel (3.1cm clear of baglow circle shape me acking chassis so it never blinks from afar on mobile)
      const glassGeo = new THREE.PlaneGeometry(ledWidth, ledHeight);
      glassGeo.rotateY(-Math.PI / 2);
      const glassMesh = new THREE.Mesh(glassGeo, oledGlassMat);
      glassMesh.position.set(halfW - 0.098, ledCenterY, zCenter);
      scene.add(glassMesh);

      // 5. Tiny Standby Power Indicator Pin-LED on Bottom-Right Bezel
      const standbyDot = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.018, 0.04),
        oledStandbyDotMat
      );
      standbyDot.position.set(halfW - 0.106, ledCenterY - ledHeight / 2 - rimT / 2, zCenter - ledWidth / 2 + 0.18);
      scene.add(standbyDot);
    });

    // Luxury Planters placed rhythmically along the Right Gallery Wall
    const rightPlanterZList = [4, -16, -36, -56];
    rightPlanterZList.forEach(pz => {
      const p = createLuxuryPlanter(halfW - 0.7, pz);
      scene.add(p);
    });

    // 5. FAR END LARGE PREMIUM WOOD WALL, AUTOMATIC SINGLE DOOR & CINEMA HALL
    const zEndWall = -MALL_LENGTH + 8; // -76.0m
    cinemaDoorState.doorZ = zEndWall;

    function createPremiumWoodWallTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      // Deep rich walnut wood base
      const baseGrad = ctx.createLinearGradient(0, 0, 1024, 0);
      baseGrad.addColorStop(0, '#3a2414');
      baseGrad.addColorStop(0.5, '#4b301b');
      baseGrad.addColorStop(1, '#362112');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, 1024, 1024);

      // Vertical architectural wood slat grooves & natural grain
      for (let x = 0; x < 1024; x += 24) {
        const g = ctx.createLinearGradient(x, 0, x + 24, 0);
        g.addColorStop(0, 'rgba(20, 10, 4, 0.45)');
        g.addColorStop(0.2, 'rgba(110, 72, 42, 0.22)');
        g.addColorStop(0.75, 'rgba(58, 36, 18, 0.10)');
        g.addColorStop(1, 'rgba(18, 9, 4, 0.50)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 24, 1024);
      }

      // Fine organic wood grain streaks
      for (let i = 0; i < 420; i++) {
        const gx = Math.random() * 1024;
        const gy = Math.random() * 1024;
        const gh = 40 + Math.random() * 160;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(25, 12, 5, 0.16)' : 'rgba(130, 88, 52, 0.12)';
        ctx.fillRect(gx, gy, 1.5, gh);
      }

      // Subtle brushed-brass horizontal reveal trims
      ctx.fillStyle = 'rgba(205, 168, 92, 0.55)';
      ctx.fillRect(0, 28, 1024, 4);
      ctx.fillRect(0, 992, 1024, 4);

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 16;
      return tex;
    }

    function createPremiumDoorLeafTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#362112';
      ctx.fillRect(0, 0, 512, 1024);

      for (let i = 0; i < 240; i++) {
        const gx = Math.random() * 512;
        const gy = Math.random() * 1024;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(18, 9, 4, 0.22)' : 'rgba(115, 76, 44, 0.14)';
        ctx.fillRect(gx, gy, 2, 50 + Math.random() * 120);
      }

      // Sculpted luxury double-panel geometric brass inlay
      [[48, 54, 416, 560], [48, 650, 416, 310]].forEach(([px, py, pw, ph]) => {
        ctx.fillStyle = '#2b1a0d';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#c8a04d';
        ctx.lineWidth = 4;
        ctx.strokeRect(px, py, pw, ph);
        ctx.strokeStyle = 'rgba(220, 185, 105, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 14, py + 14, pw - 28, ph - 28);
      });

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 16;
      return tex;
    }

    const woodWallTex = createPremiumWoodWallTexture();
    const woodWallMat = new THREE.MeshStandardMaterial({
      map: woodWallTex,
      roughness: 0.52,
      metalness: 0.08
    });
    const doorLeafMat = new THREE.MeshStandardMaterial({
      map: createPremiumDoorLeafTexture(),
      roughness: 0.42,
      metalness: 0.12
    });
    const doorBrassTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.22,
      metalness: 0.88,
      emissive: new THREE.Color(0x6e5415),
      emissiveIntensity: 0.18
    });

    const doorCenterX = 0.8; // Right-side entry single door centered at x = +0.8m (-0.4m to +2.0m)
    const doorOpenW = 2.4;   // 2.4m wide grand single doorway
    const doorOpenH = 4.4;   // 4.4m tall grand single doorway
    const woodWallDepth = 0.45;
    const leftWoodW = (doorCenterX - doorOpenW / 2) - (-halfW); // 5.6m (-6.0 to -0.4)
    const rightWoodW = halfW - (doorCenterX + doorOpenW / 2);   // 4.0m (+2.0 to +6.0)

    // Left Wood Wall Wing
    const leftWoodWall = new THREE.Mesh(
      new THREE.BoxGeometry(leftWoodW, MALL_HEIGHT, woodWallDepth),
      woodWallMat
    );
    leftWoodWall.position.set(-halfW + leftWoodW / 2, halfH, zEndWall);
    scene.add(leftWoodWall);

    // Right Wood Wall Wing
    const rightWoodWall = new THREE.Mesh(
      new THREE.BoxGeometry(rightWoodW, MALL_HEIGHT, woodWallDepth),
      woodWallMat
    );
    rightWoodWall.position.set(halfW - rightWoodW / 2, halfH, zEndWall);
    scene.add(rightWoodWall);

    // Overhead Wood Header above Single Door
    const headerWoodH = MALL_HEIGHT - doorOpenH; // 2.0m
    const topWoodWall = new THREE.Mesh(
      new THREE.BoxGeometry(doorOpenW, headerWoodH, woodWallDepth),
      woodWallMat
    );
    topWoodWall.position.set(doorCenterX, doorOpenH + headerWoodH / 2, zEndWall);
    scene.add(topWoodWall);

    // Helper: Build Brushed Brass Frame, Automatic Walnut Single Door & Espresso-Gold Gate Plaque
    const frameThick = 0.12;
    const leafW = doorOpenW - frameThick * 2 - 0.02; // ~2.14m wide single door leaf
    const leafH = doorOpenH - frameThick - 0.02;
    const leafThick = 0.10;
    const cinemaHandleGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.55, 16);

    function createCinemaDoorPortal(cx, cz, rotY, frameDepth, signOffsetZ, plaqueTitle) {
      const portal = new THREE.Group();
      portal.position.set(cx, 0, cz);
      portal.rotation.y = rotY;

      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(frameThick, doorOpenH, frameDepth), doorBrassTrimMat);
      fLeft.position.set(-doorOpenW / 2 + frameThick / 2, doorOpenH / 2, 0);
      portal.add(fLeft);

      const fRight = new THREE.Mesh(new THREE.BoxGeometry(frameThick, doorOpenH, frameDepth), doorBrassTrimMat);
      fRight.position.set(doorOpenW / 2 - frameThick / 2, doorOpenH / 2, 0);
      portal.add(fRight);

      const fTop = new THREE.Mesh(new THREE.BoxGeometry(doorOpenW, frameThick, frameDepth), doorBrassTrimMat);
      fTop.position.set(0, doorOpenH - frameThick / 2, 0);
      portal.add(fTop);

      const doorGrp = new THREE.Group();
      doorGrp.position.set(-doorOpenW / 2 + frameThick, 0, 0);
      const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, leafThick), doorLeafMat);
      leafMesh.position.set(leafW / 2, leafH / 2 + 0.01, 0);
      doorGrp.add(leafMesh);
      const handleF = new THREE.Mesh(cinemaHandleGeo, doorBrassTrimMat);
      handleF.position.set(leafW - 0.22, 1.45, leafThick / 2 + 0.045);
      doorGrp.add(handleF);
      const handleB = new THREE.Mesh(cinemaHandleGeo, doorBrassTrimMat);
      handleB.position.set(leafW - 0.22, 1.45, -(leafThick / 2 + 0.045));
      doorGrp.add(handleB);
      portal.add(doorGrp);

      const gCanv = document.createElement('canvas');
      gCanv.width = 512;
      gCanv.height = 128;
      const gCtx = gCanv.getContext('2d');
      gCtx.fillStyle = '#140c08';
      gCtx.fillRect(0, 0, 512, 128);
      gCtx.strokeStyle = '#d4af37';
      gCtx.lineWidth = 4;
      gCtx.strokeRect(8, 8, 496, 112);
      gCtx.fillStyle = '#f2cf74';
      gCtx.font = '600 48px "Cinzel", Georgia, serif';
      gCtx.textAlign = 'center';
      gCtx.textBaseline = 'middle';
      gCtx.fillText(plaqueTitle, 256, 66);
      const gTex = new THREE.CanvasTexture(gCanv);
      gTex.colorSpace = THREE.SRGBColorSpace;
      const gMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.55),
        new THREE.MeshStandardMaterial({ map: gTex, emissiveMap: gTex, emissive: new THREE.Color(0xffe08a), emissiveIntensity: 0.35, roughness: 0.35 })
      );
      gMesh.position.set(0, doorOpenH + 0.54, signOffsetZ);
      portal.add(gMesh);

      scene.add(portal);
      return doorGrp;
    }

    // GATE 1 (Far End Walnut Wall at z = -76.0m, x = +0.8m)
    cinemaDoorState.doorGroup = createCinemaDoorPortal(doorCenterX, zEndWall, 0, woodWallDepth + 0.06, woodWallDepth / 2 + 0.04, 'GATE 1');
    cinemaDoorState.doorX = doorCenterX;

    // Showtimes LED TV removed per user request
    siteTimeEngine.schedCtx = null;
    siteTimeEngine.schedTex = null;

    // GATE 2 (Right Wall at x = +6.0m, z = -72.8m — exact mirror/twin of Gate 1 leading to Cinema 2)
    gate2State.doorX = halfW;
    gate2State.doorZ = -72.8;
    gate2State.doorGroup = createCinemaDoorPortal(halfW + 0.02, gate2State.doorZ, -Math.PI / 2, 0.24, 0.06, 'GATE 2');

    // Live Digital Clock above "W E" on Right Wall (Site Time Engine: 10s real = 1m VIEV)
    const clockBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.72, 1.72),
      doorBrassTrimMat
    );
    clockBezel.position.set(halfW - 0.025, 4.55, -68.2);
    scene.add(clockBezel);

    const clockCanv = document.createElement('canvas');
    clockCanv.width = 512;
    clockCanv.height = 224;
    const clockCtx = clockCanv.getContext('2d');
    const clockTex = new THREE.CanvasTexture(clockCanv);
    clockTex.colorSpace = THREE.SRGBColorSpace;
    const clockScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.62, 0.62),
      new THREE.MeshBasicMaterial({ map: clockTex })
    );
    clockScreen.rotation.y = -Math.PI / 2;
    clockScreen.position.set(halfW - 0.055, 4.55, -68.2);
    scene.add(clockScreen);
    siteTimeEngine.clockCanvas = clockCanv;
    siteTimeEngine.clockCtx = clockCtx;
    siteTimeEngine.clockTex = clockTex;
    updateSiteClockTexture(true);

    // Reusable 3D VIEV Cinema Staff Uniform Character
    function createVievEmployee(ex, ez, rotY) {
      const emp = new THREE.Group();
      emp.position.set(ex, 0, ez);
      emp.rotation.y = rotY;
      const suitMat = new THREE.MeshStandardMaterial({ color: 0x16161b, roughness: 0.62, metalness: 0.1 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.5 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a884, roughness: 0.68 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.8 });

      // Shoes & Legs
      [-0.10, 0.10].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.82, 12), suitMat);
        leg.position.set(lx, 0.44, 0);
        emp.add(leg);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.22), suitMat);
        shoe.position.set(lx, 0.035, 0.04);
        emp.add(shoe);
      });
      // Torso Blazer + White Shirt V + Gold Tie + Name Badge
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.22), suitMat);
      torso.position.set(0, 1.13, 0);
      emp.add(torso);
      const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.02), shirtMat);
      shirt.position.set(0, 1.18, 0.105);
      emp.add(shirt);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.025), doorBrassTrimMat);
      tie.position.set(0, 1.16, 0.112);
      emp.add(tie);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.02), doorBrassTrimMat);
      badge.position.set(-0.12, 1.26, 0.114);
      emp.add(badge);
      // Arms
      [-0.26, 0.26].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.52, 10), suitMat);
        arm.position.set(ax, 1.12, 0);
        emp.add(arm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skinMat);
        hand.position.set(ax, 0.84, 0.02);
        emp.add(hand);
      });
      // Neck, Head & Hair (pivoted for player eye-contact)
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.10, 10), skinMat);
      neck.position.set(0, 1.44, 0);
      emp.add(neck);
      const headPivot = new THREE.Group();
      headPivot.position.set(0, 1.50, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), skinMat);
      head.position.set(0, 0.09, 0);
      headPivot.add(head);
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      hair.position.set(0, 0.11, -0.01);
      headPivot.add(hair);
      emp.add(headPivot);

      scene.add(emp);
      return { group: emp, headPivot, baseRotY: rotY };
    }

    // Cinema Gate 1 Attendant, Gate 2 Attendant & Ticket Counter Staff
    createVievEmployee(doorCenterX + 1.65, zEndWall + 0.85, 0);
    createVievEmployee(halfW - 0.85, gate2State.doorZ - 1.65, -Math.PI / 2);
    createVievEmployee(-18.75, -71.0, Math.PI / 2);

    // 5.0. LEFT WOOD WALL (z = -66m to -76m), AUTOMATIC GLASS DOUBLE DOOR & DARK CHOCOLATE ROOM
    const lrDoorZ = -71.0;
    const lrDoorW = 3.4;
    const lrDoorH = 4.2;
    const lrWallDepth = 0.40;
    const lrWingLen = (10.0 - lrDoorW) / 2; // 3.3m front & back wings

    // Front & Back Wood Wall Wings along x = -6.0m
    const lrFrontWing = new THREE.Mesh(new THREE.BoxGeometry(lrWallDepth, MALL_HEIGHT, lrWingLen), woodWallMat);
    lrFrontWing.position.set(-halfW, halfH, -66.0 - lrWingLen / 2);
    scene.add(lrFrontWing);

    const lrBackWing = new THREE.Mesh(new THREE.BoxGeometry(lrWallDepth, MALL_HEIGHT, lrWingLen), woodWallMat);
    lrBackWing.position.set(-halfW, halfH, -76.0 + lrWingLen / 2);
    scene.add(lrBackWing);

    const lrTopHeader = new THREE.Mesh(new THREE.BoxGeometry(lrWallDepth, MALL_HEIGHT - lrDoorH, lrDoorW), woodWallMat);
    lrTopHeader.position.set(-halfW, lrDoorH + (MALL_HEIGHT - lrDoorH) / 2, lrDoorZ);
    scene.add(lrTopHeader);

    // Brushed Brass Architrave Frame around Glass Double Door
    const lrFrameF = new THREE.Mesh(new THREE.BoxGeometry(lrWallDepth + 0.06, lrDoorH, 0.10), doorBrassTrimMat);
    lrFrameF.position.set(-halfW, lrDoorH / 2, lrDoorZ + lrDoorW / 2 - 0.05);
    scene.add(lrFrameF);

    const lrFrameB = new THREE.Mesh(new THREE.BoxGeometry(lrWallDepth + 0.06, lrDoorH, 0.10), doorBrassTrimMat);
    lrFrameB.position.set(-halfW, lrDoorH / 2, lrDoorZ - lrDoorW / 2 + 0.05);
    scene.add(lrFrameB);

    const lrFrameTop = new THREE.Mesh(new THREE.BoxGeometry(lrWallDepth + 0.06, 0.10, lrDoorW), doorBrassTrimMat);
    lrFrameTop.position.set(-halfW, lrDoorH - 0.05, lrDoorZ);
    scene.add(lrFrameTop);

    // Automatic Glass Double Doors (hinged on front & back jambs, swinging inward -X)
    const lrLeafW = (lrDoorW - 0.20) / 2 - 0.01;
    const lrLeafH = lrDoorH - 0.12;
    const lrGlassMat = new THREE.MeshStandardMaterial({
      color: 0x9ac0d6,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.18,
      side: THREE.DoubleSide
    });
    const lrRailMat = new THREE.MeshStandardMaterial({
      color: 0x161210,
      roughness: 0.35,
      metalness: 0.65
    });
    const lrHandleGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.35, 14);

    function createGlassDoorLeaf(isFront) {
      const g = new THREE.Group();
      const hingeZ = isFront ? (lrDoorZ + lrDoorW / 2 - 0.10) : (lrDoorZ - lrDoorW / 2 + 0.10);
      const dir = isFront ? -1 : 1; // Extends toward center lrDoorZ
      g.position.set(-halfW, 0, hingeZ);

      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.03, lrLeafH - 0.16, lrLeafW - 0.08), lrGlassMat);
      glass.position.set(0, lrLeafH / 2, dir * (lrLeafW / 2));
      g.add(glass);

      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, lrLeafW), lrRailMat);
      topRail.position.set(0, lrLeafH - 0.04, dir * (lrLeafW / 2));
      g.add(topRail);

      const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, lrLeafW), lrRailMat);
      botRail.position.set(0, 0.04, dir * (lrLeafW / 2));
      g.add(botRail);

      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.06, lrLeafH, 0.06), lrRailMat);
      stile.position.set(0, lrLeafH / 2, dir * (lrLeafW - 0.03));
      g.add(stile);

      [-0.06, 0.06].forEach((hx) => {
        const hMesh = new THREE.Mesh(lrHandleGeo, doorBrassTrimMat);
        hMesh.position.set(hx, 1.35, dir * (lrLeafW - 0.16));
        g.add(hMesh);
      });
      scene.add(g);
      return g;
    }

    leftRoomDoorState.frontLeaf = createGlassDoorLeaf(true);
    leftRoomDoorState.backLeaf = createGlassDoorLeaf(false);

    // Spacious Ticket Room Inside: Dark Chocolate Walls (0x26140d) + Minimal Slate Flooring (x = -6m to -20.5m, z = -66m to -76m)
    const lrW = 14.5;
    const lrL = 10.0;
    const lrCenterX = -halfW - lrW / 2; // -13.25m
    const lrCenterZ = -71.0;

    // Minimal Matte Dark Espresso-Slate Micro-Cement Flooring (clean, stripe-free luxury finish)
    const dwCanvas = document.createElement('canvas');
    dwCanvas.width = 128;
    dwCanvas.height = 128;
    const dwCtx = dwCanvas.getContext('2d');
    dwCtx.fillStyle = '#1b1512';
    dwCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1400; i++) {
      const shade = Math.random() > 0.5 ? 'rgba(48, 36, 30, 0.14)' : 'rgba(12, 8, 6, 0.18)';
      dwCtx.fillStyle = shade;
      dwCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const darkMinimalTex = new THREE.CanvasTexture(dwCanvas);
    darkMinimalTex.wrapS = THREE.RepeatWrapping;
    darkMinimalTex.wrapT = THREE.RepeatWrapping;
    darkMinimalTex.repeat.set(6, 8);
    darkMinimalTex.colorSpace = THREE.SRGBColorSpace;

    const darkMinimalFloorMat = new THREE.MeshStandardMaterial({
      map: darkMinimalTex,
      roughness: 0.78,
      metalness: 0.05
    });
    // Luxury Wine-Red Suede Acoustic Panel Material for Ticket Room
    const trSuedeCanvas = document.createElement('canvas');
    trSuedeCanvas.width = 128;
    trSuedeCanvas.height = 128;
    const trCtx = trSuedeCanvas.getContext('2d');
    trCtx.fillStyle = '#58121f';
    trCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1400; i++) {
      trCtx.fillStyle = Math.random() > 0.5 ? 'rgba(116, 26, 44, 0.24)' : 'rgba(38, 6, 12, 0.26)';
      trCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const trSuedeTex = new THREE.CanvasTexture(trSuedeCanvas);
    trSuedeTex.wrapS = THREE.RepeatWrapping;
    trSuedeTex.wrapT = THREE.RepeatWrapping;
    trSuedeTex.repeat.set(8, 4);
    trSuedeTex.colorSpace = THREE.SRGBColorSpace;

    const ticketPlumWallMat = new THREE.MeshStandardMaterial({
      map: trSuedeTex,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
    const ticketDarkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x160e0c,
      roughness: 0.65,
      metalness: 0.22
    });
    const ticketCeilMat = new THREE.MeshStandardMaterial({
      color: 0xded3c4,
      roughness: 0.90,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    const ticketLedSlitMat = new THREE.MeshStandardMaterial({
      color: 0xffe6b0,
      emissive: new THREE.Color(0xffb44d),
      emissiveIntensity: 1.55,
      roughness: 0.2
    });

    const lrFloorGeo = new THREE.PlaneGeometry(lrW, lrL);
    lrFloorGeo.rotateX(-Math.PI / 2);
    const lrFloor = new THREE.Mesh(lrFloorGeo, darkMinimalFloorMat);
    lrFloor.position.set(lrCenterX, 0.005, lrCenterZ);
    scene.add(lrFloor);

    const lrCeilGeo = new THREE.PlaneGeometry(lrW, lrL);
    lrCeilGeo.rotateX(Math.PI / 2);
    const lrCeil = new THREE.Mesh(lrCeilGeo, ticketCeilMat);
    lrCeil.position.set(lrCenterX, MALL_HEIGHT - 0.02, lrCenterZ);
    scene.add(lrCeil);

    const lrBackGeo = new THREE.PlaneGeometry(lrL, MALL_HEIGHT);
    lrBackGeo.rotateY(Math.PI / 2);
    const lrBackWall = new THREE.Mesh(lrBackGeo, ticketPlumWallMat);
    lrBackWall.position.set(-halfW - lrW, halfH, lrCenterZ);
    scene.add(lrBackWall);

    // Offset 4cm inside room bounds so walls never Z-fight with Shop 4 (-66m) or Cinema Hall (-76m)
    const lrFrontWall = new THREE.Mesh(new THREE.PlaneGeometry(lrW, MALL_HEIGHT), ticketPlumWallMat);
    lrFrontWall.position.set(lrCenterX, halfH, -66.04);
    scene.add(lrFrontWall);

    const lrRearWall = new THREE.Mesh(new THREE.PlaneGeometry(lrW, MALL_HEIGHT), ticketPlumWallMat);
    lrRearWall.position.set(lrCenterX, halfH, -75.96);
    scene.add(lrRearWall);

    // Inner-side plum cladding around the Glass Double Door (x = -6.21m, facing into Ticket Room)
    const lrDoorInnerF = new THREE.Mesh(new THREE.PlaneGeometry(lrWingLen, MALL_HEIGHT), ticketPlumWallMat);
    lrDoorInnerF.rotation.y = -Math.PI / 2;
    lrDoorInnerF.position.set(-halfW - 0.21, halfH, -66.0 - lrWingLen / 2);
    scene.add(lrDoorInnerF);

    const lrDoorInnerB = new THREE.Mesh(new THREE.PlaneGeometry(lrWingLen, MALL_HEIGHT), ticketPlumWallMat);
    lrDoorInnerB.rotation.y = -Math.PI / 2;
    lrDoorInnerB.position.set(-halfW - 0.21, halfH, -76.0 + lrWingLen / 2);
    scene.add(lrDoorInnerB);

    const lrDoorInnerTop = new THREE.Mesh(new THREE.PlaneGeometry(lrDoorW, MALL_HEIGHT - lrDoorH), ticketPlumWallMat);
    lrDoorInnerTop.rotation.y = -Math.PI / 2;
    lrDoorInnerTop.position.set(-halfW - 0.21, lrDoorH + (MALL_HEIGHT - lrDoorH) / 2, lrDoorZ);
    scene.add(lrDoorInnerTop);

    // Helper: Build 2-Tiered Suede Panels, Gold Brass Inlays, Upper LED Light Slits & Dark Base/Crown Trim
    const trPanelLowH = 3.60;
    const trPanelHighH = 2.22;
    const trLowY = 0.22 + trPanelLowH / 2;   // 2.02m
    const trHighY = 3.88 + trPanelHighH / 2; // 4.99m
    const trSconceBodyGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.44, 14);
    const trSconceGlowGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.05, 14);

    function addTicketWallBayDetails(x0, z0, x1, z1, nx, nz, bayCount, sconceIndices, ledIndices) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ang = Math.atan2(x1 - x0, z1 - z0);
      const midX = (x0 + x1) / 2;
      const midZ = (z0 + z1) / 2;

      // Dark architectural baseboard & crown molding
      const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, len), ticketDarkTrimMat);
      baseTrim.rotation.y = ang;
      baseTrim.position.set(midX + nx * 0.03, 0.11, midZ + nz * 0.03);
      scene.add(baseTrim);

      const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, len), ticketDarkTrimMat);
      crownTrim.rotation.y = ang;
      crownTrim.position.set(midX + nx * 0.04, MALL_HEIGHT - 0.15, midZ + nz * 0.04);
      scene.add(crownTrim);

      const baySpan = len / bayCount;
      for (let i = 0; i < bayCount; i++) {
        const t = (i + 0.5) / bayCount;
        const bx = x0 + (x1 - x0) * t;
        const bz = z0 + (z1 - z0) * t;

        // Raised bevel suede lower & upper panel blocks (crisp shadow seam between them)
        const lowP = new THREE.Mesh(new THREE.BoxGeometry(0.03, trPanelLowH - 0.04, baySpan - 0.06), ticketPlumWallMat);
        lowP.rotation.y = ang;
        lowP.position.set(bx + nx * 0.015, trLowY, bz + nz * 0.015);
        scene.add(lowP);

        const highP = new THREE.Mesh(new THREE.BoxGeometry(0.03, trPanelHighH - 0.04, baySpan - 0.06), ticketPlumWallMat);
        highP.rotation.y = ang;
        highP.position.set(bx + nx * 0.015, trHighY, bz + nz * 0.015);
        scene.add(highP);
      }
    }

    // Apply clean 2-tiered Wine-Red suede acoustic paneling to all 4 Ticket Room walls (no gold strips/LED slits/sconces)
    const trBackX = -halfW - lrW; // -20.5m
    addTicketWallBayDetails(trBackX, -66.04, trBackX, -75.96, 1, 0, 6, [], []);
    addTicketWallBayDetails(-halfW - 0.22, -66.04, trBackX, -66.04, 0, -1, 8, [], []);
    addTicketWallBayDetails(trBackX, -75.96, -halfW - 0.22, -75.96, 0, 1, 8, [], []);
    addTicketWallBayDetails(-halfW - 0.21, -66.04, -halfW - 0.21, -69.30, -1, 0, 2, [], []);
    addTicketWallBayDetails(-halfW - 0.21, -72.70, -halfW - 0.21, -75.96, -1, 0, 2, [], []);

    // 5.0B. UNIQUE ARCHITECTURAL TICKET COUNTER (Fluted Walnut + Waterfall Marble + PC & Customer Tablets + 3 Vertical LEDs)
    const tcGroup = new THREE.Group();
    tcGroup.position.set(-17.8, 0, lrCenterZ);

    const tcBodyMat = new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.48, metalness: 0.14 });
    const tcTopMat = new THREE.MeshStandardMaterial({ color: 0x0e0e11, roughness: 0.20, metalness: 0.28 });
    const tcAlumMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.28, metalness: 0.78 });
    const tcGlassDivMat = new THREE.MeshStandardMaterial({
      color: 0xa8c8d8,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.2,
      side: THREE.DoubleSide
    });

    const tcStraightL = 4.8;
    const tcDepth = 1.06;
    const tcRadius = tcDepth / 2;

    // Recessed dark architectural toe-kick plinth (no protruding white bar)
    const tcToeKick = new THREE.Mesh(new THREE.BoxGeometry(tcDepth - 0.18, 0.12, tcStraightL), tcTopMat);
    tcToeKick.position.set(-0.04, 0.06, 0);
    tcGroup.add(tcToeKick);

    // Fluted dark-walnut front fascia + matte-obsidian inner core + rounded ends
    const tcCore = new THREE.Mesh(new THREE.BoxGeometry(tcDepth - 0.06, 0.88, tcStraightL), tcBodyMat);
    tcCore.position.set(0, 0.56, 0);
    tcGroup.add(tcCore);

    const tcFrontWood = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.86, tcStraightL - 0.04), woodWallMat);
    tcFrontWood.position.set(tcDepth / 2 - 0.02, 0.56, 0);
    tcGroup.add(tcFrontWood);

    [-tcStraightL / 2, tcStraightL / 2].forEach((ez) => {
      const endCyl = new THREE.Mesh(new THREE.CylinderGeometry(tcRadius - 0.02, tcRadius - 0.02, 0.88, 24), woodWallMat);
      endCyl.position.set(0, 0.56, ez);
      tcGroup.add(endCyl);

      const endToe = new THREE.Mesh(new THREE.CylinderGeometry(tcRadius - 0.10, tcRadius - 0.10, 0.12, 24), tcTopMat);
      endToe.position.set(-0.02, 0.06, ez);
      tcGroup.add(endToe);

      const endMarble = new THREE.Mesh(new THREE.CylinderGeometry(tcRadius + 0.03, tcRadius + 0.03, 0.08, 24), tcTopMat);
      endMarble.position.set(0, 1.04, ez);
      tcGroup.add(endMarble);
    });

    // Waterfall Dark Marble Countertop + Sleek Raised Transaction Ledge
    const tcTopSlab = new THREE.Mesh(new THREE.BoxGeometry(tcDepth + 0.06, 0.08, tcStraightL), tcTopMat);
    tcTopSlab.position.set(0, 1.04, 0);
    tcGroup.add(tcTopSlab);

    // Slim recessed brass accent reveal under countertop
    const tcSubBrass = new THREE.Mesh(new THREE.BoxGeometry(tcDepth + 0.02, 0.025, tcStraightL), doorBrassTrimMat);
    tcSubBrass.position.set(0.01, 0.99, 0);
    tcGroup.add(tcSubBrass);

    // 4 Sleek Glass & Brass Station Dividers along front counter
    [-tcStraightL / 2, -tcStraightL / 6, tcStraightL / 6, tcStraightL / 2].forEach((dz) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.90, 0.03), doorBrassTrimMat);
      pillar.position.set(tcDepth / 2 + 0.01, 0.56, dz);
      tcGroup.add(pillar);

      if (Math.abs(dz) < tcStraightL / 2 - 0.1) {
        const glassWing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 0.015), tcGlassDivMat);
        glassWing.position.set(0.18, 1.25, dz);
        tcGroup.add(glassWing);
      }
    });

    // Shared CanvasTexture for Staff PC Monitor POS UI + Customer Tablet UI
    const posUiCanvas = document.createElement('canvas');
    posUiCanvas.width = 256;
    posUiCanvas.height = 144;
    const puCtx = posUiCanvas.getContext('2d');
    puCtx.fillStyle = '#0c1118';
    puCtx.fillRect(0, 0, 256, 144);
    puCtx.fillStyle = '#d4af37';
    puCtx.fillRect(0, 0, 256, 22);
    puCtx.fillStyle = '#140c08';
    puCtx.font = 'bold 11px Arial, sans-serif';
    puCtx.fillText('VIEV BOX OFFICE · SEAT MAP', 10, 15);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        puCtx.fillStyle = (r === 2 && c > 2 && c < 6) ? '#f0c966' : '#2d3b4e';
        puCtx.fillRect(16 + c * 28, 36 + r * 22, 20, 14);
      }
    }
    const posUiTex = new THREE.CanvasTexture(posUiCanvas);
    posUiTex.colorSpace = THREE.SRGBColorSpace;
    const posScreenMat = new THREE.MeshBasicMaterial({ map: posUiTex });

    // 3 Proper Staff PC Setups + Customer Tilted Tablets + NFC Readers + Ticket Printers
    const monBodyGeo = new THREE.BoxGeometry(0.028, 0.36, 0.62);
    const monFaceGeo = new THREE.PlaneGeometry(0.58, 0.32);
    const standGeo = new THREE.BoxGeometry(0.035, 0.16, 0.08);
    const baseGeo = new THREE.BoxGeometry(0.16, 0.018, 0.22);
    const kbGeo = new THREE.BoxGeometry(0.14, 0.014, 0.36);
    const tabletBodyGeo = new THREE.BoxGeometry(0.016, 0.20, 0.30);
    const tabletFaceGeo = new THREE.PlaneGeometry(0.28, 0.18);
    const printerGeo = new THREE.BoxGeometry(0.14, 0.12, 0.14);
    const cardGeo = new THREE.BoxGeometry(0.09, 0.12, 0.075);

    [-tcStraightL / 3, 0, tcStraightL / 3].forEach((pz) => {
      // Staff Widescreen iMac-style PC Setup (facing staff -X)
      const mon = new THREE.Mesh(monBodyGeo, tcAlumMat);
      mon.position.set(-0.08, 1.34, pz);
      mon.rotation.z = 0.06;
      tcGroup.add(mon);

      const monScreen = new THREE.Mesh(monFaceGeo, posScreenMat);
      monScreen.rotation.y = -Math.PI / 2;
      monScreen.position.set(-0.096, 1.34, pz);
      tcGroup.add(monScreen);

      const stand = new THREE.Mesh(standGeo, tcAlumMat);
      stand.position.set(-0.05, 1.15, pz);
      tcGroup.add(stand);

      const sBase = new THREE.Mesh(baseGeo, tcAlumMat);
      sBase.position.set(-0.05, 1.09, pz);
      tcGroup.add(sBase);

      const keyboard = new THREE.Mesh(kbGeo, tcAlumMat);
      keyboard.position.set(-0.24, 1.09, pz);
      tcGroup.add(keyboard);

      // Customer-Facing Tilted Tablet Kiosk (facing customer +X)
      const tab = new THREE.Mesh(tabletBodyGeo, tcAlumMat);
      tab.position.set(0.26, 1.22, pz);
      tab.rotation.z = -0.45;
      tcGroup.add(tab);

      const tabScreen = new THREE.Mesh(tabletFaceGeo, posScreenMat);
      tabScreen.rotation.y = Math.PI / 2;
      tabScreen.rotation.order = 'YXZ';
      tabScreen.rotation.x = -0.45;
      tabScreen.position.set(0.272, 1.225, pz);
      tcGroup.add(tabScreen);

      const tabStand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.06), tcAlumMat);
      tabStand.position.set(0.24, 1.13, pz);
      tcGroup.add(tabStand);

      // Thermal Ticket Printer & Tap-to-Pay NFC Terminal
      const printer = new THREE.Mesh(printerGeo, tcTopMat);
      printer.position.set(0.10, 1.14, pz + 0.44);
      tcGroup.add(printer);

      const cardTap = new THREE.Mesh(cardGeo, tcTopMat);
      cardTap.position.set(0.22, 1.14, pz - 0.36);
      cardTap.rotation.z = -0.35;
      tcGroup.add(cardTap);
    });

    const tcUnderLight = new THREE.PointLight(0xffcb78, 0.45, 6, 2.0);
    tcUnderLight.position.set(0.75, 0.35, 0);
    tcGroup.add(tcUnderLight);
    scene.add(tcGroup);

    // VIEV.inc Brushed-Gold Logo centered on Back Wall above Ticket Counter
    const vievIncLogoTex = textureLoader.load('assets/viev-inc-logo.png');
    vievIncLogoTex.colorSpace = THREE.SRGBColorSpace;
    const vievIncLogoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.25),
      new THREE.MeshBasicMaterial({ map: vievIncLogoTex, transparent: true, alphaTest: 0.05 })
    );
    vievIncLogoMesh.rotation.y = Math.PI / 2;
    vievIncLogoMesh.position.set(trBackX + 0.06, 3.25, lrCenterZ);
    scene.add(vievIncLogoMesh);

    const logoBackGlow = new THREE.PointLight(0xffcf7a, 0.55, 7, 2.0);
    logoBackGlow.position.set(trBackX + 0.55, 3.25, lrCenterZ);
    scene.add(logoBackGlow);

    // Right Wall Vertical LED Poster ("DRISHYAM: THE CONCLUSION") + Left Wall Big Widescreen Muted LED Video Screen
    const poster300Tex = textureLoader.load('assets/drishyam-poster.jpg');
    poster300Tex.colorSpace = THREE.SRGBColorSpace;
    const poster300Mat = new THREE.MeshBasicMaterial({ map: poster300Tex });
    {
      const ledX = -12.8;
      const ledY = 2.65;
      const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.58, 0.05), tcTopMat);
      ledFrame.position.set(ledX, ledY, -66.04 - 0.045);
      scene.add(ledFrame);

      const bScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.30, 2.48), poster300Mat);
      bScreen.rotation.y = Math.PI;
      bScreen.position.set(ledX, ledY, -66.04 - 0.075);
      scene.add(bScreen);
    }

    // Big Widescreen Bezelless LED Screen on Lounge Left Wall (z = -75.96) playing muted looping feature video
    {
      const loungeVid = document.createElement('video');
      loungeVid.src = 'song/lounge_screen.mp4';
      loungeVid.loop = true;
      loungeVid.muted = true;
      loungeVid.playsInline = true;
      loungeVid.autoplay = true;
      loungeVid.preload = 'auto';
      loungeVid.crossOrigin = 'anonymous';
      loungeVid.play().catch(() => { });
      const ensureLoungePlay = () => {
        if (loungeVid.paused) loungeVid.play().catch(() => { });
      };
      window.addEventListener('pointerdown', ensureLoungePlay, { once: true });
      window.addEventListener('keydown', ensureLoungePlay, { once: true });

      const loungeVidTex = new THREE.VideoTexture(loungeVid);
      loungeVidTex.colorSpace = THREE.SRGBColorSpace;
      loungeVidTex.minFilter = THREE.LinearFilter;
      loungeVidTex.magFilter = THREE.LinearFilter;
      const loungeVidMat = new THREE.MeshBasicMaterial({ map: loungeVidTex });

      const bigX = -12.8;
      const bigY = 3.05;
      const bigW = 6.4;
      const bigH = 3.6;
      const bigFrame = new THREE.Mesh(new THREE.BoxGeometry(bigW + 0.14, bigH + 0.14, 0.06), tcTopMat);
      bigFrame.position.set(bigX, bigY, -75.96 + 0.045);
      scene.add(bigFrame);

      const bigScreen = new THREE.Mesh(new THREE.PlaneGeometry(bigW, bigH), loungeVidMat);
      bigScreen.position.set(bigX, bigY, -75.96 + 0.085);
      scene.add(bigScreen);
    }

    // Two Brushed-Gold Luxury Planters (Left & Right of Ticket Counter)
    const plantGoldMat = new THREE.MeshStandardMaterial({ color: 0xc8a45a, roughness: 0.28, metalness: 0.85 });
    const plantSoilMat = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.95 });
    const plantLeafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b2e, roughness: 0.52, side: THREE.DoubleSide });
    const plantLeafLightMat = new THREE.MeshStandardMaterial({ color: 0x4b8a3e, roughness: 0.48, side: THREE.DoubleSide });
    const potGeo = new THREE.CylinderGeometry(0.26, 0.22, 0.68, 22);
    const soilGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 18);
    const bladeGeo = new THREE.ConeGeometry(0.055, 0.78, 5);
    const monsteraGeo = new THREE.CircleGeometry(0.18, 7);

    [
      { px: -17.7, pz: -66.95 },
      { px: -17.7, pz: -75.05 }
    ].forEach(({ px, pz }, pIdx) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0, pz);

      const pot = new THREE.Mesh(potGeo, plantGoldMat);
      pot.position.y = 0.34;
      pGroup.add(pot);

      const soil = new THREE.Mesh(soilGeo, plantSoilMat);
      soil.position.y = 0.67;
      pGroup.add(soil);

      // Upright variegated snake-plant blades + fanned monstera leaves
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + pIdx * 0.4;
        const rad = (i % 3) * 0.06 + 0.04;
        const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? plantLeafMat : plantLeafLightMat);
        blade.position.set(Math.cos(ang) * rad, 1.02 + (i % 3) * 0.07, Math.sin(ang) * rad);
        blade.rotation.z = Math.cos(ang) * 0.16;
        blade.rotation.x = Math.sin(ang) * 0.16;
        blade.scale.set(1.0, 0.85 + (i % 3) * 0.14, 0.25);
        pGroup.add(blade);
      }
      for (let j = 0; j < 7; j++) {
        const ang = (j / 7) * Math.PI * 2 + 0.3;
        const leaf = new THREE.Mesh(monsteraGeo, j % 2 === 0 ? plantLeafLightMat : plantLeafMat);
        leaf.position.set(Math.cos(ang) * 0.20, 0.92 + (j % 2) * 0.14, Math.sin(ang) * 0.20);
        leaf.rotation.x = -Math.PI / 2 + 0.55;
        leaf.rotation.z = ang;
        leaf.scale.set(1.25, 0.95, 1);
        pGroup.add(leaf);
      }
      scene.add(pGroup);
    });

    // Luxury Sculpted Burgundy Velvet 3-Seater Sofa with Brushed-Gold Base & Plump Damask Pillows (Right Side, z = -75.35)
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-10.2, 0, -75.35);

    // Rich Deep Oxblood Crushed-Velvet Texture (contrasts cleanly with lighter Wine-Red walls)
    const velvetCanv = document.createElement('canvas');
    velvetCanv.width = 256;
    velvetCanv.height = 256;
    const vCtx = velvetCanv.getContext('2d');
    const vGrad = vCtx.createLinearGradient(0, 0, 256, 256);
    vGrad.addColorStop(0, '#360814');
    vGrad.addColorStop(0.5, '#25050d');
    vGrad.addColorStop(1, '#3d0a17');
    vCtx.fillStyle = vGrad;
    vCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      vCtx.fillStyle = i % 2 === 0 ? 'rgba(255,190,205,0.03)' : 'rgba(0,0,0,0.06)';
      vCtx.fillRect((i * 73) % 256, (i * 137) % 256, 2, 2);
    }
    const velvetTex = new THREE.CanvasTexture(velvetCanv);
    velvetTex.colorSpace = THREE.SRGBColorSpace;
    velvetTex.wrapS = velvetTex.wrapT = THREE.RepeatWrapping;
    const sofaVelvetMat = new THREE.MeshStandardMaterial({ map: velvetTex, roughness: 0.72, metalness: 0.08 });

    // Damask Gold & Deep Emerald Pillow Textures
    const damaskCanv = document.createElement('canvas');
    damaskCanv.width = 128;
    damaskCanv.height = 128;
    const dCtx = damaskCanv.getContext('2d');
    dCtx.fillStyle = '#9c7832';
    dCtx.fillRect(0, 0, 128, 128);
    dCtx.strokeStyle = 'rgba(245,215,130,0.45)';
    dCtx.lineWidth = 2;
    for (let y = 8; y < 128; y += 16) {
      for (let x = 8; x < 128; x += 16) {
        dCtx.beginPath();
        dCtx.arc(x, y, 5, 0, Math.PI * 2);
        dCtx.stroke();
      }
    }
    const damaskTex = new THREE.CanvasTexture(damaskCanv);
    damaskTex.colorSpace = THREE.SRGBColorSpace;
    const pillowGoldMat = new THREE.MeshStandardMaterial({ map: damaskTex, roughness: 0.48, metalness: 0.38 });
    const pillowEmeraldMat = new THREE.MeshStandardMaterial({ color: 0x113624, roughness: 0.76, metalness: 0.06 });

    // Helper for soft beveled upholstered cushions
    function makePlushBox(w, h, d, bevel = 0.04) {
      const sw = w - bevel * 2;
      const sh = h - bevel * 2;
      const shape = new THREE.Shape();
      const r = Math.min(0.05, sw * 0.15, sh * 0.15);
      shape.moveTo(-sw / 2 + r, -sh / 2);
      shape.lineTo(sw / 2 - r, -sh / 2);
      shape.quadraticCurveTo(sw / 2, -sh / 2, sw / 2, -sh / 2 + r);
      shape.lineTo(sw / 2, sh / 2 - r);
      shape.quadraticCurveTo(sw / 2, sh / 2, sw / 2 - r, sh / 2);
      shape.lineTo(-sw / 2 + r, sh / 2);
      shape.quadraticCurveTo(-sw / 2, sh / 2, -sw / 2, sh / 2 - r);
      shape.lineTo(-sw / 2, -sh / 2 + r);
      shape.quadraticCurveTo(-sw / 2, -sh / 2, -sw / 2 + r, -sh / 2);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: d - bevel * 2,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 4
      });
      geo.center();
      return geo;
    }

    // Brushed-gold plinth rail & 6 angled tapered brass legs
    const sofaRail = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.045, 0.94), plantGoldMat);
    sofaRail.position.set(0, 0.175, 0);
    sofaGroup.add(sofaRail);

    const sofaLegGeo = new THREE.CylinderGeometry(0.026, 0.013, 0.16, 12);
    [-1.40, 0, 1.40].forEach((lx) => {
      [-0.42, 0.42].forEach((lz) => {
        const leg = new THREE.Mesh(sofaLegGeo, plantGoldMat);
        leg.position.set(lx, 0.08, lz);
        leg.rotation.z = lx < 0 ? 0.12 : (lx > 0 ? -0.12 : 0);
        sofaGroup.add(leg);
      });
    });

    // Upholstered lower deck & sculpted back rail
    const sofaBase = new THREE.Mesh(makePlushBox(2.90, 0.16, 0.92, 0.03), sofaVelvetMat);
    sofaBase.position.set(0, 0.27, 0);
    sofaGroup.add(sofaBase);

    const sofaBackFrame = new THREE.Mesh(makePlushBox(2.90, 0.62, 0.18, 0.04), sofaVelvetMat);
    sofaBackFrame.position.set(0, 0.60, -0.37);
    sofaGroup.add(sofaBackFrame);

    // Sloped tapered designer armrests (Extrude profile along X)
    const armProfile = new THREE.Shape();
    armProfile.moveTo(-0.46, 0);
    armProfile.lineTo(0.46, 0);
    armProfile.lineTo(0.44, 0.36);
    armProfile.quadraticCurveTo(0.38, 0.42, -0.44, 0.50);
    armProfile.closePath();
    const armGeo = new THREE.ExtrudeGeometry(armProfile, {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 4
    });
    armGeo.rotateY(Math.PI / 2);
    armGeo.center();
    [-1.38, 1.38].forEach((ax) => {
      const arm = new THREE.Mesh(armGeo, sofaVelvetMat);
      arm.position.set(ax, 0.47, 0);
      sofaGroup.add(arm);
    });

    // 3 Plush Rounded Seat Cushions + 3 Sculpted Backrest Cushions
    const seatCushGeo = makePlushBox(0.84, 0.17, 0.74, 0.045);
    const backCushGeo = makePlushBox(0.83, 0.44, 0.21, 0.05);
    [-0.85, 0, 0.85].forEach((cx) => {
      const seatCush = new THREE.Mesh(seatCushGeo, sofaVelvetMat);
      seatCush.position.set(cx, 0.40, 0.06);
      sofaGroup.add(seatCush);

      const backCush = new THREE.Mesh(backCushGeo, sofaVelvetMat);
      backCush.position.set(cx, 0.67, -0.21);
      backCush.rotation.x = -0.11;
      sofaGroup.add(backCush);
    });

    // 5 Plump Rounded Accent Throw Pillows (Emerald Velvet, Damask Gold, Deep Burgundy)
    const plumpPillowGeo = new THREE.SphereGeometry(0.18, 16, 12);
    plumpPillowGeo.scale(1.05, 0.95, 0.38);
    [
      { x: -1.06, z: -0.04, ry: 0.42, mat: pillowEmeraldMat },
      { x: -0.78, z: -0.07, ry: 0.18, mat: sofaVelvetMat },
      { x: 0.02, z: -0.08, ry: -0.08, mat: pillowGoldMat },
      { x: 0.35, z: -0.09, ry: -0.22, mat: pillowEmeraldMat },
      { x: 1.04, z: -0.04, ry: -0.40, mat: sofaVelvetMat }
    ].forEach((p) => {
      const pil = new THREE.Mesh(plumpPillowGeo, p.mat);
      pil.position.set(p.x, 0.58, p.z);
      pil.rotation.set(-0.26, p.ry, 0);
      sofaGroup.add(pil);
    });
    scene.add(sofaGroup);


    const stBaseGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.04, 16);
    const stPoleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.92, 12);
    const stTopGeo = new THREE.SphereGeometry(0.042, 14, 12);
    [
      [-15.3, -70.1], [-16.6, -70.1],
      [-15.3, -71.9], [-16.6, -71.9]
    ].forEach(([sx, sz]) => {
      const sb = new THREE.Mesh(stBaseGeo, doorBrassTrimMat);
      sb.position.set(sx, 0.02, sz);
      scene.add(sb);
      const sp = new THREE.Mesh(stPoleGeo, doorBrassTrimMat);
      sp.position.set(sx, 0.48, sz);
      scene.add(sp);
      const st = new THREE.Mesh(stTopGeo, doorBrassTrimMat);
      st.position.set(sx, 0.96, sz);
      scene.add(st);
    });
    [-70.1, -71.9].forEach((rz) => {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 10), ticketPlumWallMat);
      rope.rotation.z = Math.PI / 2;
      rope.position.set(-15.95, 0.80, rz);
      scene.add(rope);
    });

    const lrLight = new THREE.PointLight(0xffddb0, 0.90, 22, 1.7);
    lrLight.position.set(-halfW - lrW * 0.3, MALL_HEIGHT - 0.6, lrCenterZ);
    scene.add(lrLight);

    const lrLight2 = new THREE.PointLight(0xffddb0, 0.90, 22, 1.7);
    lrLight2.position.set(-halfW - lrW * 0.72, MALL_HEIGHT - 0.6, lrCenterZ);
    scene.add(lrLight2);
    cinemaScreenXState.hallBleedLights.push(
      { light: lrLight, base: 0.90 },
      { light: lrLight2, base: 0.90 }
    );

    // Architectural "TICKETS · BOX OFFICE" Gold Plaque above Glass Double Door
    const tSignCanvas = document.createElement('canvas');
    tSignCanvas.width = 512;
    tSignCanvas.height = 128;
    const tsCtx = tSignCanvas.getContext('2d');
    tsCtx.fillStyle = '#140c08';
    tsCtx.fillRect(0, 0, 512, 128);
    tsCtx.strokeStyle = '#d4af37';
    tsCtx.lineWidth = 4;
    tsCtx.strokeRect(8, 8, 496, 112);
    tsCtx.font = '600 42px "Cinzel", Georgia, serif';
    tsCtx.textAlign = 'center';
    tsCtx.textBaseline = 'middle';
    tsCtx.fillStyle = '#f2cf74';
    tsCtx.fillText('TICKET LOUNGE', 256, 66);
    const tSignTex = new THREE.CanvasTexture(tSignCanvas);
    tSignTex.colorSpace = THREE.SRGBColorSpace;
    const ticketSignMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.65),
      new THREE.MeshStandardMaterial({ map: tSignTex, emissiveMap: tSignTex, emissive: new THREE.Color(0xffe08a), emissiveIntensity: 0.35, roughness: 0.35 })
    );
    ticketSignMesh.rotation.y = Math.PI / 2;
    ticketSignMesh.position.set(-halfW + 0.22, lrDoorH + 0.55, lrDoorZ);
    scene.add(ticketSignMesh);

    // Colour textures: older Three.js uses .encoding, newer uses .colorSpace
    const markColorTexture = (tex) => {
      if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
      else tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = isMobileDevice ? 2 : 8;
    };

    // Lay floor textures out in metres so the pattern never stretches across wide steps
    const applyMetreUVs = (mesh, tile) => {
      const p = mesh.geometry.attributes.position;
      const n = mesh.geometry.attributes.normal;
      const uv = mesh.geometry.attributes.uv;
      const o = mesh.position;
      const flat = mesh.rotation.x !== 0;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) + o.x;
        const y = p.getY(i) + (flat ? -o.z : o.y);
        const z = p.getZ(i) + (flat ? o.y : o.z);
        if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x / tile, -z / tile);
        else if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z / tile, y / tile);
        else uv.setXY(i, x / tile, y / tile);
      }
      uv.needsUpdate = true;
    };

    // 5.1. SHARED CINEMA AUDITORIUM BUILDER (Creates Identical Cinema 1 & Extended-Scale Cinema 2)
    const hallW = 24.0;
    const hallMinX = -20.8;
    const hallMaxX = 3.2; // Right wall sits beside the right-side entry corridor
    const hallCenterX = (hallMinX + hallMaxX) / 2; // -8.8m

    const stairCorridorMinX = -1.6; // Left stair wall keeps same 4.8m width all the way up the stairs
    const stairCorridorW = hallMaxX - stairCorridorMinX; // 4.8m (-1.6m to +3.2m)
    const stairCenterX = (stairCorridorMinX + hallMaxX) / 2; // +0.8m (aligned with single door)

    // Procedural Luxury Royal Crimson Velvet Carpet Texture (woven art-deco diamond + pile grain)
    const carpetCanvas = document.createElement('canvas');
    carpetCanvas.width = 256;
    carpetCanvas.height = 256;
    const cpCtx = carpetCanvas.getContext('2d');
    cpCtx.fillStyle = '#4e0a14';
    cpCtx.fillRect(0, 0, 256, 256);

    for (let y = -256; y < 256; y += 32) {
      const gold = y % 128 === 0;
      cpCtx.strokeStyle = gold ? 'rgba(176, 136, 78, 0.42)' : 'rgba(112, 24, 38, 0.60)';
      cpCtx.lineWidth = gold ? 3 : 2;
      cpCtx.beginPath();
      cpCtx.moveTo(0, y);
      cpCtx.lineTo(256, y + 256);
      cpCtx.stroke();
      cpCtx.beginPath();
      cpCtx.moveTo(256, y);
      cpCtx.lineTo(0, y + 256);
      cpCtx.stroke();
      cpCtx.beginPath();
      cpCtx.moveTo(0, y + 256);
      cpCtx.lineTo(256, y + 512);
      cpCtx.stroke();
      cpCtx.beginPath();
      cpCtx.moveTo(256, y + 256);
      cpCtx.lineTo(0, y + 512);
      cpCtx.stroke();
    }
    for (let i = 0; i < 1800; i++) {
      const bright = Math.random() > 0.5;
      cpCtx.fillStyle = bright ? 'rgba(130, 24, 38, 0.24)' : 'rgba(28, 4, 8, 0.30)';
      cpCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const redCarpetTex = new THREE.CanvasTexture(carpetCanvas);
    redCarpetTex.wrapS = THREE.RepeatWrapping;
    redCarpetTex.wrapT = THREE.RepeatWrapping;
    redCarpetTex.repeat.set(1, 1);
    markColorTexture(redCarpetTex);

    const hallFloorMat = new THREE.MeshStandardMaterial({
      map: redCarpetTex,
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.02
    });

    // Matte Charcoal Acoustic Wall Texture (vertical fabric pleats matching cinema seats #242428)
    const wallAccCanvas = document.createElement('canvas');
    wallAccCanvas.width = 128;
    wallAccCanvas.height = 128;
    const waCtx = wallAccCanvas.getContext('2d');
    waCtx.fillStyle = '#242428';
    waCtx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      waCtx.fillStyle = x % 16 === 0 ? 'rgba(50, 50, 56, 0.45)' : 'rgba(18, 18, 22, 0.45)';
      waCtx.fillRect(x, 0, 4, 128);
    }
    const wallAccTex = new THREE.CanvasTexture(wallAccCanvas);
    wallAccTex.wrapS = THREE.RepeatWrapping;
    wallAccTex.wrapT = THREE.RepeatWrapping;
    wallAccTex.repeat.set(24, 6);
    markColorTexture(wallAccTex);

    const hallWallMat = new THREE.MeshStandardMaterial({
      map: wallAccTex,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.04,
      side: THREE.DoubleSide
    });

    // Deep Matte Cotton-Black Carpet/Fabric Material (for Entrance Stairs & Front Display Stage)
    const cottonCanvas = document.createElement('canvas');
    cottonCanvas.width = 128;
    cottonCanvas.height = 128;
    const ctCtx = cottonCanvas.getContext('2d');
    ctCtx.fillStyle = '#1a1a1e';
    ctCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2400; i++) {
      const v = 20 + Math.floor(Math.random() * 14);
      ctCtx.fillStyle = `rgb(${v},${v},${v + 2})`;
      ctCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const cottonBlackTex = new THREE.CanvasTexture(cottonCanvas);
    cottonBlackTex.wrapS = THREE.RepeatWrapping;
    cottonBlackTex.wrapT = THREE.RepeatWrapping;
    cottonBlackTex.repeat.set(1, 1);
    markColorTexture(cottonBlackTex);
    const cottonBlackFloorMat = new THREE.MeshStandardMaterial({
      map: cottonBlackTex,
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0
    });

    // Shared Ceiling Suede & Star Textures
    const ceilCanvas = document.createElement('canvas');
    ceilCanvas.width = 256;
    ceilCanvas.height = 256;
    const cCtx = ceilCanvas.getContext('2d');
    cCtx.fillStyle = '#171412';
    cCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3600; i++) {
      const shade = 18 + Math.floor(Math.random() * 14);
      cCtx.fillStyle = `rgb(${shade + 2},${shade},${shade - 2})`;
      cCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const ceilSuedeTex = new THREE.CanvasTexture(ceilCanvas);
    ceilSuedeTex.wrapS = THREE.RepeatWrapping;
    ceilSuedeTex.wrapT = THREE.RepeatWrapping;
    ceilSuedeTex.repeat.set(6, 6);
    markColorTexture(ceilSuedeTex);

    const starCanvas = document.createElement('canvas');
    starCanvas.width = 512;
    starCanvas.height = 512;
    const stCtx = starCanvas.getContext('2d');
    stCtx.fillStyle = '#161311';
    stCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) {
      const sx = Math.random() * 512;
      const sy = Math.random() * 512;
      const r = Math.random() > 0.85 ? 1.6 : 0.9;
      stCtx.fillStyle = Math.random() > 0.3 ? 'rgba(255, 248, 232, 0.92)' : 'rgba(255, 224, 170, 0.85)';
      stCtx.beginPath();
      stCtx.arc(sx, sy, r, 0, Math.PI * 2);
      stCtx.fill();
    }
    const ceilStarTex = new THREE.CanvasTexture(starCanvas);
    markColorTexture(ceilStarTex);

    const ceilSoffitMat = new THREE.MeshStandardMaterial({
      map: ceilSuedeTex,
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.02
    });
    const ceilShadowMat = new THREE.MeshStandardMaterial({
      color: 0x070606,
      roughness: 0.95,
      metalness: 0.05
    });
    const downlightRimMat = new THREE.MeshStandardMaterial({
      color: 0x1b1815,
      roughness: 0.45,
      metalness: 0.6
    });
    const dlRimGeo = new THREE.RingGeometry(0.19, 0.27, 24);
    dlRimGeo.rotateX(Math.PI / 2);
    const dlDiscGeo = new THREE.CircleGeometry(0.19, 24);
    dlDiscGeo.rotateX(Math.PI / 2);

    // Exit sign texture
    const exitCanvas = document.createElement('canvas');
    exitCanvas.width = 256;
    exitCanvas.height = 96;
    const exCtx = exitCanvas.getContext('2d');
    exCtx.fillStyle = '#0c4f24';
    exCtx.fillRect(0, 0, 256, 96);
    exCtx.strokeStyle = '#6bff9c';
    exCtx.lineWidth = 6;
    exCtx.strokeRect(4, 4, 248, 88);
    exCtx.font = 'bold 52px Arial, sans-serif';
    exCtx.textAlign = 'center';
    exCtx.textBaseline = 'middle';
    exCtx.fillStyle = '#e8fff0';
    exCtx.fillText('EXIT', 128, 50);
    const exitTex = new THREE.CanvasTexture(exitCanvas);
    markColorTexture(exitTex);
    const exitSignMat = new THREE.MeshStandardMaterial({ map: exitTex, emissiveMap: exitTex, emissive: new THREE.Color(0x4dff88), emissiveIntensity: 1.4 });

    const cinemaSconceBodyGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.52, 16);
    const cinemaSconceGlowGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16);

    // 5.2. SCULPTED SEAMLESS VIEV LUXURY CINEMA SEATS & SHARED GEOMETRIES
    cinemaSeatColliders.length = 0;
    cinemaSeats.length = 0;
    cinemaHalls.length = 0;

    const leatherCanvas = document.createElement('canvas');
    leatherCanvas.width = 256;
    leatherCanvas.height = 256;
    const lCtx = leatherCanvas.getContext('2d');
    lCtx.fillStyle = '#40302a';
    lCtx.fillRect(0, 0, 256, 256);
    // Fine pebble grain (also drives the bump map)
    for (let i = 0; i < 9000; i++) {
      lCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,225,200,0.07)' : 'rgba(0,0,0,0.20)';
      lCtx.beginPath();
      lCtx.arc(Math.random() * 256, Math.random() * 256, 0.6 + Math.random() * 1.1, 0, Math.PI * 2);
      lCtx.fill();
    }
    const leatherTex = new THREE.CanvasTexture(leatherCanvas);
    leatherTex.wrapS = THREE.RepeatWrapping;
    leatherTex.wrapT = THREE.RepeatWrapping;
    leatherTex.repeat.set(3, 3);
    markColorTexture(leatherTex);

    const seatHeadMatCache = {};
    function getSeatHeadMat(label) {
      if (seatHeadMatCache[label]) return seatHeadMatCache[label];
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#40302a';
      ctx.fillRect(0, 0, 128, 64);
      ctx.strokeStyle = 'rgba(180, 155, 105, 0.22)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(4, 4, 120, 56);
      ctx.setLineDash([]);
      ctx.font = '700 28px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#d4b262';
      ctx.fillText(label, 64, 33);
      const tex = new THREE.CanvasTexture(c);
      markColorTexture(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.78,
        metalness: 0.04
      });
      seatHeadMatCache[label] = mat;
      return mat;
    }

    const seatLeatherMat = new THREE.MeshStandardMaterial({
      map: leatherTex,
      bumpMap: isMobileDevice ? null : leatherTex,
      bumpScale: 0.004,
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.03
    });
    const seatObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x090706,
      roughness: 0.42,
      metalness: 0.15
    });

    // Blend normals across soft edges, keep hard corners: cushions read as padded, not faceted
    function softenNormals(geo) {
      const pos = geo.attributes.position;
      const norm = geo.attributes.normal;
      const groups = new Map();
      const src = Float32Array.from(norm.array);
      for (let i = 0; i < pos.count; i++) {
        const key = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(i);
      }
      groups.forEach((ids) => {
        ids.forEach((i) => {
          let x = 0, y = 0, z = 0;
          ids.forEach((k) => {
            const dot = src[i * 3] * src[k * 3] + src[i * 3 + 1] * src[k * 3 + 1] + src[i * 3 + 2] * src[k * 3 + 2];
            if (dot > 0.6) { x += src[k * 3]; y += src[k * 3 + 1]; z += src[k * 3 + 2]; }
          });
          const len = Math.hypot(x, y, z) || 1;
          norm.setXYZ(i, x / len, y / len, z / len);
        });
      });
      return geo;
    }

    // Rounded panel for the seat backs (this is what you see from the row behind)
    function makeRoundedPanelGeo(w, h, d) {
      const bev = 0.022;
      const hw = w / 2 - bev;
      const hh = h / 2 - bev;
      const r = 0.075;
      const p = new THREE.Shape();
      p.moveTo(-hw + r, -hh);
      p.lineTo(hw - r, -hh);
      p.quadraticCurveTo(hw, -hh, hw, -hh + r);
      p.lineTo(hw, hh - r);
      p.quadraticCurveTo(hw, hh, hw - r, hh);
      p.lineTo(-hw + r, hh);
      p.quadraticCurveTo(-hw, hh, -hw, hh - r);
      p.lineTo(-hw, -hh + r);
      p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      const geo = new THREE.ExtrudeGeometry(p, {
        depth: d - bev * 2,
        bevelEnabled: true,
        bevelSegments: 2,
        curveSegments: 4,
        steps: 1,
        bevelSize: bev,
        bevelThickness: bev
      });
      geo.translate(0, 0, -(d - bev * 2) / 2);
      geo.computeVertexNormals();
      return softenNormals(geo);
    }

    function makeSculptedProfile(shape, width, bevelSize, bevelThick) {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: width,
        bevelEnabled: true,
        bevelSegments: 2,
        curveSegments: 5,
        steps: 1,
        bevelSize: bevelSize,
        bevelThickness: bevelThick
      });
      geo.rotateY(-Math.PI / 2);
      geo.translate(width / 2, 0, 0);
      geo.computeVertexNormals();
      return softenNormals(geo);
    }

    const makeCushionGeo = (w) => {
      const s = new THREE.Shape();
      s.moveTo(-0.26, 0.06);
      s.lineTo(0.28, 0.06);
      s.quadraticCurveTo(0.37, 0.08, 0.36, 0.21);
      s.quadraticCurveTo(0.35, 0.29, 0.22, 0.29);
      s.lineTo(-0.26, 0.27);
      s.closePath();
      return makeSculptedProfile(s, w, 0.032, 0.032);
    };

    const makePodGeo = (w, len, h) => {
      const s = new THREE.Shape();
      s.moveTo(-len * 0.48, 0.02);
      s.lineTo(len * 0.48, 0.02);
      s.lineTo(len * 0.48, h * 0.80);
      s.quadraticCurveTo(len * 0.46, h, len * 0.24, h);
      s.lineTo(-len * 0.42, h);
      s.quadraticCurveTo(-len * 0.48, h, -len * 0.48, h * 0.86);
      s.closePath();
      return makeSculptedProfile(s, w, 0.02, 0.02);
    };

    const makeBolsterGeo = (w, h, d) => {
      const s = new THREE.Shape();
      s.moveTo(-d / 2, 0);
      s.lineTo(d * 0.35, 0);
      s.quadraticCurveTo(d * 0.58, h * 0.5, d * 0.35, h);
      s.lineTo(-d / 2, h);
      s.closePath();
      return makeSculptedProfile(s, w, 0.035, 0.035);
    };

    const makeHeadrestGeo = (w, h, d) => {
      const s = new THREE.Shape();
      s.moveTo(-d * 0.4, 0);
      s.lineTo(d * 0.35, 0);
      s.quadraticCurveTo(d * 0.58, h * 0.5, d * 0.32, h);
      s.lineTo(-d * 0.38, h);
      s.closePath();
      return makeSculptedProfile(s, w, 0.04, 0.04);
    };

    function mergeSeatGeos(parts) {
      const geos = parts.map((p) => {
        const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
        if (!g.attributes.normal) g.computeVertexNormals();
        if (p.rx && !p.pivot) g.rotateX(p.rx);
        g.translate(p.x || 0, p.y || 0, p.z || 0);
        if (p.pivot) {
          if (p.rx) g.rotateX(p.rx);
          g.translate(p.pivot[0], p.pivot[1], p.pivot[2]);
        }
        return g;
      });
      let totalVerts = 0;
      for (let i = 0; i < geos.length; i++) totalVerts += geos[i].attributes.position.count;
      const pos = new Float32Array(totalVerts * 3);
      const norm = new Float32Array(totalVerts * 3);
      const uv = new Float32Array(totalVerts * 2);
      let off = 0;
      for (let i = 0; i < geos.length; i++) {
        const g = geos[i];
        const count = g.attributes.position.count;
        pos.set(g.attributes.position.array, off * 3);
        norm.set(g.attributes.normal.array, off * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, off * 2);
        off += count;
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
      out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      return out;
    }

    function createMergedSeatBundle(raw, isRecliner) {
      const recline = isRecliner ? -0.34 : -0.16;
      const armX = isRecliner ? 0.46 : 0.365;
      const backPivot = [0, 0.24, -0.22];

      const obsParts = [
        { geo: raw.base, x: 0, y: 0.035, z: 0 },
        { geo: raw.backShell, x: 0, y: 0.45, z: -0.05, rx: recline, pivot: backPivot },
        { geo: raw.armPod, x: -armX, y: 0.03, z: 0.02 },
        { geo: raw.armPod, x: armX, y: 0.03, z: 0.02 },
        { geo: raw.cupWell, x: armX, y: isRecliner ? 0.555 : 0.525, z: 0.30 }
      ];
      const leatherParts = [
        { geo: raw.cushion, x: 0, y: 0.04, z: 0.05, rx: isRecliner ? -0.05 : 0 },
        { geo: raw.backSeg, x: 0, y: 0.02, z: 0.03, rx: recline, pivot: backPivot },
        { geo: raw.backSeg, x: 0, y: 0.23, z: 0.03, rx: recline, pivot: backPivot },
        { geo: raw.backSeg, x: 0, y: 0.44, z: 0.03, rx: recline, pivot: backPivot },
        { geo: raw.headrest, x: 0, y: 0.66, z: 0.05, rx: recline, pivot: backPivot },
        { geo: raw.armPad, x: -armX, y: isRecliner ? 0.54 : 0.51, z: -0.04 },
        { geo: raw.armPad, x: armX, y: isRecliner ? 0.54 : 0.51, z: -0.04 }
      ];
      if (isRecliner) {
        leatherParts.push({ geo: raw.footrest, x: 0, y: 0.10, z: 0.56, rx: 0.45 });
      }
      const ledParts = [];
      [-armX, armX].forEach((ax, idx) => {
        const innerSign = idx === 0 ? 1 : -1;
        ledParts.push({ geo: raw.armLedV, x: ax + innerSign * 0.045, y: 0.26, z: 0.38 });
        ledParts.push({ geo: raw.armLedH, x: ax + innerSign * 0.045, y: isRecliner ? 0.515 : 0.485, z: 0.08 });
      });
      const brassGeo = mergeSeatGeos([
        { geo: raw.cupRing, x: armX, y: isRecliner ? 0.572 : 0.542, z: 0.30 }
      ]);

      const logoDy = isRecliner ? 0.80 : 0.78;
      const logoDz = isRecliner ? 0.205 : 0.192;
      const cosR = Math.cos(recline);
      const sinR = Math.sin(recline);
      return {
        obsGeo: mergeSeatGeos(obsParts),
        leatherGeo: mergeSeatGeos(leatherParts),
        ledGeo: mergeSeatGeos(ledParts),
        brassGeo,
        headLogo: raw.headLogo,
        logoPos: [0, 0.24 + logoDy * cosR - logoDz * sinR, -0.22 + logoDy * sinR + logoDz * cosR],
        logoRx: recline
      };
    }

    const cupRingStd = new THREE.TorusGeometry(0.044, 0.008, 8, 16);
    cupRingStd.rotateX(Math.PI / 2);
    const seatGeo = createMergedSeatBundle({
      base: new THREE.BoxGeometry(0.92, 0.07, 0.72),
      cushion: makeCushionGeo(0.56),
      backShell: makeRoundedPanelGeo(0.64, 0.90, 0.09),
      backSeg: makeBolsterGeo(0.56, 0.23, 0.14),
      headrest: makeHeadrestGeo(0.54, 0.24, 0.16),
      headLogo: new THREE.PlaneGeometry(0.44, 0.20),
      armPod: makePodGeo(0.14, 0.74, 0.49),
      armPad: makeBolsterGeo(0.14, 0.055, 0.56),
      armLedV: new THREE.BoxGeometry(0.022, 0.40, 0.022),
      armLedH: new THREE.BoxGeometry(0.022, 0.022, 0.50),
      cupWell: new THREE.CylinderGeometry(0.042, 0.038, 0.03, 12),
      cupRing: cupRingStd
    }, false);

    const cupRingVip = new THREE.TorusGeometry(0.048, 0.009, 8, 16);
    cupRingVip.rotateX(Math.PI / 2);
    const vipGeo = createMergedSeatBundle({
      base: new THREE.BoxGeometry(1.14, 0.07, 0.80),
      cushion: makeCushionGeo(0.74),
      backShell: makeRoundedPanelGeo(0.82, 0.96, 0.10),
      backSeg: makeBolsterGeo(0.74, 0.25, 0.16),
      headrest: makeHeadrestGeo(0.70, 0.26, 0.18),
      headLogo: new THREE.PlaneGeometry(0.54, 0.22),
      footrest: makeCushionGeo(0.70),
      armPod: makePodGeo(0.16, 0.80, 0.52),
      armPad: makeBolsterGeo(0.16, 0.06, 0.62),
      armLedV: new THREE.BoxGeometry(0.025, 0.43, 0.025),
      armLedH: new THREE.BoxGeometry(0.025, 0.025, 0.56),
      cupWell: new THREE.CylinderGeometry(0.046, 0.042, 0.03, 12),
      cupRing: cupRingVip
    }, true);

    function buildVievSeat(g, bundle, isRecliner, label, armLedMat) {
      g.add(new THREE.Mesh(bundle.obsGeo, seatObsidianMat));
      g.add(new THREE.Mesh(bundle.leatherGeo, seatLeatherMat));
      g.add(new THREE.Mesh(bundle.ledGeo, armLedMat));
      g.add(new THREE.Mesh(bundle.brassGeo, doorBrassTrimMat));

      const logoPlane = new THREE.Mesh(bundle.headLogo, getSeatHeadMat(label));
      logoPlane.position.set(bundle.logoPos[0], bundle.logoPos[1], bundle.logoPos[2]);
      logoPlane.rotation.x = bundle.logoRx;
      g.add(logoPlane);
    }

    const blockSeatXs = (startX, count, pitch) =>
      Array.from({ length: count }, (_, i) => startX + pitch / 2 + i * pitch);

    const railPostGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.85, 10);
    const spkCabinetGeo = new THREE.BoxGeometry(0.32, 0.62, 0.42);
    const spkConeGeo = new THREE.CylinderGeometry(0.11, 0.07, 0.04, 16);
    spkConeGeo.rotateZ(Math.PI / 2);

    const displayW = 23.2;
    const microBezelMat = new THREE.MeshStandardMaterial({
      color: 0x070709,
      roughness: 0.65,
      metalness: 0.25,
      side: THREE.DoubleSide
    });

    const CINEMA_PRE_SHOW_ADS = [
      'assets/ads/ad1.mp4',
      'assets/ads/ad2.mp4'
    ];

    // Symmetric Acoustic Wall Feather AlphaMap matching left (0..0.28) and right (0.72..1.0) UV spans identically
    const featherCanv = document.createElement('canvas');
    featherCanv.width = 256;
    featherCanv.height = 32;
    const fCtx = featherCanv.getContext('2d');
    const fGrad = fCtx.createLinearGradient(0, 0, 256, 0);
    fGrad.addColorStop(0.0, '#181818');
    fGrad.addColorStop(0.14, '#a0a0a0');
    fGrad.addColorStop(0.28, '#ffffff');
    fGrad.addColorStop(0.72, '#ffffff');
    fGrad.addColorStop(0.86, '#a0a0a0');
    fGrad.addColorStop(1.0, '#181818');
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 256, 32);
    const featherTex = new THREE.CanvasTexture(featherCanv);

    const stairRightX = hallMaxX; // 3.2m right wall of stair corridor

    const seatShadowCanvas = document.createElement('canvas');
    seatShadowCanvas.width = 64;
    seatShadowCanvas.height = 64;
    const ssCtx = seatShadowCanvas.getContext('2d');
    const ssGrad = ssCtx.createRadialGradient(32, 32, 10, 32, 32, 32);
    ssGrad.addColorStop(0, 'rgba(0,0,0,0.85)');
    ssGrad.addColorStop(0.6, 'rgba(0,0,0,0.45)');
    ssGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ssCtx.fillStyle = ssGrad;
    ssCtx.fillRect(0, 0, 64, 64);
    const seatShadowMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(seatShadowCanvas),
      transparent: true,
      depthWrite: false,
      fog: false
    });
    const seatShadowGeo = new THREE.PlaneGeometry(1, 1);
    seatShadowGeo.rotateX(-Math.PI / 2);

    // Side-wall look while the ScreenX wings are off: fabric panels, brass strips, warm wash from above
    const makeWingCanvas = (draw) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      draw(c.getContext('2d'));
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.set(6 / 0.28, 1); // each wing uses 0.28 of the video width = 6 pairs of panels
      markColorTexture(t);
      return t;
    };
    const wingPanelTex = makeWingCanvas((c) => {
      ['#2c282a', '#373133'].forEach((col, i) => {
        c.fillStyle = col;
        c.fillRect(i * 256, 0, 256, 512);
        for (let x = 0; x < 256; x += 16) {
          c.fillStyle = 'rgba(0,0,0,0.22)';
          c.fillRect(i * 256 + x, 0, 5, 512);
        }
        c.fillStyle = '#0b0a0a';
        c.fillRect(i * 256, 0, 12, 512);
        c.fillStyle = '#9a7a45';
        c.fillRect(i * 256 + 4, 0, 4, 512);
      });
      c.fillStyle = '#0b0a0a';
      c.fillRect(0, 168, 512, 4);
      c.fillRect(0, 340, 512, 4);
    });
    const wingGlowTex = makeWingCanvas((c) => {
      c.fillStyle = '#000000';
      c.fillRect(0, 0, 512, 512);
      [128, 384].forEach((x) => {
        c.save();
        c.translate(x, 0);
        c.scale(0.42, 1);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 300);
        g.addColorStop(0, 'rgba(255,200,130,0.85)');
        g.addColorStop(0.45, 'rgba(200,130,70,0.35)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(-304, 0, 608, 300);
        c.restore();
      });
    });

    function buildCinemaHall(cfg) {
      const hallL = cfg.hallL || 29.0;
      const hallH = cfg.hallH || 19.5;
      const displayH = cfg.displayH || 10.6;
      const displayY = cfg.displayY || 13.0;
      const isDome = Boolean(cfg.isDome);
      const hMinX = cfg.hallMinX !== undefined ? cfg.hallMinX : hallMinX;
      const hMaxX = cfg.hallMaxX !== undefined ? cfg.hallMaxX : hallMaxX;
      const hW = hMaxX - hMinX;
      const hCenterX = (hMinX + hMaxX) / 2;
      const audMinX = hallMinX; // Seating bowl stays [-20.8, -1.6]
      const hallCenterZ = -hallL / 2;
      cfg.hallL = hallL;
      cfg.hallH = hallH;
      cfg.hallMinX = hMinX;
      cfg.hallMaxX = hMaxX;
      cfg.isDome = isDome;

      const sx = cfg.sxState;
      sx.hallNum = cfg.id || (isDome ? 2 : 1);
      const hallGroup = new THREE.Group();
      hallGroup.position.set(cfg.originX, 0, cfg.originZ);
      hallGroup.rotation.y = cfg.rotY;
      scene.add(hallGroup);
      cinemaHalls.push(cfg);

      // Rich Dolby-obsidian acoustic walls in Cinema 1 so walls disappear cleanly during playback
      const localWallMat = new THREE.MeshStandardMaterial({
        map: wallAccTex,
        color: 0xffffff,
        roughness: 0.93,
        metalness: 0.03,
        side: THREE.DoubleSide
      });

      // Per-hall dimmable materials
      const stepLedMat = new THREE.MeshStandardMaterial({
        color: 0x33240f,
        emissive: new THREE.Color(0xe59a40),
        emissiveIntensity: 0.95,
        roughness: 0.25
      });
      const ceilPanelMat = new THREE.MeshStandardMaterial({
        map: ceilStarTex,
        emissiveMap: ceilStarTex,
        emissive: new THREE.Color(0xfff1d6),
        emissiveIntensity: 0.55,
        color: 0xffffff,
        roughness: 0.92,
        metalness: 0.04
      });
      const ceilCoveLedMat = new THREE.MeshStandardMaterial({
        color: 0x2a1c0a,
        emissive: new THREE.Color(0xffab52),
        emissiveIntensity: 1.0,
        roughness: 0.2
      });
      const downlightDiscMat = new THREE.MeshStandardMaterial({
        color: 0x33240f,
        emissive: new THREE.Color(0xffcf90),
        emissiveIntensity: 1.8,
        roughness: 0.15
      });
      const seatArmLedMat = new THREE.MeshStandardMaterial({
        color: 0xffd27a,
        emissive: new THREE.Color(0xff9d24),
        emissiveIntensity: 0.50,
        roughness: 0.25
      });

      // Entry Landing & Stairs: Classic Cinema 1 Side Staircase OR Cinema 2 Stadium Vomitory Entry (No Blocking Side Walls)
      const hallFrontInset = cfg.isCorridorEnd ? 0 : 0.25;
      const landingDepth = 3.0 - hallFrontInset;
      const landingGeo = new THREE.PlaneGeometry(stairCorridorW, landingDepth);
      landingGeo.rotateX(-Math.PI / 2);
      const landingFloor = new THREE.Mesh(landingGeo, cottonBlackFloorMat);
      landingFloor.position.set(stairCenterX, 0.004, -hallFrontInset - landingDepth / 2);
      hallGroup.add(landingFloor);

      if (!cfg.isCorridorEnd) {
        // Narrow threshold ONLY inside the open Gate 2 doorway (keeps corridor wall x = +6.0m 100% Z-fight-free)
        const threshGeo = new THREE.PlaneGeometry(doorOpenW - 0.06, hallFrontInset + 0.04);
        threshGeo.rotateX(-Math.PI / 2);
        const threshMesh = new THREE.Mesh(threshGeo, cottonBlackFloorMat);
        threshMesh.position.set(doorCenterX, 0.005, -hallFrontInset / 2 + 0.02);
        hallGroup.add(threshMesh);
      }

      const stairCount = isDome ? 8 : 14;
      const stairDepth = isDome ? 1.0 : 1.2;
      const stairRise = 0.35;
      const totalStairHeight = stairCount * stairRise; // 2.80m (Cinema 2) or 4.90m (Cinema 1)
      const stairStartZ = -3.0;
      const stairEndZ = stairStartZ - stairCount * stairDepth; // -11.0m (Cinema 2) or -19.8m (Cinema 1)
      const concourseStartZ = isDome ? -24.0 : stairEndZ;

      for (let s = 0; s < stairCount; s++) {
        const topY = (s + 1) * stairRise;
        const tierZ = stairStartZ - s * stairDepth - stairDepth / 2;

        const stepBox = new THREE.Mesh(
          new THREE.BoxGeometry(stairCorridorW, topY, stairDepth),
          cottonBlackFloorMat
        );
        stepBox.position.set(stairCenterX, topY / 2, tierZ);
        hallGroup.add(stepBox);

        const stepLed = new THREE.Mesh(
          new THREE.BoxGeometry(stairCorridorW - 0.12, 0.035, 0.05),
          stepLedMat
        );
        stepLed.position.set(stairCenterX, topY + 0.008, tierZ + stairDepth / 2 - 0.03);
        hallGroup.add(stepLed);
      }

      const divEndZ = -2.95;
      const divRun = divEndZ - stairEndZ;
      const divRise = 8.95 - 5.75;
      const divLen = Math.hypot(divRun, divRise);
      const divAngle = Math.atan2(divRise, divRun);

      if (isDome) {
        // Tunnel exit walkway from stair top (-11.0m) out onto open front concourse (-24.0m) at y = 2.80m
        const tunnelRun = Math.abs(concourseStartZ - stairEndZ);
        const tunnelWalk = new THREE.Mesh(
          new THREE.BoxGeometry(stairCorridorW, totalStairHeight, tunnelRun),
          cottonBlackFloorMat
        );
        tunnelWalk.position.set(stairCenterX, totalStairHeight / 2, (stairEndZ + concourseStartZ) / 2);
        hallGroup.add(tunnelWalk);

        // Low enclosure strictly beneath upper rows (kept behind hallFrontInset so corridor wall never glitches)
        const tunnelCheekH = 6.0;
        const tunnelCheekLen = 18.0 - hallFrontInset;
        const tunnelCheekCenterZ = -hallFrontInset - tunnelCheekLen / 2;
        const tunnelCheekR = new THREE.Mesh(
          new THREE.BoxGeometry(0.20, tunnelCheekH, tunnelCheekLen),
          localWallMat
        );
        tunnelCheekR.position.set(stairRightX - 0.10, tunnelCheekH / 2, tunnelCheekCenterZ);
        hallGroup.add(tunnelCheekR);

        const tunnelCheekL = new THREE.Mesh(
          new THREE.BoxGeometry(0.20, tunnelCheekH, tunnelCheekLen),
          localWallMat
        );
        tunnelCheekL.position.set(stairCorridorMinX + 0.10, tunnelCheekH / 2, tunnelCheekCenterZ);
        hallGroup.add(tunnelCheekL);
      } else {
        // Sloped Stair Divider Parapet Wall (Cinema 1)
        const stairWallShape = new THREE.Shape();
        stairWallShape.moveTo(stairEndZ, 0);
        stairWallShape.lineTo(divEndZ, 0);
        stairWallShape.lineTo(divEndZ, 8.95);
        stairWallShape.lineTo(stairEndZ, 5.75);
        stairWallShape.closePath();
        const stairWallGeo = new THREE.ExtrudeGeometry(stairWallShape, { depth: 0.24, bevelEnabled: false });
        stairWallGeo.rotateY(-Math.PI / 2);
        const stairLeftWall = new THREE.Mesh(stairWallGeo, hallWallMat);
        stairLeftWall.position.set(stairCorridorMinX + 0.12, 0, 0);
        hallGroup.add(stairLeftWall);

        const divCap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.08, divLen), doorBrassTrimMat);
        divCap.rotation.x = -divAngle;
        divCap.position.set(stairCorridorMinX, (5.75 + 8.95) / 2 + 0.04, (stairEndZ + divEndZ) / 2);
        hallGroup.add(divCap);
      }

      // Glowing Green "EXIT" Sign above the Cinema Doorway
      const exitSign = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.06), exitSignMat);
      exitSign.position.set(doorCenterX, doorOpenH + 0.24, -0.32);
      hallGroup.add(exitSign);

      // 3 Vertical Cylindrical Bronze Wall Sconce Lights along the Entry Stair Wall
      [
        { z: -5.5, y: isDome ? 2.4 : 3.4 },
        { z: isDome ? -9.5 : -10.5, y: isDome ? 3.8 : 4.8 },
        { z: isDome ? -14.5 : -15.5, y: isDome ? 4.4 : 6.2 }
      ].forEach((sc) => {
        const sBody = new THREE.Mesh(cinemaSconceBodyGeo, doorBrassTrimMat);
        sBody.position.set(stairRightX - 0.22, sc.y, sc.z);
        hallGroup.add(sBody);
        [-0.27, 0.27].forEach((dy) => {
          const sGlow = new THREE.Mesh(cinemaSconceGlowGeo, stepLedMat);
          sGlow.position.set(stairRightX - 0.22, sc.y + dy, sc.z);
          hallGroup.add(sGlow);
        });
      });

      // Flat Front Stage Floor in front of Giant Cinema Display (Cotton Black)
      const flatHallLen = concourseStartZ - (-hallL);
      const flatUpperDeck = new THREE.Mesh(
        new THREE.BoxGeometry(hW, totalStairHeight, flatHallLen),
        cottonBlackFloorMat
      );
      flatUpperDeck.position.set(hCenterX, totalStairHeight / 2, concourseStartZ - flatHallLen / 2);
      hallGroup.add(flatUpperDeck);

      // Open Left & Right Side Wings for Sphere Theatre (Cinema 2) — inset behind corridor wall
      if (isDome) {
        const wingSideLen = -concourseStartZ - hallFrontInset;
        const wingSideCenterZ = -hallFrontInset - wingSideLen / 2;
        if (audMinX - hMinX > 0.5) {
          const leftWingW = audMinX - hMinX;
          const leftSideDeck = new THREE.Mesh(
            new THREE.BoxGeometry(leftWingW, totalStairHeight, wingSideLen),
            cottonBlackFloorMat
          );
          leftSideDeck.position.set(hMinX + leftWingW / 2, totalStairHeight / 2, wingSideCenterZ);
          hallGroup.add(leftSideDeck);
        }
        if (hMaxX - stairRightX > 0.5) {
          const rightWingW = hMaxX - stairRightX;
          const rightSideDeck = new THREE.Mesh(
            new THREE.BoxGeometry(rightWingW, totalStairHeight, wingSideLen),
            cottonBlackFloorMat
          );
          rightSideDeck.position.set(stairRightX + rightWingW / 2, totalStairHeight / 2, wingSideCenterZ);
          hallGroup.add(rightSideDeck);
        }
      }

      // Front Auditorium Floor beside the Stairs (Cinema 1 only; Cinema 2 bowls sit directly on 2.80m deck)
      const audW = stairCorridorMinX - audMinX; // 19.2m
      const audCenterX = (audMinX + stairCorridorMinX) / 2; // -11.2m
      if (!isDome) {
        const audStageGeo = new THREE.PlaneGeometry(audW, 7.0 - hallFrontInset);
        audStageGeo.rotateX(-Math.PI / 2);
        const audStageFloor = new THREE.Mesh(audStageGeo, hallFloorMat);
        audStageFloor.position.set(audCenterX, 0.004, -3.5 - hallFrontInset / 2);
        hallGroup.add(audStageFloor);
      }

      // High Luxury Starry-Night Coffered Acoustic Cinema Ceiling (dark obsidian backdrop for Cinema 2 dome)
      const hallCeilGeo = new THREE.PlaneGeometry(hW, hallL);
      hallCeilGeo.rotateX(Math.PI / 2);
      const hallCeil = new THREE.Mesh(hallCeilGeo, isDome ? seatObsidianMat : ceilShadowMat);
      hallCeil.position.set(hCenterX, hallH, hallCenterZ);
      hallGroup.add(hallCeil);

      if (!isDome) {
        function addCeilDownlight(x, y, z) {
          const rim = new THREE.Mesh(dlRimGeo, downlightRimMat);
          rim.position.set(x, y - 0.004, z);
          hallGroup.add(rim);
          const disc = new THREE.Mesh(dlDiscGeo, downlightDiscMat);
          disc.position.set(x, y - 0.007, z);
          hallGroup.add(disc);
        }

        const outerBandW = 2.1;
        const outerBandL = 2.4;
        const outerDropH = 0.36;
        const outerDropY = hallH - outerDropH / 2;

        const soffitLeft = new THREE.Mesh(new THREE.BoxGeometry(outerBandW, outerDropH, hallL), ceilSoffitMat);
        soffitLeft.position.set(hMinX + outerBandW / 2, outerDropY, hallCenterZ);
        hallGroup.add(soffitLeft);

        const soffitRight = new THREE.Mesh(new THREE.BoxGeometry(outerBandW, outerDropH, hallL), ceilSoffitMat);
        soffitRight.position.set(hMaxX - outerBandW / 2, outerDropY, hallCenterZ);
        hallGroup.add(soffitRight);

        const innerOpenW = hW - outerBandW * 2;
        const soffitFront = new THREE.Mesh(new THREE.BoxGeometry(innerOpenW, outerDropH, outerBandL), ceilSoffitMat);
        soffitFront.position.set(hCenterX, outerDropY, -outerBandL / 2);
        hallGroup.add(soffitFront);

        const soffitBack = new THREE.Mesh(new THREE.BoxGeometry(innerOpenW, outerDropH, outerBandL), ceilSoffitMat);
        soffitBack.position.set(hCenterX, outerDropY, -hallL + outerBandL / 2);
        hallGroup.add(soffitBack);

        const dlCount = Math.max(4, Math.round((hallL - 6) / 6.5) + 1);
        for (let d = 0; d < dlCount; d++) {
          const lz = -4.2 - (d / (dlCount - 1)) * (hallL - 8.4);
          addCeilDownlight(hMinX + outerBandW / 2, hallH - outerDropH, lz);
          addCeilDownlight(hMaxX - outerBandW / 2, hallH - outerDropH, lz);
        }

        const innerOpenL = hallL - outerBandL * 2;
        const coveY = hallH - 0.18;
        const coveLedThick = 0.08;
        [
          { w: coveLedThick, l: innerOpenL, x: hCenterX - innerOpenW / 2 + 0.05, z: hallCenterZ },
          { w: coveLedThick, l: innerOpenL, x: hCenterX + innerOpenW / 2 - 0.05, z: hallCenterZ },
          { w: innerOpenW, l: coveLedThick, x: hCenterX, z: hallCenterZ + innerOpenL / 2 - 0.05 },
          { w: innerOpenW, l: coveLedThick, x: hCenterX, z: hallCenterZ - innerOpenL / 2 + 0.05 }
        ].forEach((seg) => {
          const coveLed = new THREE.Mesh(new THREE.BoxGeometry(seg.w, 0.07, seg.l), ceilCoveLedMat);
          coveLed.position.set(seg.x, coveY, seg.z);
          hallGroup.add(coveLed);
        });

        const innerBand = 1.35;
        const innerGap = 0.32;
        const frameW = innerOpenW - innerGap * 2;
        const frameL = innerOpenL - innerGap * 2;
        const frameDropH = 0.28;
        const frameDropY = hallH - frameDropH / 2;

        const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(innerBand, frameDropH, frameL), ceilSoffitMat);
        frameLeft.position.set(hCenterX - frameW / 2 + innerBand / 2, frameDropY, hallCenterZ);
        hallGroup.add(frameLeft);

        const frameRight = new THREE.Mesh(new THREE.BoxGeometry(innerBand, frameDropH, frameL), ceilSoffitMat);
        frameRight.position.set(hCenterX + frameW / 2 - innerBand / 2, frameDropY, hallCenterZ);
        hallGroup.add(frameRight);

        const gridW = frameW - innerBand * 2;
        const frameFront = new THREE.Mesh(new THREE.BoxGeometry(gridW, frameDropH, innerBand), ceilSoffitMat);
        frameFront.position.set(hCenterX, frameDropY, hallCenterZ + frameL / 2 - innerBand / 2);
        hallGroup.add(frameFront);

        const frameBack = new THREE.Mesh(new THREE.BoxGeometry(gridW, frameDropH, innerBand), ceilSoffitMat);
        frameBack.position.set(hCenterX, frameDropY, hallCenterZ - frameL / 2 + innerBand / 2);
        hallGroup.add(frameBack);

        const gridL = frameL - innerBand * 2;
        const cols = 4;
        const rows = 4;
        const seamGap = 0.12;
        const panelW = (gridW - seamGap * (cols + 1)) / cols;
        const panelL = (gridL - seamGap * (rows + 1)) / rows;
        const panelThick = 0.14;
        const panelY = hallH - panelThick / 2;
        const panelGeo = new THREE.BoxGeometry(panelW, panelThick, panelL);

        for (let r = 0; r < rows; r++) {
          const pz = (hallCenterZ + gridL / 2) - seamGap - panelL / 2 - r * (panelL + seamGap);
          for (let c = 0; c < cols; c++) {
            const px = (hCenterX - gridW / 2) + seamGap + panelW / 2 + c * (panelW + seamGap);
            const panel = new THREE.Mesh(panelGeo, ceilPanelMat);
            panel.position.set(px, panelY, pz);
            hallGroup.add(panel);
            if (c === 0 || c === cols - 1) {
              addCeilDownlight(px, hallH - panelThick, pz);
            }
          }
        }
      }

      const coveWash1 = new THREE.PointLight(0xffcf88, 1.15, Math.max(44, hallL * 1.3), 1.5);
      coveWash1.position.set(hCenterX, isDome ? 15.0 : (hallH - 2.4), isDome ? -16.0 : hallCenterZ);
      hallGroup.add(coveWash1);

      sx.coveMat = ceilCoveLedMat;
      sx.downlightMat = downlightDiscMat;
      sx.stepLedMat = stepLedMat;
      sx.ceilPanelMat = ceilPanelMat;
      sx.lights = [
        { light: coveWash1, base: 1.15 }
      ];

      // Back Wall
      const hallBackWall = new THREE.Mesh(new THREE.PlaneGeometry(hW, hallH), localWallMat);
      hallBackWall.position.set(hCenterX, hallH / 2, -hallL);
      hallGroup.add(hallBackWall);

      // Left & Right Cinema Walls
      const hallSideGeo = new THREE.PlaneGeometry(hallL, hallH);
      hallSideGeo.rotateY(Math.PI / 2);
      const hallLeftWall = new THREE.Mesh(hallSideGeo, localWallMat);
      hallLeftWall.position.set(hMinX, hallH / 2, hallCenterZ);
      hallGroup.add(hallLeftWall);

      const hallRightWall = new THREE.Mesh(hallSideGeo, localWallMat);
      hallRightWall.position.set(hMaxX, hallH / 2, hallCenterZ);
      hallGroup.add(hallRightWall);

      // Front Return Wings closing Cinema Hall cleanly around the corridor & doorway (lz = 0)
      if (cfg.isCorridorEnd) {
        const hallFrontLeftW = (-halfW) - hMinX; // 14.8m (-20.8 to -6.0)
        const hallFrontLeft = new THREE.Mesh(new THREE.PlaneGeometry(hallFrontLeftW, hallH), localWallMat);
        hallFrontLeft.position.set(hMinX + hallFrontLeftW / 2, hallH / 2, 0);
        hallGroup.add(hallFrontLeft);

        const hallFrontTop = new THREE.Mesh(new THREE.PlaneGeometry(hMaxX - (-halfW), hallH - MALL_HEIGHT), localWallMat);
        hallFrontTop.position.set((hMaxX - halfW) / 2, MALL_HEIGHT + (hallH - MALL_HEIGHT) / 2, 0);
        hallGroup.add(hallFrontTop);
      } else {
        const frontLeftStop = doorCenterX - doorOpenW / 2; // -0.4
        const frontLeftW = frontLeftStop - hMinX;
        const hallFrontLeft = new THREE.Mesh(new THREE.PlaneGeometry(frontLeftW, hallH), localWallMat);
        hallFrontLeft.position.set(hMinX + frontLeftW / 2, hallH / 2, -0.22);
        hallGroup.add(hallFrontLeft);

        const frontRightStart = doorCenterX + doorOpenW / 2; // +2.0
        const frontRightW = hMaxX - frontRightStart;
        const hallFrontRight = new THREE.Mesh(new THREE.PlaneGeometry(frontRightW, hallH), localWallMat);
        hallFrontRight.position.set(frontRightStart + frontRightW / 2, hallH / 2, -0.22);
        hallGroup.add(hallFrontRight);

        const hallFrontDoorTop = new THREE.Mesh(new THREE.PlaneGeometry(doorOpenW, hallH - doorOpenH), localWallMat);
        hallFrontDoorTop.position.set(doorCenterX, doorOpenH + (hallH - doorOpenH) / 2, -0.22);
        hallGroup.add(hallFrontDoorTop);
      }

      // Subtle warm ambient lights inside the Staircase & Auditorium Cinema Hall (2 consolidated lights)
      const hallLight1 = new THREE.PointLight(0xffdfb0, 1.15, 36, 1.55);
      hallLight1.position.set(stairCenterX, isDome ? 5.2 : 8.4, -10.5);
      hallGroup.add(hallLight1);

      const hallLight2 = new THREE.PointLight(0xffdfb0, 1.35, Math.max(48, hallL * 1.3), 1.45);
      hallLight2.position.set(audCenterX, isDome ? 24.5 : Math.max(11.2, hallH * 0.56), isDome ? -14.0 : -hallL * 0.54);
      hallGroup.add(hallLight2);

      sx.lights.push(
        { light: hallLight1, base: 1.15 },
        { light: hallLight2, base: 1.35 }
      );
      sx.seatArmLedMat = seatArmLedMat;

      const seatShadowSpots = [];
      function addSeatInHall(lx, floorY, lz, label, isVip) {
        const g = new THREE.Group();
        g.position.set(lx, floorY, lz);
        g.rotation.y = Math.PI; // Face -Z local (toward Cinema Screen)
        buildVievSeat(g, isVip ? vipGeo : seatGeo, isVip, label, seatArmLedMat);
        hallGroup.add(g);

        seatShadowSpots.push({ x: lx, y: floorY + 0.014, z: lz, size: isVip ? 1.5 : 1.24 });

        const wPos = hallLocalToWorld(cfg, lx, lz);
        const padX = isVip ? 0.58 : 0.47;
        const padZFront = isVip ? 0.78 : 0.38;
        const padZBack = isVip ? 0.45 : 0.38;
        const c1 = hallLocalToWorld(cfg, lx - padX, lz - padZFront);
        const c2 = hallLocalToWorld(cfg, lx + padX, lz + padZBack);
        cinemaSeatColliders.push({
          hall: cfg.id,
          minX: Math.min(c1.x, c2.x),
          maxX: Math.max(c1.x, c2.x),
          minZ: Math.min(c1.z, c2.z),
          maxZ: Math.max(c1.z, c2.z),
          minY: floorY
        });

        let seatLookYaw = cfg.rotY;
        let seatBasePitch = isVip ? 0.11 : 0.04;
        if (isDome) {
          // Smart Sphere aiming: toe-in toward far front focal center + angle pitch smoothly down from high tiers
          const dxFocus = hCenterX - lx;
          const dzFocus = -(hallL - 1.0) - lz;
          const distFocus = Math.hypot(dxFocus, dzFocus);
          seatLookYaw = cfg.rotY + Math.atan2(-dxFocus, -dzFocus) * 0.55;
          seatBasePitch = Math.max(-0.12, Math.min(0.22, Math.atan2(18.5 - (floorY + 1.15), distFocus)));
        } else {
          // Smart IMAX Cinema 1 aiming: subtle toe-in toward screen center & exact eye-level pitch
          const dxFocus = hCenterX - lx;
          const dzFocus = -(hallL - 0.5) - lz;
          const distFocus = Math.hypot(dxFocus, dzFocus);
          seatLookYaw = cfg.rotY + Math.atan2(-dxFocus, -dzFocus) * 0.36;
          seatBasePitch = Math.max(-0.02, Math.min(0.24, Math.atan2(displayY - (floorY + 1.18), distFocus) * 0.85));
        }

        cinemaSeats.push({
          hall: cfg.id,
          label,
          x: wPos.x,
          floorY,
          z: wPos.z,
          lx,
          lz,
          lookYaw: seatLookYaw,
          basePitch: seatBasePitch,
          isVip
        });
      }

      if (isDome) {
        // STEEP LAS VEGAS SPHERE STADIUM SEATING: 14 Rows climbing from y = 4.00m (front) up to y = 20.80m (Top VIP Sky Terrace)
        const dRowStartZ = -24.0;
        const dRowDepth = 1.50;
        const dRowRise = 1.20;
        const dRowCount = 14;
        const dWalkways = [-14.80, -7.80];
        const dWalkwayW = 1.50;

        const lowerRowXs = [
          ...blockSeatXs(-20.45, 4, 1.25),
          ...blockSeatXs(-13.85, 4, 1.25),
          ...blockSeatXs(-6.85, 3, 1.25)
        ];
        const upperRowXs = [
          ...blockSeatXs(-20.45, 4, 1.25),
          ...blockSeatXs(-13.85, 4, 1.25),
          ...blockSeatXs(-6.85, 4, 1.25),
          ...blockSeatXs(-1.25, 3, 1.25)
        ];

        for (let r = 0; r < dRowCount; r++) {
          const rowFloorY = totalStairHeight + (r + 1) * dRowRise; // 4.00m -> 19.60m
          const rowCenterZ = dRowStartZ + r * dRowDepth + dRowDepth / 2;
          const isOverTunnel = rowCenterZ >= -18.0; // Rows 4..13 span cleanly over entry tunnel across [-20.8, +2.8]

          // Flush left-center stepped tier (always spans all the way to stairCorridorMinX = -1.6m, zero side trench gap)
          const leftSlabH = rowFloorY - totalStairHeight;
          const leftSlabW = stairCorridorMinX - audMinX;
          const leftSlab = new THREE.Mesh(
            new THREE.BoxGeometry(leftSlabW, leftSlabH, dRowDepth),
            hallFloorMat
          );
          leftSlab.position.set(audMinX + leftSlabW / 2, totalStairHeight + leftSlabH / 2, rowCenterZ);
          hallGroup.add(leftSlab);

          // Upper right stadium span crossing smoothly above entry tunnel (y = 6.00m up to rowFloorY)
          if (isOverTunnel) {
            const bridgeBaseY = 6.00;
            const bridgeH = rowFloorY - bridgeBaseY;
            const bridgeW = 2.8 - stairCorridorMinX;
            const bridgeSlab = new THREE.Mesh(
              new THREE.BoxGeometry(bridgeW, bridgeH, dRowDepth),
              hallFloorMat
            );
            bridgeSlab.position.set(stairCorridorMinX + bridgeW / 2, bridgeBaseY + bridgeH / 2, rowCenterZ);
            hallGroup.add(bridgeSlab);
          }

          // 4 distinct climbable aisle sub-steps per row (0.30m rise each) with contrasting step treads + amber LEDs
          const subCount = 4;
          const subDepth = dRowDepth / subCount;
          const subRise = dRowRise / subCount;
          for (let ss = 0; ss < subCount; ss++) {
            const ssTopY = totalStairHeight + r * dRowRise + (ss + 1) * subRise;
            const ssZ = (dRowStartZ + r * dRowDepth) + ss * subDepth + subDepth / 2;
            dWalkways.forEach((wx) => {
              const wStep = new THREE.Mesh(new THREE.BoxGeometry(dWalkwayW, subRise, subDepth), cottonBlackFloorMat);
              wStep.position.set(wx, ssTopY - subRise / 2 + 0.015, ssZ);
              hallGroup.add(wStep);
              const wLed = new THREE.Mesh(new THREE.BoxGeometry(dWalkwayW - 0.10, 0.04, 0.065), stepLedMat);
              wLed.position.set(wx, ssTopY + 0.022, ssZ - subDepth / 2 + 0.035);
              hallGroup.add(wLed);
            });
          }

          const rowLetter = String.fromCharCode(65 + r);
          const rowSeats = isOverTunnel ? upperRowXs : lowerRowXs;
          rowSeats.forEach((sxPos, si) => addSeatInHall(sxPos, rowFloorY, rowCenterZ, `${rowLetter}${si + 1}`, false));
        }

        // Top VIP Sky Terrace (lz = -3.0m to -0.25m, y = 20.80m extreme panoramic overlook)
        const vipStartZ = dRowStartZ + dRowCount * dRowDepth; // -3.0m
        const vipLen = -vipStartZ - hallFrontInset;
        const vipTopY = totalStairHeight + dRowCount * dRowRise + 1.20; // 20.80m

        const vipLeftH = vipTopY - totalStairHeight;
        const vipLeftW = stairCorridorMinX - audMinX;
        const vipLeftDeck = new THREE.Mesh(new THREE.BoxGeometry(vipLeftW, vipLeftH, vipLen), hallFloorMat);
        vipLeftDeck.position.set(audMinX + vipLeftW / 2, totalStairHeight + vipLeftH / 2, vipStartZ + vipLen / 2);
        hallGroup.add(vipLeftDeck);

        const vipRightBaseY = 6.00;
        const vipRightH = vipTopY - vipRightBaseY;
        const vipRightW = 2.8 - stairCorridorMinX;
        const vipRightDeck = new THREE.Mesh(new THREE.BoxGeometry(vipRightW, vipRightH, vipLen), hallFloorMat);
        vipRightDeck.position.set(stairCorridorMinX + vipRightW / 2, vipRightBaseY + vipRightH / 2, vipStartZ + vipLen / 2);
        hallGroup.add(vipRightDeck);

        const vipSubCount = 4;
        const vipSubDepth = 1.0 / vipSubCount;
        const vipSubRise = 1.20 / vipSubCount;
        const rowTopBaseY = totalStairHeight + dRowCount * dRowRise;
        for (let vs = 0; vs < vipSubCount; vs++) {
          const vsTopY = rowTopBaseY + (vs + 1) * vipSubRise;
          const vsZ = vipStartZ + vs * vipSubDepth + vipSubDepth / 2;
          dWalkways.forEach((wx) => {
            const wStep = new THREE.Mesh(new THREE.BoxGeometry(dWalkwayW, vipSubRise, vipSubDepth), cottonBlackFloorMat);
            wStep.position.set(wx, vsTopY - vipSubRise / 2 + 0.015, vsZ);
            hallGroup.add(wStep);
            const vipLed = new THREE.Mesh(new THREE.BoxGeometry(dWalkwayW - 0.10, 0.04, 0.065), stepLedMat);
            vipLed.position.set(wx, vsTopY + 0.022, vsZ - vipSubDepth / 2 + 0.035);
            hallGroup.add(vipLed);
          });
        }

        // Sleek Tinted Glass & Brass Safety Balcony Railings (Top VIP front + elevated stadium outer edges)
        const glassRailMat = new THREE.MeshStandardMaterial({
          color: 0x9ec5e8,
          transparent: true,
          opacity: 0.18,
          roughness: 0.08,
          metalness: 0.15,
          side: THREE.DoubleSide
        });
        [
          { x1: -20.75, x2: -15.65 },
          { x1: -13.95, x2: -8.65 },
          { x1: -6.95, x2: 2.75 }
        ].forEach((seg) => {
          const rw = seg.x2 - seg.x1;
          const rxCenter = (seg.x1 + seg.x2) / 2;
          const glass = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.92, 0.04), glassRailMat);
          glass.position.set(rxCenter, vipTopY + 0.46, vipStartZ + 0.06);
          hallGroup.add(glass);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.04, 0.045, 0.07), doorBrassTrimMat);
          cap.position.set(rxCenter, vipTopY + 0.94, vipStartZ + 0.06);
          hallGroup.add(cap);
        });
        const sideRunZ = -hallFrontInset - (-18.0);
        const sideRiseY = vipTopY - 8.80;
        const sideLen = Math.hypot(sideRunZ, sideRiseY);
        const sideAng = Math.atan2(sideRiseY, sideRunZ);
        [-20.75, 2.75].forEach((edgeX) => {
          const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, sideLen), doorBrassTrimMat);
          sideRail.rotation.x = -sideAng;
          sideRail.position.set(edgeX, (8.80 + vipTopY) / 2 + 0.92, (-18.0 - hallFrontInset) / 2);
          hallGroup.add(sideRail);
        });

        const domeVipXs = [
          ...blockSeatXs(-20.45, 3, 1.65),
          ...blockSeatXs(-13.85, 4, 1.65),
          ...blockSeatXs(-6.85, 3, 1.65),
          ...blockSeatXs(-1.25, 2, 1.65)
        ];
        domeVipXs.forEach((vx, vi) => addSeatInHall(vx, vipTopY, -1.10, `V${vi + 1}`, true));

        // Dynamic Screen Bounce PointLight reacting to playing movie colors inside Sphere theatre
        const bounceLight = new THREE.PointLight(0x7fa6ff, 0.0, 72, 1.35);
        bounceLight.position.set(hCenterX, 15.0, -30.0);
        hallGroup.add(bounceLight);
        sx.screenBounceLight = bounceLight;
      } else {
        // 7 DENSE LUXURY MULTIPLEX ROWS BESIDE THE STAIRS (Cinema 1)
        const rowStartZ = -18.0;
        const rowDepth = 2.15;
        const rowRise = 0.42;
        const rowCount = 7;
        const walkwayCenters = [-14.65, -6.80];
        const walkwayW = 1.60;

        const audEntryDeck = new THREE.Mesh(
          new THREE.BoxGeometry(audW, totalStairHeight, 1.8),
          hallFloorMat
        );
        audEntryDeck.position.set(audCenterX, totalStairHeight / 2, -18.9);
        hallGroup.add(audEntryDeck);

        const stdSeatXs = [
          ...blockSeatXs(-20.45, 4, 1.25),
          ...blockSeatXs(-13.85, 5, 1.25),
          ...blockSeatXs(-6.00, 3, 1.25)
        ];

        for (let r = 0; r < rowCount; r++) {
          const rowFloorY = totalStairHeight + (r + 1) * rowRise;
          const rowCenterZ = rowStartZ + r * rowDepth + rowDepth / 2;

          const tierDeck = new THREE.Mesh(
            new THREE.BoxGeometry(audW - 0.04, rowFloorY, rowDepth),
            hallFloorMat
          );
          tierDeck.position.set(audCenterX - 0.02, rowFloorY / 2, rowCenterZ);
          hallGroup.add(tierDeck);

          const subStepCount = 3;
          const subStepDepth = rowDepth / subStepCount;
          const subStepRise = rowRise / subStepCount;
          for (let ss = 0; ss < subStepCount; ss++) {
            const ssTopY = totalStairHeight + r * rowRise + (ss + 1) * subStepRise;
            const ssZ = (rowStartZ + r * rowDepth) + ss * subStepDepth + subStepDepth / 2;
            walkwayCenters.forEach((wx) => {
              const wStep = new THREE.Mesh(
                new THREE.BoxGeometry(walkwayW, subStepRise, subStepDepth),
                hallFloorMat
              );
              wStep.position.set(wx, ssTopY - subStepRise / 2, ssZ);
              hallGroup.add(wStep);

              const wLed = new THREE.Mesh(new THREE.BoxGeometry(walkwayW - 0.12, 0.03, 0.045), stepLedMat);
              wLed.position.set(wx, ssTopY + 0.008, ssZ - subStepDepth / 2 + 0.03);
              hallGroup.add(wLed);
            });
          }

          const rowLetter = String.fromCharCode(65 + r);
          stdSeatXs.forEach((sxPos, si) => addSeatInHall(sxPos, rowFloorY, rowCenterZ, `${rowLetter}${si + 1}`, false));
        }

        // Top VIP Special Recliner Terrace Balcony across full Hall Width (y = 8.40m)
        const vipDeckStartZ = rowStartZ + rowCount * rowDepth; // -2.95m
        const vipDeckLen = -vipDeckStartZ - hallFrontInset; // 2.95m
        const vipFloorY = totalStairHeight + rowCount * rowRise + 0.56; // 8.40m

        const vipDeck = new THREE.Mesh(
          new THREE.BoxGeometry(audW - 0.04, vipFloorY, vipDeckLen),
          hallFloorMat
        );
        vipDeck.position.set(audCenterX - 0.02, vipFloorY / 2, vipDeckStartZ + vipDeckLen / 2);
        hallGroup.add(vipDeck);

        const vipBalconyBridge = new THREE.Mesh(
          new THREE.BoxGeometry(stairCorridorW, 0.50, vipDeckLen - 0.02),
          hallWallMat
        );
        vipBalconyBridge.position.set(stairCenterX, vipFloorY - 0.25, vipDeckStartZ + 0.01 + (vipDeckLen - 0.02) / 2);
        hallGroup.add(vipBalconyBridge);

        const vipBridgeCarpet = new THREE.Mesh(
          new THREE.PlaneGeometry(stairCorridorW, vipDeckLen),
          hallFloorMat
        );
        vipBridgeCarpet.rotation.x = -Math.PI / 2;
        vipBridgeCarpet.position.set(stairCenterX, vipFloorY + 0.005, vipDeckStartZ + vipDeckLen / 2);
        hallGroup.add(vipBridgeCarpet);

        const balconyParapetWall = new THREE.Mesh(
          new THREE.BoxGeometry(stairCorridorW, 1.35, 0.16),
          hallWallMat
        );
        balconyParapetWall.position.set(stairCenterX, vipFloorY - 0.50 + 0.675, vipDeckStartZ + 0.04);
        hallGroup.add(balconyParapetWall);
        const balconyWallCap = new THREE.Mesh(
          new THREE.BoxGeometry(stairCorridorW + 0.02, 0.06, 0.20),
          doorBrassTrimMat
        );
        balconyWallCap.position.set(stairCenterX, vipFloorY + 0.85, vipDeckStartZ + 0.04);
        hallGroup.add(balconyWallCap);

        const vipStepZone = 1.0;
        const vipSubCount = 4;
        const vipSubDepth = vipStepZone / vipSubCount;
        const vipSubRise = 0.56 / vipSubCount;
        const row7TopY = totalStairHeight + rowCount * rowRise;
        for (let vs = 0; vs < vipSubCount; vs++) {
          const vsTopY = row7TopY + (vs + 1) * vipSubRise;
          const vsZ = vipDeckStartZ + vs * vipSubDepth + vipSubDepth / 2;
          walkwayCenters.forEach((wx) => {
            const wStep = new THREE.Mesh(new THREE.BoxGeometry(walkwayW, vipSubRise, vipSubDepth), hallFloorMat);
            wStep.position.set(wx, vsTopY - vipSubRise / 2, vsZ);
            hallGroup.add(wStep);

            const vipLed = new THREE.Mesh(new THREE.BoxGeometry(walkwayW - 0.12, 0.03, 0.045), stepLedMat);
            vipLed.position.set(wx, vsTopY + 0.008, vsZ - vipSubDepth / 2 + 0.03);
            hallGroup.add(vipLed);
          });
        }

        const vipSeatXs = [
          ...blockSeatXs(-20.45, 3, 1.65),
          ...blockSeatXs(-14.20, 5, 1.65),
          ...blockSeatXs(-2.80, 3, 1.65)
        ];
        vipSeatXs.forEach((vx, vi) => addSeatInHall(vx, vipFloorY, -0.95, `V${vi + 1}`, true));
      }

      // Soft contact shadow under every seat
      const seatShadows = new THREE.InstancedMesh(seatShadowGeo, seatShadowMat, seatShadowSpots.length);
      const shadowMatrix = new THREE.Matrix4();
      seatShadowSpots.forEach((sp, i) => {
        shadowMatrix.makeScale(sp.size, 1, sp.size);
        shadowMatrix.setPosition(sp.x, sp.y, sp.z);
        seatShadows.setMatrixAt(i, shadowMatrix);
      });
      seatShadows.instanceMatrix.needsUpdate = true;
      seatShadows.frustumCulled = false;
      hallGroup.add(seatShadows);

      hallGroup.children.forEach((m) => {
        if (m.material === hallFloorMat) applyMetreUVs(m, 1.2);
        else if (m.material === cottonBlackFloorMat) applyMetreUVs(m, 1.6);
      });

      // Recessed Glass Projection Booth Window
      const projY = isDome ? 24.4 : 11.8;
      const projFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 0.12), seatObsidianMat);
      projFrame.position.set(audCenterX, projY, -0.06);
      hallGroup.add(projFrame);
      const projGlassMat = new THREE.MeshStandardMaterial({
        color: 0x162230,
        emissive: new THREE.Color(0x2d3b4e),
        emissiveIntensity: 0.45,
        roughness: 0.15,
        metalness: 0.8
      });
      sx.projGlassMat = projGlassMat;
      const projGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 1.02), projGlassMat);
      projGlass.rotation.y = Math.PI;
      projGlass.position.set(audCenterX, projY, -0.13);
      hallGroup.add(projGlass);

      // 3D Vertical Acoustic Wall Bays & Angled Surround Sound Speakers on BOTH Side Walls
      if (!isDome) {
        const bayCount = Math.max(6, Math.round((hallL - 2.0) / 4.5));
        for (let b = 0; b < bayCount; b++) {
          const bayZ = -(hallL - 2.5) + b * ((hallL - 6.5) / Math.max(1, bayCount - 1));
          const bayLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, hallH - 0.6, 3.8), localWallMat);
          bayLeft.position.set(hMinX + 0.09, hallH / 2, bayZ);
          hallGroup.add(bayLeft);

          const bayRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, hallH - 0.6, 3.8), localWallMat);
          bayRight.position.set(hMaxX - 0.09, hallH / 2, bayZ);
          hallGroup.add(bayRight);
        }
        // Cinema 1 side-wall speakers removed so tall ScreenX wings remain 100% unobstructed
        // Sloped Wood/Brass Trim Rail along Left Auditorium Wall beside Incline (Cinema 1)
        const wallSlopeCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, divLen), doorBrassTrimMat);
        wallSlopeCap.rotation.x = -divAngle;
        wallSlopeCap.position.set(audMinX + 0.20, (5.3 + 8.5) / 2, (stairEndZ + divEndZ) / 2);
        hallGroup.add(wallSlopeCap);
      }

      // Cinema Screen Display: Smooth Closed-to-Rear-Arch Las Vegas Sphere Dome (Cinema 2) or ScreenX (Cinema 1)
      const screenMat = new THREE.MeshBasicMaterial({
        color: 0x020203,
        fog: false,
        side: THREE.DoubleSide
      });
      // Cinema 1, projector off: real screens are pale fabric that catches the room light
      const idleScreenMat = new THREE.MeshStandardMaterial({
        color: 0x242427, roughness: 1, metalness: 0, fog: false, side: THREE.DoubleSide
      });
      const wingIdleMat = new THREE.MeshStandardMaterial({
        map: wingPanelTex,
        emissiveMap: wingGlowTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.55,
        roughness: 0.95,
        metalness: 0,
        side: THREE.DoubleSide
      });
      let screenSurface = null;
      let leftScreenWing = null;
      let rightScreenWing = null;
      let domeIdleMat = null;

      if (isDome) {
        const rxMax = hW / 2 - 0.55;   // 26.65m lateral half-width (-37.85m to +15.45m)
        const zVaultStart = -hallFrontInset; // -0.25m behind back wall
        const zArchEnd = -18.0;        // Display ends 18m BEFORE the back wall
        const rZFront = (hallL - 1.0) - Math.abs(zArchEnd); // 45.0m (center horizon reaches -63.0m)
        const yBot = 3.90;
        const yTopCorner = 24.0;       // Distinct separated Top-Left & Top-Right upper corners
        const yTopPeak = hallH - 0.40; // 37.60m crown arch
        const segU = 112;
        const segV = 80;

        cfg.domeCenterX = hCenterX;
        cfg.domeCapZ = zArchEnd;
        cfg.domeMaxRx = rxMax - 0.50;
        cfg.domeMaxRz = rZFront - 0.50;

        const smooth = (a, b, x) => {
          const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
          return t * t * (3 - 2 * t);
        };

        // Layered width profile matching blueprint: narrow bottom -> longer Step 1 -> longer Step 2 -> smooth flare to top 2 corners
        const getFracW = (v) => {
          return 0.38
            + 0.21 * smooth(0.14, 0.165, v)
            + 0.21 * smooth(0.29, 0.315, v)
            + 0.20 * smooth(0.325, 0.89, v)
            - 0.025 * smooth(0.91, 1.00, v);
        };

        const evalBowlSurface = (sActual, v, rPad = 0) => {
          const az = sActual * (Math.PI * 0.48);
          const sinAz = Math.sin(az);
          const cosAz = Math.max(0, Math.cos(az));
          const rx = rxMax + rPad;
          const rZ = rZFront + rPad;
          const x = hCenterX + rx * sinAz;
          const z0 = zArchEnd - rZ * Math.pow(cosAz, 0.58);
          const yTop = yTopCorner + (yTopPeak - yTopCorner) * Math.pow(cosAz, 0.72);
          const vMix = 0.65 * v + 0.35 * Math.sin(v * Math.PI * 0.50);
          const y = yBot + (yTop - yBot) * vMix;
          const z = zArchEnd + (z0 - zArchEnd) * Math.cos(v * Math.PI * 0.50);
          return { x, y, z, z0, yTop };
        };

        const positions = new Float32Array((segU + 1) * (segV + 1) * 3);
        const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
        const indices = [];

        const bowlPos = new Float32Array((segU + 1) * (segV + 1) * 3);
        const bowlUv = new Float32Array((segU + 1) * (segV + 1) * 2);

        const bottomRimPts = [];
        const topArchPts = [];
        const leftEdgePts = [];
        const rightEdgePts = [];
        const sillLedPts = [];

        const plinthPos = new Float32Array((segU + 1) * 2 * 3);
        const plinthUv = new Float32Array((segU + 1) * 2 * 2);
        const plinthIdx = [];

        const vaultPos = new Float32Array((segU + 1) * 2 * 3);
        const vaultUv = new Float32Array((segU + 1) * 2 * 2);
        const vaultIdx = [];

        for (let i = 0; i <= segU; i++) {
          const u = i / segU;
          const s = (u - 0.5) * 2; // -1 .. +1
          const outerPt = evalBowlSurface(s, 1.0, 0.30);
          const outerBot = evalBowlSurface(s, 0.0, 0.30);

          // Lower acoustic plinth (y = 2.80m up to yBot = 3.90m along outer curve)
          const pb = i * 2;
          plinthPos[pb * 3] = outerBot.x;
          plinthPos[pb * 3 + 1] = totalStairHeight;
          plinthPos[pb * 3 + 2] = outerBot.z0;
          plinthUv[pb * 2] = u * 18;
          plinthUv[pb * 2 + 1] = 0;

          const ptTop = pb + 1;
          plinthPos[ptTop * 3] = outerBot.x;
          plinthPos[ptTop * 3 + 1] = yBot;
          plinthPos[ptTop * 3 + 2] = outerBot.z0;
          plinthUv[ptTop * 2] = u * 18;
          plinthUv[ptTop * 2 + 1] = 0.5;

          // Dark acoustic vaulted auditorium ceiling/arch bridging back wall (z = -0.25m) to screen arch (z = -18.0m)
          vaultPos[pb * 3] = outerPt.x;
          vaultPos[pb * 3 + 1] = outerPt.yTop;
          vaultPos[pb * 3 + 2] = zVaultStart;
          vaultUv[pb * 2] = u * 12;
          vaultUv[pb * 2 + 1] = 0;

          vaultPos[ptTop * 3] = outerPt.x;
          vaultPos[ptTop * 3 + 1] = outerPt.yTop;
          vaultPos[ptTop * 3 + 2] = zArchEnd;
          vaultUv[ptTop * 2] = u * 12;
          vaultUv[ptTop * 2 + 1] = 4.5;

          for (let j = 0; j <= segV; j++) {
            const v = j / segV;
            const fracW = getFracW(v);
            const sActual = s * fracW;
            const pt = evalBowlSurface(sActual, v, 0);
            const idx = i * (segV + 1) + j;

            positions[idx * 3] = pt.x;
            positions[idx * 3 + 1] = pt.y;
            positions[idx * 3 + 2] = pt.z;
            // Projection-aligned UV keeps video upright and undistorted across stepped layers
            uvs[idx * 2] = 0.5 + 0.5 * sActual;
            uvs[idx * 2 + 1] = v;

            // Full outer dark acoustic backing bowl (0.30m behind stepped screen so cutouts show dark wall, zero voids)
            const bPt = evalBowlSurface(s, v, 0.30);
            bowlPos[idx * 3] = bPt.x;
            bowlPos[idx * 3 + 1] = bPt.y;
            bowlPos[idx * 3 + 2] = bPt.z;
            bowlUv[idx * 2] = u * 18;
            bowlUv[idx * 2 + 1] = v * 8;

            if (j === 0) {
              bottomRimPts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
              sillLedPts.push(new THREE.Vector3(pt.x, pt.y - 0.10, pt.z));
            }
            if (j === segV) {
              topArchPts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
            }
            if (i === 0) {
              leftEdgePts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
            }
            if (i === segU) {
              rightEdgePts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
            }
          }
        }

        for (let i = 0; i < segU; i++) {
          const pb = i * 2;
          plinthIdx.push(pb, pb + 2, pb + 1, pb + 2, pb + 3, pb + 1);
          vaultIdx.push(pb, pb + 1, pb + 2, pb + 2, pb + 1, pb + 3);
          for (let j = 0; j < segV; j++) {
            const a = i * (segV + 1) + j;
            const b = (i + 1) * (segV + 1) + j;
            const c = (i + 1) * (segV + 1) + (j + 1);
            const d = i * (segV + 1) + (j + 1);
            indices.push(a, b, d, b, c, d);
          }
        }

        const domeGeo = new THREE.BufferGeometry();
        domeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        domeGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        domeGeo.setIndex(indices);
        domeGeo.computeVertexNormals();

        // Deep pure matte obsidian LED surface (no grid lines, no top pole merging)
        domeIdleMat = new THREE.MeshStandardMaterial({
          color: 0x030407,
          emissive: new THREE.Color(0x010103),
          roughness: 0.94,
          metalness: 0.02,
          side: THREE.DoubleSide
        });
        screenSurface = new THREE.Mesh(domeGeo, domeIdleMat);
        hallGroup.add(screenSurface);

        // Dark charcoal curved backing shell behind the stepped display + lower plinth + rear ceiling vault
        const backBowlGeo = new THREE.BufferGeometry();
        backBowlGeo.setAttribute('position', new THREE.BufferAttribute(bowlPos, 3));
        backBowlGeo.setAttribute('uv', new THREE.BufferAttribute(bowlUv, 2));
        backBowlGeo.setIndex(indices);
        backBowlGeo.computeVertexNormals();
        hallGroup.add(new THREE.Mesh(backBowlGeo, localWallMat));

        const plinthGeo = new THREE.BufferGeometry();
        plinthGeo.setAttribute('position', new THREE.BufferAttribute(plinthPos, 3));
        plinthGeo.setAttribute('uv', new THREE.BufferAttribute(plinthUv, 2));
        plinthGeo.setIndex(plinthIdx);
        plinthGeo.computeVertexNormals();
        hallGroup.add(new THREE.Mesh(plinthGeo, localWallMat));

        const vaultGeo = new THREE.BufferGeometry();
        vaultGeo.setAttribute('position', new THREE.BufferAttribute(vaultPos, 3));
        vaultGeo.setAttribute('uv', new THREE.BufferAttribute(vaultUv, 2));
        vaultGeo.setIndex(vaultIdx);
        vaultGeo.computeVertexNormals();
        hallGroup.add(new THREE.Mesh(vaultGeo, localWallMat));

        // Rear side acoustic walls closing left/right wings from z = -0.25m to zArchEnd (-18m) up to yTopCorner (24m)
        const rearSideH = yTopCorner - totalStairHeight;
        const rearSideLen = Math.abs(zArchEnd - zVaultStart);
        [-1, 1].forEach((sideSign) => {
          const rw = new THREE.Mesh(new THREE.PlaneGeometry(rearSideLen, rearSideH), localWallMat);
          rw.rotation.y = sideSign < 0 ? Math.PI / 2 : -Math.PI / 2;
          rw.position.set(hCenterX + sideSign * (rxMax + 0.30), totalStairHeight + rearSideH / 2, (zVaultStart + zArchEnd) / 2);
          hallGroup.add(rw);
        });

        // Surround speakers mounted cleanly along the dark curved lower acoustic bowl wall
        [-0.86, -0.74, -0.62, 0.62, 0.74, 0.86].forEach((sSpk) => {
          const col = evalBowlSurface(sSpk, 0.0, 0.30);
          const spkY = 5.4 + (Math.abs(sSpk) - 0.6) * 8.0;
          const spk = new THREE.Group();
          const dirX = hCenterX - col.x;
          const dirZ = -22.0 - col.z0;
          const inv = 1 / Math.max(0.001, Math.hypot(dirX, dirZ));
          spk.position.set(col.x + dirX * inv * 0.24, spkY, col.z0 + dirZ * inv * 0.24);
          spk.rotation.y = Math.atan2(dirX, dirZ) + Math.PI / 2;
          spk.add(new THREE.Mesh(spkCabinetGeo, seatObsidianMat));
          const cone = new THREE.Mesh(spkConeGeo, ceilShadowMat);
          cone.position.set(-0.16, -0.05, 0);
          spk.add(cone);
          hallGroup.add(spk);
        });

        // Sleek bezel trim tracing bottom horizon + stepped sides + smooth top arch between top 2 corners
        [
          { pts: bottomRimPts, segs: 96, rad: 0.075, mat: microBezelMat },
          { pts: sillLedPts, segs: 96, rad: 0.028, mat: ceilCoveLedMat },
          { pts: topArchPts, segs: 128, rad: 0.085, mat: microBezelMat },
          { pts: leftEdgePts, segs: 112, rad: 0.075, mat: microBezelMat },
          { pts: rightEdgePts, segs: 112, rad: 0.075, mat: microBezelMat }
        ].forEach((rim) => {
          const curve = new THREE.CatmullRomCurve3(rim.pts);
          hallGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, rim.segs, rim.rad, 8, false), rim.mat));
        });
      } else {
        const screenBezel = new THREE.Mesh(
          new THREE.BoxGeometry(displayW + 0.08, displayH + 0.08, 0.12),
          microBezelMat
        );
        screenBezel.position.set(hCenterX, displayY, -hallL + 0.06);
        hallGroup.add(screenBezel);

        screenSurface = new THREE.Mesh(
          new THREE.PlaneGeometry(displayW, displayH),
          idleScreenMat
        );
        screenSurface.position.set(hCenterX, displayY, -hallL + 0.15);
        hallGroup.add(screenSurface);

        const wingZStart = -hallL + 0.1;
        const wingZSlopeStart = -18.0;
        const wingZEnd = -0.2;
        const wingTotalLen = wingZEnd - wingZStart;
        const wingYBotFlat = displayY - displayH / 2;
        const wingYBotBack = 11.2;
        const wingYTop = displayY + displayH / 2;

        const makeSlopedWingGeo = (pad, sideMode) => {
          const s = new THREE.Shape();
          s.moveTo(-pad, wingYBotFlat - pad);
          s.lineTo(wingZSlopeStart - wingZStart, wingYBotFlat - pad);
          s.lineTo(wingTotalLen + pad, wingYBotBack - pad);
          s.lineTo(wingTotalLen + pad, wingYTop + pad);
          s.lineTo(-pad, wingYTop + pad);
          s.closePath();
          const geo = new THREE.ShapeGeometry(s);
          const posAttr = geo.attributes.position;
          const uvAttr = geo.attributes.uv;
          for (let i = 0; i < posAttr.count; i++) {
            const lx = posAttr.getX(i);
            const ly = posAttr.getY(i);
            const t = Math.max(0, Math.min(1, lx / wingTotalLen));
            let u = t;
            if (sideMode === 'left') u = 0.28 * (1 - t);
            else if (sideMode === 'right') u = 0.72 + 0.28 * t;
            uvAttr.setXY(i, u, (ly - wingYBotFlat) / displayH);
          }
          uvAttr.needsUpdate = true;
          geo.rotateY(-Math.PI / 2);
          return geo;
        };

        const wingBezelGeo = makeSlopedWingGeo(0.04, 'full');
        const leftWingScreenGeo = makeSlopedWingGeo(0.0, 'left');
        const rightWingScreenGeo = makeSlopedWingGeo(0.0, 'right');

        const leftWingBezel = new THREE.Mesh(wingBezelGeo, microBezelMat);
        leftWingBezel.position.set(hMinX + 0.21, 0, wingZStart);
        hallGroup.add(leftWingBezel);

        leftScreenWing = new THREE.Mesh(leftWingScreenGeo, wingIdleMat);
        leftScreenWing.position.set(hMinX + 0.25, 0, wingZStart);
        hallGroup.add(leftScreenWing);

        const rightWingBezel = new THREE.Mesh(wingBezelGeo, microBezelMat);
        rightWingBezel.position.set(hMaxX - 0.21, 0, wingZStart);
        hallGroup.add(rightWingBezel);

        rightScreenWing = new THREE.Mesh(rightWingScreenGeo, wingIdleMat);
        rightScreenWing.position.set(hMaxX - 0.25, 0, wingZStart);
        hallGroup.add(rightScreenWing);

        // Subtle real floor & seat-rim bounce light from Cinema 1 screen (zero beams or particles)
        const c1FloorBounce = new THREE.PointLight(0x88b0ff, 0.0, 42, 1.45);
        c1FloorBounce.position.set(hCenterX, 7.0, -23.5);
        hallGroup.add(c1FloorBounce);
        sx.screenBounceLight = c1FloorBounce;
      }

      const scrWorld = hallLocalToWorld(cfg, hCenterX, -hallL + 0.2);
      sx.screenWorldPos = { x: scrWorld.x, y: displayY, z: scrWorld.z };
      sx.adsList = CINEMA_PRE_SHOW_ADS;

      // Physical 4D "V" Sculpted Auditorium Rig (3D extruded V monument + 3 V-Portal frames + traveling floodlight)
      const fourDGroup = new THREE.Group();
      fourDGroup.visible = false;
      hallGroup.add(fourDGroup);

      const armH = isDome ? 8.8 : 5.4;
      const armW = isDome ? 1.15 : 0.72;
      const armD = isDome ? 0.95 : 0.58;
      const armAngle = 0.34;
      const armSpreadX = Math.sin(armAngle) * (armH * 0.44);

      const leftVMat = new THREE.MeshStandardMaterial({
        color: 0xa8060e,
        emissive: new THREE.Color(0x520206),
        emissiveIntensity: 0.95,
        metalness: 0.72,
        roughness: 0.24,
        transparent: true,
        opacity: 1
      });
      const rightVMat = new THREE.MeshStandardMaterial({
        color: 0xe50914,
        emissive: new THREE.Color(0xd90916),
        emissiveIntensity: 1.25,
        metalness: 0.65,
        roughness: 0.18,
        transparent: true,
        opacity: 1
      });
      const goldTrimMat = new THREE.MeshBasicMaterial({
        color: 0xffd28a,
        transparent: true,
        opacity: 0.85,
        fog: false
      });

      const vMonolith = new THREE.Group();
      vMonolith.position.set(hCenterX, displayY, -hallL + 1.0);
      fourDGroup.add(vMonolith);

      const leftWing3D = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), leftVMat);
      leftWing3D.position.set(-armSpreadX, 0, -0.08);
      leftWing3D.rotation.z = armAngle;
      vMonolith.add(leftWing3D);

      const rightWing3D = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), rightVMat);
      rightWing3D.position.set(armSpreadX, 0, 0.08);
      rightWing3D.rotation.z = -armAngle;
      vMonolith.add(rightWing3D);

      const rimBladeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, armH + 0.04, armD + 0.06), goldTrimMat);
      rimBladeR.position.set(armW * 0.5, 0, 0);
      rightWing3D.add(rimBladeR);

      // 3 Nested 3D V-Gate Light Frames rushing past the seats
      const vGates = [];
      const gateColors = [0xe50914, 0xff6b35, 0xffdf99];
      for (let gi = 0; gi < 3; gi++) {
        const gGroup = new THREE.Group();
        const gMat = new THREE.MeshBasicMaterial({
          color: gateColors[gi],
          transparent: true,
          opacity: 0,
          fog: false
        });
        const gL = new THREE.Mesh(new THREE.BoxGeometry(0.18, armH * 1.45, 0.22), gMat);
        gL.position.set(-armSpreadX * 1.55, 0, 0);
        gL.rotation.z = armAngle;
        const gR = new THREE.Mesh(new THREE.BoxGeometry(0.18, armH * 1.45, 0.22), gMat);
        gR.position.set(armSpreadX * 1.55, 0, 0);
        gR.rotation.z = -armAngle;
        gGroup.add(gL, gR);
        fourDGroup.add(gGroup);
        vGates.push({ group: gGroup, mat: gMat, delay: gi * 0.14 });
      }

      const fourDPointLight = new THREE.PointLight(0xff2a38, 0, isDome ? 84 : 52, 1.25);
      fourDPointLight.position.set(hCenterX, displayY, -hallL + 2.0);
      hallGroup.add(fourDPointLight);

      sx.fourDV = {
        group: fourDGroup,
        vMonolith,
        leftWing3D,
        rightWing3D,
        leftVMat,
        rightVMat,
        goldTrimMat,
        vGates,
        light: fourDPointLight,
        hCenterX,
        displayY,
        hallL,
        armSpreadX,
        armAngle,
        rumbleY: 0,
        rumblePitch: 0
      };

      const sxVideo = document.createElement('video');
      sxVideo.src = DEFAULT_CINEMA_VIDEO_SRC;
      sxVideo.loop = false;
      sxVideo.playsInline = true;
      sxVideo.preload = 'auto';
      sxVideo.crossOrigin = 'anonymous';
      sxVideo.muted = false;
      sxVideo.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:2px;height:2px;opacity:0.001;pointer-events:none;';
      if (document.body && !sxVideo.parentNode) document.body.appendChild(sxVideo);
      sx.completedSlots = new Set();
      sx._playToken = 0;

      const startCinemaMediaUrl = (url, fallbackUrl) => {
        const myToken = ++sx._playToken;
        sx.featureSrc = url;
        sx.adsDone = true;
        sx.adIndex = -1;
        sx.inIntermission = false;
        sx.isPlaying = true;
        try {
          ensureCinemaAudioGraph(sx);
          if (sx.audioEngine && sx.audioEngine.ctx && sx.audioEngine.ctx.state === 'suspended') {
            sx.audioEngine.ctx.resume().catch(() => { });
          }
        } catch (_) { }

        let settled = false;
        const onReady = () => {
          if (settled || myToken !== sx._playToken) return;
          if (sx.video.readyState >= 2 && sx.tvOs) {
            if (sx.tvOs.mode === 'v_intro') {
              // Hold paused silently at 0s while the Netflix-style "V" intro finishes
              if (!sx.video.paused) sx.video.pause();
              try { sx.video.currentTime = 0; } catch (_) { }
            } else if (sx.tvOs.mode === 'loading') {
              sx.tvOs.mode = 'playing';
              lastSeatBarKey = '';
            }
          }
        };

        const cleanupListeners = () => {
          sx.video.removeEventListener('canplay', tryStartPlay);
          sx.video.removeEventListener('playing', onReady);
          sx.video.removeEventListener('loadeddata', onReady);
          sx.video.removeEventListener('error', onMediaErr);
        };

        const onMediaErr = () => {
          if (myToken !== sx._playToken) return;
          cleanupListeners();
          if (fallbackUrl && fallbackUrl !== url) {
            startCinemaMediaUrl(fallbackUrl, null);
          } else {
            sx.isPlaying = false;
            if (sx.tvOs && window.vievCinemaTvOs) window.vievCinemaTvOs.returnToOsFromVideo(sx.tvOs);
          }
        };

        const tryStartPlay = () => {
          if (myToken !== sx._playToken) return;
          if (sx.tvOs && sx.tvOs.mode === 'v_intro') {
            // Unlock gesture silently while V animation runs, then hold at 0s until intro ends
            const p = sx.video.play();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                if (myToken !== sx._playToken) return;
                if (sx.tvOs && sx.tvOs.mode === 'v_intro') {
                  sx.video.pause();
                  try { sx.video.currentTime = 0; } catch (_) { }
                } else {
                  onReady();
                }
              }).catch((err) => {
                if (myToken !== sx._playToken) return;
                if (err && err.name === 'NotAllowedError') {
                  sx.video.muted = true;
                  sx.video.play().then(() => {
                    if (sx.tvOs && sx.tvOs.mode === 'v_intro') sx.video.pause();
                    const unmuteOnce = () => { if (sx.video) sx.video.muted = false; };
                    window.addEventListener('pointerdown', unmuteOnce, { once: true, passive: true });
                    window.addEventListener('keydown', unmuteOnce, { once: true });
                  }).catch(onMediaErr);
                } else if (err && err.name !== 'AbortError') {
                  onMediaErr();
                }
              });
            }
            return;
          }
          const p = sx.video.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              onReady();
            }).catch((err) => {
              if (myToken !== sx._playToken) return;
              if (err && err.name === 'NotAllowedError') {
                sx.video.muted = true;
                sx.video.play().then(() => {
                  onReady();
                  const unmuteOnce = () => {
                    if (sx.video) sx.video.muted = false;
                  };
                  window.addEventListener('pointerdown', unmuteOnce, { once: true, passive: true });
                  window.addEventListener('keydown', unmuteOnce, { once: true });
                }).catch(onMediaErr);
              } else if (err && err.name !== 'AbortError') {
                onMediaErr();
              }
            });
          }
        };

        sx.video.pause();
        sx.video.muted = false;
        sx.video.addEventListener('canplay', tryStartPlay, { once: true });
        sx.video.addEventListener('playing', onReady);
        sx.video.addEventListener('loadeddata', onReady);
        sx.video.addEventListener('error', onMediaErr, { once: true });
        sx.video.src = url;
        sx.video.load();
        tryStartPlay();
      };
      sx._startCinemaMediaUrl = startCinemaMediaUrl;

      sxVideo.addEventListener('playing', () => {
        if (sx.isPlaying) {
          broadcastCinemaSyncState(sx, 'playing');
        }
      });

      const advanceAdOrStartFeature = () => {
        sx.adIndex += 1;
        if (sx.adIndex < CINEMA_PRE_SHOW_ADS.length) {
          sxVideo.src = CINEMA_PRE_SHOW_ADS[sx.adIndex];
          sxVideo.load();
          sxVideo.play().catch(() => { });
          return;
        }
        sx.adIndex = -1;
        sx.adsDone = true;
        sxVideo.src = sx.featureSrc || DEFAULT_CINEMA_VIDEO_SRC;
        sxVideo.load();
        sx.isPlaying = true;
        sxVideo.play().catch(() => { });
        lastSeatBarKey = '';
        broadcastCinemaSyncState(sx, 'ad_end');
      };

      sxVideo.addEventListener('error', () => {
        if (sx.adIndex >= 0) {
          advanceAdOrStartFeature();
          return;
        }
        if (sx.featureSrc && sx.featureSrc !== DEFAULT_CINEMA_VIDEO_SRC) {
          sx.featureSrc = DEFAULT_CINEMA_VIDEO_SRC;
          sxVideo.src = DEFAULT_CINEMA_VIDEO_SRC;
          sxVideo.load();
          if (sx.isPlaying) sxVideo.play().catch(() => { });
        }
      });

      sxVideo.addEventListener('ended', () => {
        if (sx.adIndex >= 0) {
          advanceAdOrStartFeature();
          return;
        }
        if (sx.activeSlotKey) {
          sx.completedSlots.add(sx.activeSlotKey);
        }
        sx.isPlaying = false;
        sx.bumperActive = false;
        sx.adsDone = false;
        sx.inIntermission = false;
        sx.intermissionDone = false;
        if (sx.tvOs && window.vievCinemaTvOs) window.vievCinemaTvOs.startShowOutro(sx.tvOs);
        lastSeatBarKey = '';
        broadcastCinemaSyncState(sx, 'ended');
      });
      const sxTex = new THREE.VideoTexture(sxVideo);
      if (THREE.sRGBEncoding !== undefined) sxTex.encoding = THREE.sRGBEncoding;
      if (THREE.SRGBColorSpace) markColorTexture(sxTex);
      sxTex.generateMipmaps = false;
      sxTex.minFilter = THREE.LinearFilter;
      sxTex.magFilter = THREE.LinearFilter;
      if (renderer && renderer.capabilities) {
        sxTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
      }

      const screenAspect = displayW / displayH;
      sxVideo.addEventListener('loadedmetadata', () => {
        if (!sxVideo.videoWidth || !sxVideo.videoHeight) return;
        if (sx.isDomeScreen) {
          sxTex.repeat.set(1, 1);
          sxTex.offset.set(0, 0);
          sxTex.needsUpdate = true;
          return;
        }
        const vidAspect = sxVideo.videoWidth / sxVideo.videoHeight;
        if (vidAspect < screenAspect) {
          const scaleY = vidAspect / screenAspect;
          sxTex.repeat.set(1, scaleY);
          sxTex.offset.set(0, (1 - scaleY) / 2);
        } else {
          const scaleX = screenAspect / vidAspect;
          sxTex.repeat.set(scaleX, 1);
          sxTex.offset.set((1 - scaleX) / 2, 0);
        }
        sxTex.needsUpdate = true;
      });

      sx.video = sxVideo;
      sx.tex = sxTex;
      sx.isDomeScreen = isDome;
      sx.mainMesh = screenSurface;
      sx.leftWing = leftScreenWing;
      sx.rightWing = rightScreenWing;
      sx.idleMat = isDome ? domeIdleMat : idleScreenMat;
      sx.wingIdleMat = isDome ? null : wingIdleMat;
      sx.videoMainMat = new THREE.MeshBasicMaterial({ map: sxTex, color: 0xffffff, fog: false, side: THREE.DoubleSide });
      sx.videoLeftWingMat = isDome ? null : new THREE.MeshBasicMaterial({
        map: sxTex, color: 0x626875, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
      });
      sx.videoRightWingMat = isDome ? null : new THREE.MeshBasicMaterial({
        map: sxTex, color: 0x626875, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
      });
      sx.videoWingMat = sx.videoLeftWingMat;

      const preCanv = document.createElement('canvas');
      preCanv.width = 1024;
      preCanv.height = 512;
      const preCtx = preCanv.getContext('2d');
      const preTex = new THREE.CanvasTexture(preCanv);
      markColorTexture(preTex);
      sx.preShowCtx = preCtx;
      sx.preShowTex = preTex;
      sx.preShowMat = new THREE.MeshBasicMaterial({ map: preTex, fog: false, side: THREE.DoubleSide });
      sx.preShowDoneSlots = new Set();

      const onCustomEnded = () => {
        sx.isPlaying = false;
        if (sx.tvOs && window.vievCinemaTvOs) window.vievCinemaTvOs.startShowOutro(sx.tvOs);
        lastSeatBarKey = '';
      };
      sx.customShows = {
        did_great_do_again: (window.vievDidGreatShow && typeof window.vievDidGreatShow.createHallState === 'function')
          ? window.vievDidGreatShow.createHallState(sx.hallNum, isDome ? null : featherTex, onCustomEnded)
          : null,
        avneet_show: (window.vievAvneetShow && typeof window.vievAvneetShow.createHallState === 'function')
          ? window.vievAvneetShow.createHallState(sx.hallNum, isDome ? null : featherTex, onCustomEnded)
          : null
      };
      sx.customShow = sx.customShows.did_great_do_again || sx.customShows.avneet_show || null;

      sx.tvOs = window.vievCinemaTvOs && typeof window.vievCinemaTvOs.createHallOsState === 'function'
        ? window.vievCinemaTvOs.createHallOsState(
          sx.hallNum,
          (show) => {
            if (!show) return;
            const targetCustom = show.customShowId && sx.customShows && sx.customShows[show.customShowId];
            if (targetCustom) {
              if (sx.customShow && sx.customShow !== targetCustom) sx.customShow.stop();
              sx.customShow = targetCustom;
              sx._playToken = (sx._playToken || 0) + 1;
              if (sx.video && !sx.video.paused) sx.video.pause();
              sx.featureSrc = show.src;
              sx.customShow.prepareGesture();
              lastSeatBarKey = '';
              return;
            }
            if (sx.customShow) sx.customShow.stop();
            if (!sx.video) return;
            const fb = (show.fallbackSrc && !show.fallbackSrc.match(/\.(jpg|jpeg|png|webp)$/i))
              ? show.fallbackSrc
              : DEFAULT_CINEMA_VIDEO_SRC;
            sx._fallbackShowSrc = fb;
            if (typeof sx._startCinemaMediaUrl === 'function') {
              sx._startCinemaMediaUrl(show.src || DEFAULT_CINEMA_VIDEO_SRC, fb);
            }
            lastSeatBarKey = '';
          },
          (activeShow) => {
            const activeCustom = activeShow && activeShow.customShowId && sx.customShows && sx.customShows[activeShow.customShowId];
            if (activeCustom) {
              sx.customShow = activeCustom;
              sx.isPlaying = true;
              if (sx.tvOs) sx.tvOs.mode = 'playing';
              sx.customShow.startPlayback();
              lastSeatBarKey = '';
              return;
            }
            if (!sx.video) return;
            sx.isPlaying = true;
            sx.video.play().then(() => {
              if (sx.tvOs && sx.video.readyState >= 2) sx.tvOs.mode = 'playing';
              lastSeatBarKey = '';
              broadcastCinemaSyncState(sx, 'play');
            }).catch(() => {
              if (sx.tvOs && sx.video.readyState >= 2) sx.tvOs.mode = 'playing';
              lastSeatBarKey = '';
              broadcastCinemaSyncState(sx, 'play');
            });
          }
        )
        : null;
    }

    // Build Cinema 1 (via Gate 1 at z = -76.0m) AND Cinema 2 (larger hall with seamless curved dome via Gate 2 at x = +6.0m, z = -72.8m)
    buildCinemaHall({
      id: 1,
      originX: 0,
      originZ: zEndWall,
      rotY: 0,
      sxState: cinemaScreenXState,
      doorState: cinemaDoorState,
      isCorridorEnd: true,
      hallL: 29.0,
      hallH: 19.5,
      displayH: 12.6,
      displayY: 12.3
    });
    buildCinemaHall({
      id: 2,
      originX: halfW,
      originZ: gate2State.doorZ - doorCenterX, // -73.6m so local lx=+0.8 aligns with gate2State.doorZ (-72.8m)
      rotY: -Math.PI / 2,
      sxState: cinema2ScreenXState,
      doorState: gate2State,
      isCorridorEnd: false,
      hallMinX: -38.4,
      hallMaxX: 16.0,
      hallL: 64.0,
      hallH: 38.0,
      displayH: 22.0,
      displayY: 19.5,
      isDome: true
    });

    // Warm spotlights illuminating Gate 1 & Gate 2 from corridor
    const featureWallSpot = new THREE.PointLight(0xffedd1, 1.1, 16, 2.0);
    featureWallSpot.position.set(0, 3.8, zEndWall + 6);
    scene.add(featureWallSpot);
    cinemaScreenXState.hallBleedLights.push({ light: featureWallSpot, base: 1.1 });

    const gate2WallSpot = new THREE.PointLight(0xffedd1, 0.9, 14, 2.0);
    gate2WallSpot.position.set(halfW - 3.6, 3.8, gate2State.doorZ);
    scene.add(gate2WallSpot);
    cinema2ScreenXState.hallBleedLights.push({ light: gate2WallSpot, base: 0.9 });

    // 6. Warm Interior Point Lights along Main Promenade (5 consolidated lights for instant WebGL shader compile)
    [4, -14, -32, -50, -68].forEach((zPos) => {
      const spotLight = new THREE.PointLight(0xf7e3be, 0.72, 22, 1.7);
      spotLight.position.set(0.8, MALL_HEIGHT - 0.4, zPos);
      scene.add(spotLight);

      if (zPos <= -50) {
        cinemaScreenXState.hallBleedLights.push(
          { light: spotLight, base: 0.72 }
        );
      }
    });
  }

  /**
   * Initialize Three.js WebGL Engine
   */
  function initEngine() {
    container = document.getElementById('subpage-space');
    stageElement = document.getElementById('space-landscape-stage');
    canvasWrap = document.getElementById('space-canvas-wrap');
    if (!container || !stageElement || !canvasWrap) return;

    if (renderer) {
      start();
      return;
    }

    const width = stageElement.clientWidth || window.innerWidth;
    const height = stageElement.clientHeight || window.innerHeight;

    // 1. Scene with warm luxury depth fog
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0e14);
    scene.fog = new THREE.FogExp2(0x0c0e14, 0.012);

    // 2. Camera fixed at standing eye level in center of promenade (near=0.25, far=220 for crisp mobile depth precision)
    camera = new THREE.PerspectiveCamera(65, width / height, 0.25, 220);
    camera.position.set(0, cameraY, 3);

    // 3. WebGL Renderer (cap pixelRatio & disable heavy MSAA on mobile for smooth 60fps)
    renderer = new THREE.WebGLRenderer({
      powerPreference: 'high-performance',
      antialias: !isMobileDevice
    });
    renderer.setPixelRatio(isMobileDevice ? Math.min(window.devicePixelRatio || 1, 1.15) : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.id = 'space-three-canvas';
    canvasWrap.appendChild(renderer.domElement);

    // 4. Ambient and Directional Lights for warm cream tone & minimal reflection
    const ambientLight = new THREE.AmbientLight(0xf5e6cc, 0.72);
    scene.add(ambientLight);
    cinemaScreenXState.globalAmbient = ambientLight;

    const dirLight = new THREE.DirectionalLight(0xf7e2bc, 0.85);
    dirLight.position.set(4, 12, 8);
    scene.add(dirLight);
    cinemaScreenXState.globalDir = dirLight;

    // 5. Build the Mall Promenade with Open Boutiques
    buildMallCorridor();

    // 6. Setup Joystick, Keyboard & Look Controls
    setupJoystickControls();
    setupKeyboardControls();
    setupTouchLookControls(stageElement);
    setupBackAction();

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('orientationchange', () => {
      setTimeout(onWindowResize, 100);
      setTimeout(onWindowResize, 350);
    });

    start();
  }

  /**
   * Analog Movement Joystick (Bottom-Left)
   * Fully Multi-Touch Enabled: Tracks its own touch identifier independently
   */
  function setupJoystickControls() {
    const zone = document.getElementById('space-joystick-zone');
    const thumb = document.getElementById('space-joystick-thumb');
    if (!zone || !thumb) return;

    function updateJoystickCenter() {
      const rect = zone.getBoundingClientRect();
      joystickCenter = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }

    function handleJoystickMove(clientX, clientY) {
      const screenDeltaX = clientX - joystickCenter.x;
      const screenDeltaY = clientY - joystickCenter.y;

      // Handle CSS 90deg stage rotation in portrait mode
      const isPortrait = window.innerHeight > window.innerWidth;
      const visualX = isPortrait ? screenDeltaY : screenDeltaX;
      const visualY = isPortrait ? -screenDeltaX : screenDeltaY;

      const dist = Math.hypot(visualX, visualY);
      const angle = Math.atan2(visualY, visualX);
      const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);

      const clampedX = Math.cos(angle) * clampedDist;
      const clampedY = Math.sin(angle) * clampedDist;

      // Update thumb position visually
      thumb.style.transform = `translate(${clampedX}px, ${clampedY}px)`;

      // Normalized input vector: x in [-1, 1], y in [-1, 1] (negative y is forward)
      joystickVector.x = clampedX / JOYSTICK_MAX_RADIUS;
      joystickVector.y = clampedY / JOYSTICK_MAX_RADIUS;
    }

    function onTouchStart(e) {
      if (isJoystickActive) return;
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const t = e.changedTouches[0];
      isJoystickActive = true;
      joystickTouchId = t.identifier;
      zone.classList.add('is-active');
      updateJoystickCenter();
      handleJoystickMove(t.clientX, t.clientY);
      e.stopPropagation();
    }

    function onTouchMove(e) {
      if (!isJoystickActive || joystickTouchId === null) return;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === joystickTouchId) {
          handleJoystickMove(e.touches[i].clientX, e.touches[i].clientY);
          break;
        }
      }
    }

    function onTouchEnd(e) {
      if (!isJoystickActive || joystickTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === joystickTouchId) {
          isJoystickActive = false;
          joystickTouchId = null;
          zone.classList.remove('is-active');
          thumb.style.transform = 'translate(0px, 0px)';
          joystickVector.x = 0;
          joystickVector.y = 0;
          break;
        }
      }
    }

    function onMouseDown(e) {
      if (isJoystickActive) return;
      isJoystickActive = true;
      joystickTouchId = 'mouse';
      zone.classList.add('is-active');
      updateJoystickCenter();
      handleJoystickMove(e.clientX, e.clientY);
      e.stopPropagation();
    }

    function onMouseMove(e) {
      if (isJoystickActive && joystickTouchId === 'mouse') {
        handleJoystickMove(e.clientX, e.clientY);
      }
    }

    function onMouseUp(e) {
      if (isJoystickActive && joystickTouchId === 'mouse') {
        isJoystickActive = false;
        joystickTouchId = null;
        zone.classList.remove('is-active');
        thumb.style.transform = 'translate(0px, 0px)';
        joystickVector.x = 0;
        joystickVector.y = 0;
      }
    }

    zone.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: false });
    window.addEventListener('touchcancel', onTouchEnd, { passive: false });

    zone.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  /**
   * Rotation-Aware Touch & Mouse Smooth Pan / Look Around (Right Screen)
   * Multi-Touch Safe: Completely ignores the joystick touch point
   */
  function setupTouchLookControls(element) {
    const joystickZone = document.getElementById('space-joystick-zone');

    function isInsideJoystickZone(clientX, clientY, target) {
      if (joystickZone && (joystickZone === target || joystickZone.contains(target))) return true;
      if (joystickZone) {
        const rect = joystickZone.getBoundingClientRect();
        const margin = 20;
        if (clientX >= rect.left - margin && clientX <= rect.right + margin &&
          clientY >= rect.top - margin && clientY <= rect.bottom + margin) {
          return true;
        }
      }
      return false;
    }

    function onTouchStart(e) {
      if (!e.changedTouches) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        // Ignore the joystick touch or touches inside joystick area
        if (joystickTouchId !== null && t.identifier === joystickTouchId) continue;
        if (isInsideJoystickZone(t.clientX, t.clientY, e.target)) continue;

        // If not already dragging look, start looking with this touch
        if (lookTouchId === null) {
          isDraggingLook = true;
          lookTouchId = t.identifier;
          prevPointerX = t.clientX;
          prevPointerY = t.clientY;
          break;
        }
      }
    }

    function onTouchMove(e) {
      if (!isDraggingLook || lookTouchId === null || !e.touches) return;

      let clientX = 0;
      let clientY = 0;
      let found = false;

      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === lookTouchId) {
          clientX = e.touches[i].clientX;
          clientY = e.touches[i].clientY;
          found = true;
          break;
        }
      }
      if (!found) return;

      const screenDeltaX = clientX - prevPointerX;
      const screenDeltaY = clientY - prevPointerY;

      prevPointerX = clientX;
      prevPointerY = clientY;

      // Detect if stage is rotated 90deg via CSS
      const isPortrait = window.innerHeight > window.innerWidth;
      const visualDeltaX = isPortrait ? screenDeltaY : screenDeltaX;
      const visualDeltaY = isPortrait ? -screenDeltaX : screenDeltaY;

      targetYaw -= visualDeltaX * (0.0048 * lookSensitivity);
      targetPitch -= visualDeltaY * (0.0040 * lookSensitivity);
      targetPitch = Math.max(-0.65, Math.min(0.75, targetPitch));
    }

    function onTouchEnd(e) {
      if (!isDraggingLook || lookTouchId === null || !e.changedTouches) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === lookTouchId) {
          isDraggingLook = false;
          lookTouchId = null;
          break;
        }
      }
    }

    let hoverLastX = null;
    let hoverLastY = null;

    function applyLookDelta(screenDeltaX, screenDeltaY) {
      if (Math.hypot(screenDeltaX, screenDeltaY) > 120) return;
      const isPortrait = window.innerHeight > window.innerWidth;
      const visualDeltaX = isPortrait ? screenDeltaY : screenDeltaX;
      const visualDeltaY = isPortrait ? -screenDeltaX : screenDeltaY;

      targetYaw -= visualDeltaX * (0.0054 * lookSensitivity);
      targetPitch -= visualDeltaY * (0.0042 * lookSensitivity);
      targetPitch = Math.max(-0.65, Math.min(0.75, targetPitch));
    }

    function onMouseDown(e) {
      if (isInsideJoystickZone(e.clientX, e.clientY, e.target)) return;
      if (lookTouchId !== null) return;
      isDraggingLook = true;
      lookTouchId = 'mouse';
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      hoverLastX = e.clientX;
      hoverLastY = e.clientY;
    }

    function onMouseMove(e) {
      if (!isRunning || ticketBookingState.isOpen || isJoystickActive) return;

      // Mobile / active mouse drag
      if (isDraggingLook && lookTouchId === 'mouse') {
        const dx = e.clientX - prevPointerX;
        const dy = e.clientY - prevPointerY;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
        hoverLastX = e.clientX;
        hoverLastY = e.clientY;
        applyLookDelta(dx, dy);
        return;
      }

      // Direct trackpad / mouse hover look on desktop — zero click or double-click needed
      if (!isMobileDevice) {
        if (e.target && e.target.closest && e.target.closest('button, input, #ticket-ipad-overlay, #ticket-zoom-overlay, #cinema-seat-bar, .space-top-bar')) {
          hoverLastX = null;
          hoverLastY = null;
          return;
        }
        if (hoverLastX !== null && hoverLastY !== null) {
          applyLookDelta(e.clientX - hoverLastX, e.clientY - hoverLastY);
        }
        hoverLastX = e.clientX;
        hoverLastY = e.clientY;
      }
    }

    function onMouseUp(e) {
      if (lookTouchId === 'mouse') {
        isDraggingLook = false;
        lookTouchId = null;
      }
    }

    function onMouseLeave() {
      hoverLastX = null;
      hoverLastY = null;
    }

    element.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    element.addEventListener('mousedown', onMouseDown);
    element.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  /**
   * Laptop / Desktop Keyboard Controls (W/A/S/D & Arrow Keys — zero Shift dependency)
   * Simultaneous Multi-Key Support: W+A, W+D, S+A, S+D diagonal walking
   */
  function setupKeyboardControls() {
    function getKeyAction(e) {
      const code = e.code || '';
      const key = (e.key || '').toLowerCase();
      const kc = e.keyCode || e.which || 0;
      if (code === 'KeyW' || key === 'w' || kc === 87 || code === 'ArrowUp' || key === 'arrowup' || kc === 38) return 'forward';
      if (code === 'KeyS' || key === 's' || kc === 83 || code === 'ArrowDown' || key === 'arrowdown' || kc === 40) return 'backward';
      if (code === 'KeyA' || key === 'a' || kc === 65 || code === 'ArrowLeft' || key === 'arrowleft' || kc === 37) return 'left';
      if (code === 'KeyD' || key === 'd' || kc === 68 || code === 'ArrowRight' || key === 'arrowright' || kc === 39) return 'right';
      return null;
    }

    function onKeyDown(e) {
      if (!isRunning) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea') return;
      const hallSx = (camera && camera.position.x > 6.2)
        ? cinema2ScreenXState
        : ((camera && camera.position.z < -76.2 && camera.position.x <= 6.0) ? cinemaScreenXState : null);

      if (hallSx && hallSx.tvOs && window.vievCinemaTvOs) {
        if (e.code === 'Space') {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          lastHudActivityMs = performance.now();
          if (hallSx.tvOs.mode === 'off' || hallSx.tvOs.mode === 'closing') {
            window.vievCinemaTvOs.powerOn(hallSx.tvOs);
          } else if (hallSx.tvOs.mode === 'playing') {
            toggleCinemaPlayback(hallSx);
          } else if (hallSx.tvOs.mode === 'os') {
            window.vievCinemaTvOs.handleNavKey(hallSx.tvOs, 'Space');
          } else if (hallSx.tvOs.mode === 'booting') {
            window.vievCinemaTvOs.powerOff(hallSx.tvOs);
          }
          lastSeatBarKey = '';
          return;
        }
        if ((hallSx.tvOs.mode === 'playing' || hallSx.tvOs.mode === 'loading' || hallSx.tvOs.mode === 'v_intro') && (e.code === 'Escape' || e.code === 'Backspace')) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          hallSx._playToken = (hallSx._playToken || 0) + 1;
          if (hallSx.customShow) hallSx.customShow.stop();
          if (hallSx.video && !hallSx.video.paused) hallSx.video.pause();
          hallSx.isPlaying = false;
          broadcastCinemaSyncState(hallSx, 'pause');
          window.vievCinemaTvOs.startShowOutro(hallSx.tvOs);
          lastSeatBarKey = '';
          return;
        }
        const isNavCode = e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown' ||
          e.code === 'Enter' || e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyP' ||
          (seatedState.active && (e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD'));
        if (isNavCode && (hallSx.tvOs.mode === 'os' || hallSx.tvOs.mode === 'booting' || hallSx.tvOs.mode === 'loading' || hallSx.tvOs.mode === 'v_intro')) {
          if (window.vievCinemaTvOs.handleNavKey(hallSx.tvOs, e.code)) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            lastHudActivityMs = performance.now();
            return;
          }
        }
      }

      const action = getKeyAction(e);
      if (action) {
        keysPressed[action] = true;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
    }

    // Raycast tap/click directly onto the 3D Cinema Screen for VIEV + OS interaction
    if (stageElement && typeof THREE !== 'undefined' && THREE.Raycaster) {
      const screenRay = new THREE.Raycaster();
      let downPt = null;
      stageElement.addEventListener('pointerdown', (e) => {
        downPt = { x: e.clientX, y: e.clientY };
      }, { passive: true });
      stageElement.addEventListener('click', (e) => {
        if (!isRunning || !camera || !window.vievCinemaTvOs) return;
        const moved = downPt ? Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) : 0;
        downPt = null;
        if (moved > 14) return;
        if (e.target && e.target.closest && (e.target.closest('button') || e.target.closest('.space-joystick-zone'))) return;
        const hallSx = camera.position.x > 6.2
          ? cinema2ScreenXState
          : (camera.position.z < -76.2 && camera.position.x <= 6.0 ? cinemaScreenXState : null);
        if (!hallSx || !hallSx.mainMesh || !hallSx.tvOs) return;
        if (hallSx.tvOs.mode !== 'off' && hallSx.tvOs.mode !== 'os') return;
        const rect = stageElement.getBoundingClientRect();
        const isPortrait = window.innerHeight > window.innerWidth;
        let ndcX, ndcY;
        if (isPortrait) {
          ndcX = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          ndcY = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        } else {
          ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        }
        screenRay.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
        const hits = screenRay.intersectObject(hallSx.mainMesh, false);
        if (hits.length > 0 && hits[0].uv) {
          window.vievCinemaTvOs.handleCanvasClick(hallSx.tvOs, hits[0].uv.x, hits[0].uv.y);
          lastHudActivityMs = performance.now();
          lastSeatBarKey = '';
        }
      });
    }

    function onKeyUp(e) {
      const action = getKeyAction(e);
      if (action) {
        keysPressed[action] = false;
        if (isRunning) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }

    function onWindowBlur() {
      keysPressed.forward = false;
      keysPressed.backward = false;
      keysPressed.left = false;
      keysPressed.right = false;
      keysPressed.sprint = false;
    }

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onWindowBlur();
    });
  }

  /**
   * Update Player Walking Movement based on Joystick + Keyboard Input & Collisions
   * Full Multi-Direction & Diagonal Sliding Support
   */
  function updatePlayerMovement() {
    if (!camera || ticketBookingState.isOpen) return;
    if (loungeSofaState.seated) {
      camera.position.x += (-10.2 - camera.position.x) * 0.2;
      camera.position.z += (-75.05 - camera.position.z) * 0.2;
      camera.position.y += (1.16 - camera.position.y) * 0.2;
      return;
    }

    // 1. Discrete Keyboard Multi-Key Vector
    let keyX = 0;
    let keyY = 0;
    if (keysPressed.forward) keyY -= 1;
    if (keysPressed.backward) keyY += 1;
    if (keysPressed.left) keyX -= 1;
    if (keysPressed.right) keyX += 1;

    // Normalize diagonal keys (e.g. W+A, W+D, S+A, S+D)
    const keyMag = Math.hypot(keyX, keyY);
    let normKeyX = 0;
    let normKeyY = 0;
    if (keyMag > 0) {
      normKeyX = keyX / keyMag;
      normKeyY = keyY / keyMag;
    }

    // 0. If seated in a cinema seat, keep camera comfortably at seated eye level
    if (seatedState.active && seatedState.seat) {
      const s = seatedState.seat;
      const fwdX = -Math.sin(s.lookYaw || 0);
      const fwdZ = -Math.cos(s.lookYaw || 0);
      camera.position.x += ((s.x + fwdX * 0.08) - camera.position.x) * 0.22;
      camera.position.z += ((s.z + fwdZ * 0.08) - camera.position.z) * 0.22;
      camera.position.y += ((s.floorY + (s.isVip ? 1.16 : 1.18)) - camera.position.y) * 0.22;
      return;
    }

    // 2. Analog Joystick Vector
    const joyX = joystickVector.x;
    const joyY = joystickVector.y;

    // 3. Combined total vector
    let totalX = normKeyX + joyX;
    let totalY = normKeyY + joyY;
    const totalMag = Math.hypot(totalX, totalY);

    const getActiveHall = () => {
      if (camera.position.x > 6.0) return cinemaHalls[1] || null;
      if (camera.position.z < -76.0) return cinemaHalls[0] || null;
      return null;
    };

    const getHallFloorY = (hall, lx, lz, curY) => {
      if (lz >= 0) return 0;
      if (hall && hall.isDome) {
        const inEntryTunnel = (lx >= -1.6 && lx <= 3.2 && lz >= -18.0 && curY < 6.0);
        if (inEntryTunnel) {
          if (lz >= -3.0) return 0;
          if (lz >= -11.0) return Math.min(8, Math.max(1, Math.floor((-3.0 - lz) / 1.0) + 1)) * 0.35;
          return 2.80;
        }
        if (lz < -24.0 || lx < -20.8 || lx > 2.8) return 2.80;
        if (lz >= -2.0 && curY >= 19.0) return 20.80;
        if (lz >= -3.0 && curY >= 17.5) {
          const vipStep = Math.min(3, Math.max(0, Math.floor((lz - (-3.0)) / 0.25)));
          return 19.60 + (vipStep + 1) * 0.30;
        }
        if (lz >= -18.0 || lx <= -2.0) {
          const subStep = Math.min(55, Math.max(0, Math.floor((lz - (-24.0)) / 0.375)));
          return 2.80 + (subStep + 1) * 0.30;
        }
        return 2.80;
      }
      if (lz < -19.8 || lx < -20.8 || lx > 3.2) return 4.90;
      if (lz >= -2.95 && curY >= 7.0) return 8.40; // Solid Top VIP Balcony across full width
      if (lx < -1.6) {
        if (lz >= -1.95) return 8.40;
        if (lz >= -2.95) {
          const vipStep = Math.min(3, Math.max(0, Math.floor((lz - (-2.95)) / 0.25)));
          return 7.84 + (vipStep + 1) * 0.14;
        }
        if (lz > -18.0) {
          const subStep = Math.min(20, Math.max(0, Math.floor((lz - (-18.0)) / (2.15 / 3))));
          return 4.90 + (subStep + 1) * 0.14;
        }
        return 4.90;
      }
      if (lz < -3.0) {
        const stepIdx = Math.min(14, Math.max(0, Math.floor((-3.0 - lz) / 1.2) + 1));
        return stepIdx * 0.35;
      }
      return 0;
    };

    if (totalMag > 0.04) {
      const factor = totalMag > 1 ? totalMag : 1;
      const moveX = totalX / factor; // strafe right (+1) / left (-1)
      const moveZ = totalY / factor; // forward (-1) / backward (+1)

      const nowMoveMs = performance.now();
      const moveDt = Math.min(0.06, Math.max(0.004, (nowMoveMs - lastMovePerfMs) / 1000));
      lastMovePerfMs = nowMoveMs;
      const frameScale = moveDt * 60;
      const joySprintBoost = (isMobileDevice && Math.hypot(joyX, joyY) > 0.72) ? 1.45 : 1.0;
      const currentSpeed = WALK_SPEED * joySprintBoost * frameScale;
      const yaw = camera.rotation.y;

      // Direction vectors in X-Z ground plane
      const deltaX = (-moveZ * (-Math.sin(yaw)) + moveX * Math.cos(yaw)) * currentSpeed;
      const deltaZ = (-moveZ * (-Math.cos(yaw)) + moveX * (-Math.sin(yaw))) * currentSpeed;

      // Physical Cinema Seat & Ticket Room Counter/Barrier Collision Helper
      const isBlockedBySeat = (x, z, curY) => {
        if (z >= -76.0 && z <= -66.0 && x < -6.0) {
          if (x >= -18.61 && x <= -16.99 && z >= -74.21 && z <= -67.79) return true;
          if (x >= -16.86 && x <= -15.04 && ((z >= -70.38 && z <= -69.82) || (z >= -72.18 && z <= -71.62))) return true;
          if (x >= -18.12 && x <= -17.28 && ((z >= -67.38 && z <= -66.52) || (z >= -75.48 && z <= -74.62))) return true;
          if (x >= -11.95 && x <= -8.45 && z >= -75.95 && z <= -74.62) return true;
        }
        if ((z >= -76.0 && x <= 6.0) || cinemaSeatColliders.length === 0) return false;
        const pad = 0.24;
        const approxFloorY = curY - cameraY;
        for (let i = 0; i < cinemaSeatColliders.length; i++) {
          const c = cinemaSeatColliders[i];
          if (Math.abs(approxFloorY - c.minY) < 0.85 &&
            x >= c.minX - pad && x <= c.maxX + pad &&
            z >= c.minZ - pad && z <= c.maxZ + pad) {
            return true;
          }
        }
        return false;
      };

      const activeHall = getActiveHall();
      let baseFloorY = 0;

      if (activeHall) {
        // Unified hall-local sliding & collision (identical for Cinema 1 and Cinema 2)
        const curLoc = worldToHallLocal(activeHall, camera.position.x, camera.position.z);
        const cosR = Math.cos(activeHall.rotY);
        const sinR = Math.sin(activeHall.rotY);
        const dLx = deltaX * cosR - deltaZ * sinR;
        const dLz = deltaX * sinR + deltaZ * cosR;

        const wingMinX = (activeHall.hallMinX !== undefined ? activeHall.hallMinX : -20.8) + 1.0;
        const wingMaxX = (activeHall.hallMaxX !== undefined ? activeHall.hallMaxX : 3.2) - 1.0;
        let nextLx = curLoc.lx + dLx;
        let nextLz = curLoc.lz + dLz;
        const maxHallFwdZ = -((activeHall.hallL || 29.0) - 1.0);

        if (activeHall.isDome) {
          const onGroundOrTunnel = camera.position.y < 5.5 && !(curLoc.lx <= -1.6 && curLoc.lz >= -24.0);
          const inAisleZone = (lxVal) => Math.abs(lxVal - (-14.80)) <= 0.75 || Math.abs(lxVal - (-7.80)) <= 0.75;

          if (onGroundOrTunnel) {
            // Ground level (y = 0..2.80m): Gate 2 <-> Stair Tunnel <-> Front Concourse <-> Open Side Wings
            if (curLoc.lz >= -18.0 && curLoc.lx >= -1.6 && curLoc.lx <= 3.2) {
              // Inside walled entry/exit tunnel
              nextLx = Math.min(2.55, Math.max(-1.05, nextLx));
              nextLz = Math.min(1.0, Math.max(maxHallFwdZ, nextLz));
              if (nextLz > -0.55) {
                const inDoorOpening = Math.abs(nextLx - 0.8) < 0.85 && activeHall.doorState.openProgress > 0.35;
                if (!inDoorOpening && curLoc.lz <= -0.55) nextLz = curLoc.lz;
                else if (curLoc.lz > -0.55) nextLx = Math.min(1.65, Math.max(-0.05, nextLx));
              }
            } else if (curLoc.lz < -24.0) {
              // Open front concourse (y = 2.80m)
              nextLx = Math.min(wingMaxX, Math.max(wingMinX, nextLx));
              // Moving back into bowl: allow tunnel corridor OR ONLY the 2 red aisle staircases
              if (nextLz >= -24.0) {
                const enteringTunnelCorridor = nextLx >= -1.30 && nextLx <= 2.90;
                const enteringRedAisle = nextLx <= -1.6 && nextLx >= -20.8 && inAisleZone(nextLx);
                if (!enteringTunnelCorridor && !enteringRedAisle) {
                  nextLz = curLoc.lz;
                }
              }
              nextLz = Math.max(maxHallFwdZ, nextLz);
            } else if (curLoc.lx < -20.8) {
              // Open left promenade wing (cannot climb side of stadium)
              nextLx = Math.min(-21.35, Math.max(wingMinX, nextLx));
              nextLz = Math.min(-0.85, Math.max(maxHallFwdZ, nextLz));
            } else if (curLoc.lx > 3.2) {
              // Open right promenade wing (cannot walk through tunnel cheek wall)
              nextLx = Math.min(wingMaxX, Math.max(3.65, nextLx));
              if (curLoc.lz >= -18.0 && nextLx < 3.65) nextLx = 3.65;
              nextLz = Math.min(-0.85, Math.max(maxHallFwdZ, nextLz));
            } else {
              // Tunnel mouth zone (-24.0 <= lz < -18.0, lx in [-1.6 .. 3.2]): smooth exit/return to tunnel
              nextLx = Math.min(wingMaxX, Math.max(-1.20, nextLx));
              if (nextLz >= -18.0 && (nextLx < -1.05 || nextLx > 2.55)) {
                nextLz = curLoc.lz;
              }
              nextLz = Math.max(maxHallFwdZ, nextLz);
            }
          } else {
            // Up on the 14 Stadium Tiers or Top VIP Sky Terrace: Climb ONLY via the 2 red aisle staircases
            const tierMaxX = curLoc.lz < -18.0 ? -2.25 : 2.45;
            nextLx = Math.min(tierMaxX, Math.max(-20.45, nextLx));
            if (inAisleZone(curLoc.lx)) {
              nextLz = Math.min(-0.65, Math.max(-24.45, nextLz));
            } else {
              let rMinZ, rMaxZ;
              if (curLoc.lz >= -3.0) {
                rMinZ = -2.05;
                rMaxZ = -0.65;
              } else {
                const rIdx = Math.min(13, Math.max(0, Math.floor((curLoc.lz - (-24.0)) / 1.50)));
                rMinZ = -24.0 + rIdx * 1.50 + 0.14;
                rMaxZ = -24.0 + (rIdx + 1) * 1.50 - 0.14;
              }
              nextLz = Math.max(rMinZ, Math.min(rMaxZ, nextLz));
            }
          }

          const testWX = hallLocalToWorld(activeHall, nextLx, curLoc.lz);
          if (isBlockedBySeat(testWX.x, testWX.z, camera.position.y)) nextLx = curLoc.lx;
          const testWZ = hallLocalToWorld(activeHall, nextLx, nextLz);
          if (isBlockedBySeat(testWZ.x, testWZ.z, camera.position.y)) nextLz = curLoc.lz;

          if (activeHall.domeCapZ !== undefined && nextLz < activeHall.domeCapZ) {
            const dxCap = nextLx - activeHall.domeCenterX;
            const maxRx = activeHall.domeMaxRx || 25.8;
            const maxRz = activeHall.domeMaxRz || 44.2;
            const uNorm = Math.min(1, Math.abs(dxCap) / maxRx);
            if (Math.abs(dxCap) > maxRx) {
              nextLx = activeHall.domeCenterX + Math.sign(dxCap) * maxRx;
            }
            const maxZAtX = activeHall.domeCapZ - maxRz * Math.pow(Math.sqrt(Math.max(0, 1 - uNorm * uNorm)), 0.58);
            if (nextLz < maxZAtX) {
              nextLz = maxZAtX;
            }
          }
        } else {
          const onVipBalcony = curLoc.lz < -0.2 && curLoc.lz >= -2.95 && camera.position.y >= 7.0;
          if (curLoc.lz < -19.8 || onVipBalcony) {
            nextLx = Math.min(2.55, Math.max(-19.8, nextLx));
          } else if (curLoc.lz < -0.2) {
            nextLx = curLoc.lx < -1.6
              ? Math.min(-2.2, Math.max(-19.8, nextLx))
              : Math.min(2.55, Math.max(-0.95, nextLx));
          } else {
            nextLx = Math.min(1.65, Math.max(-0.05, nextLx));
          }
          const testWX = hallLocalToWorld(activeHall, nextLx, curLoc.lz);
          if (isBlockedBySeat(testWX.x, testWX.z, camera.position.y)) {
            nextLx = curLoc.lx;
          }

          nextLz = Math.min(1.0, Math.max(maxHallFwdZ, curLoc.lz + dLz));
          if (onVipBalcony && nextLx > -1.6 && nextLx <= 3.2) {
            nextLz = Math.max(-2.45, Math.min(-0.6, nextLz));
          } else if (nextLx < -1.6 && curLoc.lz < -0.2) {
            nextLz = Math.max(maxHallFwdZ, Math.min(-0.6, nextLz));
          } else if (nextLz > -0.55) {
            const inDoorOpening = Math.abs(nextLx - 0.8) < 0.85 && activeHall.doorState.openProgress > 0.35;
            if (!inDoorOpening && curLoc.lz <= -0.55) {
              nextLz = curLoc.lz;
            } else if (curLoc.lz > -0.55) {
              nextLx = Math.min(1.65, Math.max(-0.05, nextLx));
            }
          }
          const testWZ = hallLocalToWorld(activeHall, nextLx, nextLz);
          if (isBlockedBySeat(testWZ.x, testWZ.z, camera.position.y)) {
            nextLz = curLoc.lz;
          }
        }

        const finalW = hallLocalToWorld(activeHall, nextLx, nextLz);
        camera.position.x = finalW.x;
        camera.position.z = finalW.z;
        baseFloorY = getHallFloorY(activeHall, nextLx, nextLz, camera.position.y);
      } else {
        // Corridor, Shops & Ticket Lounge
        let nextX = camera.position.x + deltaX;
        if (camera.position.z < -66.0) {
          const inGate2 = Math.abs(camera.position.z - gate2State.doorZ) < 0.85 && gate2State.openProgress > 0.35;
          nextX = Math.min(inGate2 ? 7.2 : 5.2, Math.max(-19.7, nextX));
          if (Math.abs(nextX - leftRoomDoorState.doorX) < 0.55) {
            const inGlassDoor = Math.abs(camera.position.z - leftRoomDoorState.doorZ) < 1.35 && leftRoomDoorState.openProgress > 0.35;
            if (!inGlassDoor) {
              nextX = camera.position.x;
            }
          }
        } else {
          nextX = Math.min(5.2, Math.max(-13.2, nextX));
        }
        if (camera.position.z < -75.35) {
          nextX = Math.min(cinemaDoorState.doorX + 0.85, Math.max(cinemaDoorState.doorX - 0.85, nextX));
        }
        if (nextX < -5.8 && camera.position.z >= -66.0 && [-12, -30, -48].some(divZ => Math.abs(camera.position.z - divZ) < 0.65)) {
          nextX = camera.position.x;
        }
        if (nextX < -5.9 && camera.position.x >= -5.9) {
          if (camera.position.z <= 6.0 && camera.position.z >= -66.0) {
            const shopIdx = Math.floor((6.0 - camera.position.z) / 18.0);
            const shopCenterZ = 6.0 - shopIdx * 18.0 - 9.0;
            if (Math.abs(camera.position.z - shopCenterZ) > 1.95) {
              nextX = camera.position.x;
            }
          }
        }
        if (isBlockedBySeat(nextX, camera.position.z, camera.position.y)) {
          nextX = camera.position.x;
        }
        camera.position.x = nextX;

        let nextZ = Math.min(6.0, Math.max(-77.2, camera.position.z + deltaZ));
        if (camera.position.x < -5.9 && camera.position.z >= -76.0 && camera.position.z <= -66.0) {
          nextZ = Math.max(-75.2, Math.min(-66.8, nextZ));
        }
        if (camera.position.x < -5.8 && camera.position.z >= -66.0 && [-12, -30, -48].some(divZ => Math.abs(nextZ - divZ) < 0.65)) {
          nextZ = camera.position.z;
        }
        if (camera.position.x > 5.35) {
          nextZ = Math.max(gate2State.doorZ - 0.85, Math.min(gate2State.doorZ + 0.85, nextZ));
        } else if (nextZ < -75.45) {
          const inDoor1 = Math.abs(camera.position.x - cinemaDoorState.doorX) < 0.85 && cinemaDoorState.openProgress > 0.35;
          if (!inDoor1) {
            nextZ = Math.max(-75.45, camera.position.z);
          }
        }
        if (isBlockedBySeat(camera.position.x, nextZ, camera.position.y)) {
          nextZ = camera.position.z;
        }
        camera.position.z = nextZ;
      }

      // Subtle natural human walking head bob smoothly tracking upstairs elevation
      walkStepTime += 0.16;
      const targetEyeY = baseFloorY + cameraY + Math.sin(walkStepTime) * 0.022;
      camera.position.y += (targetEyeY - camera.position.y) * 0.16;
    } else {
      // Smooth return to resting eye level on current stair/incline/terrace (or ground 0 in mall/shops)
      let baseFloorY = 0;
      const activeHall = getActiveHall();
      if (activeHall) {
        const curLoc = worldToHallLocal(activeHall, camera.position.x, camera.position.z);
        baseFloorY = getHallFloorY(activeHall, curLoc.lx, curLoc.lz, camera.position.y);
      }
      camera.position.y += ((baseFloorY + cameraY) - camera.position.y) * 0.12;
    }
  }

  /**
   * Back Button Action (Closes SPACE overlay)
   */
  function setupBackAction() {
    const backBtn = document.getElementById('space-custom-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSpace();
      });
    }
  }

  function onWindowResize() {
    if (!stageElement || !renderer || !camera) return;
    const width = stageElement.clientWidth || window.innerWidth;
    const height = stageElement.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  /**
   * First Shop Interactive OLED TV Audio Player & Dim-Yellow Mood Lighting
   */
  function formatAudioTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  const _cWhite = new THREE.Color(0xffffff);
  const _cDimFloor = new THREE.Color(0x4a391b);
  const _cDimCeil = new THREE.Color(0x3a2b12);
  const _cDimWall = new THREE.Color(0x453417);
  const _cNormEmis = new THREE.Color(0x2b2010);
  const _cDimEmis = new THREE.Color(0x3d2908);

  function applyShopLightingProgress(idx, t) {
    const st = shopLightingStates[idx];
    if (!st) return;
    if (st.normalLight) {
      st.normalLight.intensity = 1.15 * (1 - t);
    }
    if (st.dimYellowLight) {
      st.dimYellowLight.intensity = 0.34 * t;
    }
    if (st.mats) {
      const { floor, ceiling, backWall, sideWall } = st.mats;
      floor.color.copy(_cWhite).lerp(_cDimFloor, t);
      ceiling.color.copy(_cWhite).lerp(_cDimCeil, t);
      ceiling.emissiveIntensity = 0.08 * (1 - t);

      backWall.color.copy(_cWhite).lerp(_cDimWall, t);
      backWall.emissive.copy(_cNormEmis).lerp(_cDimEmis, t);
      backWall.emissiveIntensity = 0.08 - 0.03 * t;

      sideWall.color.copy(_cWhite).lerp(_cDimWall, t);
      sideWall.emissive.copy(_cNormEmis).lerp(_cDimEmis, t);
      sideWall.emissiveIntensity = 0.08 - 0.03 * t;
    }
  }

  function setShopAudioLighting(idx, isMediaPlaying) {
    if (shopLightingStates[idx]) {
      shopLightingStates[idx].fadeTarget = isMediaPlaying ? 1 : 0;
    }
  }

  function updateAllShopLightingFades() {
    [0, 1, 2].forEach(idx => {
      const st = shopLightingStates[idx];
      if (!st) return;
      const diff = st.fadeTarget - st.fadeCur;
      if (Math.abs(diff) < 0.002) {
        if (st.fadeCur !== st.fadeTarget) {
          st.fadeCur = st.fadeTarget;
          applyShopLightingProgress(idx, st.fadeCur);
        }
        return;
      }
      st.fadeCur += diff * 0.04;
      applyShopLightingProgress(idx, st.fadeCur);
    });
  }

  function getNearbyShopLedIndex() {
    if (!camera || camera.position.x >= -5.8) return null;
    const z = camera.position.z;
    const x = camera.position.x;
    if (z <= 6 && z >= -12) {
      const d = Math.hypot(x - firstShopAudioState.tvPos.x, z - firstShopAudioState.tvPos.z);
      return d < 9.5 ? 0 : null;
    }
    if (z < -12 && z >= -30) {
      const d = Math.hypot(x - shop2VideoState.tvPos.x, z - shop2VideoState.tvPos.z);
      return d < 9.5 ? 1 : null;
    }
    if (z < -30 && z >= -48) {
      const d = Math.hypot(x - shop3VideoState.tvPos.x, z - shop3VideoState.tvPos.z);
      return d < 9.5 ? 2 : null;
    }
    return null;
  }

  function getPlayingShopLedIndex() {
    if (firstShopAudioState.isPlaying) return 0;
    if (shop2VideoState.isPlaying) return 1;
    if (shop3VideoState.isPlaying) return 2;
    return null;
  }

  function isShopLedPlaying(idx) {
    if (idx === 0) return firstShopAudioState.isPlaying;
    if (idx === 1) return shop2VideoState.isPlaying;
    if (idx === 2) return shop3VideoState.isPlaying;
    return false;
  }

  function pauseShopLed(idx) {
    if (idx === 0 && firstShopAudioState.isPlaying) {
      if (firstShopAudioState.audio) firstShopAudioState.audio.pause();
      firstShopAudioState.isPlaying = false;
      setShopAudioLighting(0, false);
      renderFirstShopLedScreen(true);
    } else if (idx === 1 && shop2VideoState.isPlaying) {
      if (shop2VideoState.video) shop2VideoState.video.pause();
      shop2VideoState.isPlaying = false;
      setShopAudioLighting(1, false);
    } else if (idx === 2 && shop3VideoState.isPlaying) {
      if (shop3VideoState.video) shop3VideoState.video.pause();
      shop3VideoState.isPlaying = false;
      setShopAudioLighting(2, false);
    }
  }

  function updateShopLedButtonUI() {
    const btn = document.getElementById('space-tv-audio-btn');
    const icon = document.getElementById('space-tv-audio-icon');
    const label = document.getElementById('space-tv-audio-label');
    if (!btn || !icon || !label) return;

    const nearbyIdx = getNearbyShopLedIndex();
    const playingIdx = getPlayingShopLedIndex();
    const targetIdx = nearbyIdx !== null ? nearbyIdx : playingIdx;

    if (targetIdx === null) {
      btn.classList.remove('is-visible', 'is-playing');
      return;
    }

    btn.classList.add('is-visible');
    const activePlaying = isShopLedPlaying(targetIdx);
    const mediaWord = targetIdx === 0 ? 'Audio' : 'Video';
    if (activePlaying) {
      btn.classList.add('is-playing');
      icon.textContent = '❚❚';
      label.textContent = 'Pause ' + mediaWord;
    } else {
      btn.classList.remove('is-playing');
      icon.textContent = '▶';
      label.textContent = 'Play ' + mediaWord;
    }
  }

  function renderFirstShopLedScreen(forceDraw) {
    const st = firstShopAudioState;
    if (!st.ledCtx || !st.ledTex) return;
    const now = performance.now();
    if (!forceDraw && !st.isPlaying) return;
    if (!forceDraw && now - st.lastDrawTime < 33) return; // ~30fps smooth LED update
    st.lastDrawTime = now;

    const ctx = st.ledCtx;
    const W = 1024, H = 512;

    // Deep OLED obsidian background
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, H);

    // Sample real-time audio spectrum if playing
    let avgEnergy = 0;
    const barCount = 32;
    const bars = new Array(barCount).fill(0.06);
    if (st.isPlaying) {
      if (st.analyser && st.freqData) {
        st.analyser.getByteFrequencyData(st.freqData);
        for (let b = 0; b < barCount; b++) {
          const val = st.freqData[b % st.freqData.length] / 255;
          bars[b] = Math.max(0.08, val);
          avgEnergy += val;
        }
        avgEnergy /= barCount;
      } else {
        for (let b = 0; b < barCount; b++) {
          const wave = 0.28 + 0.48 * Math.abs(Math.sin(now * 0.005 + b * 0.45) * Math.cos(now * 0.0028 - b * 0.25));
          bars[b] = wave;
          avgEnergy += wave;
        }
        avgEnergy /= barCount;
      }
    }

    // Subtle warm golden radial backlight that breathes with audio
    const glowAlpha = st.isPlaying ? (0.14 + avgEnergy * 0.22) : 0.09;
    const rad = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 460);
    rad.addColorStop(0, `rgba(255, 198, 65, ${glowAlpha.toFixed(3)})`);
    rad.addColorStop(0.6, 'rgba(180, 125, 25, 0.05)');
    rad.addColorStop(1, 'rgba(5, 6, 10, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // Top Header
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd978';
    ctx.font = '600 24px "Montserrat", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('VOICE NOTE  •  HONEY BUNNY', 64, 76);

    // Status Pill on Top Right
    ctx.textAlign = 'right';
    ctx.fillStyle = st.isPlaying ? '#ffca3a' : 'rgba(255, 235, 185, 0.55)';
    ctx.font = '700 20px "Montserrat", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(st.isPlaying ? '● PLAYING LIVE' : '○ READY TO PLAY', W - 64, 76);

    // Center Real-Time Symmetric Audio Spectrum Bars
    const totalBarsW = 780;
    const step = totalBarsW / barCount;
    const barW = step * 0.58;
    const startX = (W - totalBarsW) / 2 + (step - barW) / 2;
    const centerY = 252;
    const maxBarH = 190;

    for (let b = 0; b < barCount; b++) {
      const h = Math.max(10, bars[b] * maxBarH);
      const bx = startX + b * step;
      const by = centerY - h / 2;

      const grad = ctx.createLinearGradient(0, by, 0, by + h);
      grad.addColorStop(0, '#ffe89e');
      grad.addColorStop(0.5, '#ffbe2e');
      grad.addColorStop(1, '#ffe89e');
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, barW, h);
    }

    // Bottom Playback Progress Bar & Timestamps
    const curTime = st.audio ? (st.audio.currentTime || 0) : 0;
    const durTime = st.audio && isFinite(st.audio.duration) && st.audio.duration > 0 ? st.audio.duration : 85;
    const progress = Math.min(1, Math.max(0, curTime / durTime));

    const barX = 64, barY = 418, barFullW = W - 128, barH = 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(barX, barY, barFullW, barH);
    ctx.fillStyle = '#ffca3a';
    ctx.fillRect(barX, barY, barFullW * progress, barH);

    // Playhead knob
    ctx.beginPath();
    ctx.arc(barX + barFullW * progress, barY + barH / 2, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3cc';
    ctx.fill();

    // Time labels
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 240, 200, 0.85)';
    ctx.font = '600 20px monospace';
    ctx.fillText(formatAudioTime(curTime), barX, 456);

    ctx.textAlign = 'right';
    ctx.fillText(formatAudioTime(durTime), barX + barFullW, 456);

    st.ledTex.needsUpdate = true;
  }

  function initFirstShopTvAudio() {
    const st = firstShopAudioState;
    if (!st.ledCanvas) {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 512;
      st.ledCanvas = canvas;
      st.ledCtx = canvas.getContext('2d');
      st.ledTex = new THREE.CanvasTexture(canvas);
      st.ledTex.encoding = THREE.sRGBEncoding;
      st.ledTex.anisotropy = 16;
    }

    if (!st.audio) {
      const audio = new Audio('assets/audio/honey_bday_note.ogg');
      audio.preload = 'metadata';
      audio.addEventListener('loadedmetadata', () => renderFirstShopLedScreen(true));
      audio.addEventListener('ended', () => {
        st.isPlaying = false;
        setShopAudioLighting(0, false);
        updateShopLedButtonUI();
        renderFirstShopLedScreen(true);
      });
      st.audio = audio;
    }

    if (!st.btnBound) {
      st.btnBound = true;
      const btn = document.getElementById('space-tv-audio-btn');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const nearbyIdx = getNearbyShopLedIndex();
          const playingIdx = getPlayingShopLedIndex();
          const targetIdx = nearbyIdx !== null ? nearbyIdx : playingIdx;
          if (targetIdx === null) return;

          if (isShopLedPlaying(targetIdx)) {
            pauseShopLed(targetIdx);
            updateShopLedButtonUI();
            return;
          }

          [0, 1, 2].forEach(idx => {
            if (idx !== targetIdx) pauseShopLed(idx);
          });

          if (targetIdx === 0) {
            if (!st.audio) return;
            if (!st.audioCtx) {
              try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                st.audioCtx = new AudioCtx();
                const srcNode = st.audioCtx.createMediaElementSource(st.audio);
                st.analyser = st.audioCtx.createAnalyser();
                st.analyser.fftSize = 64;
                srcNode.connect(st.analyser);
                st.analyser.connect(st.audioCtx.destination);
                st.freqData = new Uint8Array(st.analyser.frequencyBinCount);
              } catch (_) {
                st.analyser = null;
              }
            }
            if (st.audioCtx && st.audioCtx.state === 'suspended') {
              st.audioCtx.resume().catch(() => { });
            }
            st.audio.play().then(() => {
              st.isPlaying = true;
              setShopAudioLighting(0, true);
              updateShopLedButtonUI();
              renderFirstShopLedScreen(true);
            }).catch(() => { });
          } else if (targetIdx === 1 && shop2VideoState.video) {
            shop2VideoState.video.muted = false;
            shop2VideoState.video.volume = 0.45;
            shop2VideoState.video.play().then(() => {
              shop2VideoState.isPlaying = true;
              setShopAudioLighting(1, true);
              updateShopLedButtonUI();
            }).catch(() => { });
          } else if (targetIdx === 2 && shop3VideoState.video) {
            shop3VideoState.video.muted = false;
            shop3VideoState.video.volume = 0.45;
            shop3VideoState.video.play().then(() => {
              shop3VideoState.isPlaying = true;
              setShopAudioLighting(2, true);
              updateShopLedButtonUI();
            }).catch(() => { });
          }
        });
      }
    }

    renderFirstShopLedScreen(true);
  }

  function updateCorridorLedProximityAudio() {
    const vid = corridorVideoState.video;
    if (!vid || !camera) return;

    if (getPlayingShopLedIndex() !== null || camera.position.x < -5.8 || corridorVideoState.tvZList.length === 0) {
      vid.volume = 0;
      return;
    }

    let minDist = Infinity;
    for (let i = 0; i < corridorVideoState.tvZList.length; i++) {
      const dx = camera.position.x - corridorVideoState.tvX;
      const dz = camera.position.z - corridorVideoState.tvZList[i];
      const d = Math.hypot(dx, dz);
      if (d < minDist) minDist = d;
    }

    if (minDist >= 8.0) {
      vid.volume = 0;
    } else {
      const norm = Math.min(1, Math.max(0, (8.0 - minDist) / 6.5));
      vid.volume = Math.pow(norm, 1.8) * 0.22;
    }
  }

  const cinemaGateAccessState = {
    unlocked: true, // Testing mode: Gate 1 open for testing
    wasInside: false,
    deniedMsgUntil: 0,
    allowedSeats: []
  };

  const VIEV_SHOW_SCHEDULE = [
    {
      id: 'drishyam_conclusion',
      name: 'DRISHYAM: THE CONCLUSION',
      sub: 'SCREENX 270° · DOLBY ATMOS',
      videoSrc: DEFAULT_CINEMA_VIDEO_SRC,
      slots: [
        { label: '30 NOV · 10:00 PM', date: '2026-11-30', startMin: 22 * 60, endMin: 27 * 60 }
      ]
    }
  ];

  const siteTimeEngine = {
    lastSec: -1,
    lastSchedMin: -1,
    clockCanvas: null,
    clockCtx: null,
    clockTex: null,
    schedCtx: null,
    schedTex: null
  };

  function getVievClockParts() {
    // Live Real-World Local Time
    const now = new Date();
    const h24 = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    const totalSec = h24 * 3600 + m * 60 + s;
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const prevDateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(prevDate.getDate()).padStart(2, '0')}`;
    return { elapsedVievSec: totalSec, totalSec, totalMin: h24 * 60 + m, h24, m, s, dateStr, prevDateStr };
  }

  function isSlotPast(slot, dateStr, totalMin) {
    if (slot.date) {
      if (dateStr < slot.date) return false;
      if (dateStr > slot.date) return true;
    }
    return totalMin >= slot.startMin;
  }

  function getActiveScheduledShow() {
    const { totalMin, dateStr, prevDateStr } = getVievClockParts();
    for (const show of VIEV_SHOW_SCHEDULE) {
      for (const slot of show.slots) {
        if (slot.date) {
          if (dateStr === slot.date && totalMin >= slot.startMin && totalMin < slot.endMin) {
            return { show, slot };
          }
          if (slot.endMin > 1440 && prevDateStr === slot.date && totalMin < (slot.endMin - 1440)) {
            return { show, slot };
          }
        } else if (totalMin >= slot.startMin && totalMin < slot.endMin) {
          return { show, slot };
        }
      }
    }
    return null;
  }

  function getSiteTimeFormatted(withSeconds = false) {
    const { h24, m, s } = getVievClockParts();
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = (h24 % 12) || 12;
    const mm = String(m).padStart(2, '0');
    const ss = String(s).padStart(2, '0');
    return withSeconds ? `${h12}:${mm}:${ss} ${ampm}` : `${h12}:${mm} ${ampm}`;
  }

  function updateScheduleLedTexture(force = false) {
    if (!siteTimeEngine.schedCtx || !siteTimeEngine.schedTex) return;
    const { totalMin } = getVievClockParts();
    if (!force && totalMin === siteTimeEngine.lastSchedMin) return;
    siteTimeEngine.lastSchedMin = totalMin;

    const ctx = siteTimeEngine.schedCtx;
    const active = getActiveScheduledShow();
    // Deep OLED jet-black screen with subtle LED grid scanlines
    ctx.fillStyle = '#040508';
    ctx.fillRect(0, 0, 1024, 660);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
    for (let y = 0; y < 660; y += 6) {
      ctx.fillRect(0, y, 1024, 1);
    }

    // Sleek Digital Header Bar
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 0, 1024, 88);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 86, 1024, 2);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('VIEV CINEMAS  ·  HALL 1 SHOWTIMES', 42, 54);
    ctx.textAlign = 'right';
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(getSiteTimeFormatted(false), 982, 54);

    if (VIEV_SHOW_SCHEDULE.length === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.fillRect(60, 170, 904, 340);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(60, 170, 904, 340);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillText('NO SHOWS SCHEDULED', 512, 320);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText('VIEV LUXE HALL 1 · CHECK BACK SOON', 512, 378);
    }
    VIEV_SHOW_SCHEDULE.forEach((show, idx) => {
      const yTop = 118 + idx * 234;
      const isLive = active && active.show.id === show.id;
      ctx.fillStyle = isLive ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.035)';
      ctx.fillRect(40, yTop, 944, 206);
      ctx.strokeStyle = isLive ? '#38bdf8' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = isLive ? 3 : 1.5;
      ctx.strokeRect(40, yTop, 944, 206);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillText(`${idx + 1}. ${show.name}`, 68, yTop + 58);

      ctx.fillStyle = isLive ? '#4ade80' : '#94a3b8';
      ctx.font = 'bold 21px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(isLive ? `● LIVE NOW · ${active.slot.label}` : show.sub, 954, yTop + 54);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 19px Arial, sans-serif';
      ctx.fillText('ALLOTTED TIMINGS', 68, yTop + 106);

      let px = 68;
      const py = yTop + 124;
      const bw = show.slots.length === 1 ? 260 : (show.slots.length > 6 ? 104 : 132);
      const gap = show.slots.length > 6 ? 8 : 14;
      show.slots.forEach((sl) => {
        const slotLive = isLive && active.slot.label === sl.label;
        ctx.fillStyle = slotLive ? '#4ade80' : 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(px, py, bw, 48);
        ctx.strokeStyle = slotLive ? '#86efac' : 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, bw, 48);
        ctx.fillStyle = slotLive ? '#052e16' : '#f1f5f9';
        ctx.font = show.slots.length > 6 ? 'bold 20px Arial, sans-serif' : 'bold 22px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sl.label, px + bw / 2, py + 32);
        px += bw + gap;
      });
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#4ade80' : '#38bdf8';
    ctx.font = 'bold 23px Arial, sans-serif';
    let footerMsg = 'ALL SHOWS COMPLETED FOR TODAY';
    if (active) {
      const rem = Math.max(1, active.slot.endMin - totalMin);
      footerMsg = `● LIVE NOW: ${active.show.name} (${active.slot.label})  ·  ${rem}m REMAINING`;
    } else {
      let nextUp = null;
      for (const sh of VIEV_SHOW_SCHEDULE) {
        for (const sl of sh.slots) {
          if (sl.startMin > totalMin && (!nextUp || sl.startMin < nextUp.sl.startMin)) {
            nextUp = { sh, sl };
          }
        }
      }
      if (nextUp) {
        const minsLeft = nextUp.sl.startMin - totalMin;
        footerMsg = `NEXT SHOW: ${nextUp.sh.name} IN ${minsLeft}m  (${nextUp.sl.label})`;
      }
    }
    ctx.fillText(footerMsg, 512, 628);
    siteTimeEngine.schedTex.needsUpdate = true;
  }

  function updateSiteClockTexture(force = false) {
    if (!siteTimeEngine.clockCtx || !siteTimeEngine.clockTex) return;
    const { elapsedVievSec } = getVievClockParts();
    if (!force && elapsedVievSec === siteTimeEngine.lastSec) return;
    siteTimeEngine.lastSec = elapsedVievSec;
    const ctx = siteTimeEngine.clockCtx;
    ctx.fillStyle = '#09090d';
    ctx.fillRect(0, 0, 512, 224);
    ctx.fillStyle = 'rgba(242, 207, 116, 0.85)';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIEV CINEMAS · SITE TIME', 256, 54);
    ctx.fillStyle = '#ffdf88';
    ctx.font = 'bold 74px "Courier New", monospace';
    ctx.fillText(getSiteTimeFormatted(true), 256, 146);
    siteTimeEngine.clockTex.needsUpdate = true;
    updateScheduleLedTexture(force);
  }

  function updateSingleDoorState(ds) {
    if (!ds || !ds.doorGroup || !camera) return;
    let dist = Math.hypot(camera.position.x - ds.doorX, camera.position.z - ds.doorZ);
    const rp = window.vievSpaceMultiplayer && typeof window.vievSpaceMultiplayer.getRemotePos === 'function'
      ? window.vievSpaceMultiplayer.getRemotePos()
      : null;
    if (rp) {
      dist = Math.min(dist, Math.hypot(rp.x - ds.doorX, rp.z - ds.doorZ));
    }
    ds.targetProgress = dist < 7.5 ? 1 : 0;
    const diff = ds.targetProgress - ds.openProgress;
    if (Math.abs(diff) > 0.001) {
      ds.openProgress += diff * 0.065;
      ds.doorGroup.rotation.y = ds.openProgress * (Math.PI * 0.48);
    }
  }

  function updateCinemaDoors() {
    updateSingleDoorState(cinemaDoorState);
    updateSingleDoorState(gate2State);
  }

  let lastGatePromptKey = '';
  function ensureCinemaGatePrompt() {
    let bar = document.getElementById('cinema-gate-prompt');
    if (bar || !stageElement) return bar;
    bar = document.createElement('div');
    bar.id = 'cinema-gate-prompt';
    bar.style.cssText = [
      'position:absolute', 'left:50%', 'bottom:10px', 'transform:translateX(-50%)',
      'z-index:27', 'display:none', 'align-items:center', 'gap:6px',
      'padding:4px 10px', 'border-radius:999px',
      'background:rgba(16,14,15,0.86)', 'backdrop-filter:blur(10px)', '-webkit-backdrop-filter:blur(10px)',
      'border:1px solid rgba(232,196,104,0.52)', 'box-shadow:0 4px 16px rgba(0,0,0,0.45)',
      'pointer-events:auto', 'cursor:pointer'
    ].join(';');
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ticketBookingState.confirmedTicket) {
        cinemaGateAccessState.allowedSeats = [...ticketBookingState.confirmedTicket.seats];
        ticketBookingState.confirmedTicket = null;
        try { localStorage.removeItem('viev_confirmed_ticket'); } catch (_) { }
        cinemaGateAccessState.unlocked = true;
        cinemaGateAccessState.wasInside = false;
        const zoomOv = document.getElementById('ticket-zoom-overlay');
        if (zoomOv) zoomOv.style.display = 'none';
        updateCornerTicketBadge();
      } else {
        cinemaGateAccessState.deniedMsgUntil = performance.now() + 2600;
      }
      lastGatePromptKey = '';
      updateCinemaGatePrompt();
    });
    stageElement.appendChild(bar);
    return bar;
  }

  function updateCinemaGatePrompt() {
    const bar = ensureCinemaGatePrompt();
    if (!bar || !camera) return;
    const dist1 = Math.hypot(camera.position.x - cinemaDoorState.doorX, camera.position.z - cinemaDoorState.doorZ);
    const dist2 = Math.hypot(camera.position.x - gate2State.doorX, camera.position.z - gate2State.doorZ);
    const nearGateNum = dist2 < dist1 ? 2 : 1;
    const dist = Math.min(dist1, dist2);
    const shouldShow = !ticketBookingState.isOpen &&
      camera.position.z >= -76.2 &&
      camera.position.x <= 6.2 &&
      !cinemaGateAccessState.unlocked &&
      dist < 5.2;

    if (!shouldShow) {
      if (lastGatePromptKey !== 'hidden') {
        lastGatePromptKey = 'hidden';
        bar.style.display = 'none';
      }
      return;
    }
    const denied = performance.now() < cinemaGateAccessState.deniedMsgUntil;
    const key = (denied ? 'denied' : 'ready') + ':' + nearGateNum;
    if (lastGatePromptKey === key) return;
    lastGatePromptKey = key;
    bar.style.display = 'flex';
    bar.innerHTML = denied
      ? '<span style="color:#f87171;font-size:10px;font-weight:700;">❌ No Ticket · Buy at Counter</span>'
      : `<span style="color:#f5d580;font-size:10.5px;font-weight:700;letter-spacing:0.04em;">🎫 Show Ticket (Gate ${nearGateNum})</span>`;
  }

  function ensureCinemaSeatBar() {
    let bar = document.getElementById('cinema-seat-bar');
    if (bar || !stageElement) return bar;
    bar = document.createElement('div');
    bar.id = 'cinema-seat-bar';
    bar.style.cssText = [
      'position:absolute',
      'left:50%',
      'bottom:10px',
      'transform:translateX(-50%)',
      'z-index:25',
      'display:none',
      'align-items:center',
      'gap:5px',
      'padding:4px 9px',
      'border-radius:999px',
      'background:rgba(16,14,15,0.84)',
      'backdrop-filter:blur(10px)',
      '-webkit-backdrop-filter:blur(10px)',
      'border:1px solid rgba(232,196,104,0.38)',
      'box-shadow:0 4px 16px rgba(0,0,0,0.45)',
      'font-family:inherit',
      'pointer-events:auto'
    ].join(';');
    stageElement.appendChild(bar);
    return bar;
  }

  let seatSnackGroup = null;
  let seatSnacksActive = false;
  let seatFocusZoom = false;
  let cinema1ViewMode = 1; // 0: Standard 62°, 1: Focus 50° (default IMAX frame), 2: 270° Wide 76°
  let lastHudActivityMs = performance.now();
  let hudActivityBound = false;
  let theaterHudStyleInjected = false;

  function ensureTheaterHudInfra() {
    if (!theaterHudStyleInjected && document.head) {
      theaterHudStyleInjected = true;
      const st = document.createElement('style');
      st.id = 'viev-theater-hud-style';
      st.textContent = [
        '#space-landscape-stage .space-top-bar,',
        '#space-landscape-stage .space-joystick-zone,',
        '#space-landscape-stage #cinema-seat-bar { transition: opacity 0.45s ease; }',
        '#space-landscape-stage.is-theater-hud-hidden .space-top-bar,',
        '#space-landscape-stage.is-theater-hud-hidden .space-joystick-zone,',
        '#space-landscape-stage.is-theater-hud-hidden #cinema-seat-bar { opacity: 0.03 !important; }'
      ].join('\n');
      document.head.appendChild(st);
    }
    if (!hudActivityBound && stageElement) {
      hudActivityBound = true;
      const wakeHud = () => {
        lastHudActivityMs = performance.now();
        if (stageElement) stageElement.classList.remove('is-theater-hud-hidden');
      };
      ['pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach((ev) => {
        stageElement.addEventListener(ev, wakeHud, { passive: true });
      });
      window.addEventListener('keydown', wakeHud, { passive: true });
    }
  }

  // =========================================================================
  // CINEMA WEB AUDIO ENGINE (DOLBY ATMOS EQ, 3D SPATIAL PANNER, REVERB, COMP)
  // =========================================================================
  const CINEMA_SOUND_MODES = ['Atmos', 'Bass', 'Dialogue', 'Pure'];
  let cinemaSoundModeIdx = 0;

  function buildHallImpulseResponse(ctx, durationSec = 0.38) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * durationSec);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    return buf;
  }

  function applyCinemaSoundMode(sx) {
    const ae = sx && sx.audioEngine;
    if (!ae || !ae.ctx) return;
    const mode = CINEMA_SOUND_MODES[cinemaSoundModeIdx];
    const t = ae.ctx.currentTime;
    if (mode === 'Atmos') {
      ae.subBass.gain.setTargetAtTime(7.5, t, 0.08);
      ae.lowShelf.gain.setTargetAtTime(5.5, t, 0.08);
      ae.lowMidCut.gain.setTargetAtTime(-2.0, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(2.0, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(3.2, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0.07, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(1.0, t, 0.08);
      ae.masterGain.gain.setTargetAtTime(1.48, t, 0.08);
    } else if (mode === 'Bass') {
      ae.subBass.gain.setTargetAtTime(10.5, t, 0.08);
      ae.lowShelf.gain.setTargetAtTime(8.0, t, 0.08);
      ae.lowMidCut.gain.setTargetAtTime(-2.5, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(0.8, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(2.4, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0.05, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(1.0, t, 0.08);
      ae.masterGain.gain.setTargetAtTime(1.50, t, 0.08);
    } else if (mode === 'Dialogue') {
      ae.subBass.gain.setTargetAtTime(-2.0, t, 0.08);
      ae.lowShelf.gain.setTargetAtTime(-2.0, t, 0.08);
      ae.lowMidCut.gain.setTargetAtTime(-1.5, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(5.5, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(2.2, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0.03, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(1.0, t, 0.08);
      ae.masterGain.gain.setTargetAtTime(1.40, t, 0.08);
    } else {
      ae.subBass.gain.setTargetAtTime(0, t, 0.08);
      ae.lowShelf.gain.setTargetAtTime(0, t, 0.08);
      ae.lowMidCut.gain.setTargetAtTime(0, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(0, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(0, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(1.0, t, 0.08);
      ae.masterGain.gain.setTargetAtTime(1.35, t, 0.08);
    }
  }

  function ensureCinemaAudioGraph(sx) {
    sx = sx || cinemaScreenXState;
    const vid = sx && sx.video;
    if (!vid) return;
    if (!sx.audioEngine) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const src = ctx.createMediaElementSource(vid);
      const subBass = ctx.createBiquadFilter();
      subBass.type = 'peaking';
      subBass.frequency.value = 48;
      subBass.Q.value = 0.85;
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 95;
      const lowMidCut = ctx.createBiquadFilter();
      lowMidCut.type = 'peaking';
      lowMidCut.frequency.value = 320;
      lowMidCut.Q.value = 1.0;
      const midPeak = ctx.createBiquadFilter();
      midPeak.type = 'peaking';
      midPeak.frequency.value = 2800;
      midPeak.Q.value = 0.9;
      const highShelf = ctx.createBiquadFilter();
      highShelf.type = 'highshelf';
      highShelf.frequency.value = 8500;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 14;
      comp.ratio.value = 3.0;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      const masterGain = ctx.createGain();
      masterGain.gain.value = 1.48;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const convolver = ctx.createConvolver();
      convolver.buffer = buildHallImpulseResponse(ctx, 0.28);
      const wetGain = ctx.createGain();
      const dryGain = ctx.createGain();
      const panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 42;
      panner.maxDistance = 160;
      panner.rolloffFactor = 0.22;
      const pos = sx.screenWorldPos || { x: -8.8, y: 13.0, z: -104.8 };
      panner.positionX.value = pos.x;
      panner.positionY.value = pos.y;
      panner.positionZ.value = pos.z;

      src.connect(subBass);
      subBass.connect(lowShelf);
      lowShelf.connect(lowMidCut);
      lowMidCut.connect(midPeak);
      midPeak.connect(highShelf);
      highShelf.connect(dryGain);
      highShelf.connect(convolver);
      convolver.connect(wetGain);
      dryGain.connect(comp);
      wetGain.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(panner);
      panner.connect(ctx.destination);

      sx.audioEngine = { ctx, src, subBass, lowShelf, lowMidCut, midPeak, highShelf, convolver, wetGain, dryGain, comp, masterGain, analyser, freqData, panner };
      applyCinemaSoundMode(sx);
    }
    if (sx.audioEngine.ctx.state === 'suspended') {
      sx.audioEngine.ctx.resume().catch(() => { });
    }
  }

  function updateCinemaSpatialAudioListener(sx) {
    const ae = sx && sx.audioEngine;
    if (!ae || !ae.ctx || !camera || ae.ctx.state !== 'running') return;
    const listener = ae.ctx.listener;
    if (listener.positionX) {
      listener.positionX.value = camera.position.x;
      listener.positionY.value = camera.position.y;
      listener.positionZ.value = camera.position.z;
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      listener.forwardX.value = fwd.x;
      listener.forwardY.value = fwd.y;
      listener.forwardZ.value = fwd.z;
      listener.upX.value = 0;
      listener.upY.value = 1;
      listener.upZ.value = 0;
    }
  }

  function cycleCinemaSoundMode(sx) {
    cinemaSoundModeIdx = (cinemaSoundModeIdx + 1) % CINEMA_SOUND_MODES.length;
    sx = sx || cinemaScreenXState;
    ensureCinemaAudioGraph(sx);
    applyCinemaSoundMode(sx);
    lastSeatBarKey = '';
  }

  function updateSeatSnacksMesh() {
    if (!scene) return;
    if (!seatedState.active || !seatedState.seat || !seatSnacksActive) {
      if (seatSnackGroup) seatSnackGroup.visible = false;
      return;
    }
    if (!seatSnackGroup) {
      seatSnackGroup = new THREE.Group();
      const tubMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
      const goldBandMat = new THREE.MeshStandardMaterial({ color: 0xf2cf74, roughness: 0.35, metalness: 0.6 });
      const cornMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });
      const cupMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 });
      const strawMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.20, 14), tubMat);
      tub.position.set(-0.18, 0.10, 0);
      seatSnackGroup.add(tub);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.104, 0.035, 14), goldBandMat);
      band.position.set(-0.18, 0.16, 0);
      seatSnackGroup.add(band);
      for (let k = 0; k < 5; k++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), cornMat);
        puff.position.set(-0.18 + Math.cos(k * 1.25) * 0.045, 0.205 + (k % 2) * 0.015, Math.sin(k * 1.25) * 0.045);
        seatSnackGroup.add(puff);
      }
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.18, 12), cupMat);
      cup.position.set(0.02, 0.09, 0.06);
      seatSnackGroup.add(cup);
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.12, 6), strawMat);
      straw.position.set(0.02, 0.21, 0.06);
      straw.rotation.z = -0.18;
      seatSnackGroup.add(straw);
      scene.add(seatSnackGroup);
    }
    const s = seatedState.seat;
    const ry = typeof s.lookYaw === 'number' ? s.lookYaw : 0;
    const lx = -(s.isVip ? 0.42 : 0.36);
    const lz = -0.18;
    const cosR = Math.cos(ry);
    const sinR = Math.sin(ry);
    seatSnackGroup.visible = true;
    seatSnackGroup.rotation.y = ry;
    seatSnackGroup.position.set(s.x + lx * cosR + lz * sinR, s.floorY + (s.isVip ? 0.56 : 0.52), s.z - lx * sinR + lz * cosR);
  }

  function sitInSeat(s) {
    if (!s || !camera) return;
    seatedState.active = true;
    seatedState.seat = s;
    lastHudActivityMs = performance.now();
    targetYaw = typeof s.lookYaw === 'number' ? s.lookYaw : 0;
    targetPitch = typeof s.basePitch === 'number' ? s.basePitch : (s.isVip ? 0.11 : 0.04);
    lastSeatBarKey = '';
    updateSeatSnacksMesh();
  }

  function standUpFromSeat() {
    if (!seatedState.active || !seatedState.seat || !camera) return;
    const s = seatedState.seat;
    seatedState.active = false;
    seatedState.seat = null;
    seatFocusZoom = false;
    if (stageElement) stageElement.classList.remove('is-theater-hud-hidden');
    updateSeatSnacksMesh();
    const ry = typeof s.lookYaw === 'number' ? s.lookYaw : 0;
    const fwdX = -Math.sin(ry);
    const fwdZ = -Math.cos(ry);
    const step = s.isVip ? 1.05 : 0.72;
    camera.position.x = s.x + fwdX * step;
    camera.position.z = s.z + fwdZ * step;
    camera.position.y = s.floorY + cameraY;
    lastSeatBarKey = '';
  }

  let suppressCinemaBroadcast = false;

  function buildCinemaStateSnapshot(sx, actionTag) {
    if (!sx) return null;
    return {
      hall: sx.hallNum || (sx.isDomeScreen ? 2 : 1),
      action: actionTag || 'sync',
      isPlaying: Boolean(sx.isPlaying),
      adIndex: typeof sx.adIndex === 'number' ? sx.adIndex : -1,
      adsDone: Boolean(sx.adsDone),
      inIntermission: Boolean(sx.inIntermission),
      currentTime: sx.video && isFinite(sx.video.currentTime) ? sx.video.currentTime : 0,
      src: sx.featureSrc || DEFAULT_CINEMA_VIDEO_SRC
    };
  }

  function broadcastCinemaSyncState(sx, actionTag) {
    if (suppressCinemaBroadcast || !sx) return;
    const mp = window.vievSpaceMultiplayer;
    if (mp && typeof mp.onLocalCinemaAction === 'function') {
      mp.onLocalCinemaAction(sx.hallNum || (sx.isDomeScreen ? 2 : 1), buildCinemaStateSnapshot(sx, actionTag));
    }
  }

  function applyRemoteCinemaSyncToHall(hallNum, remote) {
    const sx = hallNum === 2 ? cinema2ScreenXState : cinemaScreenXState;
    if (!sx || !sx.video || !remote) return;
    sx._pendingRemoteSync = remote;

    const insideHall = hallNum === 2
      ? Boolean(camera && camera.position.x > 6.2)
      : Boolean(camera && camera.position.z < -76.2 && camera.position.x <= 6.0);
    if (!insideHall) return;

    suppressCinemaBroadcast = true;
    try {
      const targetSrc = (remote.adIndex >= 0 && sx.adsList && sx.adsList[remote.adIndex])
        ? sx.adsList[remote.adIndex]
        : (remote.src || sx.featureSrc || DEFAULT_CINEMA_VIDEO_SRC);

      sx.adIndex = typeof remote.adIndex === 'number' ? remote.adIndex : -1;
      sx.adsDone = Boolean(remote.adsDone);
      sx.inIntermission = Boolean(remote.inIntermission);
      if (remote.src) sx.featureSrc = remote.src;

      if (sx.activeSlotKey && sx.preShowDoneSlots) {
        sx.preShowDoneSlots.add(sx.activeSlotKey);
      }

      const curAttrSrc = sx.video.getAttribute('src') || '';
      if (targetSrc && curAttrSrc !== targetSrc && !sx.video.src.endsWith(targetSrc)) {
        sx.video.src = targetSrc;
        sx.video.load();
      }

      const targetTime = typeof remote.syncedTime === 'number'
        ? remote.syncedTime
        : (typeof remote.currentTime === 'number' ? remote.currentTime : 0);

      if (remote.isPlaying && !remote.inIntermission) {
        if (sx.tvOs) sx.tvOs.mode = 'playing';
        ensureCinemaAudioGraph(sx);
        const ageSinceRecvSec = remote.receivedAtMs ? Math.max(0, (performance.now() - remote.receivedAtMs) / 1000) : 0;
        const desiredTime = targetTime + ageSinceRecvSec;
        const applyLockstepSync = () => {
          if (!sx.video) return;
          if (isFinite(desiredTime) && desiredTime >= 0) {
            const cur = sx.video.currentTime || 0;
            const drift = desiredTime - cur; // positive => we are behind partner
            if (Math.abs(drift) > 0.55) {
              try {
                sx.video.currentTime = desiredTime + 0.06;
                sx.video.playbackRate = 1.0;
              } catch (_) { }
            } else if (Math.abs(drift) > 0.045) {
              const rate = Math.max(0.84, Math.min(1.18, 1.0 + drift * 0.50));
              sx.video.playbackRate = rate;
            } else if (sx.video.playbackRate !== 1.0) {
              sx.video.playbackRate = 1.0;
            }
          }
          if (sx.video.paused) {
            sx.video.play().catch(() => {
              const retryPlay = () => {
                if (sx.isPlaying && sx.video) sx.video.play().catch(() => { });
              };
              window.addEventListener('pointerdown', retryPlay, { once: true, passive: true });
            });
          }
        };
        sx.isPlaying = true;
        if (sx.video.readyState >= 1) {
          applyLockstepSync();
        } else {
          sx.video.addEventListener('loadedmetadata', applyLockstepSync, { once: true });
        }
      } else {
        sx.isPlaying = false;
        if (sx.video) sx.video.playbackRate = 1.0;
        if (sx.video && !sx.video.paused) sx.video.pause();
        if (isFinite(targetTime) && Math.abs((sx.video.currentTime || 0) - targetTime) > 0.25 && sx.video.readyState >= 1) {
          try { sx.video.currentTime = targetTime; } catch (_) { }
        }
      }
      lastSeatBarKey = '';
    } finally {
      suppressCinemaBroadcast = false;
    }
  }

  function toggleCinemaPlayback(sx) {
    sx = sx || cinemaScreenXState;
    if (sx.customShow && sx.customShow.active) {
      sx.isPlaying = sx.customShow.togglePause();
      lastSeatBarKey = '';
      return;
    }
    if (!sx.video) return;
    ensureCinemaAudioGraph(sx);
    if (sx.inIntermission) {
      sx.inIntermission = false;
      sx.isPlaying = true;
      sx.video.play().catch(() => { });
      lastSeatBarKey = '';
      broadcastCinemaSyncState(sx, 'resume');
      return;
    }
    if (sx.isPlaying) {
      sx.video.pause();
      sx.isPlaying = false;
      broadcastCinemaSyncState(sx, 'pause');
    } else if (!sx.adsDone && sx.adIndex === -1 && sx.video.currentTime < 1.0 && !sx.video.ended && sx.adsList && sx.adsList.length > 0) {
      sx.featureSrc = sx.featureSrc || sx.video.getAttribute('src') || DEFAULT_CINEMA_VIDEO_SRC;
      sx.adIndex = 0;
      sx.video.src = sx.adsList[0];
      sx.video.load();
      sx.video.play().then(() => {
        sx.isPlaying = true;
        lastSeatBarKey = '';
      }).catch(() => { });
      sx.isPlaying = true;
      broadcastCinemaSyncState(sx, 'play');
    } else {
      sx.video.play().then(() => {
        sx.isPlaying = true;
        lastSeatBarKey = '';
      }).catch(() => { });
      sx.isPlaying = true;
      broadcastCinemaSyncState(sx, 'play');
    }
    lastSeatBarKey = '';
  }

  function drawPreShowCanvas(sx, bgColor, drawFn) {
    const ctx = sx && sx.preShowCtx;
    const tex = sx && sx.preShowTex;
    if (!ctx || !tex) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.save();
    if (sx.isDomeScreen) {
      // Scale center card horizontally so typography renders unstretched on the 360-wrap dome front
      ctx.translate(512, 0);
      ctx.scale(0.36, 1);
      ctx.translate(-512, 0);
    }
    drawFn(ctx);
    ctx.restore();
    tex.needsUpdate = true;
  }

  function renderIntermissionCard(sx, secsLeft) {
    drawPreShowCanvas(sx, '#07060a', (ctx) => {
      ctx.strokeStyle = 'rgba(240, 201, 102, 0.42)';
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, 928, 416);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f3d27a';
      ctx.font = 'bold 52px Georgia, serif';
      ctx.fillText('INTERMISSION', 512, 215);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText(`SHOW RESUMES IN ${Math.max(1, Math.ceil(secsLeft))}s  ·  PRESS PLAY TO RESUME`, 512, 295);
    });
  }

  function toggleScreenXMode(sx) {
    sx = sx || cinemaScreenXState;
    sx.screenXEnabled = !sx.screenXEnabled;
    lastSeatBarKey = '';
  }

  function renderPreShowIntro(sx, showName, secsLeft) {
    drawPreShowCanvas(sx, '#040407', (ctx) => {
      ctx.strokeStyle = 'rgba(242, 207, 116, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, 952, 440);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f2cf74';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText(sx.isDomeScreen ? 'VIEV CINEMAS  ·  DOLBY ATMOS  ·  CURVED DOME' : 'VIEV CINEMAS  ·  DOLBY ATMOS  ·  SCREENX 270°', 512, 130);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Georgia, serif';
      ctx.fillText(showName || 'FEATURE PRESENTATION', 512, 235);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '24px Arial, sans-serif';
      ctx.fillText('PLEASE SILENCE YOUR PHONES · SHOW STARTING IN', 512, 315);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 64px "Courier New", monospace';
      ctx.fillText(String(Math.max(1, Math.ceil(secsLeft))), 512, 405);
    });
  }

  // Bass reading shared by the lights, the step LED strips and the screen bounce light
  function measureHallBass(sx, insideHall) {
    const ae = sx && sx.audioEngine;
    if (insideHall && sx && sx.isPlaying && ae && ae.analyser && ae.freqData) {
      ae.analyser.getByteFrequencyData(ae.freqData);
      const fd = ae.freqData;
      let sum = 0;
      for (let i = 0; i < 4 && i < fd.length; i++) sum += fd[i];
      return sum / (4 * 255);
    }
    return 0;
  }

  function updateSingleHallScreenX(sx, insideHall, active) {
    if (!sx || !sx.mainMesh || (!sx.isDomeScreen && (!sx.leftWing || !sx.rightWing))) return;
    if (insideHall) {
      updateCinemaSpatialAudioListener(sx);
    }

    const bassLive = measureHallBass(sx, insideHall);
    sx.bassLevel += (bassLive - sx.bassLevel) * 0.30;   // slow, reads as the whole room lifting
    sx.bassPulse += (bassLive - sx.bassPulse) * 0.55;   // fast, reads as the kick of each beat

    const slotKey = active ? `${active.show.id}_${active.slot.label}` : null;
    const alreadyPlayed = slotKey && sx.completedSlots && sx.completedSlots.has(slotKey);
    let showingPreIntro = false;

    const mp = window.vievSpaceMultiplayer;
    const hallNum = sx.hallNum || (sx.isDomeScreen ? 2 : 1);
    const pendingRemote = sx._pendingRemoteSync || (mp && typeof mp.getRemoteCinemaState === 'function' ? mp.getRemoteCinemaState(hallNum) : null);

    if (insideHall && !sx._wasInsideHall) {
      sx._wasInsideHall = true;
      if (pendingRemote && (pendingRemote.isPlaying || pendingRemote.currentTime > 1)) {
        const liveRemote = {
          ...pendingRemote,
          syncedTime: typeof pendingRemote.syncedTime === 'number' && pendingRemote.receivedAtMs
            ? (pendingRemote.isPlaying ? pendingRemote.syncedTime + Math.max(0, (performance.now() - pendingRemote.receivedAtMs) / 1000) : pendingRemote.syncedTime)
            : (pendingRemote.currentTime || 0)
        };
        applyRemoteCinemaSyncToHall(hallNum, liveRemote);
      }
    } else if (!insideHall && sx._wasInsideHall) {
      sx._wasInsideHall = false;
      if (sx.tvOs && sx.tvOs.mode !== 'off') {
        sx.tvOs.mode = 'off';
        sx.tvOs.masterFade = 0;
      }
    }

    if (!insideHall && sx.customShow && sx.customShow.active) {
      sx.customShow.stop();
      sx.isPlaying = false;
      lastSeatBarKey = '';
    }

    if (!insideHall && sx.isPlaying && sx.video) {
      sx.video.pause();
      sx.isPlaying = false;
      lastSeatBarKey = '';
    }

    if (!sx.intermissionDone && sx.isPlaying && sx.video && sx.video.duration >= 1800 && sx.video.currentTime >= sx.video.duration * 0.5) {
      sx.video.pause();
      sx.isPlaying = false;
      sx.inIntermission = true;
      sx.intermissionDone = true;
      sx.intermissionStartMs = performance.now();
      lastSeatBarKey = '';
    }
    if (sx.inIntermission && sx.video) {
      const iElapsed = (performance.now() - (sx.intermissionStartMs || 0)) / 1000;
      if (iElapsed < 12.0) {
        renderIntermissionCard(sx, 12.0 - iElapsed);
      } else {
        sx.inIntermission = false;
        sx.isPlaying = true;
        sx.video.play().catch(() => { });
        lastSeatBarKey = '';
      }
    }

    if (sx.tvOs && sx.tvOs.mode === 'loading' && sx.video && sx.video.readyState >= 2) {
      sx.tvOs.mode = 'playing';
      lastSeatBarKey = '';
    }

    const tvOsActive = Boolean(insideHall && sx.tvOs && (sx.tvOs.mode === 'booting' || sx.tvOs.mode === 'os' || sx.tvOs.mode === 'closing' || sx.tvOs.mode === 'loading' || sx.tvOs.mode === 'v_intro' || sx.tvOs.mode === 'v_outro'));
    if (tvOsActive && window.vievCinemaTvOs) {
      window.vievCinemaTvOs.renderFrame(sx.tvOs);
    }

    // Physical 4D "V" Monument, V-Gate Portals, Traveling Crimson Light & Tactile 4D Seat Rumble
    if (sx.fourDV) {
      const fd = sx.fourDV;
      const in4D = Boolean(insideHall && sx.tvOs && (sx.tvOs.mode === 'v_intro' || sx.tvOs.mode === 'v_outro'));
      if (!in4D) {
        fd.group.visible = false;
        fd.light.intensity = 0;
        fd.rumbleY = 0;
        fd.rumblePitch = 0;
      } else {
        const t = sx.tvOs.vAnimT || 0;
        const u = Math.max(0, Math.min(1, (t - 0.36) / 0.64));
        const uEase = Math.pow(u, 1.35);
        fd.group.visible = u > 0.01;

        const zStart = -fd.hallL + 0.9;
        const zEnd = -1.5;
        const curZ = zStart + (zEnd - zStart) * uEase;
        const monoFade = Math.sin(Math.min(1, u / 0.85) * Math.PI);
        const wingSplit = Math.pow(Math.max(0, (u - 0.25) / 0.75), 1.6) * (fd.hallL > 40 ? 9.5 : 5.2);

        fd.vMonolith.position.set(fd.hCenterX, fd.displayY - uEase * (fd.hallL > 40 ? 6.5 : 3.2), curZ);
        const sc = 0.75 + uEase * 1.45;
        fd.vMonolith.scale.set(sc, sc, sc);
        fd.leftWing3D.position.x = -fd.armSpreadX - wingSplit;
        fd.rightWing3D.position.x = fd.armSpreadX + wingSplit;
        fd.leftWing3D.rotation.y = wingSplit * 0.06;
        fd.rightWing3D.rotation.y = -wingSplit * 0.06;
        fd.leftVMat.opacity = Math.min(1, monoFade * 1.15);
        fd.rightVMat.opacity = Math.min(1, monoFade * 1.15);
        fd.goldTrimMat.opacity = Math.min(0.9, monoFade);

        fd.vGates.forEach((g) => {
          const gu = Math.max(0, Math.min(1, (u - g.delay) / Math.max(0.25, 1 - g.delay)));
          const guEase = Math.pow(gu, 1.15);
          const gz = zStart + (zEnd + 3.0 - zStart) * guEase;
          const gs = 0.9 + guEase * 2.2;
          g.group.position.set(fd.hCenterX, fd.displayY - guEase * (fd.hallL > 40 ? 5.5 : 2.8), gz);
          g.group.scale.set(gs, gs, 1);
          g.mat.opacity = gu > 0.01 && gu < 0.98 ? Math.sin(gu * Math.PI) * 0.72 : 0;
        });

        // 4D Theater Crimson-Gold Light Wave sweeping across the seats
        const glowColorMix = Math.min(1, u * 1.3);
        fd.light.color.setRGB(1.0, 0.14 + glowColorMix * 0.56, 0.18 + glowColorMix * 0.25);
        fd.light.position.set(fd.hCenterX, fd.displayY - uEase * 3.0 + 1.5, curZ + 2.5);
        fd.light.intensity = u > 0.01 ? (Math.sin(Math.min(1, u) * Math.PI) * (fd.hallL > 40 ? 6.5 : 4.2)) : 0;

        // Subtle 4DX tactile sub-bass tremor on Ta-Dum launch impact
        const pulseAmt = t > 0.20 && t < 0.68 ? Math.sin(((t - 0.20) / 0.48) * Math.PI) : 0;
        const osc = Math.sin(performance.now() * 0.055);
        fd.rumbleY = pulseAmt * osc * 0.012;
        fd.rumblePitch = pulseAmt * Math.cos(performance.now() * 0.042) * 0.0038;
      }
    }

    const isCustomActive = Boolean(!tvOsActive && sx.customShow && sx.customShow.active && sx.tvOs && sx.tvOs.mode === 'playing');
    if (isCustomActive) {
      sx.customShow.renderFrame();
    }

    const videoReadyToShow = Boolean(sx.video && sx.video.readyState >= 2 && sx.videoMainMat);
    if (!isCustomActive && sx.isPlaying && videoReadyToShow && sx.tex) {
      sx.tex.needsUpdate = true;
    }

    const wantMainMat = (showingPreIntro || sx.inIntermission)
      ? sx.preShowMat
      : (tvOsActive && sx.tvOs.mat
        ? sx.tvOs.mat
        : (isCustomActive && sx.customShow.mainMat
          ? sx.customShow.mainMat
          : ((sx.isPlaying || (sx.tvOs && sx.tvOs.mode === 'playing')) && videoReadyToShow ? sx.videoMainMat : sx.idleMat)));
    if (sx.mainMesh.material !== wantMainMat) {
      sx.mainMesh.material = wantMainMat;
    }

    if (!sx.isDomeScreen && sx.leftWing && sx.rightWing) {
      const wantCustomWings = isCustomActive && sx.screenXEnabled && sx.customShow.leftWingMat && sx.customShow.rightWingMat;
      const wantWingVideo = !tvOsActive && !isCustomActive && sx.isPlaying && videoReadyToShow && sx.screenXEnabled && sx.videoLeftWingMat && sx.videoRightWingMat;
      const targetWingMatL = wantCustomWings ? sx.customShow.leftWingMat : (wantWingVideo ? sx.videoLeftWingMat : sx.wingIdleMat);
      const targetWingMatR = wantCustomWings ? sx.customShow.rightWingMat : (wantWingVideo ? sx.videoRightWingMat : sx.wingIdleMat);
      if (sx.leftWing.material !== targetWingMatL) {
        sx.leftWing.material = targetWingMatL;
        sx.rightWing.material = targetWingMatR;
      }

      if (sx.customShow && sx.customShow.leftWingMat && sx.customShow.rightWingMat) {
        const cOp = wantCustomWings ? 0.65 : 0.0;
        sx.customShow.leftWingMat.opacity += (cOp - sx.customShow.leftWingMat.opacity) * 0.05;
        sx.customShow.rightWingMat.opacity = sx.customShow.leftWingMat.opacity;
      }

      const wingTargetOp = wantWingVideo ? 1.0 : 0.0;
      if (sx.videoLeftWingMat && sx.videoRightWingMat) {
        sx.videoLeftWingMat.opacity += (wingTargetOp - sx.videoLeftWingMat.opacity) * 0.035;
        sx.videoRightWingMat.opacity = sx.videoLeftWingMat.opacity;
      }
    }

    const nearEndCredits = sx.adIndex === -1 && sx.isPlaying && sx.video && sx.video.duration >= 60 && sx.video.currentTime >= sx.video.duration - 12;
    let dimTarget = 0;
    if (tvOsActive && (sx.tvOs.mode === 'v_intro' || sx.tvOs.mode === 'v_outro')) dimTarget = 0.96;
    else if (tvOsActive) dimTarget = sx.tvOs.mode === 'closing' ? (sx.tvOs.masterFade * 0.55) : 0.62;
    else if (sx.adIndex >= 0 && sx.isPlaying) dimTarget = 0.92;
    else if (sx.inIntermission) dimTarget = 0.45;
    else if (nearEndCredits) dimTarget = 0.78;
    else if (sx.isPlaying || showingPreIntro) dimTarget = 1;

    const diff = dimTarget - sx.dimCur;
    if (Math.abs(diff) > 0.0005) {
      sx.dimCur = Math.abs(diff) <= 0.002 ? dimTarget : sx.dimCur + diff * 0.065;
      const mult1 = Math.max(0, 1 - Math.min(1, sx.dimCur / 0.35));
      const mult2 = Math.max(0, 1 - Math.max(0, Math.min(1, (sx.dimCur - 0.10) / 0.55)));
      const mult3 = Math.max(0, 1 - Math.min(1, sx.dimCur / 0.75));
      for (let i = 0; i < sx.lights.length; i++) {
        sx.lights[i].light.intensity = sx.lights[i].base * mult2;
      }
      if (sx.ceilPanelMat) sx.ceilPanelMat.emissiveIntensity = 0.55 * mult1;
      if (sx.coveMat) sx.coveMat.emissiveIntensity = 1.0 * mult2 * (1 + 0.14 * (sx.bassLevel || 0));
      if (sx.wingIdleMat) sx.wingIdleMat.emissiveIntensity = 0.55 * mult2 * (1 + 0.10 * (sx.bassLevel || 0));
      if (sx.downlightMat) sx.downlightMat.emissiveIntensity = 1.8 * mult2;
      if (sx.projGlassMat) sx.projGlassMat.emissiveIntensity = 0.45 * mult2;
      const leb = sx.bassLevel || 0;
      const lpk = Math.max(0, sx.bassPulse || 0);
      const ledKick = 1 + 0.6 * lpk + 0.25 * leb;
      if (sx.stepLedMat) sx.stepLedMat.emissiveIntensity = 0.95 * (0.004 + 0.996 * mult3) * ledKick;
      if (sx.seatArmLedMat) sx.seatArmLedMat.emissiveIntensity = 0.50 * (0.004 + 0.996 * mult3) * ledKick;
    }
    const cov = sx.coveMat;
    if (cov && cov.emissive) cov.emissive.setRGB(1.0, 0.67 - 0.12 * (sx.bassLevel || 0), 0.32 - 0.20 * (sx.bassLevel || 0));

    const bleedMult = insideHall ? Math.max(0, 1 - Math.min(1, sx.dimCur / 0.75)) : 1;
    for (let i = 0; i < sx.hallBleedLights.length; i++) {
      sx.hallBleedLights[i].light.intensity = sx.hallBleedLights[i].base * bleedMult;
    }

    // Subtle screen bounce light for Cinema 2 dome without breaking theatre darkness
    if (sx.screenBounceLight) {
      let bass = bassLive;
      const nowSec = performance.now() * 0.001;
      if (!insideHall || !sx.isPlaying) {
        bass = 0;
      }

      if (insideHall && isCustomActive) {
        sx._targetBounceColor = sx._targetBounceColor || new THREE.Color();
        const bc = sx.customShow && sx.customShow.bounceColor ? sx.customShow.bounceColor : [1.0, 0.78, 0.48];
        sx._targetBounceColor.setRGB(bc[0], bc[1], bc[2]);
        sx.screenBounceLight.color.lerp(sx._targetBounceColor, 0.08);
        const cInt = ((sx.customShow && sx.customShow.bounceIntensity) || 0.24) + 0.08 * Math.sin(nowSec * 1.4);
        sx.screenBounceLight.intensity += (cInt - sx.screenBounceLight.intensity) * 0.08;
      } else if (insideHall && sx.isPlaying && sx.video && sx.video.readyState >= 2) {
        const nowMs = performance.now();
        if (!sx._lastBounceMs || nowMs - sx._lastBounceMs >= 260) {
          sx._lastBounceMs = nowMs;
          if (!sx._bounceCtx) {
            const bc = document.createElement('canvas');
            bc.width = 8;
            bc.height = 8;
            sx._bounceCanv = bc;
            sx._bounceCtx = bc.getContext('2d', { willReadFrequently: true });
          }
          try {
            sx._bounceCtx.drawImage(sx.video, 0, 0, 8, 8);
            const px = sx._bounceCtx.getImageData(0, 0, 8, 8).data;
            let rr = 0, gg = 0, bb = 0;
            for (let p = 0; p < px.length; p += 4) {
              rr += px[p];
              gg += px[p + 1];
              bb += px[p + 2];
            }
            const n = px.length / 4;
            rr = rr / (n * 255);
            gg = gg / (n * 255);
            bb = bb / (n * 255);
            const lum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
            sx._targetBounceColor = sx._targetBounceColor || new THREE.Color();
            sx._targetBounceColor.setRGB(Math.max(0.12, rr), Math.max(0.12, gg), Math.max(0.16, bb));
            sx._targetBounceInt = sx.isDomeScreen
              ? (0.08 + Math.min(0.38, lum * 0.42) + bass * 0.12)
              : (0.09 + Math.min(0.48, lum * 0.52) + bass * 0.14);
          } catch (_) {
            sx._targetBounceInt = 0.15;
          }
        }
        if (sx._targetBounceColor) sx.screenBounceLight.color.lerp(sx._targetBounceColor, 0.09);
        const tInt = (sx._targetBounceInt || 0.15) + bass * 0.10;
        sx.screenBounceLight.intensity += (tInt - sx.screenBounceLight.intensity) * 0.09;
      } else {
        sx.screenBounceLight.intensity += (0 - sx.screenBounceLight.intensity) * 0.08;
      }
    }
  }

  function jumpToCinema2Tier(tier) {
    const hall2 = cinemaHalls.find((h) => h.id === 2);
    if (!hall2 || !camera) return;
    if (seatedState.active) standUpFromSeat();
    const presets = {
      front: { lx: -14.80, lz: -23.25, y: 4.00, pitch: 0.16 },
      mid: { lx: -14.80, lz: -12.75, y: 12.40, pitch: 0.04 },
      vip: { lx: -14.80, lz: -1.65, y: 20.80, pitch: -0.09 }
    };
    const p = presets[tier] || presets.mid;
    const w = hallLocalToWorld(hall2, p.lx, p.lz);
    camera.position.set(w.x, p.y + cameraY, w.z);
    targetYaw = hall2.rotY;
    targetPitch = p.pitch;
    lastSeatBarKey = '';
  }

  let hallLightMix = 0; // 0 = mall, 1 = inside a cinema
  function updateCinemaScreenX() {
    ensureTheaterHudInfra();
    if (camera) {
      const inSeat = Boolean(seatedState.active && seatedState.seat);
      const inDomeSeat = Boolean(inSeat && seatedState.seat.hall === 2);
      const inHall1Seat = Boolean(inSeat && seatedState.seat.hall === 1);
      let targetFov = 65;
      if (inDomeSeat) {
        targetFov = seatFocusZoom ? 62 : 86;
      } else if (inHall1Seat) {
        targetFov = cinema1ViewMode === 1 ? 50 : (cinema1ViewMode === 2 ? 76 : 62);
      }
      if (Math.abs(camera.fov - targetFov) > 0.08) {
        camera.fov += (targetFov - camera.fov) * 0.12;
        camera.updateProjectionMatrix();
      }
    }

    const active = getActiveScheduledShow();
    const insideHall1 = Boolean(camera && camera.position.z < -76.2 && camera.position.x <= 6.0);
    const insideHall2 = Boolean(camera && camera.position.x > 6.2);

    updateSingleHallScreenX(cinemaScreenXState, insideHall1, active);
    updateSingleHallScreenX(cinema2ScreenXState, insideHall2, active);

    const activeSx = insideHall2 ? cinema2ScreenXState : (insideHall1 ? cinemaScreenXState : null);
    const curDim = activeSx ? activeSx.dimCur : 0;
    hallLightMix += ((activeSx ? 1 : 0) - hallLightMix) * 0.05;
    const mult1 = Math.max(0, 1 - Math.min(1, curDim / 0.35));
    const mult3 = Math.max(0, 1 - Math.min(1, curDim / 0.75));
    if (cinemaScreenXState.globalDir) cinemaScreenXState.globalDir.intensity = 0.85 * mult1 * (1 - 0.65 * hallLightMix);
    if (cinemaScreenXState.globalAmbient) cinemaScreenXState.globalAmbient.intensity = 0.003 + 0.717 * mult3 * (1 - 0.35 * hallLightMix);

    // Auto-hide HUD after 2.6s of inactivity while seated & watching movie
    if (stageElement) {
      const shouldHideHud = Boolean(seatedState.active && activeSx && activeSx.isPlaying && (performance.now() - lastHudActivityMs > 2600));
      stageElement.classList.toggle('is-theater-hud-hidden', shouldHideHud);
    }
  }

  function updateCinemaSeatPrompt() {
    if (!camera || !stageElement || cinemaSeats.length === 0) return;
    const bar = ensureCinemaSeatBar();
    if (!bar) return;

    const appendCinema2TierPills = (targetBar) => {
      [
        { id: 'front', label: 'Front A' },
        { id: 'mid', label: 'Mid H' },
        { id: 'vip', label: 'Top VIP' }
      ].forEach((t) => {
        const jb = document.createElement('button');
        jb.type = 'button';
        jb.textContent = t.label;
        jb.title = `Jump to ${t.label} view`;
        jb.style.cssText = 'padding:3px 7px;border-radius:999px;border:1px solid rgba(158,197,232,0.35);background:rgba(158,197,232,0.12);color:#cfe4ff;font-size:10px;font-weight:600;cursor:pointer;';
        jb.addEventListener('click', (e) => {
          e.stopPropagation();
          jumpToCinema2Tier(t.id);
        });
        targetBar.appendChild(jb);
      });
    };

    if (seatedState.active && seatedState.seat) {
      const key = `seatedOnly:${seatedState.seat.hall}:${seatedState.seat.label}`;
      if (lastSeatBarKey === key) return;
      lastSeatBarKey = key;
      bar.innerHTML = '';
      bar.style.display = 'flex';

      const standBtn = document.createElement('button');
      standBtn.type = 'button';
      standBtn.textContent = 'Stand Up';
      standBtn.style.cssText = 'padding:3px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);color:#fff;font-size:10px;font-weight:600;cursor:pointer;';
      standBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        standUpFromSeat();
      });
      bar.appendChild(standBtn);
      return;
    }

    const curHall = camera.position.x > 6.2 ? 2 : (camera.position.z < -76.0 ? 1 : 0);
    if (!curHall) {
      if (lastSeatBarKey !== 'hidden') {
        lastSeatBarKey = 'hidden';
        bar.style.display = 'none';
      }
      return;
    }

    // Find closest seat within 3.6m in the current hall (matching player's tier height)
    let nearest = null;
    let nearestDist = Infinity;
    const approxFloorY = camera.position.y - cameraY;
    for (let i = 0; i < cinemaSeats.length; i++) {
      const s = cinemaSeats[i];
      if (s.hall !== curHall || Math.abs(approxFloorY - s.floorY) > 1.35) continue;
      const d = Math.hypot(camera.position.x - s.x, camera.position.z - s.z);
      if (d < 3.6 && d < nearestDist) {
        nearestDist = d;
        nearest = s;
      }
    }

    if (!nearest) {
      if (curHall === 2) {
        const jumpKey = 'hall2:jumpOnly';
        if (lastSeatBarKey === jumpKey) return;
        lastSeatBarKey = jumpKey;
        bar.innerHTML = '';
        bar.style.display = 'flex';
        const jl = document.createElement('span');
        jl.textContent = 'Sphere View:';
        jl.style.cssText = 'color:rgba(255,255,255,0.72);font-size:10px;font-weight:600;letter-spacing:0.03em;';
        bar.appendChild(jl);
        appendCinema2TierPills(bar);
        return;
      }
      if (lastSeatBarKey !== 'hidden') {
        lastSeatBarKey = 'hidden';
        bar.style.display = 'none';
      }
      return;
    }

    // Gather nearby set of seats on the same row/block (up to 5 seats) using hall-local coordinates
    const nearbySet = cinemaSeats
      .filter((s) => s.hall === curHall && Math.abs(s.lz - nearest.lz) < 0.45 && Math.abs(s.lx - nearest.lx) < 3.4)
      .sort((a, b) => a.lx - b.lx)
      .slice(0, 5);

    const allowed = cinemaGateAccessState.allowedSeats || [];
    const testingOpen = allowed.length === 0 && cinemaGateAccessState.unlocked;
    const key = `near:${nearest.label}:${nearbySet.map((s) => s.label).join(',')}:allow:${allowed.join(',')}:${testingOpen}`;
    if (lastSeatBarKey === key) return;
    lastSeatBarKey = key;

    bar.innerHTML = '';
    bar.style.display = 'flex';

    const title = document.createElement('span');
    title.textContent = allowed.length ? `Seat (${allowed.join(', ')}):` : 'Sit:';
    title.style.cssText = 'color:rgba(255,255,255,0.72);font-size:10px;font-weight:600;letter-spacing:0.03em;';
    bar.appendChild(title);

    nearbySet.forEach((seat) => {
      const isAllowed = testingOpen || allowed.includes(seat.label);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = isAllowed ? seat.label : `🔒${seat.label}`;
      btn.disabled = !isAllowed;
      btn.title = isAllowed ? `Sit in your ticket seat ${seat.label}` : `Only your ticket seat (${allowed.join(', ') || 'None'}) can be used`;
      btn.style.cssText = [
        'padding:3px 7px',
        'border-radius:999px',
        isAllowed
          ? 'border:1px solid #f0c966;background:rgba(240,201,102,0.28);color:#ffe49e;cursor:pointer'
          : 'border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:rgba(255,255,255,0.34);cursor:not-allowed',
        'font-size:10px',
        'font-weight:600',
        'transition:transform 0.15s ease,background 0.15s ease'
      ].join(';');
      if (isAllowed) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          sitInSeat(seat);
        });
      }
      bar.appendChild(btn);
    });
    if (curHall === 2) appendCinema2TierPills(bar);
  }

  // =========================================================================
  // TICKET COUNTER IPAD BOOKING KIOSK & PERSISTENT CORNER TICKET BADGE
  // =========================================================================
  const ticketBookingState = {
    isOpen: false,
    step: 'timings', // 'timings' | 'seats' | 'payment'
    selectedTime: '1:00 PM',
    selectedSeats: [],
    paymentMethod: 'UPI / QR',
    confirmedTicket: (() => {
      try {
        const raw = localStorage.getItem('viev_confirmed_ticket');
        return raw ? JSON.parse(raw) : null;
      } catch (_) { return null; }
    })(),
    bookedSeatIds: new Set(['C4', 'C5', 'D6', 'D7', 'E5', 'V6'])
  };

  const TICKET_TIMINGS = [
    {
      time: '30 NOV · 10:00 PM',
      date: '2026-11-30',
      startMin: 22 * 60,
      hasShow: true,
      showName: 'DRISHYAM: THE CONCLUSION',
      format: 'SCREENX 270° · DOLBY ATMOS'
    }
  ];

  function getSeatTierInfo(seatId) {
    if (seatId.startsWith('V')) return { tier: 'VIP RECLINER', price: 850, color: '#f0c966' };
    const row = seatId[0];
    if (row === 'F' || row === 'G') return { tier: 'PLATINUM', price: 520, color: '#c4b5fd' };
    if (row === 'D' || row === 'E') return { tier: 'GOLD', price: 380, color: '#fbbf24' };
    return { tier: 'SILVER', price: 250, color: '#94a3b8' };
  }

  function ensureTicketPurchaseBar() {
    let bar = document.getElementById('ticket-purchase-bar');
    if (bar || !stageElement) return bar;
    bar = document.createElement('div');
    bar.id = 'ticket-purchase-bar';
    bar.style.cssText = [
      'position:absolute', 'left:50%', 'bottom:10px', 'transform:translateX(-50%)',
      'z-index:26', 'display:none', 'align-items:center', 'gap:6px',
      'padding:4px 11px', 'border-radius:999px',
      'background:rgba(16,14,15,0.86)', 'backdrop-filter:blur(10px)', '-webkit-backdrop-filter:blur(10px)',
      'border:1px solid rgba(232,196,104,0.52)', 'box-shadow:0 4px 16px rgba(0,0,0,0.45)',
      'pointer-events:auto', 'cursor:pointer'
    ].join(';');
    bar.innerHTML = '<span style="color:#f5d580;font-size:10.5px;font-weight:700;letter-spacing:0.04em;">🎫 Purchase Tickets</span>';
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      openTicketIpad();
    });
    stageElement.appendChild(bar);
    return bar;
  }

  function ensureCornerTicketBadge() {
    const existing = document.getElementById('corner-ticket-badge');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    return null;
  }

  function openCornerTicketModal() {
    const t = ticketBookingState.confirmedTicket;
    if (!t) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    let zoomOv = document.getElementById('ticket-zoom-overlay');
    if (!zoomOv) {
      const host = stageElement || document.body;
      zoomOv = document.createElement('div');
      zoomOv.id = 'ticket-zoom-overlay';
      zoomOv.style.cssText = [
        'position:absolute', 'inset:0', 'z-index:9999', 'display:none',
        'align-items:center', 'justify-content:center',
        'background:rgba(6,5,8,0.75)', 'backdrop-filter:blur(8px)', '-webkit-backdrop-filter:blur(8px)',
        'padding:16px', 'pointer-events:auto'
      ].join(';');
      zoomOv.addEventListener('click', (e) => {
        if (e.target === zoomOv) zoomOv.style.display = 'none';
      });
      host.appendChild(zoomOv);
    }
    const seatLabel = t.seats.join(', ');
    const isVip = t.seats.some(s => s.startsWith('V'));
    zoomOv.style.display = 'flex';
    zoomOv.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;max-width:94vw;">
        <div style="display:flex;align-items:stretch;background:linear-gradient(145deg,#f7f5f0,#e6e1d7);color:#141414;font-family:'Courier New',monospace;border-radius:10px;box-shadow:0 24px 60px rgba(0,0,0,0.75);overflow:hidden;border:1px solid rgba(0,0,0,0.12);">
          <div style="padding:20px 24px;border-right:2px dashed #8a867e;min-width:280px;">
            <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#333;">
              <span>VIEV .inc CINEMAS</span>
              <span>TICKET #20261127-0042</span>
            </div>
            <div style="font-family:Arial,sans-serif;font-size:26px;font-weight:900;color:#111;margin-top:8px;">${t.movie} <span style="font-size:15px;font-weight:600;color:#444;">(U/A)</span></div>
            <div style="font-size:12px;color:#444;margin-bottom:12px;">(∞) To Go. · 141 Min</div>
            <div style="font-family:Arial,sans-serif;font-size:17px;font-weight:800;color:#111;margin-bottom:8px;">HALL: 01 | SEAT: ${seatLabel}${isVip ? ' (VIP)' : ''}</div>
            <div style="font-size:12px;color:#222;line-height:1.5;">
              <div>DATE: FRI, NOV 27, 2026 &nbsp; TIME: ${t.time}</div>
              <div>ADMISSION: ₹${t.total} · BARCODE: TKT-09876</div>
            </div>
            <div style="margin-top:12px;height:28px;width:100%;background:repeating-linear-gradient(90deg,#111 0 3px,transparent 3px 5px,#111 5px 6px,transparent 6px 10px,#111 10px 13px,transparent 13px 16px);"></div>
          </div>
          <div style="padding:20px 16px;width:118px;display:flex;flex-direction:column;justify-content:space-between;background:rgba(0,0,0,0.03);">
            <div>
              <div style="font-size:11px;font-weight:700;color:#333;">VIEV .inc</div>
              <div style="font-family:Arial,sans-serif;font-size:14px;font-weight:900;color:#111;margin-top:6px;">${t.movie}</div>
              <div style="font-size:11px;color:#444;margin-top:6px;">NOV 27, 2026</div>
              <div style="font-size:11px;color:#444;">${t.time}</div>
              <div style="font-size:11px;font-weight:800;color:#111;margin-top:10px;">HALL 01</div>
              <div style="font-size:11px;font-weight:800;color:#111;">SEAT ${seatLabel}</div>
            </div>
            <div style="font-size:13px;font-weight:800;color:#111;">₹${t.total}</div>
          </div>
        </div>
        <button type="button" id="ticket-zoom-close" style="padding:9px 22px;border-radius:999px;border:1px solid rgba(242,207,116,0.55);background:rgba(18,15,18,0.9);color:#f2cf74;font-size:13px;font-weight:700;cursor:pointer;">✕ Close</button>
      </div>
    `;
    zoomOv.querySelector('#ticket-zoom-close')?.addEventListener('click', () => {
      zoomOv.style.display = 'none';
    });
  }

  function updateCornerTicketBadge() {
    ensureCornerTicketBadge();
  }

  function closeTicketIpad() {
    ticketBookingState.isOpen = false;
    const ov = document.getElementById('ticket-ipad-overlay');
    if (ov) ov.style.display = 'none';
  }

  function openTicketIpad() {
    if (document.pointerLockElement) document.exitPointerLock?.();
    const { totalMin, dateStr } = getVievClockParts();
    const nextSlot = TICKET_TIMINGS.find(s => !isSlotPast(s, dateStr, totalMin));
    if (nextSlot) ticketBookingState.selectedTime = nextSlot.time;
    ticketBookingState.isOpen = true;
    ticketBookingState.step = 'timings';
    ticketBookingState.selectedSeats = [];
    renderTicketIpad();
  }

  function renderTicketIpad() {
    let ov = document.getElementById('ticket-ipad-overlay');
    if (!ov) {
      const host = stageElement || document.body;
      ov = document.createElement('div');
      ov.id = 'ticket-ipad-overlay';
      ov.style.cssText = [
        'position:absolute', 'inset:0', 'z-index:9999', 'display:none',
        'align-items:center', 'justify-content:center',
        'background:rgba(6,5,8,0.72)', 'backdrop-filter:blur(8px)', '-webkit-backdrop-filter:blur(8px)',
        'padding:16px', 'pointer-events:auto'
      ].join(';');
      ov.addEventListener('click', (e) => {
        if (e.target === ov) closeTicketIpad();
      });
      host.appendChild(ov);
    }
    ov.style.display = 'flex';

    const { totalMin, dateStr } = getVievClockParts();
    const slot = TICKET_TIMINGS.find(s => s.time === ticketBookingState.selectedTime) || TICKET_TIMINGS[0] || { time: '--', startMin: 0, hasShow: false, showName: '' };
    const isSlotExpired = isSlotPast(slot, dateStr, totalMin);
    const totalAmount = ticketBookingState.selectedSeats.reduce((sum, sid) => sum + getSeatTierInfo(sid).price, 0);

    let bodyHtml = '';
    if (TICKET_TIMINGS.length === 0) {
      bodyHtml = `
        <div style="text-align:center;padding:56px 20px;background:rgba(255,255,255,0.03);border:1px dashed rgba(242,207,116,0.28);border-radius:18px;">
          <div style="font-size:32px;margin-bottom:10px;">🎬</div>
          <div style="font-size:18px;font-weight:800;color:#fff;">No Shows Scheduled Right Now</div>
          <div style="font-size:12.5px;color:rgba(255,255,255,0.62);margin-top:6px;">All shows are currently cleared. Please check back later for upcoming showtimes.</div>
        </div>
      `;
    } else if (ticketBookingState.step === 'timings') {
      const timingPills = TICKET_TIMINGS.map(s => {
        const active = s.time === ticketBookingState.selectedTime;
        const expired = isSlotPast(s, dateStr, totalMin);
        const crowd = SHOW_CROWD_PROFILES[s.time] || 28;
        const dot = expired ? '⚪' : (crowd >= 95 ? '🔴' : (crowd >= 55 ? '🟠' : '🟢'));
        const tag = expired ? '' : (crowd >= 95 ? ' · FULL' : (crowd >= 55 ? ' · FAST' : ''));
        return `<button type="button" data-time="${s.time}" style="flex:0 0 auto;padding:8px 14px;border-radius:999px;border:1px solid ${active ? '#f2cf74' : 'rgba(255,255,255,0.18)'};background:${active ? 'linear-gradient(135deg,#f2cf74,#c89d42)' : 'rgba(255,255,255,0.06)'};color:${active ? '#160e08' : '#fff'};opacity:${expired ? '0.42' : '1'};text-decoration:${expired ? 'line-through' : 'none'};font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;">${dot} ${s.time}${tag}</button>`;
      }).join('');

      const posterSrc = slot.showName.includes('DRISHYAM')
        ? 'assets/drishyam-poster.jpg'
        : (slot.showName === 'MANGAL RANG' ? 'assets/ramayana_logo.png' : 'assets/video/shop3_poster.jpg');
      const showDesc = slot.showName.includes('DRISHYAM')
        ? 'The thrilling finale · Vijay Salgaonkar returns in 270° panoramic ScreenX & Dolby Atmos.'
        : (slot.showName === 'MANGAL RANG'
          ? 'Divine orchestral epic from VIEV Exxclusive · Experience in 270° panoramic ScreenX & Dolby Atmos.'
          : 'High-energy live music video premiere · Experience in VIEV Luxe Hall 1 with Dolby Atmos sound.');
      const showContent = (slot.hasShow && !isSlotExpired)
        ? `
          <div style="display:flex;gap:20px;align-items:center;background:rgba(255,255,255,0.04);border:1px solid rgba(242,207,116,0.28);border-radius:18px;padding:16px;margin-top:16px;flex-wrap:wrap;">
            <img src="${posterSrc}" alt="${slot.showName}" style="width:136px;height:190px;object-fit:contain;background:#0a080c;padding:8px;border-radius:12px;border:1px solid rgba(242,207,116,0.35);flex-shrink:0;" />
            <div style="flex:1;min-width:220px;">
              <div style="display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(242,207,116,0.16);color:#f2cf74;font-size:10.5px;font-weight:700;letter-spacing:0.1em;">UPCOMING · ${slot.time}</div>
              <h2 style="margin:10px 0 4px;font-size:26px;color:#fff;letter-spacing:0.04em;">${slot.showName}</h2>
              <div style="font-size:12.5px;color:rgba(255,255,255,0.72);margin-bottom:10px;">${slot.format} · VIEV LUXE HALL 1</div>
              <div style="font-size:12px;color:rgba(255,255,255,0.62);line-height:1.5;margin-bottom:16px;">${showDesc}</div>
              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <button type="button" id="ipad-go-seats" style="padding:11px 22px;border-radius:12px;border:none;background:linear-gradient(135deg,#f2cf74,#c89d42);color:#160e08;font-size:13px;font-weight:800;cursor:pointer;letter-spacing:0.04em;">Select Seats →</button>
                <span style="font-size:11.5px;color:rgba(255,255,255,0.6);">From ₹250 · VIP ₹850</span>
              </div>
            </div>
          </div>`
        : `
          <div style="text-align:center;padding:54px 20px;margin-top:16px;background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.16);border-radius:18px;">
            <div style="font-size:28px;margin-bottom:8px;">🎬</div>
            <div style="font-size:16px;font-weight:700;color:#fff;">${isSlotExpired ? `Booking Closed · ${slot.time} Show Already Started` : `No Show Scheduled at ${slot.time}`}</div>
            <div style="font-size:12.5px;color:rgba(255,255,255,0.6);margin-top:6px;">${isSlotExpired ? `Current VIEV Time is ${getSiteTimeFormatted(false)} — please select an upcoming showtime.` : 'Please select another show timing above.'}</div>
          </div>`;

      bodyHtml = `
        <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;color:rgba(242,207,116,0.85);margin-bottom:8px;">SELECT SHOW TIMING</div>
        <div id="ipad-timing-strip" style="display:flex;gap:9px;overflow-x:auto;padding-bottom:8px;scrollbar-width:thin;">${timingPills}</div>
        ${showContent}
      `;
    } else if (ticketBookingState.step === 'seats') {
      const renderSeatBtn = (sid) => {
        const isBooked = ticketBookingState.bookedSeatIds.has(sid);
        const isSel = ticketBookingState.selectedSeats.includes(sid);
        const info = getSeatTierInfo(sid);
        const bg = isBooked ? 'rgba(255,255,255,0.08)' : (isSel ? '#f2cf74' : 'rgba(255,255,255,0.05)');
        const brd = isBooked ? 'rgba(255,255,255,0.12)' : (isSel ? '#ffe79e' : info.color);
        const clr = isBooked ? 'rgba(255,255,255,0.28)' : (isSel ? '#160e08' : '#fff');
        return `<button type="button" data-seat="${sid}" ${isBooked ? 'disabled' : ''} title="${sid} · ${info.tier} ₹${info.price}" style="width:28px;height:24px;border-radius:6px;border:1px solid ${brd};background:${bg};color:${clr};font-size:9px;font-weight:700;cursor:${isBooked ? 'not-allowed' : 'pointer'};padding:0;">${sid}</button>`;
      };

      const rowsHtml = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((rowChar) => {
        const info = getSeatTierInfo(rowChar + '1');
        const left4 = [1, 2, 3, 4].map(n => renderSeatBtn(rowChar + n)).join('');
        const mid5 = [5, 6, 7, 8, 9].map(n => renderSeatBtn(rowChar + n)).join('');
        const right3 = [10, 11, 12].map(n => renderSeatBtn(rowChar + n)).join('');
        return `
          <div style="display:flex;align-items:center;justify-content:center;gap:4px;margin-bottom:4px;">
            <span style="width:18px;font-size:10px;font-weight:700;color:${info.color};text-align:right;margin-right:4px;">${rowChar}</span>
            <div style="display:flex;gap:3px;">${left4}</div>
            <div style="width:14px;"></div>
            <div style="display:flex;gap:3px;">${mid5}</div>
            <div style="width:14px;"></div>
            <div style="display:flex;gap:3px;">${right3}</div>
          </div>`;
      }).join('');

      const vipHtml = Array.from({ length: 11 }, (_, i) => renderSeatBtn('V' + (i + 1))).join('');

      bodyHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" id="ipad-back-timings" style="padding:5px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.06);color:#fff;font-size:11.5px;cursor:pointer;">← Timings</button>
          <div style="font-size:12px;font-weight:700;color:#fff;">${slot.showName} · <span style="color:#f2cf74;">${ticketBookingState.selectedTime}</span></div>
          <div style="display:flex;gap:8px;font-size:10px;color:rgba(255,255,255,0.78);flex-wrap:wrap;">
            <span><b style="color:#94a3b8;">●</b> Silver ₹250</span>
            <span><b style="color:#fbbf24;">●</b> Gold ₹380</span>
            <span><b style="color:#c4b5fd;">●</b> Platinum ₹520</span>
            <span><b style="color:#f0c966;">●</b> VIP ₹850</span>
          </div>
        </div>
        <div style="text-align:center;margin:6px auto 10px;width:74%;height:8px;border-radius:999px;background:linear-gradient(90deg,transparent,#f2cf74,transparent);opacity:0.85;"></div>
        <div style="text-align:center;font-size:9.5px;letter-spacing:0.18em;color:rgba(255,255,255,0.55);margin-bottom:10px;">SCREEN · SCREENX 270°</div>
        <div style="overflow-x:auto;padding-bottom:6px;">
          ${rowsHtml}
          <div style="margin-top:8px;padding-top:7px;border-top:1px dashed rgba(242,207,116,0.28);display:flex;align-items:center;justify-content:center;gap:4px;">
            <span style="font-size:9.5px;font-weight:800;color:#f0c966;margin-right:6px;">VIP</span>
            <div style="display:flex;gap:4px;">${vipHtml}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.12);gap:10px;flex-wrap:wrap;">
          <div style="font-size:12px;color:#fff;">
            Seats: <strong style="color:#f2cf74;">${ticketBookingState.selectedSeats.length ? ticketBookingState.selectedSeats.join(', ') : 'None'}</strong>
            <span style="margin-left:10px;">Total: <strong style="color:#4ade80;">₹${totalAmount}</strong></span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" id="ipad-best-seat" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(242,207,116,0.5);background:rgba(242,207,116,0.14);color:#f2cf74;font-size:12px;font-weight:700;cursor:pointer;">✨ Best Seat</button>
            <button type="button" id="ipad-go-pay" ${ticketBookingState.selectedSeats.length === 0 ? 'disabled' : ''} style="padding:9px 20px;border-radius:10px;border:none;background:${ticketBookingState.selectedSeats.length ? 'linear-gradient(135deg,#f2cf74,#c89d42)' : 'rgba(255,255,255,0.12)'};color:${ticketBookingState.selectedSeats.length ? '#160e08' : 'rgba(255,255,255,0.4)'};font-size:12.5px;font-weight:800;cursor:${ticketBookingState.selectedSeats.length ? 'pointer' : 'not-allowed'};">Next → Payment</button>
          </div>
        </div>
      `;
    } else {
      const methods = ['UPI / QR', 'Credit / Debit Card', 'VIEV Wallet'].map((m) => {
        const act = ticketBookingState.paymentMethod === m;
        return `<button type="button" data-pay="${m}" style="flex:1;min-width:120px;padding:12px;border-radius:12px;border:1px solid ${act ? '#f2cf74' : 'rgba(255,255,255,0.16)'};background:${act ? 'rgba(242,207,116,0.16)' : 'rgba(255,255,255,0.04)'};color:${act ? '#f2cf74' : '#fff'};font-size:12px;font-weight:700;cursor:pointer;">${m}</button>`;
      }).join('');

      bodyHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <button type="button" id="ipad-back-seats" style="padding:5px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.06);color:#fff;font-size:11.5px;cursor:pointer;">← Change Seats</button>
          <span style="font-size:12px;font-weight:700;color:#f2cf74;">CHECKOUT &amp; PAYMENT</span>
        </div>
        <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(242,207,116,0.28);border-radius:16px;padding:16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#fff;margin-bottom:6px;">
            <span>${slot.showName}</span>
            <span style="color:#f2cf74;">${ticketBookingState.selectedTime}</span>
          </div>
          <div style="font-size:12px;color:rgba(255,255,255,0.72);margin-bottom:8px;">Hall: VIEV LUXE HALL 1 · ScreenX 270°</div>
          <div style="font-size:12.5px;color:#fff;">Selected Seats: <strong style="color:#f2cf74;">${ticketBookingState.selectedSeats.join(', ')}</strong></div>
          <div style="margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,0.16);display:flex;justify-content:space-between;font-size:15px;font-weight:800;">
            <span style="color:#fff;">Total Payable</span>
            <span style="color:#4ade80;">₹${totalAmount}</span>
          </div>
        </div>
        <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;color:rgba(242,207,116,0.85);margin-bottom:8px;">PAYMENT METHOD</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">${methods}</div>
        <button type="button" id="ipad-confirm-pay" style="width:100%;padding:13px;border-radius:12px;border:none;background:linear-gradient(135deg,#f2cf74,#c89d42);color:#160e08;font-size:14px;font-weight:800;cursor:pointer;letter-spacing:0.05em;">Confirm &amp; Pay ₹${totalAmount}</button>
      `;
    }

    ov.innerHTML = `
      <div style="width:min(820px,95vw);max-height:90vh;overflow-y:auto;background:#110f12;border-radius:28px;border:8px solid #26252a;box-shadow:0 24px 70px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(255,255,255,0.08);padding:14px 20px 20px;color:#fff;font-family:inherit;position:relative;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.1);">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="width:8px;height:8px;border-radius:50%;background:#3a3b42;display:inline-block;"></span>
            <span style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:#f2cf74;">VIEV BOX OFFICE · iPad · ${getSiteTimeFormatted(false)}</span>
          </div>
          <button type="button" id="ipad-close-btn" style="padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">✕ Close</button>
        </div>
        ${bodyHtml}
      </div>
    `;

    ov.querySelector('#ipad-close-btn')?.addEventListener('click', closeTicketIpad);
    ov.querySelectorAll('[data-time]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ticketBookingState.selectedTime = btn.getAttribute('data-time');
        renderTicketIpad();
      });
    });
    ov.querySelector('#ipad-go-seats')?.addEventListener('click', () => {
      ticketBookingState.step = 'seats';
      renderTicketIpad();
    });
    ov.querySelector('#ipad-back-timings')?.addEventListener('click', () => {
      ticketBookingState.step = 'timings';
      renderTicketIpad();
    });
    ov.querySelectorAll('[data-seat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-seat');
        const idx = ticketBookingState.selectedSeats.indexOf(sid);
        if (idx >= 0) ticketBookingState.selectedSeats.splice(idx, 1);
        else ticketBookingState.selectedSeats.push(sid);
        renderTicketIpad();
      });
    });
    ov.querySelector('#ipad-best-seat')?.addEventListener('click', () => {
      const preferred = ['D7', 'D6', 'E7', 'E6', 'F7', 'F6', 'V6', 'V5', 'C7', 'C6', 'G7', 'G6'];
      const pick = preferred.find(id => !ticketBookingState.bookedSeatIds.has(id)) ||
        (cinemaSeats.find(s => !ticketBookingState.bookedSeatIds.has(s.label))?.label);
      if (pick) {
        ticketBookingState.selectedSeats = [pick];
        renderTicketIpad();
      }
    });
    ov.querySelector('#ipad-go-pay')?.addEventListener('click', () => {
      if (ticketBookingState.selectedSeats.length > 0) {
        ticketBookingState.step = 'payment';
        renderTicketIpad();
      }
    });
    ov.querySelector('#ipad-back-seats')?.addEventListener('click', () => {
      ticketBookingState.step = 'seats';
      renderTicketIpad();
    });
    ov.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ticketBookingState.paymentMethod = btn.getAttribute('data-pay');
        renderTicketIpad();
      });
    });
    ov.querySelector('#ipad-confirm-pay')?.addEventListener('click', () => {
      ticketBookingState.selectedSeats.forEach(s => ticketBookingState.bookedSeatIds.add(s));
      ticketBookingState.confirmedTicket = {
        movie: slot.showName || 'MANGAL RANG',
        time: ticketBookingState.selectedTime,
        seats: [...ticketBookingState.selectedSeats],
        total: totalAmount
      };
      try { localStorage.setItem('viev_confirmed_ticket', JSON.stringify(ticketBookingState.confirmedTicket)); } catch (_) { }
      closeTicketIpad();
      updateCornerTicketBadge();
    });
  }

  const loungeSofaState = { seated: false, lastKey: '' };
  let seatWayfinderBeacon = null;

  function ensureLoungeSofaBar() {
    let bar = document.getElementById('lounge-sofa-bar');
    if (bar || !stageElement) return bar;
    bar = document.createElement('div');
    bar.id = 'lounge-sofa-bar';
    bar.style.cssText = [
      'position:absolute', 'left:50%', 'bottom:10px', 'transform:translateX(-50%)',
      'z-index:26', 'display:none', 'align-items:center', 'gap:6px',
      'padding:4px 11px', 'border-radius:999px',
      'background:rgba(16,14,15,0.86)', 'backdrop-filter:blur(10px)', '-webkit-backdrop-filter:blur(10px)',
      'border:1px solid rgba(232,196,104,0.52)', 'box-shadow:0 4px 16px rgba(0,0,0,0.45)',
      'pointer-events:auto', 'cursor:pointer'
    ].join(';');
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLoungeSofaSit();
    });
    stageElement.appendChild(bar);
    return bar;
  }

  function toggleLoungeSofaSit() {
    if (loungeSofaState.seated) {
      loungeSofaState.seated = false;
      if (camera) {
        camera.position.z = -74.0;
        camera.position.y = cameraY;
      }
    } else {
      loungeSofaState.seated = true;
    }
    loungeSofaState.lastKey = '';
  }

  function updateLoungeSofaPrompt() {
    const bar = ensureLoungeSofaBar();
    if (!bar || !camera) return;
    const nearSofa = !ticketBookingState.isOpen &&
      (loungeSofaState.seated || (camera.position.x >= -12.6 && camera.position.x <= -7.8 && camera.position.z >= -75.8 && camera.position.z <= -72.8));
    if (!nearSofa) {
      if (loungeSofaState.lastKey !== 'hidden') {
        loungeSofaState.lastKey = 'hidden';
        bar.style.display = 'none';
      }
      return;
    }
    const key = loungeSofaState.seated ? 'seated' : 'sit';
    if (loungeSofaState.lastKey === key) return;
    loungeSofaState.lastKey = key;
    bar.style.display = 'flex';
    bar.innerHTML = loungeSofaState.seated
      ? '<span style="color:#f5d580;font-size:10.5px;font-weight:700;">🛋️ Stand Up</span>'
      : '<span style="color:#f5d580;font-size:10.5px;font-weight:700;">🛋️ Sit on Sofa</span>';
  }

  function updateSeatWayfinderBeacon() {
    if (!scene || !camera) return;
    const allowed = cinemaGateAccessState.allowedSeats || [];
    const curHall = camera.position.x > 6.0 ? 2 : (camera.position.z < -76.2 ? 1 : 0);
    const showBeacon = curHall > 0 && !seatedState.active && allowed.length > 0;
    if (!showBeacon) {
      if (seatWayfinderBeacon) seatWayfinderBeacon.visible = false;
      return;
    }
    const targetSeat = cinemaSeats.find(s => s.hall === curHall && s.label === allowed[0]);
    if (!targetSeat) {
      if (seatWayfinderBeacon) seatWayfinderBeacon.visible = false;
      return;
    }
    if (!seatWayfinderBeacon) {
      const geo = new THREE.OctahedronGeometry(0.18, 0);
      const mat = new THREE.MeshBasicMaterial({ color: 0xf5d580 });
      seatWayfinderBeacon = new THREE.Mesh(geo, mat);
      scene.add(seatWayfinderBeacon);
    }
    seatWayfinderBeacon.visible = true;
    const bob = Math.sin(performance.now() * 0.004) * 0.14;
    seatWayfinderBeacon.position.set(targetSeat.x, targetSeat.floorY + 1.55 + bob, targetSeat.z);
    seatWayfinderBeacon.rotation.y += 0.035;
  }

  if (!window.__vievSpaceKeyShortcutBound) {
    window.__vievSpaceKeyShortcutBound = true;
    window.addEventListener('keydown', (e) => {
      if (!isRunning || (e.key !== 'e' && e.key !== 'E') || ticketBookingState.isOpen) return;
      const pBar = document.getElementById('ticket-purchase-bar');
      if (pBar && pBar.style.display !== 'none') {
        openTicketIpad();
        return;
      }
      const gBar = document.getElementById('cinema-gate-prompt');
      if (gBar && gBar.style.display !== 'none') {
        gBar.click();
        return;
      }
      const sBar = document.getElementById('lounge-sofa-bar');
      if (sBar && sBar.style.display !== 'none') {
        toggleLoungeSofaSit();
      }
    });
  }

  function updateTicketCounterPrompt() {
    const bar = ensureTicketPurchaseBar();
    if (!bar || !camera) return;
    const nearCounter = !ticketBookingState.isOpen &&
      camera.position.x >= -19.2 && camera.position.x <= -13.8 &&
      camera.position.z >= -75.2 && camera.position.z <= -66.8;
    bar.style.display = nearCounter ? 'flex' : 'none';
  }

  // =========================================================================
  // DYNAMIC UNLIMITED-CROWD NPC SYSTEM (MALL SHOPPERS & CINEMA GOERS)
  // =========================================================================
  const SHOW_CROWD_PROFILES = {
    '6:30 AM': 35,
    '12:30 PM': 45,
    '1:00 PM': 28,
    '1:30 PM': 95, // HOUSEFULL
    '2:00 PM': 10, // Low crowd
    '3:00 PM': 64, // High rush
    '3:30 PM': 95, // HOUSEFULL
    '4:00 PM': 12, // Low crowd
    '4:30 PM': 36, // Medium
    '5:00 PM': 60, // High rush
    '5:30 PM': 95, // HOUSEFULL
    '6:15 PM': 32, // Medium
    '7:00 PM': 95  // HOUSEFULL
  };

  function updateLeftRoomDoors() {
    if (!leftRoomDoorState.frontLeaf || !leftRoomDoorState.backLeaf || !camera) return;
    let dist = Math.hypot(camera.position.x - leftRoomDoorState.doorX, camera.position.z - leftRoomDoorState.doorZ);
    const rp = window.vievSpaceMultiplayer && typeof window.vievSpaceMultiplayer.getRemotePos === 'function'
      ? window.vievSpaceMultiplayer.getRemotePos()
      : null;
    if (rp) {
      dist = Math.min(dist, Math.hypot(rp.x - leftRoomDoorState.doorX, rp.z - leftRoomDoorState.doorZ));
    }
    leftRoomDoorState.targetProgress = dist < 5.8 ? 1 : 0;
    const diff = leftRoomDoorState.targetProgress - leftRoomDoorState.openProgress;
    if (Math.abs(diff) > 0.001) {
      leftRoomDoorState.openProgress += diff * 0.075;
      const angle = leftRoomDoorState.openProgress * (Math.PI * 0.48);
      leftRoomDoorState.frontLeaf.rotation.y = angle;
      leftRoomDoorState.backLeaf.rotation.y = -angle;
    }
  }

  window.__vievSpaceWorldBridge = {
    getScene: () => scene,
    getCamera: () => camera,
    getPoseState: () => {
      if (!camera) return { x: 0, y: cameraY, z: 3, yaw: 0, pitch: 0, seated: false, sofa: false, hall: 0, seatLabel: '', seatFloorY: 0, isVip: false };
      const hall = seatedState.active && seatedState.seat
        ? seatedState.seat.hall
        : (camera.position.x > 6.2 ? 2 : (camera.position.z < -76.2 ? 1 : 0));
      return {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
        yaw: currentYaw,
        pitch: currentPitch,
        seated: Boolean(seatedState.active && seatedState.seat),
        sofa: Boolean(loungeSofaState && loungeSofaState.seated),
        hall,
        seatLabel: seatedState.seat ? seatedState.seat.label : '',
        seatFloorY: seatedState.seat ? seatedState.seat.floorY : 0,
        isVip: Boolean(seatedState.seat && seatedState.seat.isVip)
      };
    },
    getCinemaState: (hallNum) => buildCinemaStateSnapshot(hallNum === 2 ? cinema2ScreenXState : cinemaScreenXState, 'sync'),
    applyCinemaSync: applyRemoteCinemaSyncToHall
  };

  /**
   * Render Loop
   */
  function animate() {
    if (!isRunning) return;

    currentYaw += (targetYaw - currentYaw) * 0.09;
    currentPitch += (targetPitch - currentPitch) * 0.09;

    const hall4DSx = (camera && camera.position.x > 6.2)
      ? cinema2ScreenXState
      : ((camera && camera.position.z < -76.2 && camera.position.x <= 6.0) ? cinemaScreenXState : null);
    const rumblePitch = (hall4DSx && hall4DSx.fourDV) ? (hall4DSx.fourDV.rumblePitch || 0) : 0;
    const rumbleY = (hall4DSx && hall4DSx.fourDV) ? (hall4DSx.fourDV.rumbleY || 0) : 0;

    camera.rotation.set(currentPitch + rumblePitch, currentYaw, 0, 'YXZ');

    updatePlayerMovement();
    if (window.vievSpaceMultiplayer && typeof window.vievSpaceMultiplayer.updateFrame === 'function') {
      window.vievSpaceMultiplayer.updateFrame();
    }

    updateShopLedButtonUI();
    updateAllShopLightingFades();
    renderFirstShopLedScreen(false);
    updateCorridorLedProximityAudio();
    updateCinemaDoors();
    updateLeftRoomDoors();
    updateCinemaScreenX();
    updateCinemaSeatPrompt();
    updateTicketCounterPrompt();
    updateLoungeSofaPrompt();
    updateCinemaGatePrompt();
    updateSeatWayfinderBeacon();
    updateCornerTicketBadge();
    updateSiteClockTexture(false);

    const baseCamY = camera ? camera.position.y : 0;
    if (rumbleY !== 0 && camera) camera.position.y = baseCamY + rumbleY;
    renderer.render(scene, camera);
    if (rumbleY !== 0 && camera) camera.position.y = baseCamY;
    animFrameId = requestAnimationFrame(animate);
  }

  function start() {
    if (isRunning) return;
    isRunning = true;
    if (corridorVideoState.video) {
      corridorVideoState.video.play().catch(() => { });
    }
    onWindowResize();
    animFrameId = requestAnimationFrame(animate);
  }

  function stop() {
    isRunning = false;
    if (corridorVideoState.video) {
      corridorVideoState.video.pause();
    }
    if (shop2VideoState.video) {
      shop2VideoState.video.pause();
    }
    if (shop3VideoState.video) {
      shop3VideoState.video.pause();
    }
    [0, 1, 2].forEach(idx => pauseShopLed(idx));
    updateShopLedButtonUI();
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  /**
   * Open Dedicated Fullscreen SPACE Overlay
   */
  function openSpace() {
    container = document.getElementById('subpage-space');
    if (!container) return;

    container.style.display = 'block';
    document.body.classList.add('has-space-active');
    document.documentElement.classList.add('has-space-active');

    if (screen.orientation && screen.orientation.lock) {
      try {
        screen.orientation.lock('landscape').catch(() => { });
      } catch (_) { }
    }

    if (renderer) {
      start();
      if (window.vievSpaceMultiplayer && typeof window.vievSpaceMultiplayer.onOpenSpace === 'function') {
        window.vievSpaceMultiplayer.onOpenSpace();
      }
      setTimeout(onWindowResize, 50);
      return;
    }

    // Paint the SPACE overlay IMMEDIATELY on click, then build & render right after first paint
    let loader = document.getElementById('space-instant-loader');
    const stageEl = document.getElementById('space-landscape-stage');
    if (!loader && stageEl) {
      loader = document.createElement('div');
      loader.id = 'space-instant-loader';
      loader.style.cssText = 'position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0c0e14;color:#f2cf74;font-family:inherit;pointer-events:none;transition:opacity 0.2s ease;';
      loader.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#f2cf74" stroke-width="2.4" stroke-linecap="round"><path d="M12 2a10 10 0 1 0 10 10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.7s" repeatCount="indefinite"/></path></svg><span style="font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">Entering VIEV Space</span>';
      stageEl.appendChild(loader);
    } else if (loader) {
      loader.style.opacity = '1';
      loader.style.display = 'flex';
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!document.body.classList.contains('has-space-active')) return;
        initEngine();
        if (window.vievSpaceMultiplayer && typeof window.vievSpaceMultiplayer.onOpenSpace === 'function') {
          window.vievSpaceMultiplayer.onOpenSpace();
        }
        if (loader) {
          loader.style.opacity = '0';
          setTimeout(() => { if (loader) loader.style.display = 'none'; }, 220);
        }
        setTimeout(onWindowResize, 50);
        setTimeout(onWindowResize, 200);
      });
    });
  }

  /**
   * Close Dedicated SPACE Overlay & Return to Settings
   */
  function closeSpace() {
    if (window.vievSpaceMultiplayer && typeof window.vievSpaceMultiplayer.onCloseSpace === 'function') {
      window.vievSpaceMultiplayer.onCloseSpace();
    }
    [cinemaScreenXState, cinema2ScreenXState].forEach((sx) => {
      if (sx.video && sx.isPlaying) {
        sx.video.pause();
        sx.isPlaying = false;
      }
    });
    if (container) container.style.display = 'none';
    document.body.classList.remove('has-space-active');
    document.documentElement.classList.remove('has-space-active');

    stop();

    if (screen.orientation && screen.orientation.unlock) {
      try {
        screen.orientation.unlock();
      } catch (_) { }
    }

    if (typeof window.setFloatingNavVisible === 'function') {
      window.setFloatingNavVisible(true);
    }
  }

  // Settings UI: SPACE Screen Look Sensitivity Slider
  function initSpaceSensitivityControl() {
    const slider = document.getElementById('space-sensitivity-slider');
    const valEl = document.getElementById('space-sensitivity-val');
    if (!slider || !valEl) return;

    slider.value = String(lookSensitivity.toFixed(1));
    valEl.textContent = lookSensitivity.toFixed(1) + 'x';

    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value);
      if (isFinite(v)) {
        lookSensitivity = Math.min(3.0, Math.max(0.5, v));
        valEl.textContent = lookSensitivity.toFixed(1) + 'x';
        try {
          localStorage.setItem(SENSITIVITY_STORAGE_KEY, String(lookSensitivity));
        } catch (_) { }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSpaceSensitivityControl);
  } else {
    initSpaceSensitivityControl();
  }

  // Public API
  window.vievSpaceWorld = {
    open: openSpace,
    close: closeSpace,
    init: initEngine,
    start: start,
    stop: stop
  };

})();
