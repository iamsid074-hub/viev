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
  const WALK_SPEED = isMobileDevice ? 0.155 : 0.115; // Responsive walking speed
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
    z: -72.0,
    x: 6.0,
    openProgress: 0,
    leftDoor: null,
    rightDoor: null
  };
  const sphereDomeState = {
    centerX: 24.0,
    centerY: 5.60,
    centerZ: -72.3,
    radius: 44.0,
    floorY: -5.40,
    video: null,
    tex: null,
    screenMesh: null,
    idleMat: null,
    videoMat: null,
    isPlaying: false,
    dimCur: 0,
    lights: [],
    particles: null,
    particleVel: null,
    analyser: null,
    freqData: null,
    audioCtx: null,
    audioSrc: null,
    panner: null
  };
  const cinemaSeatColliders = [];
  const cinemaSeats = [];
  const seatedState = { active: false, seat: null };
  let lastSeatBarKey = '';
  const cinemaScreenXState = {
    video: null,
    tex: null,
    mainMesh: null,
    leftWing: null,
    rightWing: null,
    idleMat: null,
    videoMainMat: null,
    videoWingMat: null,
    isPlaying: false,
    bumperActive: false,
    bumperStartMs: 0,
    adIndex: -1,
    adsDone: false,
    featureSrc: 'song/cinema_feature.mp4',
    inIntermission: false,
    intermissionDone: false,
    intermissionStartMs: 0,
    screenXEnabled: true,
    dimCur: 0,
    lights: [],
    hallBleedLights: [],
    coveMat: null,
    downlightMat: null,
    globalAmbient: null,
    globalDir: null,
    ceilBounceLight: null,
    floorBounceLight: null,
    reflectCtx: null,
    reflectFrame: 0,
    bounceColor: new THREE.Color(0x8899bb),
    ambilightMat: null,
    ambilightTex: null,
    ambilightCtx: null,
    ambilightZones: {
      top: new THREE.Color(0x000000),
      bottom: new THREE.Color(0x000000),
      left: new THREE.Color(0x000000),
      right: new THREE.Color(0x000000)
    },
    ambilightLights: null
  };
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
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Deep polished obsidian/charcoal base
    ctx.fillStyle = '#0a0c12';
    ctx.fillRect(0, 0, 1024, 1024);

    const imgData = ctx.getImageData(0, 0, 1024, 1024);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 12;
      data[i] = Math.min(255, Math.max(0, data[i] + n + 3));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n + 3));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n + 5));
    }
    ctx.putImageData(imgData, 0, 0);

    // Warm champagne-gold marble veins
    ctx.save();
    ctx.strokeStyle = 'rgba(230, 195, 120, 0.32)';
    ctx.lineWidth = 3.5;
    ctx.filter = 'blur(1.5px)';
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.bezierCurveTo(280, 120, 580, 420, 1024, 340);
    ctx.moveTo(80, 820);
    ctx.bezierCurveTo(420, 580, 720, 920, 1024, 720);
    ctx.stroke();

    // Secondary delicate white crystalline veins
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(120, 0);
    ctx.bezierCurveTo(260, 380, 440, 280, 640, 1024);
    ctx.stroke();
    ctx.restore();

    // Precision architectural floor tile grid lines (Champagne gold inlay)
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.48)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 0, 1024, 1024);
    ctx.strokeRect(0, 0, 512, 512);
    ctx.strokeRect(512, 0, 512, 512);
    ctx.strokeRect(0, 512, 512, 512);
    ctx.strokeRect(512, 512, 512, 512);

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
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Luminous off-white base
    const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
    grad.addColorStop(0, '#f2f4f8');
    grad.addColorStop(0.5, '#f8f9fb');
    grad.addColorStop(1, '#edf0f5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Natural stone grain
    const imgData = ctx.getImageData(0, 0, 1024, 1024);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 8;
      data[i] = Math.min(255, Math.max(0, data[i] + n));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
    }
    ctx.putImageData(imgData, 0, 0);

    // Soft grey & gold Calacatta veining
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 130, 145, 0.22)';
    ctx.lineWidth = 4;
    ctx.filter = 'blur(2.5px)';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.bezierCurveTo(320, 200, 650, 600, 1024, 500);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.18)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(200, 0);
    ctx.bezierCurveTo(400, 450, 700, 350, 900, 1024);
    ctx.stroke();
    ctx.restore();

    // Subtle large marble slab division seams
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, 1024, 1024);
    ctx.strokeRect(0, 0, 512, 512);
    ctx.strokeRect(512, 512, 512, 512);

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
    canvas.width = 4096;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Warm Luxury Cream Limestone Wall
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
    bgGrad.addColorStop(0, '#e8dcc6');
    bgGrad.addColorStop(0.12, '#f3e9d6');
    bgGrad.addColorStop(0.88, '#f3e9d6');
    bgGrad.addColorStop(1, '#e2d4ba');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 4096, 512);

    // Subtle natural plaster/stone grain
    const imgData = ctx.getImageData(0, 0, 4096, 512);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 6;
      data[i] = Math.min(255, Math.max(0, data[i] + n));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
    }
    ctx.putImageData(imgData, 0, 0);

    // Architectural vertical fluting slat lines across entire promenade
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.035)';
    ctx.lineWidth = 2;
    for (let x = 32; x < 4096; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x, 498);
      ctx.stroke();
    }

    // Architectural gallery panel vertical primary divider seams
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 3;
    for (let x = 1024; x < 4096; x += 1024) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    // Top and bottom architectural reveal cove trim
    ctx.fillStyle = 'rgba(255, 235, 180, 0.45)';
    ctx.fillRect(0, 0, 4096, 10);
    ctx.fillStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.fillRect(0, 502, 4096, 10);

    // SOLID JET-BLACK ULTRA-BOLD TYPOGRAPHY: ONE CONTINUOUS HORIZONTAL LINE AT NATURAL EYE LEVEL
    // Starts with "WE" on the left, running continuously to "OTHER" on the right
    ctx.font = '900 80px -apple-system, BlinkMacSystemFont, "Montserrat", "Cinzel", "Arial Black", "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const words = [
      { text: 'W E', x: 380 },
      { text: 'W I L L', x: 980 },
      { text: 'D E F I N E T L Y', x: 1880 },
      { text: 'G E T', x: 2700 },
      { text: 'E A C H', x: 3340 },
      { text: 'O T H E R', x: 3850 }
    ];

    const eyeLevelY = 350; // Natural human eye height (~2.0m from floor, not high up on ceiling)

    words.forEach(w => {
      // Subtle ambient contact shadow for clean architectural depth
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 2;

      // Heavy architectural solid jet black fill + matching stroke for maximum boldness
      ctx.fillStyle = '#050608';
      ctx.strokeStyle = '#050608';
      ctx.lineWidth = 5;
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
    // Split Right Wall cleanly around Gate 2 doorway (z = -73.3 to -70.7, y = 0..3.55)
    const addRightWallPanel = (zMin, zMax, yMin, yMax) => {
      const w = zMax - zMin;
      const h = yMax - yMin;
      const geo = new THREE.PlaneGeometry(w, h);
      geo.rotateY(-Math.PI / 2);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        const v = uv.getY(i);
        const worldZ = zMax - u * w;
        const uWall = (8 - worldZ) / MALL_LENGTH;
        const vWall = (yMin + v * h) / MALL_HEIGHT;
        uv.setXY(i, uWall, vWall);
      }
      uv.needsUpdate = true;
      const mesh = new THREE.Mesh(geo, rightWallMat);
      mesh.position.set(halfW, (yMin + yMax) / 2, (zMin + zMax) / 2);
      scene.add(mesh);
    };
    addRightWallPanel(-70.7, 8.0, 0, MALL_HEIGHT);
    addRightWallPanel(-76.0, -73.3, 0, MALL_HEIGHT);
    addRightWallPanel(-73.3, -70.7, 3.55, MALL_HEIGHT);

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
    rightLampZList.forEach(lz => {
      const sconceBody = new THREE.Mesh(sconceBodyGeo, corniceHousingMat);
      sconceBody.position.set(halfW - 0.055, MALL_HEIGHT - 0.24, lz);
      scene.add(sconceBody);

      // Glowing yellow lamp tube placed below & in front of the bracket so it visibly glows yellow
      const sconceGlow = new THREE.Mesh(sconceGlowGeo, yellowLampGlowMat);
      sconceGlow.position.set(halfW - 0.075, MALL_HEIGHT - 0.29, lz);
      scene.add(sconceGlow);

      // Warm yellow ambient wash onto the upper right cream wall & ceiling corner
      const yellowWash = new THREE.PointLight(0xffc93c, 0.58, 11, 2.0);
      yellowWash.position.set(halfW - 0.45, MALL_HEIGHT - 0.42, lz);
      scene.add(yellowWash);
    });

    // 4.2. Real Wall-Mounted OLED LED TV Panels on Right Wall Opposite Every Shop (Looping Video + Proximity Low Audio)
    if (!corridorVideoState.video) {
      const vid = document.createElement('video');
      vid.src = 'assets/video/corridor_led.mp4';
      vid.loop = true;
      vid.muted = true; // start muted so browser autoplay always succeeds, then unmute on interaction
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.preload = 'auto';
      vid.volume = 0;

      const vTex = new THREE.VideoTexture(vid);
      vTex.encoding = THREE.sRGBEncoding;
      vTex.minFilter = THREE.LinearFilter;
      vTex.magFilter = THREE.LinearFilter;

      corridorVideoState.video = vid;
      corridorVideoState.tex = vTex;
      corridorVideoState.tvX = halfW - 0.088;

      const unlockCorridorAudio = () => {
        if (corridorVideoState.unlocked) return;
        corridorVideoState.unlocked = true;
        vid.muted = false;
        vid.play().catch(() => { });
      };
      window.addEventListener('pointerdown', unlockCorridorAudio, { once: true, passive: true });
      window.addEventListener('keydown', unlockCorridorAudio, { once: true, passive: true });

      // Attempt immediate unmuted play since openSpace() is triggered by user click
      vid.play().then(() => {
        vid.muted = false;
        corridorVideoState.unlocked = true;
      }).catch(() => {
        vid.muted = true;
        vid.play().catch(() => { });
      });
    }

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
      map: corridorVideoState.tex,
      emissiveMap: corridorVideoState.tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.92,
      roughness: 0.08,
      metalness: 0.15,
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

      // 4. Glossy OLED Video Panel (3.1cm clear of backing chassis so it never blinks from afar on mobile)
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

    // Brushed Brass Architectural Door Frame Architrave
    const frameThick = 0.12;
    const frameDepth = woodWallDepth + 0.06;
    const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(frameThick, doorOpenH, frameDepth), doorBrassTrimMat);
    leftFrame.position.set(doorCenterX - doorOpenW / 2 + frameThick / 2, doorOpenH / 2, zEndWall);
    scene.add(leftFrame);

    const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(frameThick, doorOpenH, frameDepth), doorBrassTrimMat);
    rightFrame.position.set(doorCenterX + doorOpenW / 2 - frameThick / 2, doorOpenH / 2, zEndWall);
    scene.add(rightFrame);

    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(doorOpenW, frameThick, frameDepth), doorBrassTrimMat);
    topFrame.position.set(doorCenterX, doorOpenH - frameThick / 2, zEndWall);
    scene.add(topFrame);

    // Premium Automatic Single Door (Hinged at Left Jamb, swinging smoothly inward into Stair Corridor)
    const leafW = doorOpenW - frameThick * 2 - 0.02; // ~2.14m wide single door leaf
    const leafH = doorOpenH - frameThick - 0.02;
    const leafThick = 0.10;
    const cinemaHandleGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.55, 16);

    const singleCinemaDoorGroup = new THREE.Group();
    singleCinemaDoorGroup.position.set(doorCenterX - doorOpenW / 2 + frameThick, 0, zEndWall);
    const singleLeafMesh = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, leafThick), doorLeafMat);
    singleLeafMesh.position.set(leafW / 2, leafH / 2 + 0.01, 0);
    singleCinemaDoorGroup.add(singleLeafMesh);
    // Front & back vertical brass pull handles on the latch side
    const sHandleF = new THREE.Mesh(cinemaHandleGeo, doorBrassTrimMat);
    sHandleF.position.set(leafW - 0.22, 1.45, leafThick / 2 + 0.045);
    singleCinemaDoorGroup.add(sHandleF);
    const sHandleB = new THREE.Mesh(cinemaHandleGeo, doorBrassTrimMat);
    sHandleB.position.set(leafW - 0.22, 1.45, -(leafThick / 2 + 0.045));
    singleCinemaDoorGroup.add(sHandleB);
    scene.add(singleCinemaDoorGroup);

    cinemaDoorState.doorGroup = singleCinemaDoorGroup;
    cinemaDoorState.doorX = doorCenterX;

    // Real 3D Wall-Mounted Commercial OLED LED Display protruding from Left Wood Wall beside Gate 1
    const schedWallZ = zEndWall + woodWallDepth / 2;
    const ledChassisMat = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.26, metalness: 0.82 });
    const ledMountArm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.72, 0.10), ledChassisMat);
    ledMountArm.position.set(-3.2, 3.05, schedWallZ + 0.05);
    scene.add(ledMountArm);

    const schedLedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.52, 2.94, 0.11),
      ledChassisMat
    );
    schedLedFrame.position.set(-3.2, 3.05, schedWallZ + 0.145);
    scene.add(schedLedFrame);

    const schedCanv = document.createElement('canvas');
    schedCanv.width = 1024;
    schedCanv.height = 660;
    const schedCtx = schedCanv.getContext('2d');
    const schedTex = new THREE.CanvasTexture(schedCanv);
    schedTex.colorSpace = THREE.SRGBColorSpace;
    const schedScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.36, 2.78),
      new THREE.MeshStandardMaterial({
        map: schedTex,
        emissiveMap: schedTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.92,
        roughness: 0.14,
        metalness: 0.08
      })
    );
    schedScreen.position.set(-3.2, 3.05, schedWallZ + 0.205);
    scene.add(schedScreen);

    const schedBackGlow = new THREE.PointLight(0x88b8ff, 0.35, 5.5, 2.0);
    schedBackGlow.position.set(-3.2, 3.05, schedWallZ + 0.10);
    scene.add(schedBackGlow);

    siteTimeEngine.schedCtx = schedCtx;
    siteTimeEngine.schedTex = schedTex;

    // Architectural "GATE 1" Plaque above Cinema Gate 1 (matching TICKET LOUNGE espresso-gold style)
    const gateSignCanv = document.createElement('canvas');
    gateSignCanv.width = 512;
    gateSignCanv.height = 128;
    const gsCtx = gateSignCanv.getContext('2d');
    gsCtx.fillStyle = '#140c08';
    gsCtx.fillRect(0, 0, 512, 128);
    gsCtx.strokeStyle = '#d4af37';
    gsCtx.lineWidth = 4;
    gsCtx.strokeRect(8, 8, 496, 112);
    gsCtx.fillStyle = '#f2cf74';
    gsCtx.font = '600 48px "Cinzel", Georgia, serif';
    gsCtx.textAlign = 'center';
    gsCtx.textBaseline = 'middle';
    gsCtx.fillText('GATE 1', 256, 66);
    const gateSignTex = new THREE.CanvasTexture(gateSignCanv);
    gateSignTex.colorSpace = THREE.SRGBColorSpace;
    const gateSignMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.55),
      new THREE.MeshStandardMaterial({ map: gateSignTex, emissiveMap: gateSignTex, emissive: new THREE.Color(0xffe08a), emissiveIntensity: 0.35, roughness: 0.35 })
    );
    gateSignMesh.position.set(doorCenterX, doorOpenH + 0.54, zEndWall + woodWallDepth / 2 + 0.04);
    scene.add(gateSignMesh);

    // Architectural "GATE 2" Sliding Doors + Futuristic VIEV SPHERE 4DX Dome Hall (x > +6.0m, z = -72.0m)
    gate2State.x = halfW;
    {
      const g2Z = gate2State.z;
      const g2W = 2.6;
      const g2H = 3.55;
      const g2LeafTex = createPremiumDoorLeafTexture();
      const g2LeafMat = new THREE.MeshStandardMaterial({ map: g2LeafTex, roughness: 0.44, metalness: 0.14 });

      // Brushed brass perimeter frame around real doorway cutout
      const g2TopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, g2W + 0.24), doorBrassTrimMat);
      g2TopTrim.position.set(halfW - 0.04, g2H + 0.05, g2Z);
      scene.add(g2TopTrim);
      [-g2W / 2 - 0.06, g2W / 2 + 0.06].forEach((dz) => {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.22, g2H, 0.12), doorBrassTrimMat);
        jamb.position.set(halfW - 0.04, g2H / 2, g2Z + dz);
        scene.add(jamb);
      });

      // Sliding Double Doors (slide along Z when approaching Gate 2)
      const makeGate2Leaf = (dz, handleOffset) => {
        const grp = new THREE.Group();
        grp.position.set(halfW - 0.05, 0, g2Z + dz);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, g2H - 0.04, g2W / 2 - 0.02), g2LeafMat);
        leaf.position.set(0, (g2H - 0.04) / 2, 0);
        grp.add(leaf);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 14), doorBrassTrimMat);
        handle.position.set(-0.05, 1.35, handleOffset);
        grp.add(handle);
        scene.add(grp);
        return grp;
      };
      gate2State.leftDoor = makeGate2Leaf(-g2W / 4, 0.48);
      gate2State.rightDoor = makeGate2Leaf(g2W / 4, -0.48);

      // Illuminated "GATE 2 · SPHERE 4DX" Plaque above doors
      const g2Canv = document.createElement('canvas');
      g2Canv.width = 512;
      g2Canv.height = 128;
      const g2Ctx = g2Canv.getContext('2d');
      g2Ctx.fillStyle = '#140c08';
      g2Ctx.fillRect(0, 0, 512, 128);
      g2Ctx.strokeStyle = '#d4af37';
      g2Ctx.lineWidth = 4;
      g2Ctx.strokeRect(8, 8, 496, 112);
      g2Ctx.fillStyle = '#f2cf74';
      g2Ctx.font = '600 44px "Cinzel", Georgia, serif';
      g2Ctx.textAlign = 'center';
      g2Ctx.textBaseline = 'middle';
      g2Ctx.fillText('GATE 2 · SPHERE 4DX', 256, 66);
      const g2SignTex = new THREE.CanvasTexture(g2Canv);
      g2SignTex.colorSpace = THREE.SRGBColorSpace;
      const g2SignMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 0.55),
        new THREE.MeshStandardMaterial({ map: g2SignTex, emissiveMap: g2SignTex, emissive: new THREE.Color(0xffe08a), emissiveIntensity: 0.35, roughness: 0.35 })
      );
      g2SignMesh.rotation.y = -Math.PI / 2;
      g2SignMesh.position.set(halfW - 0.14, g2H + 0.50, g2Z);
      scene.add(g2SignMesh);

      // Closed Multi-Turn Tunnel: Small Lane (+X: 6.0->13.4, z=-72) -> Right Turn (+Z: -73.4->-60.6, x=12.0) -> Left Turn + Down Stairs (+X: 10.6->19.6, z=-62.0) -> Large Spherical Room
      const tWallMat = new THREE.MeshStandardMaterial({ color: 0x0b0d14, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide });
      const tFloorMat = new THREE.MeshStandardMaterial({ color: 0x10131c, roughness: 0.42, metalness: 0.40 });
      const cyanNeonMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: new THREE.Color(0x0ea5e9),
        emissiveIntensity: 1.35,
        roughness: 0.2
      });
      const stepGoldMat = new THREE.MeshStandardMaterial({
        color: 0xf2cf74,
        emissive: new THREE.Color(0xd99b26),
        emissiveIntensity: 0.85,
        roughness: 0.25
      });

      const addClosedTunnelBox = (x1, x2, z1, z2, yBot, yTop, walls) => {
        const w = x2 - x1;
        const l = z2 - z1;
        const cx = (x1 + x2) / 2;
        const cz = (z1 + z2) / 2;
        const h = yTop - yBot;
        const cy = (yBot + yTop) / 2;
        if (walls.floor) {
          const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, l), tFloorMat);
          fl.rotation.x = -Math.PI / 2;
          fl.position.set(cx, yBot + 0.002, cz);
          scene.add(fl);
        }
        const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, l), tWallMat);
        ceil.rotation.x = Math.PI / 2;
        ceil.position.set(cx, yTop, cz);
        scene.add(ceil);
        if (walls.leftZ) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tWallMat);
          m.position.set(cx, cy, z1);
          scene.add(m);
        }
        if (walls.rightZ) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tWallMat);
          m.position.set(cx, cy, z2);
          scene.add(m);
        }
        if (walls.backX) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), tWallMat);
          m.rotation.y = Math.PI / 2;
          m.position.set(x1, cy, cz);
          scene.add(m);
        }
        if (walls.frontX) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), tWallMat);
          m.rotation.y = Math.PI / 2;
          m.position.set(x2, cy, cz);
          scene.add(m);
        }
      };

      // Segment 1: Small Lane (+X from 6.0 to 13.4, z = -73.4 to -70.6)
      addClosedTunnelBox(6.0, 10.6, -73.4, -70.6, 0, 3.6, { floor: true, leftZ: true, rightZ: true });
      // Corner 1 (x = 10.6..13.4, z = -73.4..-70.6) -> open at -X (in) and +Z (right turn)
      addClosedTunnelBox(10.6, 13.4, -73.4, -70.6, 0, 3.6, { floor: true, leftZ: true, frontX: true });
      // Segment 2: Right Turn (+Z from -70.6 to -63.4, x = 10.6 to 13.4)
      addClosedTunnelBox(10.6, 13.4, -70.6, -63.4, 0, 3.6, { floor: true, backX: true, frontX: true });
      // Corner 2 (x = 10.6..13.4, z = -63.4..-60.6) -> open at -Z (in) and +X (left turn)
      addClosedTunnelBox(10.6, 13.4, -63.4, -60.6, 0, 3.6, { floor: true, backX: true, rightZ: true });
      // Segment 3: Top Entry Landing (x = 13.4..18.5, y = 0.0) -> 18 Down-Stairs (x = 18.5..38.5, y = 0 -> -5.40)
      addClosedTunnelBox(13.4, 15.0, -63.4, -60.6, 0, 3.6, { floor: true, leftZ: true, rightZ: true });

      // 18 Down-Stairs Steps from x = 18.5 (y = 0.0) down to x = 38.5 (y = -5.40) at z = -62.0
      const stCount = 18;
      const stW = (38.5 - 18.5) / stCount;
      const stDrop = 5.40 / stCount;
      for (let i = 0; i < stCount; i++) {
        const sx = 18.5 + stW * (i + 0.5);
        const syTop = -stDrop * (i + 1);
        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(stW + 0.02, 1.6, 2.8), tFloorMat);
        stepMesh.position.set(sx, syTop - 0.8, -62.0);
        scene.add(stepMesh);
        const nosing = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 2.74), stepGoldMat);
        nosing.position.set(18.5 + stW * i, -stDrop * i + 0.01, -62.0);
        scene.add(nosing);
      }

      // Sleek Cyan Neon Tunnel Ribs (Seg 1 & Seg 2)
      [7.2, 9.2].forEach((rx) => {
        const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.5, 0.05), cyanNeonMat);
        ribL.position.set(rx, 1.75, -73.36);
        scene.add(ribL);
        const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.5, 0.05), cyanNeonMat);
        ribR.position.set(rx, 1.75, -70.64);
        scene.add(ribR);
        const ribTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.76), cyanNeonMat);
        ribTop.position.set(rx, 3.56, -72.0);
        scene.add(ribTop);
      });
      [-68.5, -65.5].forEach((rz) => {
        const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.5, 0.05), cyanNeonMat);
        ribL.position.set(10.64, 1.75, rz);
        scene.add(ribL);
        const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.5, 0.05), cyanNeonMat);
        ribR.position.set(13.36, 1.75, rz);
        scene.add(ribR);
        const ribTop = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.05, 0.05), cyanNeonMat);
        ribTop.position.set(12.0, 3.56, rz);
        scene.add(ribTop);
      });

      // GRAND GENTLE-CURVED CINEMA 2:
      // - Architectural Grey Curved Walls + Black Outlines (clear contrast against Jet-Black Curved Screen!)
      // - Top VIP Curved Balcony at Entry (y = 0.0) + 8 Curved Declining Tiers Below (y = -0.60 -> -5.40)
      // - Gentle Curved Screen pushed far back (R = 44.0m, x = 68.0m)
      const c2GreyWallMat = new THREE.MeshStandardMaterial({ color: 0x6b7380, roughness: 0.78, metalness: 0.08, side: THREE.DoubleSide });
      const c2BlackTrimMat = new THREE.MeshStandardMaterial({ color: 0x090a0e, roughness: 0.65, metalness: 0.2, side: THREE.DoubleSide });
      const c2FloorMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.55, metalness: 0.22 });
      const c2CeilMat = new THREE.MeshStandardMaterial({ color: 0x4b525e, roughness: 0.85, metalness: 0.06, side: THREE.DoubleSide });

      // Lower Pit Floor (y = -5.40m, extending out to the 44m curved screen)
      const c2PitFloor = new THREE.Mesh(
        new THREE.CircleGeometry(sphereDomeState.radius + 1.0, 72, -Math.PI * 0.42, Math.PI * 0.84),
        c2FloorMat
      );
      c2PitFloor.rotation.x = -Math.PI / 2;
      c2PitFloor.position.set(sphereDomeState.centerX, sphereDomeState.floorY, sphereDomeState.centerZ);
      scene.add(c2PitFloor);

      // Curved Grey Outer Hall Wall behind & beside Screen + Black Outlines
      const c2OuterCurveWall = new THREE.Mesh(
        new THREE.CylinderGeometry(sphereDomeState.radius + 0.5, sphereDomeState.radius + 0.5, 23.0, 64, 1, true, Math.PI * 0.14, Math.PI * 0.72),
        c2GreyWallMat
      );
      c2OuterCurveWall.position.set(sphereDomeState.centerX, 6.1, sphereDomeState.centerZ);
      scene.add(c2OuterCurveWall);

      // Black architectural vertical outlines along the curved grey wall
      for (let a = 0.16; a <= 0.84; a += 0.085) {
        const ang = Math.PI * a;
        const rx = sphereDomeState.centerX + (sphereDomeState.radius + 0.25) * Math.sin(ang);
        const rz = sphereDomeState.centerZ + (sphereDomeState.radius + 0.25) * Math.cos(ang);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 23.0, 0.18), c2BlackTrimMat);
        rib.position.set(rx, 6.1, rz);
        rib.rotation.y = ang;
        scene.add(rib);
      }

      // Curved Grey Rear Wall behind Top VIP Balcony (x = 15.0) + Side Enclosure Walls + Black Outline Trim
      const c2RearLeftWall = new THREE.Mesh(new THREE.PlaneGeometry(36.0, 23.0), c2GreyWallMat);
      c2RearLeftWall.rotation.y = Math.PI / 2;
      c2RearLeftWall.position.set(15.0, 6.1, -81.4);
      scene.add(c2RearLeftWall);

      const c2RearRightWall = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 23.0), c2GreyWallMat);
      c2RearRightWall.rotation.y = Math.PI / 2;
      c2RearRightWall.position.set(15.0, 6.1, -52.6);
      scene.add(c2RearRightWall);

      const c2LandingHeader = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 14.5), c2GreyWallMat);
      c2LandingHeader.rotation.y = Math.PI / 2;
      c2LandingHeader.position.set(15.0, 10.85, -62.0);
      scene.add(c2LandingHeader);

      // Side Grey Walls connecting Rear Wall (x = 15.0) to Curved Screen Wall (x ~ 42)
      const c2SideLeft = new THREE.Mesh(new THREE.PlaneGeometry(32.0, 23.0), c2GreyWallMat);
      c2SideLeft.position.set(30.0, 6.1, -99.4);
      scene.add(c2SideLeft);
      const c2SideRight = new THREE.Mesh(new THREE.PlaneGeometry(32.0, 23.0), c2GreyWallMat);
      c2SideRight.rotation.y = Math.PI;
      c2SideRight.position.set(30.0, 6.1, -45.2);
      scene.add(c2SideRight);

      // Grey Ceiling with Black Outline Beams
      const c2Ceil = new THREE.Mesh(new THREE.PlaneGeometry(56.0, 56.0), c2CeilMat);
      c2Ceil.rotation.x = Math.PI / 2;
      c2Ceil.position.set(42.0, 17.5, -72.3);
      scene.add(c2Ceil);
      [22.0, 34.0, 46.0, 58.0].forEach((bx) => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 56.0), c2BlackTrimMat);
        beam.position.set(bx, 17.35, -72.3);
        scene.add(beam);
      });

      // Top VIP Curved Balcony Deck (y = 0.0, x = 15.0..18.6) + Curved Front Railing
      const vipTopDeck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.8, 36.0), c2FloorMat);
      vipTopDeck.position.set(16.8, -2.9, -81.4);
      scene.add(vipTopDeck);
      const vipTopDeckR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.8, 15.4), c2FloorMat);
      vipTopDeckR.position.set(16.8, -2.9, -52.9);
      scene.add(vipTopDeckR);

      // 8 Curved Declining Tiers Below VIP Balcony (x = 18.5..38.5, descending y = -0.68 -> -5.40)
      const tierCount = 8;
      const tierRun = (38.5 - 18.5) / tierCount;
      const tierDrop = 5.40 / tierCount;
      for (let t = 0; t < tierCount; t++) {
        const tx = 18.5 + tierRun * (t + 0.5);
        const tyTop = -tierDrop * (t + 1);
        const tierL = new THREE.Mesh(new THREE.BoxGeometry(tierRun + 0.04, 6.0, 36.0), tFloorMat);
        tierL.position.set(tx, tyTop - 3.0, -81.4);
        scene.add(tierL);
        const tierR = new THREE.Mesh(new THREE.BoxGeometry(tierRun + 0.04, 6.0, 15.4), tFloorMat);
        tierR.position.set(tx, tyTop - 3.0, -52.9);
        scene.add(tierR);
      }

      // Gentle-Curved Jet-Black Display pushed far back (R = 44.0m, x = 68.0m, height = 21.0m) + Black Frame
      const domeScreenGeo = new THREE.CylinderGeometry(
        sphereDomeState.radius, sphereDomeState.radius, 21.0,
        64, 1, true,
        Math.PI * 0.24, Math.PI * 0.52
      );
      const dUv = domeScreenGeo.attributes.uv;
      for (let i = 0; i < dUv.count; i++) {
        dUv.setX(i, 1 - dUv.getX(i));
      }
      dUv.needsUpdate = true;

      const domeIdleMat = new THREE.MeshBasicMaterial({ color: 0x020203, fog: false, side: THREE.BackSide });
      const domeScreenMesh = new THREE.Mesh(domeScreenGeo, domeIdleMat);
      domeScreenMesh.position.set(sphereDomeState.centerX, sphereDomeState.centerY, sphereDomeState.centerZ);
      scene.add(domeScreenMesh);
      sphereDomeState.screenMesh = domeScreenMesh;
      sphereDomeState.idleMat = domeIdleMat;

      // Crisp Black Screen Frame Border (Top & Bottom Curved Black Bezel)
      const screenTopFrame = new THREE.Mesh(
        new THREE.CylinderGeometry(sphereDomeState.radius - 0.05, sphereDomeState.radius - 0.05, 0.45, 64, 1, true, Math.PI * 0.238, Math.PI * 0.524),
        c2BlackTrimMat
      );
      screenTopFrame.position.set(sphereDomeState.centerX, sphereDomeState.centerY + 10.65, sphereDomeState.centerZ);
      scene.add(screenTopFrame);
      const screenBotFrame = new THREE.Mesh(
        new THREE.CylinderGeometry(sphereDomeState.radius - 0.05, sphereDomeState.radius - 0.05, 0.45, 64, 1, true, Math.PI * 0.238, Math.PI * 0.524),
        c2BlackTrimMat
      );
      screenBotFrame.position.set(sphereDomeState.centerX, sphereDomeState.centerY - 10.65, sphereDomeState.centerZ);
      scene.add(screenBotFrame);

      // 4DX Atmospheric Wind / Mist / Spark Particles inside the Semi-Circular Dome
      const pCount = 200;
      const pPos = new Float32Array(pCount * 3);
      const pVel = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = 17.0 + Math.random() * 26.0;
        pPos[i * 3 + 1] = -2.5 + Math.random() * 14.0;
        pPos[i * 3 + 2] = -88.0 + Math.random() * 26.0;
        pVel[i * 3] = -0.025 - Math.random() * 0.045;
        pVel[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
        pVel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xa5e8ff,
        size: 0.11,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const pMesh = new THREE.Points(pGeo, pMat);
      scene.add(pMesh);
      sphereDomeState.particles = pMesh;
      sphereDomeState.particleVel = pVel;

      // Sphere 2 VideoTexture setup
      const spVideo = document.createElement('video');
      spVideo.src = 'song/cinema_feature.mp4';
      spVideo.loop = false;
      spVideo.playsInline = true;
      spVideo.preload = 'auto';
      spVideo.crossOrigin = 'anonymous';
      spVideo.muted = false;
      spVideo.addEventListener('ended', () => {
        sphereDomeState.isPlaying = false;
        lastSeatBarKey = '';
      });
      const spTex = new THREE.VideoTexture(spVideo);
      spTex.colorSpace = THREE.SRGBColorSpace;
      spTex.generateMipmaps = false;
      spTex.minFilter = THREE.LinearFilter;
      spTex.magFilter = THREE.LinearFilter;
      sphereDomeState.video = spVideo;
      sphereDomeState.tex = spTex;
      sphereDomeState.videoMat = new THREE.MeshBasicMaterial({ map: spTex, color: 0xffffff, fog: false, side: THREE.BackSide });

      // Architectural Lights inside Cinema 2 (dim to pitch-black during playback)
      const tLight1 = new THREE.PointLight(0x38bdf8, 0.70, 16, 1.8);
      tLight1.position.set(12.0, 2.9, -67.0);
      scene.add(tLight1);
      const c2Light1 = new THREE.PointLight(0xffdfb0, 1.1, 38, 1.5);
      c2Light1.position.set(22.0, 6.5, -72.3);
      scene.add(c2Light1);
      const c2Light2 = new THREE.PointLight(0x93c5fd, 1.1, 44, 1.4);
      c2Light2.position.set(35.0, 8.0, -72.3);
      scene.add(c2Light2);
      sphereDomeState.lights.push(
        { light: c2Light1, base: 1.1 },
        { light: c2Light2, base: 1.1 }
      );
    }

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

    // Cinema Gate 1 Attendant & Ticket Counter Staff
    createVievEmployee(doorCenterX + 1.65, zEndWall + 0.85, 0);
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

    // 5.1. RIGHT-SIDE ENTRY WALLED STAIRCASE (>10 STEPS, HIGH RISE) & AUDITORIUM CINEMA HALL (z = -76m to -105m)
    const hallW = 24.0;
    const hallL = 29.0;
    const hallH = 19.5;
    const hallMinX = -20.8;
    const hallMaxX = 3.2; // Right wall sits beside the right-side entry corridor
    const hallCenterX = (hallMinX + hallMaxX) / 2; // -8.8m
    const hallCenterZ = zEndWall - hallL / 2;      // -90.5m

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

    // Subtle woven geometric diamond lattice
    cpCtx.strokeStyle = 'rgba(98, 18, 30, 0.55)';
    cpCtx.lineWidth = 2;
    for (let y = -128; y < 384; y += 32) {
      cpCtx.beginPath();
      cpCtx.moveTo(0, y);
      cpCtx.lineTo(256, y + 256);
      cpCtx.stroke();
      cpCtx.beginPath();
      cpCtx.moveTo(256, y);
      cpCtx.lineTo(0, y + 256);
      cpCtx.stroke();
    }
    // Fine velvet pile micro-grain
    for (let i = 0; i < 1800; i++) {
      const bright = Math.random() > 0.5;
      cpCtx.fillStyle = bright ? 'rgba(130, 24, 38, 0.24)' : 'rgba(28, 4, 8, 0.30)';
      cpCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const redCarpetTex = new THREE.CanvasTexture(carpetCanvas);
    redCarpetTex.wrapS = THREE.RepeatWrapping;
    redCarpetTex.wrapT = THREE.RepeatWrapping;
    redCarpetTex.repeat.set(14, 14);
    redCarpetTex.colorSpace = THREE.SRGBColorSpace;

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
    wallAccTex.colorSpace = THREE.SRGBColorSpace;

    const hallWallMat = new THREE.MeshStandardMaterial({
      map: wallAccTex,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
    const hallCeilingMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c10,
      roughness: 0.9,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    const stepLedMat = new THREE.MeshStandardMaterial({
      color: 0xffd269,
      emissive: new THREE.Color(0xe5a825),
      emissiveIntensity: 0.95,
      roughness: 0.25
    });

    // Deep Matte Cotton-Black Carpet/Fabric Material (for Entrance Stairs & Front Display Stage)
    const cottonCanvas = document.createElement('canvas');
    cottonCanvas.width = 128;
    cottonCanvas.height = 128;
    const ctCtx = cottonCanvas.getContext('2d');
    ctCtx.fillStyle = '#09090b';
    ctCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2400; i++) {
      const v = 6 + Math.floor(Math.random() * 8);
      ctCtx.fillStyle = `rgb(${v},${v},${v + 2})`;
      ctCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const cottonBlackTex = new THREE.CanvasTexture(cottonCanvas);
    cottonBlackTex.wrapS = THREE.RepeatWrapping;
    cottonBlackTex.wrapT = THREE.RepeatWrapping;
    cottonBlackTex.repeat.set(14, 14);
    cottonBlackTex.colorSpace = THREE.SRGBColorSpace;
    const cottonBlackFloorMat = new THREE.MeshStandardMaterial({
      map: cottonBlackTex,
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.14
    });

    // Entry Landing Floor inside Stair Corridor (z = -76m to -79m, flat y = 0, Cotton Black)
    const landingDepth = 3.0;
    const landingGeo = new THREE.PlaneGeometry(stairCorridorW, landingDepth);
    landingGeo.rotateX(-Math.PI / 2);
    const landingFloor = new THREE.Mesh(landingGeo, cottonBlackFloorMat);
    landingFloor.position.set(stairCenterX, 0.004, zEndWall - landingDepth / 2);
    scene.add(landingFloor);

    // 14 High-Rise Upstairs Stairs inside Walled Right-Side Corridor (z = -79.0m to -95.8m, Cotton Black)
    const stairCount = 14;
    const stairDepth = 1.2;
    const stairRise = 0.35;
    const totalStairHeight = stairCount * stairRise; // 4.90m
    const stairStartZ = zEndWall - landingDepth;     // -79.0m
    const stairEndZ = stairStartZ - stairCount * stairDepth; // -95.8m

    for (let s = 0; s < stairCount; s++) {
      const topY = (s + 1) * stairRise;
      const tierZ = stairStartZ - s * stairDepth - stairDepth / 2;

      const stepBox = new THREE.Mesh(
        new THREE.BoxGeometry(stairCorridorW, topY, stairDepth),
        cottonBlackFloorMat
      );
      stepBox.position.set(stairCenterX, topY / 2, tierZ);
      scene.add(stepBox);

      // Warm dim-yellow LED step-edge nose strip across the stair width
      const stepLed = new THREE.Mesh(
        new THREE.BoxGeometry(stairCorridorW - 0.12, 0.035, 0.05),
        stepLedMat
      );
      stepLed.position.set(stairCenterX, topY + 0.008, tierZ + stairDepth / 2 - 0.03);
      scene.add(stepLed);
    }

    // Sloped Stair Divider Parapet Wall (stops cleanly at Top VIP Terrace z = -78.95m)
    const divEndZ = -78.95;
    const stairWallShape = new THREE.Shape();
    stairWallShape.moveTo(stairEndZ, 0);
    stairWallShape.lineTo(divEndZ, 0);
    stairWallShape.lineTo(divEndZ, 8.95);
    stairWallShape.lineTo(stairEndZ, 5.75);
    stairWallShape.closePath();
    const stairWallGeo = new THREE.ExtrudeGeometry(stairWallShape, { depth: 0.24, bevelEnabled: false });
    stairWallGeo.rotateY(-Math.PI / 2); // Maps shape X (+Z/-Z) -> world Z, shape Y -> world Y
    const stairLeftWall = new THREE.Mesh(stairWallGeo, hallWallMat);
    stairLeftWall.position.set(stairCorridorMinX + 0.12, 0, 0);
    scene.add(stairLeftWall);

    // Sloped Wood/Brass Top Cap along the Stair Divider Wall
    const divRun = divEndZ - stairEndZ; // 15.1m
    const divRise = 8.95 - 5.75;        // 3.20m
    const divLen = Math.hypot(divRun, divRise);
    const divAngle = Math.atan2(divRise, divRun);
    const divCap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.08, divLen), doorBrassTrimMat);
    divCap.rotation.x = -divAngle;
    divCap.position.set(stairCorridorMinX, (5.75 + 8.95) / 2 + 0.04, (stairEndZ + divEndZ) / 2);
    scene.add(divCap);

    // Glowing Green "EXIT" Sign above the Cinema Doorway (z = -76.24m, x = +0.8m, y = 4.65m)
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
    exitTex.colorSpace = THREE.SRGBColorSpace;
    const exitSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.28, 0.06),
      new THREE.MeshStandardMaterial({ map: exitTex, emissiveMap: exitTex, emissive: new THREE.Color(0x4dff88), emissiveIntensity: 1.4 })
    );
    exitSign.position.set(doorCenterX, doorOpenH + 0.24, zEndWall - 0.25);
    scene.add(exitSign);

    // 3 Vertical Cylindrical Bronze Wall Sconce Lights along the Right Stair Wall (x = +3.10m)
    const cinemaSconceBodyGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.52, 16);
    const cinemaSconceGlowGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16);
    [
      { z: -81.5, y: 3.4 },
      { z: -86.5, y: 4.8 },
      { z: -91.5, y: 6.2 }
    ].forEach((sc) => {
      const sBody = new THREE.Mesh(cinemaSconceBodyGeo, doorBrassTrimMat);
      sBody.position.set(hallMaxX - 0.11, sc.y, sc.z);
      scene.add(sBody);
      [-0.27, 0.27].forEach((dy) => {
        const sGlow = new THREE.Mesh(cinemaSconceGlowGeo, stepLedMat);
        sGlow.position.set(hallMaxX - 0.11, sc.y + dy, sc.z);
        scene.add(sGlow);
      });
    });

    // Flat Front Stage Floor in front of Giant Cinema Display (z = -95.8m to -105.0m, y = 4.90m, Cotton Black)
    const flatHallLen = stairEndZ - (zEndWall - hallL); // 9.2m
    const flatUpperDeck = new THREE.Mesh(
      new THREE.BoxGeometry(hallW, totalStairHeight, flatHallLen),
      cottonBlackFloorMat
    );
    flatUpperDeck.position.set(hallCenterX, totalStairHeight / 2, stairEndZ - flatHallLen / 2);
    scene.add(flatUpperDeck);

    // Front Auditorium Stage Floor beside the Stairs (x = -20.8m to -1.6m, z = -76.0m to -83.0m, y = 0)
    const audW = stairCorridorMinX - hallMinX; // 19.2m
    const audCenterX = (hallMinX + stairCorridorMinX) / 2; // -11.2m
    const audStageGeo = new THREE.PlaneGeometry(audW, 7.0);
    audStageGeo.rotateX(-Math.PI / 2);
    const audStageFloor = new THREE.Mesh(audStageGeo, hallFloorMat);
    audStageFloor.position.set(audCenterX, 0.004, zEndWall - 3.5);
    scene.add(audStageFloor);

    // High Luxury Starry-Night Coffered Acoustic Cinema Ceiling (y = 16.5m, fitted proportionally to 24m x 29m hall)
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
    ceilSuedeTex.colorSpace = THREE.SRGBColorSpace;

    // Starlight fiber-optic texture for the central 4x4 coffered acoustic panels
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
    ceilStarTex.colorSpace = THREE.SRGBColorSpace;

    const ceilSoffitMat = new THREE.MeshStandardMaterial({
      map: ceilSuedeTex,
      color: 0x26211d,
      roughness: 0.58,
      metalness: 0.12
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
    const ceilShadowMat = new THREE.MeshStandardMaterial({
      color: 0x070606,
      roughness: 0.95,
      metalness: 0.05
    });
    const ceilCoveLedMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: new THREE.Color(0xffab36),
      emissiveIntensity: 1.55,
      roughness: 0.2
    });
    const downlightRimMat = new THREE.MeshStandardMaterial({
      color: 0x1b1815,
      roughness: 0.45,
      metalness: 0.6
    });
    const downlightDiscMat = new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: new THREE.Color(0xffcf78),
      emissiveIntensity: 1.8,
      roughness: 0.15
    });

    // Dark shadow-gap structural ceiling backing at y = hallH
    const hallCeilGeo = new THREE.PlaneGeometry(hallW, hallL);
    hallCeilGeo.rotateX(Math.PI / 2);
    const hallCeil = new THREE.Mesh(hallCeilGeo, ceilShadowMat);
    hallCeil.position.set(hallCenterX, hallH, hallCenterZ);
    scene.add(hallCeil);

    // Helper to place a 3D recessed circular ceiling downlight facing -Y
    const dlRimGeo = new THREE.RingGeometry(0.19, 0.27, 24);
    dlRimGeo.rotateX(Math.PI / 2);
    const dlDiscGeo = new THREE.CircleGeometry(0.19, 24);
    dlDiscGeo.rotateX(Math.PI / 2);
    function addCeilDownlight(x, y, z) {
      const rim = new THREE.Mesh(dlRimGeo, downlightRimMat);
      rim.position.set(x, y - 0.004, z);
      scene.add(rim);
      const disc = new THREE.Mesh(dlDiscGeo, downlightDiscMat);
      disc.position.set(x, y - 0.007, z);
      scene.add(disc);
    }

    // 1. Outer Perimeter Drop Soffit (2.1m side bands, 2.4m front/back bands, drop 0.36m)
    const outerBandW = 2.1;
    const outerBandL = 2.4;
    const outerDropH = 0.36;
    const outerDropY = hallH - outerDropH / 2;

    const soffitLeft = new THREE.Mesh(new THREE.BoxGeometry(outerBandW, outerDropH, hallL), ceilSoffitMat);
    soffitLeft.position.set(hallMinX + outerBandW / 2, outerDropY, hallCenterZ);
    scene.add(soffitLeft);

    const soffitRight = new THREE.Mesh(new THREE.BoxGeometry(outerBandW, outerDropH, hallL), ceilSoffitMat);
    soffitRight.position.set(hallMaxX - outerBandW / 2, outerDropY, hallCenterZ);
    scene.add(soffitRight);

    const innerOpenW = hallW - outerBandW * 2; // 19.8m
    const soffitFront = new THREE.Mesh(new THREE.BoxGeometry(innerOpenW, outerDropH, outerBandL), ceilSoffitMat);
    soffitFront.position.set(hallCenterX, outerDropY, zEndWall - outerBandL / 2);
    scene.add(soffitFront);

    const soffitBack = new THREE.Mesh(new THREE.BoxGeometry(innerOpenW, outerDropH, outerBandL), ceilSoffitMat);
    soffitBack.position.set(hallCenterX, outerDropY, zEndWall - hallL + outerBandL / 2);
    scene.add(soffitBack);

    // 4 Recessed Downlights along Left & Right Outer Soffit Bands
    const outerLightZs = [-80.2, -87.0, -94.0, -100.8];
    outerLightZs.forEach((lz) => {
      addCeilDownlight(hallMinX + outerBandW / 2, hallH - outerDropH, lz);
      addCeilDownlight(hallMaxX - outerBandW / 2, hallH - outerDropH, lz);
    });

    // 2. Perimeter Warm-Gold Cove LED Reveal around Inner Opening (19.8m x 24.2m)
    const innerOpenL = hallL - outerBandL * 2; // 24.2m
    const coveY = hallH - 0.18;
    const coveLedThick = 0.08;
    [
      { w: coveLedThick, l: innerOpenL, x: hallCenterX - innerOpenW / 2 + 0.05, z: hallCenterZ },
      { w: coveLedThick, l: innerOpenL, x: hallCenterX + innerOpenW / 2 - 0.05, z: hallCenterZ },
      { w: innerOpenW, l: coveLedThick, x: hallCenterX, z: hallCenterZ + innerOpenL / 2 - 0.05 },
      { w: innerOpenW, l: coveLedThick, x: hallCenterX, z: hallCenterZ - innerOpenL / 2 + 0.05 }
    ].forEach((seg) => {
      const coveLed = new THREE.Mesh(new THREE.BoxGeometry(seg.w, 0.07, seg.l), ceilCoveLedMat);
      coveLed.position.set(seg.x, coveY, seg.z);
      scene.add(coveLed);
    });

    // 3. Inner Drop Frame (1.35m band inside cove, creating deep recessed coffer reveal)
    const innerBand = 1.35;
    const innerGap = 0.32; // Recessed cove gap between outer soffit and inner frame
    const frameW = innerOpenW - innerGap * 2; // 19.16m
    const frameL = innerOpenL - innerGap * 2; // 23.56m
    const frameDropH = 0.28;
    const frameDropY = hallH - frameDropH / 2;

    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(innerBand, frameDropH, frameL), ceilSoffitMat);
    frameLeft.position.set(hallCenterX - frameW / 2 + innerBand / 2, frameDropY, hallCenterZ);
    scene.add(frameLeft);

    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(innerBand, frameDropH, frameL), ceilSoffitMat);
    frameRight.position.set(hallCenterX + frameW / 2 - innerBand / 2, frameDropY, hallCenterZ);
    scene.add(frameRight);

    const gridW = frameW - innerBand * 2; // 16.46m
    const frameFront = new THREE.Mesh(new THREE.BoxGeometry(gridW, frameDropH, innerBand), ceilSoffitMat);
    frameFront.position.set(hallCenterX, frameDropY, hallCenterZ + frameL / 2 - innerBand / 2);
    scene.add(frameFront);

    const frameBack = new THREE.Mesh(new THREE.BoxGeometry(gridW, frameDropH, innerBand), ceilSoffitMat);
    frameBack.position.set(hallCenterX, frameDropY, hallCenterZ - frameL / 2 + innerBand / 2);
    scene.add(frameBack);

    // 4. Central 4x4 Coffered Acoustic Panel Grid (16 panels with shadow gaps & 4+4 outer-column downlights)
    const gridL = frameL - innerBand * 2; // 20.86m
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
        const px = (hallCenterX - gridW / 2) + seamGap + panelW / 2 + c * (panelW + seamGap);
        const panel = new THREE.Mesh(panelGeo, ceilPanelMat);
        panel.position.set(px, panelY, pz);
        scene.add(panel);

        // Recessed circular downlights in the 2 outer coffer columns (c === 0 and c === 3)
        if (c === 0 || c === cols - 1) {
          addCeilDownlight(px, hallH - panelThick, pz);
        }
      }
    }

    // Soft warm cove wash lights illuminating the coffered ceiling contours
    const coveWash1 = new THREE.PointLight(0xffcf88, 0.75, 22, 1.8);
    coveWash1.position.set(hallCenterX - 6.0, hallH - 1.4, hallCenterZ + 5.0);
    scene.add(coveWash1);
    const coveWash2 = new THREE.PointLight(0xffcf88, 0.75, 22, 1.8);
    coveWash2.position.set(hallCenterX + 6.0, hallH - 1.4, hallCenterZ - 5.0);
    scene.add(coveWash2);

    cinemaScreenXState.coveMat = ceilCoveLedMat;
    cinemaScreenXState.downlightMat = downlightDiscMat;
    cinemaScreenXState.stepLedMat = stepLedMat;
    cinemaScreenXState.ceilPanelMat = ceilPanelMat;
    cinemaScreenXState.lights = [
      { light: coveWash1, base: 0.75 },
      { light: coveWash2, base: 0.75 }
    ];

    // Back Wall (z = -114m)
    const hallBackWall = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallH), hallWallMat);
    hallBackWall.position.set(hallCenterX, hallH / 2, zEndWall - hallL);
    scene.add(hallBackWall);

    // Left & Right Cinema Walls (x = -20.8m and x = +3.2m)
    const hallSideGeo = new THREE.PlaneGeometry(hallL, hallH);
    hallSideGeo.rotateY(Math.PI / 2);
    const hallLeftWall = new THREE.Mesh(hallSideGeo, hallWallMat);
    hallLeftWall.position.set(hallMinX, hallH / 2, hallCenterZ);
    scene.add(hallLeftWall);

    const hallRightWall = new THREE.Mesh(hallSideGeo, hallWallMat);
    hallRightWall.position.set(hallMaxX, hallH / 2, hallCenterZ);
    scene.add(hallRightWall);

    // Front Return Wings closing Cinema Hall cleanly around the corridor & doorway (z = -76m)
    const hallFrontLeftW = (-halfW) - hallMinX; // 14.8m (-20.8 to -6.0)
    const hallFrontLeft = new THREE.Mesh(new THREE.PlaneGeometry(hallFrontLeftW, hallH), hallWallMat);
    hallFrontLeft.position.set(hallMinX + hallFrontLeftW / 2, hallH / 2, zEndWall);
    scene.add(hallFrontLeft);

    // Upper header return above corridor height (y = 6.4m to 12.5m at z = -76m)
    const hallFrontTop = new THREE.Mesh(new THREE.PlaneGeometry(hallMaxX - (-halfW), hallH - MALL_HEIGHT), hallWallMat);
    hallFrontTop.position.set((hallMaxX - halfW) / 2, MALL_HEIGHT + (hallH - MALL_HEIGHT) / 2, zEndWall);
    scene.add(hallFrontTop);

    // Subtle warm ambient lights inside the Staircase & Auditorium Cinema Hall
    const hallLight1 = new THREE.PointLight(0xffdfb0, 0.95, 32, 1.8);
    hallLight1.position.set(stairCenterX, 8.2, zEndWall - 11);
    scene.add(hallLight1);

    const hallLight2 = new THREE.PointLight(0xffdfb0, 1.0, 36, 1.8);
    hallLight2.position.set(audCenterX, 10.2, -89.0);
    scene.add(hallLight2);

    const hallLight3 = new THREE.PointLight(0xffdca8, 0.9, 28, 1.8);
    hallLight3.position.set(-16.0, 10.6, -98.0);
    scene.add(hallLight3);

    const hallLight4 = new THREE.PointLight(0xffe2b5, 0.95, 30, 1.8);
    hallLight4.position.set(-6.0, 10.8, -100.5);
    scene.add(hallLight4);

    cinemaScreenXState.lights.push(
      { light: hallLight1, base: 0.95 },
      { light: hallLight2, base: 1.0 },
      { light: hallLight3, base: 0.9 },
      { light: hallLight4, base: 0.95 }
    );

    // 5.2. SCULPTED SEAMLESS VIEV LUXURY CINEMA SEATS & PHYSICAL COLLIDERS
    cinemaSeatColliders.length = 0;
    cinemaSeats.length = 0;

    // Matte Charcoal / Graphite Black Stitched Leather Texture (anti-glare IMAX/Dolby cinema standard)
    const leatherCanvas = document.createElement('canvas');
    leatherCanvas.width = 128;
    leatherCanvas.height = 128;
    const lCtx = leatherCanvas.getContext('2d');
    lCtx.fillStyle = '#242428';
    lCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1200; i++) {
      const d = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.22)';
      lCtx.fillStyle = d;
      lCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    // Subtle stitched graphite perimeter seam
    lCtx.strokeStyle = 'rgba(180, 155, 105, 0.22)';
    lCtx.setLineDash([4, 3]);
    lCtx.lineWidth = 1.5;
    lCtx.strokeRect(6, 6, 116, 116);
    const leatherTex = new THREE.CanvasTexture(leatherCanvas);
    leatherTex.colorSpace = THREE.SRGBColorSpace;

    // Per-seat Numbered Headrest Material Cache (charcoal leather + subtle champagne-gold seat number)
    const seatHeadMatCache = {};
    function getSeatHeadMat(label) {
      if (seatHeadMatCache[label]) return seatHeadMatCache[label];
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#242428';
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
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.78,
        metalness: 0.04
      });
      seatHeadMatCache[label] = mat;
      return mat;
    }

    // Materials: Anti-glare Matte Charcoal Leather + Glossy Obsidian Pods + Subtle Warm LED + Brass
    const seatLeatherMat = new THREE.MeshStandardMaterial({
      map: leatherTex,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.03
    });
    const seatObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x131111,
      roughness: 0.24,
      metalness: 0.36
    });
    const seatArmLedMat = new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: new THREE.Color(0xff9d24),
      emissiveIntensity: 0.50,
      roughness: 0.25
    });
    cinemaScreenXState.seatArmLedMat = seatArmLedMat;

    // Helper: Extrude a 2D (z, y) side profile centered on X = 0 with smooth rounded bevels
    function makeSculptedProfile(shape, width, bevelSize, bevelThick) {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: width,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: bevelSize,
        bevelThickness: bevelThick
      });
      geo.rotateY(-Math.PI / 2);
      geo.translate(width / 2, 0, 0);
      geo.computeVertexNormals();
      return geo;
    }

    // Cushion with curved waterfall front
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

    // Sculpted glossy-obsidian armrest pod with curved front shoulder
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

    // Pillowed backrest bolster (overlaps seamlessly so zero air gaps)
    const makeBolsterGeo = (w, h, d) => {
      const s = new THREE.Shape();
      s.moveTo(-d / 2, 0);
      s.lineTo(d * 0.35, 0);
      s.quadraticCurveTo(d * 0.58, h * 0.5, d * 0.35, h);
      s.lineTo(-d / 2, h);
      s.closePath();
      return makeSculptedProfile(s, w, 0.035, 0.035);
    };

    // Plush rounded headrest pillow
    const makeHeadrestGeo = (w, h, d) => {
      const s = new THREE.Shape();
      s.moveTo(-d * 0.4, 0);
      s.lineTo(d * 0.35, 0);
      s.quadraticCurveTo(d * 0.58, h * 0.5, d * 0.32, h);
      s.lineTo(-d * 0.38, h);
      s.closePath();
      return makeSculptedProfile(s, w, 0.04, 0.04);
    };

    // Shared Sculpted Geometries for Standard VIEV Luxury Seat (1.25m pitch, seamless fit)
    const seatGeo = {
      base: new THREE.BoxGeometry(0.92, 0.07, 0.72),
      cushion: makeCushionGeo(0.56),
      backShell: new THREE.BoxGeometry(0.62, 0.90, 0.08),
      backSeg: makeBolsterGeo(0.56, 0.23, 0.14),
      headrest: makeHeadrestGeo(0.54, 0.24, 0.16),
      headLogo: new THREE.PlaneGeometry(0.44, 0.20),
      armPod: makePodGeo(0.14, 0.74, 0.49),
      armPad: makeBolsterGeo(0.14, 0.055, 0.56),
      armLedV: new THREE.BoxGeometry(0.022, 0.40, 0.022),
      armLedH: new THREE.BoxGeometry(0.022, 0.022, 0.50),
      cupWell: new THREE.CylinderGeometry(0.042, 0.038, 0.03, 16),
      cupRing: new THREE.TorusGeometry(0.044, 0.008, 10, 20)
    };
    seatGeo.cupRing.rotateX(Math.PI / 2);

    // Shared Sculpted Geometries for Top VIP VIEV Special Recliner (1.65m pitch, wider + flush footrest)
    const vipGeo = {
      base: new THREE.BoxGeometry(1.14, 0.07, 0.80),
      cushion: makeCushionGeo(0.74),
      backShell: new THREE.BoxGeometry(0.80, 0.96, 0.09),
      backSeg: makeBolsterGeo(0.74, 0.25, 0.16),
      headrest: makeHeadrestGeo(0.70, 0.26, 0.18),
      headLogo: new THREE.PlaneGeometry(0.54, 0.22),
      footrest: makeCushionGeo(0.70),
      armPod: makePodGeo(0.16, 0.80, 0.52),
      armPad: makeBolsterGeo(0.16, 0.06, 0.62),
      armLedV: new THREE.BoxGeometry(0.025, 0.43, 0.025),
      armLedH: new THREE.BoxGeometry(0.025, 0.025, 0.56),
      cupWell: new THREE.CylinderGeometry(0.046, 0.042, 0.03, 16),
      cupRing: new THREE.TorusGeometry(0.048, 0.009, 10, 20)
    };
    vipGeo.cupRing.rotateX(Math.PI / 2);

    function buildVievSeat(g, geo, isRecliner, label) {
      const recline = isRecliner ? -0.34 : -0.16;
      const armX = isRecliner ? 0.46 : 0.365; // Flush against cushion edges (zero gap!)

      const base = new THREE.Mesh(geo.base, seatObsidianMat);
      base.position.set(0, 0.035, 0.0);
      g.add(base);

      const cushion = new THREE.Mesh(geo.cushion, seatLeatherMat);
      cushion.position.set(0, 0.04, 0.05);
      if (isRecliner) cushion.rotation.x = -0.05;
      g.add(cushion);

      // Continuous sculpted backrest + dark rear shell + overlapping tufted bolsters
      const backGroup = new THREE.Group();
      backGroup.position.set(0, 0.24, -0.22);
      backGroup.rotation.x = recline;

      const shell = new THREE.Mesh(geo.backShell, seatObsidianMat);
      shell.position.set(0, 0.45, -0.05);
      backGroup.add(shell);

      [0.02, 0.23, 0.44].forEach((by) => {
        const seg = new THREE.Mesh(geo.backSeg, seatLeatherMat);
        seg.position.set(0, by, 0.03);
        backGroup.add(seg);
      });

      const head = new THREE.Mesh(geo.headrest, seatLeatherMat);
      head.position.set(0, 0.66, 0.05);
      backGroup.add(head);

      const logoPlane = new THREE.Mesh(geo.headLogo, getSeatHeadMat(label));
      logoPlane.position.set(0, isRecliner ? 0.80 : 0.78, isRecliner ? 0.205 : 0.192);
      backGroup.add(logoPlane);
      g.add(backGroup);

      // Flush extended legrest/footrest for Top VIP Recliners
      if (isRecliner) {
        const foot = new THREE.Mesh(geo.footrest, seatLeatherMat);
        foot.position.set(0, 0.10, 0.56);
        foot.rotation.x = 0.45;
        g.add(foot);
      }

      // Sculpted obsidian side pods flush with cushion + curved arm pads + warm LED + recessed brass cup holder
      [-armX, armX].forEach((ax, idx) => {
        const pod = new THREE.Mesh(geo.armPod, seatObsidianMat);
        pod.position.set(ax, 0.03, 0.02);
        g.add(pod);

        const pad = new THREE.Mesh(geo.armPad, seatLeatherMat);
        pad.position.set(ax, isRecliner ? 0.54 : 0.51, -0.04);
        g.add(pad);

        const innerSign = idx === 0 ? 1 : -1;
        const ledV = new THREE.Mesh(geo.armLedV, seatArmLedMat);
        ledV.position.set(ax + innerSign * 0.045, 0.26, 0.38);
        g.add(ledV);

        const ledH = new THREE.Mesh(geo.armLedH, seatArmLedMat);
        ledH.position.set(ax + innerSign * 0.045, isRecliner ? 0.515 : 0.485, 0.08);
        g.add(ledH);
      });

      const cupWell = new THREE.Mesh(geo.cupWell, seatObsidianMat);
      cupWell.position.set(armX, isRecliner ? 0.555 : 0.525, 0.30);
      g.add(cupWell);

      const cupRing = new THREE.Mesh(geo.cupRing, doorBrassTrimMat);
      cupRing.position.set(armX, isRecliner ? 0.572 : 0.542, 0.30);
      g.add(cupRing);
    }

    function addLuxurySeat(x, floorY, z, label) {
      const g = new THREE.Group();
      g.position.set(x, floorY, z);
      g.rotation.y = Math.PI; // Face -Z (toward Cinema Screen wall at z = -105m)
      buildVievSeat(g, seatGeo, false, label);
      scene.add(g);
      cinemaSeatColliders.push({
        minX: x - 0.47, maxX: x + 0.47,
        minZ: z - 0.38, maxZ: z + 0.38,
        minY: floorY
      });
      cinemaSeats.push({ label, x, floorY, z, isVip: false });
    }

    function addVipRecliner(x, floorY, z, label) {
      const g = new THREE.Group();
      g.position.set(x, floorY, z);
      g.rotation.y = Math.PI; // Face -Z (toward Cinema Screen wall at z = -105m)
      buildVievSeat(g, vipGeo, true, label);
      scene.add(g);
      cinemaSeatColliders.push({
        minX: x - 0.58, maxX: x + 0.58,
        minZ: z - 0.78, maxZ: z + 0.45,
        minY: floorY
      });
      cinemaSeats.push({ label, x, floorY, z, isVip: true });
    }

    // Cinema 2 Top VIP Curved Balcony (y=0) + 8 Curved Declining Rows Below (y=-0.68..-5.40)
    {
      const aimX = sphereDomeState.centerX + sphereDomeState.radius;
      const aimZ = sphereDomeState.centerZ;
      const c2SeatZs = [-88.0, -85.5, -83.0, -80.5, -78.0, -75.5, -71.2, -68.8, -66.4, -64.2, -58.8, -56.4, -54.0];

      const placeSphereSeat = (sx, floorY, sz, label, isVipSeat, pitchAngle) => {
        const g = new THREE.Group();
        g.position.set(sx, floorY, sz);
        g.rotation.y = Math.atan2(aimX - sx, aimZ - sz);
        buildVievSeat(g, isVipSeat ? vipGeo : seatGeo, isVipSeat, label);
        scene.add(g);
        cinemaSeatColliders.push({
          minX: sx - 0.42, maxX: sx + 0.42,
          minZ: sz - 0.48, maxZ: sz + 0.48,
          minY: floorY
        });
        cinemaSeats.push({
          label,
          x: sx,
          floorY,
          z: sz,
          isVip: isVipSeat,
          isSphere: true,
          lookYaw: Math.atan2(-(aimX - sx), -(aimZ - sz)),
          basePitch: pitchAngle
        });
      };

      // Top Entry Curved VIP Balcony Row (y = 0.0)
      c2SeatZs.forEach((sz, ci) => {
        const dz = sz - aimZ;
        const curveX = Math.min(1.6, (dz * dz) * 0.0045);
        placeSphereSeat(16.4 + curveX, 0, sz, `V2-${ci + 1}`, true, 0.08);
      });

      // 8 Curved Declining Regular Rows Below (x = 18.5..38.5, y = -0.68..-5.40)
      const c2TierRun = (38.5 - 18.5) / 8;
      const c2TierDrop = 5.40 / 8;
      for (let r = 0; r < 8; r++) {
        const baseX = 18.5 + c2TierRun * (r + 0.5);
        const floorY = -c2TierDrop * (r + 1);
        c2SeatZs.forEach((sz, ci) => {
          const dz = sz - aimZ;
          const curveX = Math.min(1.6, (dz * dz) * 0.0045);
          const sx = Math.min(37.9, baseX + curveX);
          placeSphereSeat(sx, floorY, sz, `B${r + 1}-${ci + 1}`, false, 0.14);
        });
      }
    }

    // Helper to generate seat X centers for a block
    const blockSeatXs = (startX, count, pitch) =>
      Array.from({ length: count }, (_, i) => startX + pitch / 2 + i * pitch);

    // 7 DENSE LUXURY MULTIPLEX ROWS BESIDE THE STAIRS (x = -20.8m to -1.6m, z = -94.0m to -80.7m)
    // Steep stadium incline with 3 compact LED-lit stairs per row (21 steps + 3 VIP steps = 24 stairs!)
    // X-layout (19.2m total beside stair wall):
    //   Extreme Left 4 seats: -20.45 to -15.45 (4 x 1.25m)
    //   Left Walkway:         -15.45 to -13.85 (1.60m stepped walkway)
    //   Centre 5 seats:       -13.85 to  -7.60 (5 x 1.25m)
    //   Right Walkway:         -7.60 to  -6.00 (1.60m stepped walkway)
    //   Right Side 3 seats:    -6.00 to  -2.25 (3 x 1.25m)
    const rowStartZ = -94.0;
    const rowDepth = 2.15;
    const rowRise = 0.42;
    const rowCount = 7;
    const walkwayCenters = [-14.65, -6.80];
    const walkwayW = 1.60;

    // Flat transition deck at top of stairs (z = -95.8m to -94.0m, y = 4.90m)
    const audEntryDeck = new THREE.Mesh(
      new THREE.BoxGeometry(audW, totalStairHeight, 1.8),
      hallFloorMat
    );
    audEntryDeck.position.set(audCenterX, totalStairHeight / 2, -94.9);
    scene.add(audEntryDeck);

    // Shared post geometry for Top VIP Balcony railing
    const railPostGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.85, 10);

    const stdSeatXs = [
      ...blockSeatXs(-20.45, 4, 1.25), // Extreme Left 4 seats
      ...blockSeatXs(-13.85, 5, 1.25), // Centre 5 seats
      ...blockSeatXs(-6.00, 3, 1.25)   // Right 3 seats beside stair wall
    ];

    for (let r = 0; r < rowCount; r++) {
      const rowFloorY = totalStairHeight + (r + 1) * rowRise; // 5.32m up to 7.84m
      const rowCenterZ = rowStartZ + r * rowDepth + rowDepth / 2;

      // Solid Inclining Tier Box beside the stair wall (inset 4cm so red carpet never pokes into stairwell)
      const tierDeck = new THREE.Mesh(
        new THREE.BoxGeometry(audW - 0.04, rowFloorY, rowDepth),
        hallFloorMat
      );
      tierDeck.position.set(audCenterX - 0.02, rowFloorY / 2, rowCenterZ);
      scene.add(tierDeck);

      // 3 crisp compact walkway stairs inside each row tier (going UP along +Z)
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
          scene.add(wStep);

          const wLed = new THREE.Mesh(new THREE.BoxGeometry(walkwayW - 0.12, 0.03, 0.045), stepLedMat);
          wLed.position.set(wx, ssTopY + 0.008, ssZ - subStepDepth / 2 + 0.03);
          scene.add(wLed);
        });
      }

      // Place all 12 numbered luxury seats in this row (A1..A12 .. G1..G12, facing -Z)
      const rowLetter = String.fromCharCode(65 + r);
      stdSeatXs.forEach((sx, si) => addLuxurySeat(sx, rowFloorY, rowCenterZ, `${rowLetter}${si + 1}`));
    }

    // Top VIP Special Recliner Terrace Balcony across full Hall Width (y = 8.40m, spanning above door at x = -1.6m to +3.2m)
    const vipDeckStartZ = rowStartZ + rowCount * rowDepth; // -80.7m
    const vipDeckLen = zEndWall - vipDeckStartZ; // 4.7m (-80.7 to -76.0)
    const vipFloorY = totalStairHeight + rowCount * rowRise + 0.56; // 8.40m

    const vipDeck = new THREE.Mesh(
      new THREE.BoxGeometry(audW - 0.04, vipFloorY, vipDeckLen),
      hallFloorMat
    );
    vipDeck.position.set(audCenterX - 0.02, vipFloorY / 2, vipDeckStartZ + vipDeckLen / 2);
    scene.add(vipDeck);

    // Balcony Bridge extending VIP Terrace over the Entry Door Corridor (matte charcoal underside + carpet top)
    const vipBalconyBridge = new THREE.Mesh(
      new THREE.BoxGeometry(stairCorridorW, 0.50, vipDeckLen - 0.02),
      hallWallMat
    );
    vipBalconyBridge.position.set(stairCenterX, vipFloorY - 0.25, vipDeckStartZ + 0.01 + (vipDeckLen - 0.02) / 2);
    scene.add(vipBalconyBridge);

    const vipBridgeCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(stairCorridorW, vipDeckLen),
      hallFloorMat
    );
    vipBridgeCarpet.rotation.x = -Math.PI / 2;
    vipBridgeCarpet.position.set(stairCenterX, vipFloorY + 0.005, vipDeckStartZ + vipDeckLen / 2);
    scene.add(vipBridgeCarpet);

    // Solid Acoustic Balcony Parapet Wall & Brass Cap above the Stairs (offset cleanly to prevent Z-fighting)
    const balconyParapetWall = new THREE.Mesh(
      new THREE.BoxGeometry(stairCorridorW, 1.35, 0.16),
      hallWallMat
    );
    balconyParapetWall.position.set(stairCenterX, vipFloorY - 0.50 + 0.675, vipDeckStartZ + 0.04);
    scene.add(balconyParapetWall);
    const balconyWallCap = new THREE.Mesh(
      new THREE.BoxGeometry(stairCorridorW + 0.02, 0.06, 0.20),
      doorBrassTrimMat
    );
    balconyWallCap.position.set(stairCenterX, vipFloorY + 0.85, vipDeckStartZ + 0.04);
    scene.add(balconyWallCap);

    // 4 steps in both walkways up to Top VIP Recliner Terrace (0.14m rise each)
    const vipStepZone = 1.0;
    const vipSubCount = 4;
    const vipSubDepth = vipStepZone / vipSubCount;
    const vipSubRise = 0.56 / vipSubCount;
    const row7TopY = totalStairHeight + rowCount * rowRise; // 7.84m
    for (let vs = 0; vs < vipSubCount; vs++) {
      const vsTopY = row7TopY + (vs + 1) * vipSubRise;
      const vsZ = vipDeckStartZ + vs * vipSubDepth + vipSubDepth / 2;
      walkwayCenters.forEach((wx) => {
        const wStep = new THREE.Mesh(new THREE.BoxGeometry(walkwayW, vipSubRise, vipSubDepth), hallFloorMat);
        wStep.position.set(wx, vsTopY - vipSubRise / 2, vsZ);
        scene.add(wStep);

        const vipLed = new THREE.Mesh(new THREE.BoxGeometry(walkwayW - 0.12, 0.03, 0.045), stepLedMat);
        vipLed.position.set(wx, vsTopY + 0.008, vsZ - vipSubDepth / 2 + 0.03);
        scene.add(vipLed);
      });
    }

    // Place Top VIP Special Recliner Seats with normal comfortable front/rear spacing (z = -76.95m)
    const vipSeatXs = [
      ...blockSeatXs(-20.45, 3, 1.65), // Extreme Left 3 VIP Recliners
      ...blockSeatXs(-14.20, 5, 1.65), // Centre 5 VIP Recliners
      ...blockSeatXs(-2.80, 3, 1.65)   // Right 3 VIP Recliners
    ];
    vipSeatXs.forEach((vx, vi) => addVipRecliner(vx, vipFloorY, -76.95, `V${vi + 1}`));

    // Recessed Glass Projection Booth Window (Top Centre of Back/Top Wall at z = -76.08m, y = 11.8m)
    const projFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 0.12), seatObsidianMat);
    projFrame.position.set(audCenterX, 11.8, zEndWall - 0.06);
    scene.add(projFrame);
    const projGlassMat = new THREE.MeshStandardMaterial({
      color: 0x162230,
      emissive: new THREE.Color(0x2d3b4e),
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.8
    });
    cinemaScreenXState.projGlassMat = projGlassMat;
    const projGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 1.02), projGlassMat);
    projGlass.rotation.y = Math.PI;
    projGlass.position.set(audCenterX, 11.8, zEndWall - 0.13);
    scene.add(projGlass);

    // 3D Vertical Acoustic Wall Bays & Angled Surround Sound Speakers on BOTH Side Walls (x = -20.8m & x = +3.2m)
    const spkCabinetGeo = new THREE.BoxGeometry(0.32, 0.62, 0.42);
    const spkConeGeo = new THREE.CylinderGeometry(0.11, 0.07, 0.04, 16);
    spkConeGeo.rotateZ(Math.PI / 2);
    for (let b = 0; b < 6; b++) {
      const bayZ = -102.5 + b * 4.5;
      const bayLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, hallH - 0.6, 3.8), hallWallMat);
      bayLeft.position.set(hallMinX + 0.09, hallH / 2, bayZ);
      scene.add(bayLeft);

      const bayRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, hallH - 0.6, 3.8), hallWallMat);
      bayRight.position.set(hallMaxX - 0.09, hallH / 2, bayZ);
      scene.add(bayRight);
    }
    [-98.0, -92.5, -86.0, -80.5].forEach((sz, idx) => {
      // Keep all 4 side speakers cleanly tucked below the full-length sloped ScreenX wings
      const spkY = [6.6, 6.9, 8.3, 9.4][idx];
      // Left Wall Speaker
      const spkL = new THREE.Group();
      spkL.position.set(hallMinX + 0.28, spkY, sz);
      spkL.rotation.z = -0.22;
      spkL.add(new THREE.Mesh(spkCabinetGeo, seatObsidianMat));
      const coneL = new THREE.Mesh(spkConeGeo, ceilShadowMat);
      coneL.position.set(0.16, -0.06, 0);
      spkL.add(coneL);
      scene.add(spkL);

      // Right Wall Speaker (exact mirror)
      const spkR = new THREE.Group();
      spkR.position.set(hallMaxX - 0.28, spkY, sz);
      spkR.rotation.z = 0.22;
      spkR.add(new THREE.Mesh(spkCabinetGeo, seatObsidianMat));
      const coneR = new THREE.Mesh(spkConeGeo, ceilShadowMat);
      coneR.position.set(-0.16, -0.06, 0);
      spkR.add(coneR);
      scene.add(spkR);
    });

    // Sloped Wood/Brass Trim Rail along Left Auditorium Wall beside Incline (x = -20.6m)
    const wallSlopeCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, divLen), doorBrassTrimMat);
    wallSlopeCap.rotation.x = -divAngle;
    wallSlopeCap.position.set(hallMinX + 0.20, (5.3 + 8.5) / 2, (stairEndZ + divEndZ) / 2);
    scene.add(wallSlopeCap);

    // Giant True-Black Cinema Display + Full-Length Sloped 270-Degree ScreenX Panoramic Side Wings
    const displayW = 23.2;
    const displayH = 10.6;
    const displayY = 13.0; // Spans y = 7.7m to 18.3m under the 19.5m ceiling
    const microBezelMat = new THREE.MeshStandardMaterial({
      color: 0x070709,
      roughness: 0.65,
      metalness: 0.25,
      side: THREE.DoubleSide
    });
    const screenBezel = new THREE.Mesh(
      new THREE.BoxGeometry(displayW + 0.08, displayH + 0.08, 0.12),
      microBezelMat
    );
    screenBezel.position.set(hallCenterX, displayY, zEndWall - hallL + 0.06);
    scene.add(screenBezel);

    const screenMat = new THREE.MeshBasicMaterial({
      color: 0x020203,
      fog: false,
      side: THREE.DoubleSide
    });
    const screenSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(displayW, displayH),
      screenMat
    );
    screenSurface.position.set(hallCenterX, displayY, zEndWall - hallL + 0.15);
    scene.add(screenSurface);

    // Full-Length Sloped ScreenX Side Wings (z = -104.9m all the way to -76.2m, clean corner separation)
    const wingZStart = zEndWall - hallL + 0.1; // -104.9m
    const wingZSlopeStart = -94.0;
    const wingZEnd = -76.2;
    const wingTotalLen = wingZEnd - wingZStart; // 28.7m
    const wingYBotFlat = displayY - displayH / 2; // 7.7m
    const wingYBotBack = 11.2;
    const wingYTop = displayY + displayH / 2; // 18.3m

    const makeSlopedWingGeo = (pad, sideMode) => {
      const s = new THREE.Shape();
      s.moveTo(-pad, wingYBotFlat - pad);
      s.lineTo(wingZSlopeStart - wingZStart, wingYBotFlat - pad);
      s.lineTo(wingTotalLen + pad, wingYBotBack - pad);
      s.lineTo(wingTotalLen + pad, wingYTop + pad);
      s.lineTo(-pad, wingYTop + pad);
      s.closePath();
      const geo = new THREE.ShapeGeometry(s);
      // True ScreenX 270 peripheral UV mapping: left wing extends left 28%, right wing extends right 28%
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
      geo.rotateY(-Math.PI / 2); // Maps shape X (0..28.7) -> +Z
      return geo;
    };

    const wingBezelGeo = makeSlopedWingGeo(0.04, 'full');
    const leftWingScreenGeo = makeSlopedWingGeo(0.0, 'left');
    const rightWingScreenGeo = makeSlopedWingGeo(0.0, 'right');

    const leftWingBezel = new THREE.Mesh(wingBezelGeo, microBezelMat);
    leftWingBezel.position.set(hallMinX + 0.21, 0, wingZStart);
    scene.add(leftWingBezel);

    const leftScreenWing = new THREE.Mesh(leftWingScreenGeo, screenMat);
    leftScreenWing.position.set(hallMinX + 0.25, 0, wingZStart);
    scene.add(leftScreenWing);

    const rightWingBezel = new THREE.Mesh(wingBezelGeo, microBezelMat);
    rightWingBezel.position.set(hallMaxX - 0.21, 0, wingZStart);
    scene.add(rightWingBezel);

    const rightScreenWing = new THREE.Mesh(rightWingScreenGeo, screenMat);
    rightScreenWing.position.set(hallMaxX - 0.25, 0, wingZStart);
    scene.add(rightScreenWing);

    const CINEMA_PRE_SHOW_ADS = [
      'assets/ads/ad1.mp4',
      'assets/ads/ad2.mp4'
    ];
    cinemaScreenXState.adsList = CINEMA_PRE_SHOW_ADS;

    // Synchronized Triple-Screen VideoTexture setup for ScreenX (Full-Screen Cover + Sharp LinearFilter)
    const sxVideo = document.createElement('video');
    sxVideo.src = 'song/cinema_feature.mp4';
    sxVideo.loop = false;
    sxVideo.playsInline = true;
    sxVideo.preload = 'auto';
    sxVideo.crossOrigin = 'anonymous';
    sxVideo.muted = false;
    cinemaScreenXState.completedSlots = new Set();

    const advanceAdOrStartFeature = () => {
      const sx = cinemaScreenXState;
      sx.adIndex += 1;
      if (sx.adIndex < CINEMA_PRE_SHOW_ADS.length) {
        sxVideo.src = CINEMA_PRE_SHOW_ADS[sx.adIndex];
        sxVideo.load();
        sxVideo.play().catch(() => { });
        return;
      }
      sx.adIndex = -1;
      sx.adsDone = true;
      sxVideo.src = sx.featureSrc || 'song/cinema_feature.mp4';
      sxVideo.load();
      sx.isPlaying = true;
      sxVideo.play().catch(() => { });
      lastSeatBarKey = '';
    };

    sxVideo.addEventListener('error', () => {
      const sx = cinemaScreenXState;
      if (sx.adIndex >= 0) {
        advanceAdOrStartFeature();
        return;
      }
      if (sx.featureSrc && sx.featureSrc !== 'song/cinema_feature.mp4') {
        sx.featureSrc = 'song/cinema_feature.mp4';
        sxVideo.src = 'song/cinema_feature.mp4';
        sxVideo.load();
        if (sx.isPlaying) sxVideo.play().catch(() => { });
      }
    });

    sxVideo.addEventListener('ended', () => {
      const sx = cinemaScreenXState;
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
      lastSeatBarKey = '';
    });
    const sxTex = new THREE.VideoTexture(sxVideo);
    sxTex.colorSpace = THREE.SRGBColorSpace;
    sxTex.generateMipmaps = false;
    sxTex.minFilter = THREE.LinearFilter;
    sxTex.magFilter = THREE.LinearFilter;
    if (renderer && renderer.capabilities) {
      sxTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
    }

    // Crop/Cover video cleanly to fill 100% of the 22.8m x 10.6m Cinema Display
    const screenAspect = displayW / displayH;
    sxVideo.addEventListener('loadedmetadata', () => {
      if (!sxVideo.videoWidth || !sxVideo.videoHeight) return;
      const vidAspect = sxVideo.videoWidth / sxVideo.videoHeight;
      if (vidAspect < screenAspect) {
        // Video is taller than 2.15:1 -> crop top/bottom so it fills full display width & height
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

    cinemaScreenXState.video = sxVideo;
    cinemaScreenXState.tex = sxTex;
    cinemaScreenXState.mainMesh = screenSurface;
    cinemaScreenXState.leftWing = leftScreenWing;
    cinemaScreenXState.rightWing = rightScreenWing;
    cinemaScreenXState.idleMat = screenMat;
    cinemaScreenXState.videoMainMat = new THREE.MeshBasicMaterial({ map: sxTex, color: 0xffffff, fog: false });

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

    // Side ScreenX wings subtly dimmed (~36%) + feathered into rear darkness + smooth fade-in
    cinemaScreenXState.videoLeftWingMat = new THREE.MeshBasicMaterial({
      map: sxTex, color: 0x626875, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
    });
    cinemaScreenXState.videoRightWingMat = new THREE.MeshBasicMaterial({
      map: sxTex, color: 0x626875, alphaMap: featherTex, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide
    });
    cinemaScreenXState.videoWingMat = cinemaScreenXState.videoLeftWingMat;

    // Pre-Show "Silence Your Phones · VIEV Dolby Atmos" Intro Canvas Material
    const preCanv = document.createElement('canvas');
    preCanv.width = 1024;
    preCanv.height = 512;
    const preCtx = preCanv.getContext('2d');
    const preTex = new THREE.CanvasTexture(preCanv);
    preTex.colorSpace = THREE.SRGBColorSpace;
    cinemaScreenXState.preShowCtx = preCtx;
    cinemaScreenXState.preShowTex = preTex;
    cinemaScreenXState.preShowMat = new THREE.MeshBasicMaterial({ map: preTex, fog: false });
    cinemaScreenXState.preShowDoneSlots = new Set();

    // Warm spotlight illuminating the Premium Wood Wall & Double Doors from corridor
    const featureWallSpot = new THREE.PointLight(0xffedd1, 1.1, 16, 2.0);
    featureWallSpot.position.set(0, 3.8, zEndWall + 6);
    scene.add(featureWallSpot);
    cinemaScreenXState.hallBleedLights.push({ light: featureWallSpot, base: 1.1 });

    // 6. Warm Interior Point Lights along Main Promenade (Refined minimal ambient illumination)
    const lightSpacing = 12;
    const lightCount = Math.floor(MALL_LENGTH / lightSpacing);
    for (let i = 0; i < lightCount; i++) {
      const zPos = 8 - i * lightSpacing;

      // Soft architectural cream downlight (minimal cream reflection on floor)
      const spotLight = new THREE.PointLight(0xf7e3be, 0.58, 14, 2.0);
      spotLight.position.set(0, MALL_HEIGHT - 0.4, zPos);
      scene.add(spotLight);

      // Soft diffuse cream gallery wall wash
      const rightLight = new THREE.PointLight(0xf6e2bc, 0.22, 12, 2.0);
      rightLight.position.set(halfW - 1.5, 3.2, zPos);
      scene.add(rightLight);

      if (zPos <= -50) {
        cinemaScreenXState.hallBleedLights.push(
          { light: spotLight, base: 0.58 },
          { light: rightLight, base: 0.22 }
        );
      }
    }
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

    function onMouseDown(e) {
      if (isInsideJoystickZone(e.clientX, e.clientY, e.target)) return;
      if (lookTouchId !== null) return;
      isDraggingLook = true;
      lookTouchId = 'mouse';
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
    }

    function onMouseMove(e) {
      if (!isDraggingLook || lookTouchId !== 'mouse') return;
      const screenDeltaX = e.clientX - prevPointerX;
      const screenDeltaY = e.clientY - prevPointerY;

      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      const isPortrait = window.innerHeight > window.innerWidth;
      const visualDeltaX = isPortrait ? screenDeltaY : screenDeltaX;
      const visualDeltaY = isPortrait ? -screenDeltaX : screenDeltaY;

      targetYaw -= visualDeltaX * (0.0048 * lookSensitivity);
      targetPitch -= visualDeltaY * (0.0040 * lookSensitivity);
      targetPitch = Math.max(-0.65, Math.min(0.75, targetPitch));
    }

    function onMouseUp(e) {
      if (lookTouchId === 'mouse') {
        isDraggingLook = false;
        lookTouchId = null;
      }
    }

    element.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    element.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  /**
   * Laptop / Desktop Keyboard Controls (W/A/S/D & Arrow Keys + Shift)
   * Simultaneous Multi-Key Support: W+A, W+D, S+A, S+D diagonal walking
   */
  function setupKeyboardControls() {
    const hintPill = document.getElementById('space-desktop-hint');

    function getKeyAction(e) {
      const code = e.code || '';
      const key = (e.key || '').toLowerCase();
      if (code === 'KeyW' || key === 'w' || code === 'ArrowUp' || key === 'arrowup') return 'forward';
      if (code === 'KeyS' || key === 's' || code === 'ArrowDown' || key === 'arrowdown') return 'backward';
      if (code === 'KeyA' || key === 'a' || code === 'ArrowLeft' || key === 'arrowleft') return 'left';
      if (code === 'KeyD' || key === 'd' || code === 'ArrowRight' || key === 'arrowright') return 'right';
      if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') return 'sprint';
      return null;
    }

    function onKeyDown(e) {
      if (!isRunning) return;
      const action = getKeyAction(e);
      if (action) {
        keysPressed[action] = true;
        e.preventDefault();
        e.stopPropagation();
        if (hintPill) hintPill.style.opacity = '0.3';
      }
    }

    function onKeyUp(e) {
      const action = getKeyAction(e);
      if (action) {
        keysPressed[action] = false;
        e.preventDefault();
        e.stopPropagation();
      }
    }

    function onWindowBlur() {
      keysPressed.forward = false;
      keysPressed.backward = false;
      keysPressed.left = false;
      keysPressed.right = false;
      keysPressed.sprint = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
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
      camera.position.x += ((s.isSphere ? s.x + 0.08 : s.x) - camera.position.x) * 0.22;
      camera.position.z += ((s.isSphere ? s.z : s.z - 0.08) - camera.position.z) * 0.22;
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

    const getCinema2FloorY = (tx, tz) => {
      if (tx <= 18.5) return 0; // Top VIP Curved Balcony & Entry Landing
      if (tx < 38.5) return -5.40 * ((tx - 18.5) / 20.0); // 8 Curved Declining Tiers & Down-Stairs
      return -5.40;
    };

    const syncCinema2FloorY = () => {
      if (camera.position.x <= 5.8) return;
      const targetEyeY = getCinema2FloorY(camera.position.x, camera.position.z) + cameraY;
      if (Math.abs(targetEyeY - camera.position.y) < 0.02) {
        camera.position.y = targetEyeY;
      } else {
        camera.position.y += (targetEyeY - camera.position.y) * 0.45;
      }
      if (camera.position.y < targetEyeY) camera.position.y = targetEyeY;
    };
    syncCinema2FloorY();

    if (totalMag > 0.04) {
      const factor = totalMag > 1 ? totalMag : 1;
      const moveX = totalX / factor; // strafe right (+1) / left (-1)
      const moveZ = totalY / factor; // forward (-1) / backward (+1)

      const nowMoveMs = performance.now();
      const moveDt = Math.min(0.06, Math.max(0.004, (nowMoveMs - lastMovePerfMs) / 1000));
      lastMovePerfMs = nowMoveMs;
      const frameScale = moveDt * 60;
      const joySprintBoost = (isMobileDevice && Math.hypot(joyX, joyY) > 0.72) ? 1.45 : 1.0;
      const currentSpeed = (keysPressed.sprint ? WALK_SPEED * 2.15 : WALK_SPEED) * joySprintBoost * frameScale;
      const yaw = camera.rotation.y;

      // Direction vectors in X-Z ground plane
      // Forward (-Z) in camera yaw: (-sin(yaw), -cos(yaw))
      // Right (+X) in camera yaw:   ( cos(yaw), -sin(yaw))
      const deltaX = (-moveZ * (-Math.sin(yaw)) + moveX * Math.cos(yaw)) * currentSpeed;
      const deltaZ = (-moveZ * (-Math.cos(yaw)) + moveX * (-Math.sin(yaw))) * currentSpeed;

      // Axis-independent collision sliding (diagonal movement slides along walls smoothly)
      const onVipBalcony = camera.position.z < -76.2 && camera.position.z >= -78.95 && camera.position.y >= 7.0;
      let nextX = camera.position.x + deltaX;
      // Cinema 2 Closed Tunnel + Simple Rectangular Room with Declining Left-Side Seats
      const isValidCinema2Pos = (tx, tz) => {
        if (tx <= 5.8) return false;
        // Seg 1: x in [5.8, 13.05], z in [-73.05, -70.95]
        if (tx <= 13.05 && tz >= -73.05 && tz <= -70.95) return true;
        // Seg 2: x in [10.95, 13.05], z in [-73.05, -60.95]
        if (tx >= 10.95 && tx <= 13.05 && tz >= -73.05 && tz <= -60.95) return true;
        // Landing: x in [10.95, 15.4], z in [-63.05, -60.95]
        if (tx >= 10.95 && tx <= 15.4 && tz >= -63.05 && tz <= -60.95) return true;
        // Top VIP Balcony + 8 Curved Declining Tiers + Stairs (x = 15.2..38.8, z = -98.0..-46.5)
        if (tx >= 15.2 && tx <= 38.8 && tz >= -98.0 && tz <= -46.5) return true;
        // Lower Pit Floor (center 24.0, -72.3, R <= 42.5m)
        if (tx >= 38.0 && Math.hypot(tx - sphereDomeState.centerX, tz - sphereDomeState.centerZ) <= 42.5) return true;
        return false;
      };

      if (camera.position.x > 5.8) {
        const curFloorY = getCinema2FloorY(camera.position.x, camera.position.z);
        const c2Blocked = (tx, tz) => {
          const fy = getCinema2FloorY(tx, tz);
          if (Math.abs(fy - curFloorY) > 1.35) return true; // Prevent jumping off high tiers onto entry bridge
          for (let i = 0; i < cinemaSeatColliders.length; i++) {
            const c = cinemaSeatColliders[i];
            if (Math.abs(fy - c.minY) < 0.85 && tx >= c.minX - 0.24 && tx <= c.maxX + 0.24 && tz >= c.minZ - 0.24 && tz <= c.maxZ + 0.24) {
              return true;
            }
          }
          return false;
        };
        if ((isValidCinema2Pos(nextX, camera.position.z) && !c2Blocked(nextX, camera.position.z)) || (nextX <= 5.8 && Math.abs(camera.position.z - gate2State.z) < 0.95 && gate2State.openProgress > 0.35)) {
          camera.position.x = nextX;
        }
        const nextZ = camera.position.z + deltaZ;
        if (isValidCinema2Pos(camera.position.x, nextZ) && !c2Blocked(camera.position.x, nextZ)) {
          camera.position.z = nextZ;
        }
        syncCinema2FloorY();
        return;
      }

      if (camera.position.z < -95.8 || onVipBalcony) {
        // Upper Flat Floor behind stairs OR full-width Top VIP Balcony (-19.8m to +2.55m)
        nextX = Math.min(2.55, Math.max(-19.8, nextX));
      } else if (camera.position.z < -76.2) {
        if (camera.position.x < -1.6) {
          // Inside Inclined Auditorium Seating Area (-19.8m to -2.2m, separated from stairs by stair divider wall at -1.6m)
          nextX = Math.min(-2.2, Math.max(-19.8, nextX));
        } else {
          // Inside Walled Right-Side Staircase Corridor (-0.95m to +2.55m)
          nextX = Math.min(2.55, Math.max(-0.95, nextX));
        }
      } else if (camera.position.z < -66.0) {
        // Corridor tail (-5.2m to +5.2m) + Expanded Ticket Room (-19.7m to -6.5m) + Gate 2 entry
        const inGate2 = Math.abs(camera.position.z - gate2State.z) < 0.95 && gate2State.openProgress > 0.35;
        nextX = Math.min(inGate2 ? 7.2 : 5.2, Math.max(-19.7, nextX));
        // Glass Double Doorway collision at x = -6.0m (passable only when open & aligned with doorway)
        if (Math.abs(nextX - leftRoomDoorState.doorX) < 0.55) {
          const inGlassDoor = Math.abs(camera.position.z - leftRoomDoorState.doorZ) < 1.35 && leftRoomDoorState.openProgress > 0.35;
          if (!inGlassDoor) {
            nextX = camera.position.x;
          }
        }
      } else {
        nextX = Math.min(5.2, Math.max(-13.2, nextX));
      }
      if (nextX < -5.8 && camera.position.z >= -66.0 && [-12, -30, -48].some(divZ => Math.abs(camera.position.z - divZ) < 0.65)) {
        nextX = camera.position.x;
      }
      // Fixed glass storefront window collision (x = -6.0): central 4.4m doorway allows entrance
      if (nextX < -5.9 && camera.position.x >= -5.9) {
        if (camera.position.z <= 6.0 && camera.position.z >= -66.0) {
          const shopIdx = Math.floor((6.0 - camera.position.z) / 18.0);
          const shopCenterZ = 6.0 - shopIdx * 18.0 - 9.0;
          if (Math.abs(camera.position.z - shopCenterZ) > 1.95) {
            nextX = camera.position.x; // Blocked by fixed black tinted glass window!
          }
        }
      }
      // Physical Cinema Seat & Ticket Room Counter/Barrier Collision Helper
      const isBlockedBySeat = (x, z, curY) => {
        // Solid Ticket Room Counter (-17.8, -71.0), Stanchion Barriers, Planters & Lounge Sofa
        if (z >= -76.0 && z <= -66.0 && x < -6.0) {
          // Ticket Counter (including rounded end caps)
          if (x >= -18.61 && x <= -16.99 && z >= -74.21 && z <= -67.79) return true;
          // South & North Stanchion Rope Barriers
          if (x >= -16.86 && x <= -15.04 && ((z >= -70.38 && z <= -69.82) || (z >= -72.18 && z <= -71.62))) return true;
          // Left & Right Brushed-Gold Planters
          if (x >= -18.12 && x <= -17.28 && ((z >= -67.38 && z <= -66.52) || (z >= -75.48 && z <= -74.62))) return true;
          // Right-Side Burgundy Velvet Lounge Sofa
          if (x >= -11.95 && x <= -8.45 && z >= -75.95 && z <= -74.62) return true;
        }
        if ((z >= -76.0 && x <= 6.5) || cinemaSeatColliders.length === 0) return false;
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

      if (isBlockedBySeat(nextX, camera.position.z, camera.position.y)) {
        nextX = camera.position.x;
      }
      // Circular Sphere Dome boundary guard removed (handled cleanly by isValidCinema2Pos above)
      camera.position.x = nextX;

      let nextZ = camera.position.z + deltaZ;
      nextZ = Math.min(6.0, Math.max(-104.0, nextZ));
      // Keep player inside Left Dark Chocolate Room along Z (-75.2m to -66.8m)
      if (camera.position.x < -5.9 && camera.position.z >= -76.0 && camera.position.z <= -66.0) {
        nextZ = Math.max(-75.2, Math.min(-66.8, nextZ));
      }
      if (camera.position.x < -5.8 && camera.position.z >= -66.0 && [-12, -30, -48].some(divZ => Math.abs(nextZ - divZ) < 0.65)) {
        nextZ = camera.position.z;
      }
      // Physical Balcony Railing Guard over Entry Stairs (prevents falling off front edge at z = -78.95m when x > -1.6m)
      if (onVipBalcony && camera.position.x > -1.6) {
        nextZ = Math.max(-78.45, Math.min(-76.6, nextZ));
      } else if (camera.position.x < -1.6 && camera.position.z < -76.2) {
        nextZ = Math.max(-104.0, Math.min(-76.6, nextZ));
      } else if (Math.abs(nextZ - cinemaDoorState.doorZ) < 0.55) {
        const inDoorOpening = Math.abs(camera.position.x - cinemaDoorState.doorX) < 0.85 && cinemaDoorState.openProgress > 0.35;
        if (!inDoorOpening) {
          nextZ = camera.position.z;
        }
      }
      if (isBlockedBySeat(camera.position.x, nextZ, camera.position.y)) {
        nextZ = camera.position.z;
      }
      camera.position.z = nextZ;

      // Walkable Upstairs Height inside Cinema Hall only (z < -76.0m); Main Mall & Shops are always ground level (0)
      const getCinemaFloorY = (x, z, curY) => {
        if (z >= -76.0) return 0;
        if (z < -95.8) return 4.90;
        if (z >= -78.95 && curY >= 7.0) return 8.40; // Solid Top VIP Balcony across full width
        if (x < -1.6) {
          if (z >= -77.95) return 8.40;
          if (z >= -78.95) {
            const vipStep = Math.min(3, Math.max(0, Math.floor((z - (-78.95)) / 0.25)));
            return 7.84 + (vipStep + 1) * 0.14;
          }
          if (z > -94.0) {
            const subStep = Math.min(20, Math.max(0, Math.floor((z - (-94.0)) / (2.15 / 3))));
            return 4.90 + (subStep + 1) * 0.14;
          }
          return 4.90;
        }
        if (z < -79.0) {
          const stepIdx = Math.min(14, Math.max(0, Math.floor((-79.0 - z) / 1.2) + 1));
          return stepIdx * 0.35;
        }
        return 0;
      };
      const baseFloorY = getCinemaFloorY(camera.position.x, camera.position.z, camera.position.y);

      // Subtle natural human walking head bob smoothly tracking upstairs elevation
      walkStepTime += keysPressed.sprint ? 0.22 : 0.14;
      const targetEyeY = baseFloorY + cameraY + Math.sin(walkStepTime) * 0.022;
      camera.position.y += (targetEyeY - camera.position.y) * 0.16;
    } else {
      // Smooth return to resting eye level on current stair/incline/terrace (or ground 0 in mall/shops)
      let baseFloorY = 0;
      if (camera.position.z < -76.0) {
        if (camera.position.z < -95.8) {
          baseFloorY = 4.90;
        } else if (camera.position.z >= -78.95 && camera.position.y >= 7.0) {
          baseFloorY = 8.40;
        } else if (camera.position.x < -1.6) {
          if (camera.position.z >= -77.95) baseFloorY = 8.40;
          else if (camera.position.z >= -78.95) {
            const vipStep = Math.min(3, Math.max(0, Math.floor((camera.position.z - (-78.95)) / 0.25)));
            baseFloorY = 7.84 + (vipStep + 1) * 0.14;
          } else if (camera.position.z > -94.0) {
            const subStep = Math.min(20, Math.max(0, Math.floor((camera.position.z - (-94.0)) / (2.15 / 3))));
            baseFloorY = 4.90 + (subStep + 1) * 0.14;
          } else {
            baseFloorY = 4.90;
          }
        } else if (camera.position.z < -79.0) {
          const stepIdx = Math.min(14, Math.max(0, Math.floor((-79.0 - camera.position.z) / 1.2) + 1));
          baseFloorY = stepIdx * 0.35;
        }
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
      videoSrc: 'shows/drishyam_conclusion.mp4',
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

  function updateCinemaDoors() {
    if (!cinemaDoorState.doorGroup || !camera) return;
    const dist = Math.hypot(camera.position.x - cinemaDoorState.doorX, camera.position.z - cinemaDoorState.doorZ);
    // Testing mode: Gate 1 opens automatically when approaching
    cinemaDoorState.targetProgress = dist < 7.5 ? 1 : 0;
    const diff = cinemaDoorState.targetProgress - cinemaDoorState.openProgress;
    if (Math.abs(diff) > 0.001) {
      cinemaDoorState.openProgress += diff * 0.065;
      const angle = cinemaDoorState.openProgress * (Math.PI * 0.48);
      cinemaDoorState.doorGroup.rotation.y = angle;
    }
    if (gate2State.leftDoor && gate2State.rightDoor) {
      const g2Dist = Math.hypot(camera.position.x - gate2State.x, camera.position.z - gate2State.z);
      const g2Target = g2Dist < 5.5 ? 1 : 0;
      const g2Diff = g2Target - gate2State.openProgress;
      if (Math.abs(g2Diff) > 0.001) {
        gate2State.openProgress += g2Diff * 0.08;
        const slide = gate2State.openProgress * 1.18;
        gate2State.leftDoor.position.z = gate2State.z - 0.65 - slide;
        gate2State.rightDoor.position.z = gate2State.z + 0.65 + slide;
      }
    }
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
        // Consume 1 ticket for 1 entry, save allowed seats, and open Gate 1 automatically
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
    const dist = Math.hypot(camera.position.x - cinemaDoorState.doorX, camera.position.z - cinemaDoorState.doorZ);
    const shouldShow = !ticketBookingState.isOpen &&
      camera.position.z >= -76.2 &&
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
    const key = denied ? 'denied' : 'ready';
    if (lastGatePromptKey === key) return;
    lastGatePromptKey = key;
    bar.style.display = 'flex';
    bar.innerHTML = denied
      ? '<span style="color:#f87171;font-size:10px;font-weight:700;">❌ No Ticket · Buy at Counter</span>'
      : '<span style="color:#f5d580;font-size:10.5px;font-weight:700;letter-spacing:0.04em;">🎫 Show Ticket (Gate 1)</span>';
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

  // =========================================================================
  // CINEMA WEB AUDIO ENGINE (DOLBY ATMOS EQ, 3D SPATIAL PANNER, REVERB, COMP)
  // =========================================================================
  const cinemaAudioEngine = {
    ctx: null,
    src: null,
    lowShelf: null,
    midPeak: null,
    highShelf: null,
    convolver: null,
    wetGain: null,
    dryGain: null,
    comp: null,
    panner: null,
    modeIdx: 0,
    modes: ['Atmos', 'Bass', 'Dialogue', 'Pure']
  };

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

  function applyCinemaSoundMode() {
    const ae = cinemaAudioEngine;
    if (!ae.ctx) return;
    const mode = ae.modes[ae.modeIdx];
    const t = ae.ctx.currentTime;
    if (mode === 'Atmos') {
      ae.lowShelf.gain.setTargetAtTime(4.2, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(1.2, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(3.2, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0.18, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(0.95, t, 0.08);
    } else if (mode === 'Bass') {
      ae.lowShelf.gain.setTargetAtTime(9.5, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(-1.0, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(1.5, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0.14, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(0.95, t, 0.08);
    } else if (mode === 'Dialogue') {
      ae.lowShelf.gain.setTargetAtTime(-3.0, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(5.8, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(2.0, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0.05, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(1.0, t, 0.08);
    } else {
      ae.lowShelf.gain.setTargetAtTime(0, t, 0.08);
      ae.midPeak.gain.setTargetAtTime(0, t, 0.08);
      ae.highShelf.gain.setTargetAtTime(0, t, 0.08);
      ae.wetGain.gain.setTargetAtTime(0, t, 0.08);
      ae.dryGain.gain.setTargetAtTime(1.0, t, 0.08);
    }
  }

  function ensureCinemaAudioGraph() {
    const ae = cinemaAudioEngine;
    const vid = cinemaScreenXState.video;
    if (!vid) return;
    if (!ae.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      ae.ctx = ctx;
      ae.src = ctx.createMediaElementSource(vid);

      ae.lowShelf = ctx.createBiquadFilter();
      ae.lowShelf.type = 'lowshelf';
      ae.lowShelf.frequency.value = 72;

      ae.midPeak = ctx.createBiquadFilter();
      ae.midPeak.type = 'peaking';
      ae.midPeak.frequency.value = 2500;
      ae.midPeak.Q.value = 1.1;

      ae.highShelf = ctx.createBiquadFilter();
      ae.highShelf.type = 'highshelf';
      ae.highShelf.frequency.value = 6000;

      ae.comp = ctx.createDynamicsCompressor();
      ae.comp.threshold.value = -16;
      ae.comp.knee.value = 18;
      ae.comp.ratio.value = 4;
      ae.comp.attack.value = 0.005;
      ae.comp.release.value = 0.22;

      ae.convolver = ctx.createConvolver();
      ae.convolver.buffer = buildHallImpulseResponse(ctx, 0.38);
      ae.wetGain = ctx.createGain();
      ae.dryGain = ctx.createGain();

      ae.panner = ctx.createPanner();
      ae.panner.panningModel = 'HRTF';
      ae.panner.distanceModel = 'inverse';
      ae.panner.refDistance = 12;
      ae.panner.maxDistance = 60;
      ae.panner.rolloffFactor = 0.65;
      ae.panner.positionX.value = -8.8;
      ae.panner.positionY.value = 13.0;
      ae.panner.positionZ.value = -104.8;

      // Chain: src -> lowShelf -> midPeak -> highShelf -> (dry + convolver->wet) -> comp -> panner -> destination
      ae.src.connect(ae.lowShelf);
      ae.lowShelf.connect(ae.midPeak);
      ae.midPeak.connect(ae.highShelf);
      ae.highShelf.connect(ae.dryGain);
      ae.highShelf.connect(ae.convolver);
      ae.convolver.connect(ae.wetGain);
      ae.dryGain.connect(ae.comp);
      ae.wetGain.connect(ae.comp);
      ae.comp.connect(ae.panner);
      ae.panner.connect(ctx.destination);

      applyCinemaSoundMode();
    }
    if (ae.ctx.state === 'suspended') {
      ae.ctx.resume().catch(() => { });
    }
  }

  function updateCinemaSpatialAudioListener() {
    const ae = cinemaAudioEngine;
    if (!ae.ctx || !camera || ae.ctx.state !== 'running') return;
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

  function cycleCinemaSoundMode() {
    cinemaAudioEngine.modeIdx = (cinemaAudioEngine.modeIdx + 1) % cinemaAudioEngine.modes.length;
    ensureCinemaAudioGraph();
    applyCinemaSoundMode();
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
    seatSnackGroup.visible = true;
    seatSnackGroup.position.set(s.x - (s.isVip ? 0.42 : 0.36), s.floorY + (s.isVip ? 0.56 : 0.52), s.z - 0.18);
  }

  function sitInSeat(s) {
    if (!s || !camera) return;
    seatedState.active = true;
    seatedState.seat = s;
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
    updateSeatSnacksMesh();
    // Step out cleanly into the aisle/legroom in front of the seat
    camera.position.x = s.isSphere ? (s.x + 1.05) : s.x;
    camera.position.z = s.isSphere ? s.z : (s.z - (s.isVip ? 1.05 : 0.72));
    camera.position.y = s.floorY + cameraY;
    lastSeatBarKey = '';
  }

  function ensureSphereAudioGraph() {
    const sp = sphereDomeState;
    if (!sp.video) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sp.audioCtx) {
      try {
        const ctx = new AudioCtx();
        const src = ctx.createMediaElementSource(sp.video);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        const panner = ctx.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.refDistance = 12;
        panner.positionX.value = sp.centerX + 8.5;
        panner.positionY.value = 4.2;
        panner.positionZ.value = sp.centerZ;
        src.connect(analyser);
        analyser.connect(panner);
        panner.connect(ctx.destination);
        sp.audioCtx = ctx;
        sp.audioSrc = src;
        sp.analyser = analyser;
        sp.freqData = new Uint8Array(analyser.frequencyBinCount);
        sp.panner = panner;
      } catch (_) { }
    }
    if (sp.audioCtx && sp.audioCtx.state === 'suspended') {
      sp.audioCtx.resume().catch(() => { });
    }
  }

  function toggleSpherePlayback() {
    const sp = sphereDomeState;
    if (!sp.video) return;
    ensureSphereAudioGraph();
    if (sp.isPlaying) {
      sp.video.pause();
      sp.isPlaying = false;
    } else {
      sp.video.play().then(() => {
        sp.isPlaying = true;
        lastSeatBarKey = '';
      }).catch(() => { });
      sp.isPlaying = true;
    }
    lastSeatBarKey = '';
  }

  function updateSphereDome() {
    const sp = sphereDomeState;
    if (!sp.screenMesh || !camera) return;
    const insideSphere = camera.position.x > 6.5;
    if (!insideSphere && sp.isPlaying && sp.video) {
      sp.video.pause();
      sp.isPlaying = false;
      lastSeatBarKey = '';
    }
    const wantMat = (sp.isPlaying && sp.videoMat) ? sp.videoMat : sp.idleMat;
    if (sp.screenMesh.material !== wantMat) {
      sp.screenMesh.material = wantMat;
    }

    // 4DX Sub-bass energy from AnalyserNode
    let bass = 0;
    if (sp.isPlaying && sp.analyser && sp.freqData) {
      sp.analyser.getByteFrequencyData(sp.freqData);
      let sum = 0;
      for (let i = 0; i < 6; i++) sum += sp.freqData[i];
      bass = (sum / 6) / 255;
    }

    // Update 3D spatial listener inside Sphere Dome
    if (sp.audioCtx && sp.audioCtx.listener && insideSphere) {
      const l = sp.audioCtx.listener;
      const fwdX = -Math.sin(currentYaw);
      const fwdZ = -Math.cos(currentYaw);
      if (l.positionX) {
        l.positionX.value = camera.position.x;
        l.positionY.value = camera.position.y;
        l.positionZ.value = camera.position.z;
        l.forwardX.value = fwdX;
        l.forwardY.value = 0;
        l.forwardZ.value = fwdZ;
      }
    }

    // Smooth Dome dimming + audio-reactive rim pulse
    const dimTarget = sp.isPlaying ? 1 : 0;
    const diff = dimTarget - sp.dimCur;
    if (Math.abs(diff) > 0.001) {
      sp.dimCur += diff * 0.05;
    }
    const mult = Math.max(0, 1 - sp.dimCur);
    for (let i = 0; i < sp.lights.length; i++) {
      sp.lights[i].light.intensity = sp.lights[i].base * mult;
    }
    if (sp.rimMats) {
      const pulse = sp.isPlaying ? (0.04 + Math.pow(bass, 2) * 0.45) : mult;
      for (let i = 0; i < sp.rimMats.length; i++) {
        sp.rimMats[i].mat.emissiveIntensity = sp.rimMats[i].base * pulse;
      }
    }

    // 4DX Wind / Mist / Spark Particles inside Dome
    if (sp.particles) {
      const pMat = sp.particles.material;
      const targetOp = sp.isPlaying ? (0.28 + bass * 0.55) : 0;
      pMat.opacity += (targetOp - pMat.opacity) * 0.08;
      if (pMat.opacity > 0.01) {
        const pos = sp.particles.geometry.attributes.position;
        const speed = 1 + bass * 3.8;
        for (let i = 0; i < pos.count; i++) {
          let x = pos.getX(i) + sp.particleVel[i * 3] * speed;
          let y = pos.getY(i) + sp.particleVel[i * 3 + 1] * speed;
          let z = pos.getZ(i) + sp.particleVel[i * 3 + 2] * speed;
          if (x < 16.0) x = 42.0;
          if (y < -2.8 || y > 12.0) y = -1.0 + Math.random() * 11.0;
          if (z < -88.0 || z > -62.0) z = -86.0 + Math.random() * 22.0;
          pos.setXYZ(i, x, y, z);
        }
        pos.needsUpdate = true;
      }
    }

    // 4DX Sub-Bass Seat Vibration & Tilt when seated in a Sphere Pod
    if (seatedState.active && seatedState.seat && seatedState.seat.isSphere && sp.isPlaying && bass > 0.25) {
      const t = performance.now() * 0.025;
      const amp = (bass - 0.25) * 0.045;
      camera.position.y = seatedState.seat.floorY + cameraY + Math.sin(t) * amp;
      camera.rotation.z = Math.sin(t * 0.7) * amp * 0.35;
    } else if (camera.rotation.z !== 0) {
      camera.rotation.z *= 0.82;
      if (Math.abs(camera.rotation.z) < 0.0005) camera.rotation.z = 0;
    }
  }

  function toggleCinemaPlayback() {
    const sx = cinemaScreenXState;
    if (!sx.video) return;
    ensureCinemaAudioGraph();
    if (sx.inIntermission) {
      sx.inIntermission = false;
      sx.isPlaying = true;
      sx.video.play().catch(() => { });
      lastSeatBarKey = '';
      return;
    }
    if (sx.isPlaying) {
      sx.video.pause();
      sx.isPlaying = false;
    } else if (!sx.adsDone && sx.adIndex === -1 && sx.video.currentTime < 1.0 && !sx.video.ended && sx.adsList && sx.adsList.length > 0) {
      sx.featureSrc = sx.featureSrc || sx.video.getAttribute('src') || 'song/cinema_feature.mp4';
      sx.adIndex = 0;
      sx.video.src = sx.adsList[0];
      sx.video.load();
      sx.video.play().then(() => {
        sx.isPlaying = true;
        lastSeatBarKey = '';
      }).catch(() => { });
      sx.isPlaying = true;
    } else {
      sx.video.play().then(() => {
        sx.isPlaying = true;
        lastSeatBarKey = '';
      }).catch(() => { });
      sx.isPlaying = true;
    }
    lastSeatBarKey = '';
  }

  function renderIntermissionCard(secsLeft) {
    const ctx = cinemaScreenXState.preShowCtx;
    const tex = cinemaScreenXState.preShowTex;
    if (!ctx || !tex) return;
    ctx.fillStyle = '#07060a';
    ctx.fillRect(0, 0, 1024, 512);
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
    tex.needsUpdate = true;
  }

  function toggleScreenXMode() {
    cinemaScreenXState.screenXEnabled = !cinemaScreenXState.screenXEnabled;
    lastSeatBarKey = '';
  }

  function renderPreShowIntro(showName, secsLeft) {
    const ctx = cinemaScreenXState.preShowCtx;
    const tex = cinemaScreenXState.preShowTex;
    if (!ctx || !tex) return;
    ctx.fillStyle = '#040407';
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = 'rgba(242, 207, 116, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 952, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2cf74';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText('VIEV CINEMAS  ·  DOLBY ATMOS  ·  SCREENX 270°', 512, 130);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText(showName || 'FEATURE PRESENTATION', 512, 235);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '24px Arial, sans-serif';
    ctx.fillText('PLEASE SILENCE YOUR PHONES · SHOW STARTING IN', 512, 315);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 64px "Courier New", monospace';
    ctx.fillText(String(Math.max(1, Math.ceil(secsLeft))), 512, 405);
    tex.needsUpdate = true;
  }

  function updateCinemaScreenX() {
    const sx = cinemaScreenXState;
    if (!sx.mainMesh || !sx.leftWing || !sx.rightWing) return;

    // Smooth camera FOV zoom when Focus Screen is active + 3D spatial audio listener tracking
    updateCinemaSpatialAudioListener();
    if (camera) {
      const targetFov = (seatedState.active && seatFocusZoom) ? 46 : 65;
      if (Math.abs(camera.fov - targetFov) > 0.08) {
        camera.fov += (targetFov - camera.fov) * 0.12;
        camera.updateProjectionMatrix();
      }
    }

    // Auto-start & auto-stop Cinema playback strictly once per scheduled slot (with 4s Pre-Show Intro)
    const active = getActiveScheduledShow();
    const insideHall = camera && camera.position.z < -76.2;
    const slotKey = active ? `${active.show.id}_${active.slot.label}` : null;
    const alreadyPlayed = slotKey && sx.completedSlots && sx.completedSlots.has(slotKey);
    let showingPreIntro = false;

    if (active && insideHall && sx.video && !alreadyPlayed) {
      if (sx.activeSlotKey !== slotKey) {
        sx.activeSlotKey = slotKey;
        sx.preShowStartMs = performance.now();
        sx.adsDone = false;
        sx.adIndex = -1;
        sx.featureSrc = active.show.videoSrc;
        if (sx.activeShowId !== active.show.id) {
          sx.activeShowId = active.show.id;
          sx.video.src = active.show.videoSrc;
          sx.video.load();
        } else {
          sx.video.currentTime = 0;
        }
      }
      const preDone = sx.preShowDoneSlots && sx.preShowDoneSlots.has(slotKey);
      const preElapsed = (performance.now() - (sx.preShowStartMs || 0)) / 1000;
      if (!preDone && preElapsed < 4.0) {
        showingPreIntro = true;
        renderPreShowIntro(active.show.name, 4.0 - preElapsed);
      } else {
        if (sx.preShowDoneSlots) sx.preShowDoneSlots.add(slotKey);
        if (!sx.isPlaying && !sx.bumperActive && !sx.inIntermission && !sx.video.ended) {
          if (!sx.adsDone && sx.adIndex === -1 && sx.adsList && sx.adsList.length > 0) {
            sx.adIndex = 0;
            sx.video.src = sx.adsList[0];
            sx.video.load();
          }
          sx.isPlaying = true;
          sx.video.play().catch(() => { });
          lastSeatBarKey = '';
        }
      }
    } else if (!insideHall && sx.isPlaying && sx.video) {
      sx.video.pause();
      sx.isPlaying = false;
      lastSeatBarKey = '';
    }

    // Auto Intermission at 50% for feature-length movies (>= 30 min)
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
        renderIntermissionCard(12.0 - iElapsed);
      } else {
        sx.inIntermission = false;
        sx.isPlaying = true;
        sx.video.play().catch(() => { });
        lastSeatBarKey = '';
      }
    }

    const wantMainMat = (showingPreIntro || sx.inIntermission) ? sx.preShowMat : (sx.isPlaying && sx.videoMainMat ? sx.videoMainMat : sx.idleMat);
    if (sx.mainMesh.material !== wantMainMat) {
      sx.mainMesh.material = wantMainMat;
    }

    const wantWingVideo = sx.isPlaying && sx.screenXEnabled && sx.videoLeftWingMat && sx.videoRightWingMat;
    if (sx.leftWing.material !== (wantWingVideo ? sx.videoLeftWingMat : sx.idleMat)) {
      sx.leftWing.material = wantWingVideo ? sx.videoLeftWingMat : sx.idleMat;
      sx.rightWing.material = wantWingVideo ? sx.videoRightWingMat : sx.idleMat;
    }

    // Smooth 1.5s ScreenX Side-Wall Fade-In
    const wingTargetOp = wantWingVideo ? 1.0 : 0.0;
    if (sx.videoLeftWingMat && sx.videoRightWingMat) {
      sx.videoLeftWingMat.opacity += (wingTargetOp - sx.videoLeftWingMat.opacity) * 0.035;
      sx.videoRightWingMat.opacity = sx.videoLeftWingMat.opacity;
    }

    // Staged Theatre Dimming + Ads (45% lights) + Intermission (35% lights) + End-Credits (20% lights)
    const nearEndCredits = sx.adIndex === -1 && sx.isPlaying && sx.video && sx.video.duration >= 60 && sx.video.currentTime >= sx.video.duration - 12;
    let dimTarget = 0;
    if (sx.adIndex >= 0 && sx.isPlaying) dimTarget = 0.55;
    else if (sx.inIntermission) dimTarget = 0.65;
    else if (nearEndCredits) dimTarget = 0.80;
    else if (sx.isPlaying || showingPreIntro) dimTarget = 1;

    const diff = dimTarget - sx.dimCur;
    if (Math.abs(diff) > 0.0005) {
      sx.dimCur = Math.abs(diff) <= 0.002 ? dimTarget : sx.dimCur + diff * 0.032;
      const mult1 = Math.max(0, 1 - Math.min(1, sx.dimCur / 0.45));
      const mult2 = Math.max(0, 1 - Math.max(0, Math.min(1, (sx.dimCur - 0.25) / 0.50)));
      const mult3 = Math.max(0, 1 - Math.max(0, Math.min(1, (sx.dimCur - 0.45) / 0.55)));
      for (let i = 0; i < sx.lights.length; i++) {
        sx.lights[i].light.intensity = sx.lights[i].base * mult2;
      }
      if (sx.ceilPanelMat) sx.ceilPanelMat.emissiveIntensity = 0.55 * mult1;
      if (sx.globalDir) sx.globalDir.intensity = 0.85 * mult1;
      if (sx.coveMat) sx.coveMat.emissiveIntensity = 1.55 * mult2;
      if (sx.downlightMat) sx.downlightMat.emissiveIntensity = 1.8 * mult2;
      if (sx.projGlassMat) sx.projGlassMat.emissiveIntensity = 0.45 * mult2;
      if (sx.stepLedMat) sx.stepLedMat.emissiveIntensity = 0.95 * (0.01 + 0.99 * mult3);
      if (sx.seatArmLedMat) sx.seatArmLedMat.emissiveIntensity = 0.50 * (0.01 + 0.99 * mult3);
      if (sx.globalAmbient) sx.globalAmbient.intensity = 0.02 + 0.70 * mult3;
    }
    const bleedMult = insideHall ? Math.max(0, 1 - Math.max(0, Math.min(1, (sx.dimCur - 0.45) / 0.55))) : 1;
    for (let i = 0; i < sx.hallBleedLights.length; i++) {
      sx.hallBleedLights[i].light.intensity = sx.hallBleedLights[i].base * bleedMult;
    }
  }

  function updateCinemaSeatPrompt() {
    if (!camera || !stageElement || cinemaSeats.length === 0) return;
    const bar = ensureCinemaSeatBar();
    if (!bar) return;

    if (seatedState.active && seatedState.seat) {
      const isSphereSeat = !!seatedState.seat.isSphere;
      const sx = isSphereSeat ? sphereDomeState : cinemaScreenXState;
      const active = isSphereSeat ? null : getActiveScheduledShow();
      const showLabel = isSphereSeat ? 'VIEV SPHERE 4DX' : (active ? active.show.name : 'VIEV FEATURE');
      const key = `seated:${seatedState.seat.label}:${sx.isPlaying}:${!!sx.inIntermission}:${isSphereSeat}`;
      if (lastSeatBarKey === key) return;
      lastSeatBarKey = key;
      bar.innerHTML = '';
      bar.style.display = 'flex';

      const lbl = document.createElement('span');
      lbl.textContent = `${seatedState.seat.label} · ${showLabel}`;
      lbl.style.cssText = 'color:#f3d27a;font-size:10px;font-weight:600;letter-spacing:0.04em;margin-right:3px;';
      bar.appendChild(lbl);

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.textContent = sx.isPlaying ? '⏸ Pause' : (sx.inIntermission ? '▶ Resume' : (isSphereSeat ? '▶ Play 4DX' : '▶ Play Show'));
      playBtn.style.cssText = 'padding:3px 8px;border-radius:999px;border:1px solid #f0c966;background:rgba(240,201,102,0.24);color:#ffe49e;font-size:10px;font-weight:700;cursor:pointer;';
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isSphereSeat) toggleSpherePlayback();
        else toggleCinemaPlayback();
      });
      bar.appendChild(playBtn);

      const standBtn = document.createElement('button');
      standBtn.type = 'button';
      standBtn.textContent = 'Stand Up';
      standBtn.style.cssText = 'padding:3px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);color:#fff;font-size:10px;font-weight:600;cursor:pointer;';
      standBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        standUpFromSeat();
      });
      bar.appendChild(standBtn);
      return;
    }

    if (camera.position.z >= -76.0 && camera.position.x <= 6.5) {
      if (lastSeatBarKey !== 'hidden') {
        lastSeatBarKey = 'hidden';
        bar.style.display = 'none';
      }
      return;
    }

    // Find closest seat within 3.6m (matching player's tier height)
    let nearest = null;
    let nearestDist = Infinity;
    const approxFloorY = camera.position.y - cameraY;
    for (let i = 0; i < cinemaSeats.length; i++) {
      const s = cinemaSeats[i];
      if (Math.abs(approxFloorY - s.floorY) > 1.35) continue;
      const d = Math.hypot(camera.position.x - s.x, camera.position.z - s.z);
      if (d < 3.6 && d < nearestDist) {
        nearestDist = d;
        nearest = s;
      }
    }

    if (!nearest) {
      if (lastSeatBarKey !== 'hidden') {
        lastSeatBarKey = 'hidden';
        bar.style.display = 'none';
      }
      return;
    }

    // Gather nearby set of seats on the same row/block (up to 5 seats)
    const nearbySet = nearest.isSphere
      ? cinemaSeats
          .filter((s) => s.isSphere && Math.abs(s.x - nearest.x) < 0.5 && Math.abs(s.z - nearest.z) < 4.5)
          .sort((a, b) => a.z - b.z)
          .slice(0, 5)
      : cinemaSeats
          .filter((s) => !s.isSphere && Math.abs(s.z - nearest.z) < 0.45 && Math.abs(s.x - nearest.x) < 3.4)
          .sort((a, b) => a.x - b.x)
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
    let badge = document.getElementById('corner-ticket-badge');
    if (badge) return badge;
    const host = stageElement || document.body;
    badge = document.createElement('div');
    badge.id = 'corner-ticket-badge';
    badge.style.cssText = [
      'position:absolute', 'top:14px', 'right:14px', 'z-index:9990', 'display:none',
      'border-radius:6px',
      'background:linear-gradient(145deg, #f6f4ef, #e9e5dc)',
      'box-shadow:0 10px 28px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(0,0,0,0.1)',
      'color:#151515', 'font-family:"Courier New", monospace', 'pointer-events:auto', 'cursor:pointer',
      'overflow:hidden', 'max-width:295px'
    ].join(';');
    badge.title = 'Click to view full ticket';
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      openCornerTicketModal();
    });
    host.appendChild(badge);
    return badge;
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
    const badge = ensureCornerTicketBadge();
    if (!badge || !camera) return;
    const t = ticketBookingState.confirmedTicket;
    // Always show until player enters the Cinema Hall (z < -76.5)
    if (!t || camera.position.z < -76.5) {
      badge.style.display = 'none';
      return;
    }
    badge.style.display = 'block';
    const seatLabel = t.seats.join(', ');
    const isVip = t.seats.some(s => s.startsWith('V'));
    const slotMatch = TICKET_TIMINGS.find(s => s.time === t.time);
    const { totalMin } = getVievClockParts();
    const minsToShow = slotMatch ? (slotMatch.startMin - totalMin) : 99;
    const isUrgent = minsToShow <= 5 && minsToShow >= -25;
    badge.innerHTML = `
      <div style="display:flex;align-items:stretch;">
        <div style="padding:8px 10px;border-right:1.5px dashed #8a867e;flex:1;min-width:170px;">
          <div style="display:flex;justify-content:space-between;font-size:7.5px;font-weight:700;letter-spacing:0.04em;color:#333;">
            <span>VIEV .inc CINEMAS</span>
            <span>#20261127-0042</span>
          </div>
          <div style="font-family:Arial,sans-serif;font-size:13px;font-weight:900;color:#111;margin-top:3px;letter-spacing:0.02em;">${t.movie} <span style="font-size:8.5px;font-weight:600;color:#444;">(U/A)</span></div>
          <div style="font-size:8px;color:#444;margin-bottom:4px;">(∞) To Go. · 141 Min</div>
          <div style="font-family:Arial,sans-serif;font-size:10px;font-weight:800;color:#111;margin-bottom:3px;">HALL: 01 | SEAT: ${seatLabel}${isVip ? ' (VIP)' : ''}</div>
          <div style="font-size:7.5px;color:#333;line-height:1.35;">
            <div>DATE: NOV 27, 2026 · TIME: ${t.time}</div>
            <div>ADMISSION: ₹${t.total} · TKT-09876</div>
          </div>
          ${isUrgent ? '<div style="margin-top:4px;padding:2px 5px;border-radius:4px;background:#b91c1c;color:#fff;font-family:Arial,sans-serif;font-size:7.5px;font-weight:800;text-align:center;">🔔 SHOW STARTING · HEAD TO GATE 1</div>' : ''}
          <div style="margin-top:5px;height:14px;width:100%;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 3.5px,#111 3.5px 4.5px,transparent 4.5px 7px,#111 7px 9px,transparent 9px 11px);"></div>
        </div>
        <div style="padding:8px 7px;width:72px;display:flex;flex-direction:column;justify-content:space-between;background:rgba(0,0,0,0.02);">
          <div>
            <div style="font-size:7.5px;font-weight:700;color:#333;">VIEV .inc</div>
            <div style="font-family:Arial,sans-serif;font-size:9px;font-weight:900;color:#111;margin-top:2px;">${t.movie}</div>
            <div style="font-size:7px;color:#444;margin-top:2px;">${t.time}</div>
            <div style="font-size:7.5px;font-weight:700;color:#111;margin-top:3px;">HALL 01</div>
            <div style="font-size:7.5px;font-weight:800;color:#111;">${seatLabel}</div>
          </div>
          <div style="font-size:8px;font-weight:800;color:#111;">₹${t.total}</div>
        </div>
      </div>
    `;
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
    const showBeacon = camera.position.z < -76.2 && !seatedState.active && allowed.length > 0;
    if (!showBeacon) {
      if (seatWayfinderBeacon) seatWayfinderBeacon.visible = false;
      return;
    }
    const targetSeat = cinemaSeats.find(s => s.label === allowed[0]);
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
    const dist = Math.hypot(camera.position.x - leftRoomDoorState.doorX, camera.position.z - leftRoomDoorState.doorZ);
    leftRoomDoorState.targetProgress = dist < 5.8 ? 1 : 0;
    const diff = leftRoomDoorState.targetProgress - leftRoomDoorState.openProgress;
    if (Math.abs(diff) > 0.001) {
      leftRoomDoorState.openProgress += diff * 0.075;
      const angle = leftRoomDoorState.openProgress * (Math.PI * 0.48);
      leftRoomDoorState.frontLeaf.rotation.y = angle;
      leftRoomDoorState.backLeaf.rotation.y = -angle;
    }
  }

  /**
   * Render Loop
   */
  function animate() {
    if (!isRunning) return;

    currentYaw += (targetYaw - currentYaw) * 0.09;
    currentPitch += (targetPitch - currentPitch) * 0.09;

    camera.rotation.set(currentPitch, currentYaw, 0, 'YXZ');

    updatePlayerMovement();

    updateShopLedButtonUI();
    updateAllShopLightingFades();
    renderFirstShopLedScreen(false);
    updateCorridorLedProximityAudio();
    updateCinemaDoors();
    updateLeftRoomDoors();
    updateCinemaScreenX();
    updateSphereDome();
    updateCinemaSeatPrompt();
    updateTicketCounterPrompt();
    updateLoungeSofaPrompt();
    updateCinemaGatePrompt();
    updateSeatWayfinderBeacon();
    updateCornerTicketBadge();
    updateSiteClockTexture(false);

    renderer.render(scene, camera);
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

    initEngine();
    setTimeout(onWindowResize, 50);
    setTimeout(onWindowResize, 200);
  }

  /**
   * Close Dedicated SPACE Overlay & Return to Settings
   */
  function closeSpace() {
    if (cinemaScreenXState.video && cinemaScreenXState.isPlaying) {
      cinemaScreenXState.video.pause();
      cinemaScreenXState.isPlaying = false;
    }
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
