/* =========================================================================
   VIEV SPACE REAL-TIME DUO ENGINE (1711 VIRAT <-> 3009 DIGI)
   - BGMI-style Articulated 3D Avatar + Overhead Squad Nameplate & Voice Bars
   - Auto Live WebRTC Voice Chat (No separate voice toggle button)
   - Hybrid Multi-Transport Sync: WebRTC DataChannel (25Hz) + MQTT/WSS + Local SSE + BroadcastChannel
   - Real-Time Synced Cinema 1 & Cinema 2 Playback + Late-Join Catchup
   ========================================================================= */
(function () {
  'use strict';

  const MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt'
  ];
  const MQTT_TOPIC = 'viev/space/v1/duo_1711_3009/msg';
  const RTC_ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];

  function resolveUserProfile() {
    let sess = window.__vievActiveSession || null;
    if (!sess) {
      try {
        const sRaw = sessionStorage.getItem('viev_auth_session') || localStorage.getItem('viev_auth_session');
        if (sRaw) sess = JSON.parse(sRaw);
      } catch (_) { }
    }
    const codeRaw = sess && sess.code ? String(sess.code) : '';
    const roleRaw = sess && sess.role ? String(sess.role) : '';
    const isDigi = codeRaw === '3009' || codeRaw === '3011' || roleRaw === 'digi';
    const isUser = codeRaw === '1711' || roleRaw === 'user';
    if (!isDigi && !isUser) return null;

    if (isDigi) {
      return {
        myCode: '3009',
        myName: 'DIGI',
        mySquadNum: '2',
        myColor: '#ff8ec7',
        myHex: 0xff8ec7,
        myCoatHex: 0x261627,
        partnerCode: '1711',
        partnerName: 'VIRAT',
        partnerSquadNum: '1',
        partnerColor: '#f2cf74',
        partnerHex: 0xf2cf74,
        partnerCoatHex: 0x161a24
      };
    }
    return {
      myCode: '1711',
      myName: 'VIRAT',
      mySquadNum: '1',
      myColor: '#f2cf74',
      myHex: 0xf2cf74,
      myCoatHex: 0x161a24,
      partnerCode: '3009',
      partnerName: 'DIGI',
      partnerSquadNum: '2',
      partnerColor: '#ff8ec7',
      partnerHex: 0xff8ec7,
      partnerCoatHex: 0x261627
    };
  }

  // -------------------------------------------------------------------------
  // Pure-JS MQTT v3.1.1 over WebSocket Client (Zero External CDN Dependencies)
  // -------------------------------------------------------------------------
  function encodeVarLen(len) {
    const out = [];
    let x = len;
    do {
      let d = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) d = d | 128;
      out.push(d);
    } while (x > 0);
    return out;
  }

  const textEnc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  const textDec = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

  function utf8Bytes(str) {
    if (textEnc) return textEnc.encode(str);
    const arr = [];
    for (let i = 0; i < str.length; i++) arr.push(str.charCodeAt(i) & 0xff);
    return new Uint8Array(arr);
  }

  function utf8Str(bytes) {
    if (textDec) return textDec.decode(bytes);
    return String.fromCharCode.apply(null, bytes);
  }

  function buildMqttStr(str) {
    const b = utf8Bytes(str);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }

  function buildConnectPkt(clientId) {
    const vh = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x1e]);
    const cid = buildMqttStr(clientId);
    const rem = encodeVarLen(vh.length + cid.length);
    const pkt = new Uint8Array(1 + rem.length + vh.length + cid.length);
    let o = 0;
    pkt[o++] = 0x10;
    rem.forEach((b) => { pkt[o++] = b; });
    pkt.set(vh, o); o += vh.length;
    pkt.set(cid, o);
    return pkt;
  }

  function buildSubscribePkt(pktId, topic) {
    const t = buildMqttStr(topic);
    const remLen = 2 + t.length + 1;
    const rem = encodeVarLen(remLen);
    const pkt = new Uint8Array(1 + rem.length + remLen);
    let o = 0;
    pkt[o++] = 0x82;
    rem.forEach((b) => { pkt[o++] = b; });
    pkt[o++] = (pktId >> 8) & 0xff;
    pkt[o++] = pktId & 0xff;
    pkt.set(t, o); o += t.length;
    pkt[o] = 0x00;
    return pkt;
  }

  function buildPublishPkt(topic, payloadText) {
    const t = buildMqttStr(topic);
    const p = utf8Bytes(payloadText);
    const remLen = t.length + p.length;
    const rem = encodeVarLen(remLen);
    const pkt = new Uint8Array(1 + rem.length + remLen);
    let o = 0;
    pkt[o++] = 0x30;
    rem.forEach((b) => { pkt[o++] = b; });
    pkt.set(t, o); o += t.length;
    pkt.set(p, o);
    return pkt;
  }

  class MiniMqttWsClient {
    constructor(urls, topic, onMessage, onConnected) {
      this.urls = urls;
      this.topic = topic;
      this.onMessage = onMessage;
      this.onConnected = onConnected;
      this.ws = null;
      this.connected = false;
      this.closed = false;
      this.rxBuf = new Uint8Array(0);
      this.pingTimer = null;
      this.reconnTimer = null;
      this.backoff = 1000;
      this.urlIdx = 0;
      this.pktSeq = 1;
    }

    start() {
      this.closed = false;
      this._connect();
    }

    stop() {
      this.closed = true;
      this.connected = false;
      if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
      if (this.reconnTimer) { clearTimeout(this.reconnTimer); this.reconnTimer = null; }
      if (this.ws) {
        try { this.ws.close(); } catch (_) { }
        this.ws = null;
      }
    }

    _connect() {
      if (this.closed) return;
      const wsUrl = this.urls[this.urlIdx % this.urls.length];
      let ws;
      try {
        ws = new WebSocket(wsUrl, 'mqtt');
        ws.binaryType = 'arraybuffer';
      } catch (_) {
        this._scheduleReconnect();
        return;
      }
      this.ws = ws;
      this.rxBuf = new Uint8Array(0);

      ws.onopen = () => {
        if (this.closed || this.ws !== ws) return;
        const cid = 'viev_' + Math.random().toString(36).slice(2, 10) + '_' + (Date.now() % 10000);
        try { ws.send(buildConnectPkt(cid)); } catch (_) { }
      };

      ws.onmessage = (ev) => {
        if (this.closed || !(ev.data instanceof ArrayBuffer)) return;
        const chunk = new Uint8Array(ev.data);
        const merged = new Uint8Array(this.rxBuf.length + chunk.length);
        merged.set(this.rxBuf, 0);
        merged.set(chunk, this.rxBuf.length);
        this.rxBuf = merged;
        this._parsePackets();
      };

      ws.onerror = () => { };
      ws.onclose = () => {
        const wasSame = this.ws === ws;
        if (wasSame) this.ws = null;
        this.connected = false;
        if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
        if (!this.closed && wasSame) this._scheduleReconnect();
      };
    }

    _scheduleReconnect() {
      if (this.closed || this.reconnTimer) return;
      this.urlIdx++;
      const delay = this.backoff;
      this.backoff = Math.min(8000, Math.round(this.backoff * 1.6));
      this.reconnTimer = setTimeout(() => {
        this.reconnTimer = null;
        this._connect();
      }, delay);
    }

    _parsePackets() {
      let buf = this.rxBuf;
      while (buf.length >= 2) {
        const type = buf[0] & 0xf0;
        const flags = buf[0] & 0x0f;
        let mult = 1;
        let remLen = 0;
        let idx = 1;
        let completeLenHeader = false;
        while (idx < buf.length && idx <= 4) {
          const b = buf[idx++];
          remLen += (b & 127) * mult;
          if ((b & 128) === 0) {
            completeLenHeader = true;
            break;
          }
          mult *= 128;
        }
        if (!completeLenHeader || buf.length < idx + remLen) break;

        const body = buf.subarray(idx, idx + remLen);
        buf = buf.subarray(idx + remLen);

        if (type === 0x20) {
          // CONNACK
          if (body.length >= 2 && body[1] === 0) {
            this.connected = true;
            this.backoff = 1000;
            try { this.ws.send(buildSubscribePkt(this.pktSeq++, this.topic)); } catch (_) { }
            if (this.pingTimer) clearInterval(this.pingTimer);
            this.pingTimer = setInterval(() => {
              if (this.ws && this.ws.readyState === 1) {
                try { this.ws.send(new Uint8Array([0xc0, 0x00])); } catch (_) { }
              }
            }, 12000);
            if (this.onConnected) this.onConnected();
          }
        } else if (type === 0x30 && body.length >= 2) {
          // PUBLISH
          const tLen = (body[0] << 8) | body[1];
          let pos = 2 + tLen;
          const qos = (flags >> 1) & 0x03;
          if (qos > 0) pos += 2;
          if (pos <= body.length) {
            const msgStr = utf8Str(body.subarray(pos));
            try {
              const parsed = JSON.parse(msgStr);
              if (this.onMessage) this.onMessage(parsed);
            } catch (_) { }
          }
        }
      }
      this.rxBuf = buf;
    }

    publish(obj) {
      if (!this.connected || !this.ws || this.ws.readyState !== 1) return false;
      try {
        this.ws.send(buildPublishPkt(this.topic, JSON.stringify(obj)));
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  // -------------------------------------------------------------------------
  // BGMI-Style Articulated 3D Partner Avatar Builder
  // -------------------------------------------------------------------------
  function createPartnerAvatar(profile) {
    const THREE = window.THREE;
    if (!THREE) return null;

    const isGirl = profile.partnerCode === '3009';
    const root = new THREE.Group();
    root.visible = false;

    const coatMat = new THREE.MeshStandardMaterial({
      color: profile.partnerCoatHex,
      roughness: 0.45,
      metalness: 0.25
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: profile.partnerHex,
      emissive: new THREE.Color(profile.partnerHex),
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.65
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: 0x101218,
      roughness: 0.65,
      metalness: 0.12
    });
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0x1a111c,
      roughness: 0.52,
      metalness: 0.18
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: isGirl ? 0x16121a : 0x0a0b0f,
      roughness: 0.4,
      metalness: 0.3
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: isGirl ? 0xf0cbb0 : 0xe6bfa0,
      roughness: 0.52,
      metalness: 0.04
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: isGirl ? 0x1b1215 : 0x161214,
      roughness: 0.55,
      metalness: 0.14
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x141418 });
    const lipMat = new THREE.MeshBasicMaterial({ color: 0xd96b8a });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf093ab, transparent: true, opacity: 0.45 });

    // Local forward faces -Z cleanly so avatarRoot.rotation.y === cameraYaw!
    const hipsGroup = new THREE.Group();
    hipsGroup.position.set(0, 0.86, 0);
    root.add(hipsGroup);

    const torsoGroup = new THREE.Group();
    hipsGroup.add(torsoGroup);

    if (isGirl) {
      // Feminine fitted cropped jacket + contoured waist + high-waist pleated skirt
      const upperChest = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.20), coatMat);
      upperChest.position.set(0, 0.38, 0);
      torsoGroup.add(upperChest);

      const slimWaist = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.20, 0.175), coatMat);
      slimWaist.position.set(0, 0.16, 0);
      torsoGroup.add(slimWaist);

      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.045, 0.19), accentMat);
      belt.position.set(0, 0.08, 0);
      torsoGroup.add(belt);

      // Pleated mini-skirt flare around hips
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.26, 16), skirtMat);
      skirt.position.set(0, -0.05, 0);
      hipsGroup.add(skirt);

      const skirtHem = new THREE.Mesh(new THREE.CylinderGeometry(0.236, 0.245, 0.024, 16), accentMat);
      skirtHem.position.set(0, -0.17, 0);
      hipsGroup.add(skirtHem);

      const zipStripe = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.208), accentMat);
      zipStripe.position.set(0, 0.30, 0);
      torsoGroup.add(zipStripe);
    } else {
      const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.23), coatMat);
      torsoMesh.position.set(0, 0.28, 0);
      torsoGroup.add(torsoMesh);

      const lapelStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.242), accentMat);
      lapelStripe.position.set(0, 0.28, 0);
      torsoGroup.add(lapelStripe);

      const backEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.015), accentMat);
      backEmblem.position.set(0, 0.42, 0.12);
      torsoGroup.add(backEmblem);
    }

    // Arms pivoted at shoulders
    function buildArm(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * (isGirl ? 0.215 : 0.265), 0.50, 0);
      const w = isGirl ? 0.088 : 0.11;
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, w), coatMat);
      sleeve.position.set(0, -0.20, 0);
      pivot.add(sleeve);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(w + 0.008, 0.032, w + 0.008), accentMat);
      cuff.position.set(0, -0.39, 0);
      pivot.add(cuff);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.09, w * 0.78), skinMat);
      hand.position.set(0, -0.46, 0);
      pivot.add(hand);
      return pivot;
    }
    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    torsoGroup.add(leftArm);
    torsoGroup.add(rightArm);

    // Head pivoted at neck
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.56, 0);
    torsoGroup.add(headPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(isGirl ? 0.048 : 0.06, isGirl ? 0.056 : 0.07, 0.10, 10), skinMat);
    neck.position.set(0, 0.04, 0);
    headPivot.add(neck);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(isGirl ? 0.21 : 0.23, 0.235, isGirl ? 0.21 : 0.23), skinMat);
    headMesh.position.set(0, 0.195, 0);
    headPivot.add(headMesh);

    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(isGirl ? 0.232 : 0.246, 0.085, isGirl ? 0.232 : 0.248), hairMat);
    hairTop.position.set(0, 0.295, 0.005);
    headPivot.add(hairTop);

    if (isGirl) {
      // Long flowing female hairstyle: lush back hair cascading over shoulders + side face-framing strands
      const longHairBack = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.44, 0.085), hairMat);
      longHairBack.position.set(0, 0.09, 0.105);
      headPivot.add(longHairBack);

      const lowerHairTip = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.16, 0.075), hairMat);
      lowerHairTip.position.set(0, -0.14, 0.115);
      headPivot.add(lowerHairTip);

      // Soft cheek-framing hair locks left & right
      [-0.108, 0.108].forEach((hx) => {
        const lock = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.07), hairMat);
        lock.position.set(hx, 0.13, -0.02);
        headPivot.add(lock);
      });

      // Side-swept forehead bangs
      const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.042, 0.045), hairMat);
      bangs.position.set(-0.02, 0.275, -0.102);
      bangs.rotation.z = -0.14;
      headPivot.add(bangs);

      // Expressive eyes, subtle blush & rose lips
      [-0.046, 0.046].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.025, 0.015), eyeMat);
        eye.position.set(ex, 0.208, -0.106);
        headPivot.add(eye);
        const lash = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.008, 0.016), eyeMat);
        lash.position.set(ex * 1.06, 0.223, -0.106);
        headPivot.add(lash);
        const blush = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.008), blushMat);
        blush.position.set(ex * 1.25, 0.175, -0.106);
        headPivot.add(blush);
      });
      const lips = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.015, 0.012), lipMat);
      lips.position.set(0, 0.132, -0.106);
      headPivot.add(lips);
    } else {
      const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.244, 0.14, 0.07), hairMat);
      hairBack.position.set(0, 0.225, 0.105);
      headPivot.add(hairBack);

      [-0.052, 0.052].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.015), eyeMat);
        eye.position.set(ex, 0.21, -0.116);
        headPivot.add(eye);
      });
    }

    // Studio Headset (signature VIEV audio wear with glowing side rings!)
    const headSpan = isGirl ? 0.245 : 0.265;
    const earOffset = isGirl ? 0.122 : 0.132;
    const headband = new THREE.Mesh(new THREE.BoxGeometry(headSpan, 0.028, 0.048), bootMat);
    headband.position.set(0, 0.345, 0);
    headPivot.add(headband);
    [-1, 1].forEach((side) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.034, 14), bootMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * earOffset, 0.205, 0);
      headPivot.add(cup);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.039, 14), accentMat);
      ring.rotation.z = Math.PI / 2;
      ring.position.set(side * (earOffset + 0.003), 0.205, 0);
      headPivot.add(ring);
    });

    // Legs pivoted at hips
    function buildLeg(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * (isGirl ? 0.095 : 0.115), 0, 0);
      const lw = isGirl ? 0.112 : 0.145;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.74, lw + 0.01), pantsMat);
      leg.position.set(0, -0.37, 0);
      pivot.add(leg);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.01, 0.11, 0.20), bootMat);
      shoe.position.set(0, -0.80, -0.024);
      pivot.add(shoe);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.014, 0.026, 0.206), accentMat);
      sole.position.set(0, -0.845, -0.024);
      pivot.add(sole);
      return pivot;
    }
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);
    hipsGroup.add(leftLeg);
    hipsGroup.add(rightLeg);

    // Subtle ground glow ring under player feet
    const footRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.39, 32),
      new THREE.MeshBasicMaterial({
        color: profile.partnerHex,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide
      })
    );
    footRing.rotation.x = -Math.PI / 2;
    footRing.position.set(0, 0.02, 0);
    root.add(footRing);

    // BGMI Overhead Floating Nameplate Sprite
    const tagCanv = document.createElement('canvas');
    tagCanv.width = 512;
    tagCanv.height = 128;
    const tagCtx = tagCanv.getContext('2d');
    const tagTex = new THREE.CanvasTexture(tagCanv);
    if (THREE.SRGBColorSpace) tagTex.colorSpace = THREE.SRGBColorSpace;
    const tagMat = new THREE.SpriteMaterial({
      map: tagTex,
      transparent: true,
      depthTest: true,
      depthWrite: false
    });
    const tagSprite = new THREE.Sprite(tagMat);
    tagSprite.position.set(0, 2.08, 0);
    tagSprite.scale.set(1.65, 0.41, 1);
    root.add(tagSprite);

    // Never allow frustum-cull flickers when standing close beside partner
    root.traverse((obj) => { obj.frustumCulled = false; });

    return {
      root,
      hipsGroup,
      torsoGroup,
      headPivot,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      footRing,
      tagCanv,
      tagCtx,
      tagTex,
      tagMat,
      tagSprite,
      lastTagDrawMs: 0
    };
  }

  function redrawNameplate(avatar, profile, distMeters, subText, voiceLevel, dimInMovie) {
    if (!avatar || !avatar.tagCtx) return;
    const ctx = avatar.tagCtx;
    ctx.clearRect(0, 0, 512, 128);

    const alpha = dimInMovie ? 0.52 : 0.94;
    ctx.save();
    ctx.globalAlpha = alpha;

    // Rounded dark pill background
    ctx.fillStyle = 'rgba(10, 12, 18, 0.86)';
    ctx.strokeStyle = profile.partnerColor;
    ctx.lineWidth = 3.5;
    roundRect(ctx, 24, 14, 464, 96, 48);
    ctx.fill();
    ctx.stroke();

    // Squad number circle (#1 or #2 BGMI badge)
    ctx.fillStyle = profile.partnerColor;
    ctx.beginPath();
    ctx.arc(76, 62, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d0e12';
    ctx.font = '900 28px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(profile.partnerSquadNum, 76, 63);

    // Player Name + Code
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 31px Arial, sans-serif';
    ctx.fillText(`${profile.partnerName}`, 118, 49);

    ctx.fillStyle = profile.partnerColor;
    ctx.font = 'bold 20px "Courier New", monospace';
    const dStr = `${Math.max(0, Math.round(distMeters))}m`;
    ctx.fillText(`${dStr}${subText ? ' · ' + subText : ''}`, 118, 84);

    // Animated Green Voice Equalizer Bars on the right
    const speaking = voiceLevel > 0.055;
    const barHeights = speaking
      ? [
          12 + Math.min(28, voiceLevel * 52),
          18 + Math.min(34, voiceLevel * 75 * (0.7 + 0.3 * Math.sin(performance.now() * 0.02))),
          14 + Math.min(30, voiceLevel * 60 * (0.7 + 0.3 * Math.cos(performance.now() * 0.024))),
          10 + Math.min(24, voiceLevel * 45)
        ]
      : [8, 8, 8, 8];
    const barColor = speaking ? '#4ade80' : 'rgba(255,255,255,0.28)';
    ctx.fillStyle = barColor;
    barHeights.forEach((bh, idx) => {
      const bx = 414 + idx * 12;
      const by = 62 - bh / 2;
      roundRect(ctx, bx, by, 7, bh, 3.5);
      ctx.fill();
    });

    ctx.restore();
    avatar.tagTex.needsUpdate = true;
    avatar.tagMat.opacity = dimInMovie ? 0.58 : 1.0;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // -------------------------------------------------------------------------
  // Main Multiplayer Controller
  // -------------------------------------------------------------------------
  let profile = null;
  let instanceId = '';
  let active = false;
  let bridge = null;

  // Network transports
  let bc = null;
  let sse = null;
  let mqttClient = null;
  let isLocalHost = false;

  // WebRTC Voice & DataChannel
  let pc = null;
  let dc = null;
  let audioTransceiver = null;
  let localMicStream = null;
  let micPromise = null;
  let micDenied = false;
  let remoteAudioEl = null;
  let remoteVoiceAnalyser = null;
  let remoteVoiceData = null;
  let remoteVoiceLevel = 0;
  let localVoiceAnalyser = null;
  let localVoiceData = null;
  let localVoiceLevel = 0;
  let pendingIceCandidates = [];
  let rtcConnected = false;
  let rtcAudioFlowing = false;
  let lastRtcAudioBytes = 0;
  let rtcAudioLevel = 0;
  let partnerJoinedMs = 0;
  let offerSentForPc = false;
  let fallbackVoiceProc = null;
  let fallbackNextPlayTime = 0;
  let fallbackVoiceLevel = 0;
  let fallbackSendQueue = [];
  let fallbackSendLastMs = 0;
  let suppressMicSendUntilMs = 0;
  let firstTapHandler = null;
  let makingOffer = false;
  let lastIceResetMs = 0;
  const isSecureMicContext = Boolean(
    (typeof window !== 'undefined' && (window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );

  // Remote partner state
  const partner = {
    online: false,
    lastSeenMs: 0,
    targetX: 0,
    targetY: 1.7,
    targetZ: 3,
    targetYaw: 0,
    targetPitch: 0,
    curX: 0,
    curY: 1.7,
    curZ: 3,
    curYaw: 0,
    curPitch: 0,
    seated: false,
    sofa: false,
    hall: 0,
    seatLabel: '',
    seatFloorY: 0,
    isVip: false,
    walkPhase: 0,
    smoothSpeed: 0,
    hasInitialPos: false
  };
  let avatar = null;

  // Cinema remote live state cache (for Hall 1 & Hall 2)
  const remoteCinemaCache = { 1: null, 2: null };
  let lastAppliedCinemaSig = { 1: '', 2: '' };

  // Timers & deduplication
  const seenMsgIds = new Set();
  const seenOrder = [];
  let msgCounter = 0;
  let heartbeatTimer = null;
  let lastFastMoveSentMs = 0;
  let lastMqttMoveSentMs = 0;
  let lastPresenceSentMs = 0;
  let lastCinemaHeartbeatMs = 0;
  let lastClockPingMs = 0;
  let clockOffsetMs = 0; // remoteWall - localWall
  let bestClockRttMs = Infinity;
  let lastSentPos = { x: 0, y: 0, z: 0, yaw: 0, seated: false, sofa: false, hall: 0 };

  function markSeen(id) {
    if (!id) return false;
    if (seenMsgIds.has(id)) return true;
    seenMsgIds.add(id);
    seenOrder.push(id);
    if (seenOrder.length > 1500) {
      const old = seenOrder.shift();
      seenMsgIds.delete(old);
    }
    return false;
  }

  function nextMsgId() {
    msgCounter++;
    return `${instanceId}_${Date.now()}_${msgCounter}`;
  }

  function showSpaceToast(text, accentColor) {
    const stage = document.getElementById('space-landscape-stage');
    if (!stage) return;
    let el = document.getElementById('space-mp-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'space-mp-toast';
      el.style.cssText = [
        'position:absolute', 'top:16px', 'left:50%', 'transform:translateX(-50%) translateY(-10px)',
        'z-index:35', 'padding:6px 14px', 'border-radius:999px',
        'background:rgba(12,14,20,0.88)', 'backdrop-filter:blur(12px)', '-webkit-backdrop-filter:blur(12px)',
        'color:#fff', 'font-size:11px', 'font-weight:700', 'letter-spacing:0.04em',
        'box-shadow:0 6px 22px rgba(0,0,0,0.48)', 'pointer-events:none',
        'opacity:0', 'transition:opacity 0.24s ease, transform 0.24s ease'
      ].join(';');
      stage.appendChild(el);
    }
    el.style.border = `1px solid ${accentColor || 'rgba(242,207,116,0.55)'}`;
    el.textContent = text;
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(el._hideT);
    el._hideT = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(-50%) translateY(-10px)';
    }, 3400);
  }

  function updateTitleBadgePresence() {
    const badge = document.querySelector('.space-title-badge');
    if (!badge || !profile) return;
    const beacon = badge.querySelector('.gold-beacon');
    const span = badge.querySelector('span:last-child');
    if (!span) return;
    if (partner.online) {
      const hallTag = partner.hall === 1 ? 'Cinema 1' : (partner.hall === 2 ? 'Cinema 2' : 'Promenade');
      let voiceTag = '';
      if (!isSecureMicContext) voiceTag = ' · HTTPS FOR MIC';
      else if (micDenied) voiceTag = ' · ALLOW MIC';
      else if (rtcAudioFlowing) voiceTag = ' · LIVE VOICE';
      else if (localMicStream && performance.now() - partnerJoinedMs > 4500) voiceTag = ' · CLEAR RELAY';
      else if (localMicStream) voiceTag = ' · CONNECTING VOICE';
      span.textContent = `${profile.partnerName} IN ${hallTag.toUpperCase()}${voiceTag}`;
      if (beacon) beacon.style.background = (rtcAudioFlowing || localMicStream) ? '#4ade80' : profile.partnerColor;
    } else {
      span.textContent = 'Luxe Promenade';
      if (beacon) beacon.style.background = '';
    }
  }

  // -------------------------------------------------------------------------
  // Transport Dispatch (DataChannel + BroadcastChannel + Local SSE + MQTT)
  // -------------------------------------------------------------------------
  function sendSignal(kind, payload, opts) {
    if (!active || !profile) return;
    const options = opts || {};
    const msg = {
      kind,
      senderCode: profile.myCode,
      instanceId,
      msgId: nextMsgId(),
      ts: Date.now(),
      payload
    };
    markSeen(msg.msgId);

    // 1. P2P DataChannel (ultra-low latency)
    if (!options.skipDc && dc && dc.readyState === 'open') {
      try {
        dc.send(JSON.stringify(msg));
        if (options.dcOnly) return;
      } catch (_) { }
    }

    // 2. Same-browser tab BroadcastChannel
    if (bc) {
      try { bc.postMessage(msg); } catch (_) { }
    }

    // 3. Localhost / LAN Express-like SSE Relay
    if (isLocalHost) {
      fetch('/api/space/signal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msg)
      }).catch(() => { });
    }

    // 4. Global Cross-Device MQTT over WSS (works seamlessly on Vercel)
    if (mqttClient) {
      mqttClient.publish(msg);
    }
  }

  function handleIncoming(msg) {
    if (!active || !msg || !profile) return;
    if (msg.instanceId === instanceId) return;
    // Allow either the designated partner code (1711 <-> 3009)
    if (msg.senderCode && msg.senderCode !== profile.partnerCode) return;
    if (markSeen(msg.msgId)) return;

    const wasOffline = !partner.online;
    partner.online = true;
    partner.lastSeenMs = performance.now();

    if (wasOffline) {
      partnerJoinedMs = performance.now();
      showSpaceToast(`${profile.partnerName} (${profile.partnerCode}) entered VIEV Space`, profile.partnerColor);
      updateTitleBadgePresence();
      // Immediately share our pose + live cinema state with the arriving partner!
      pushHelloSnapshot(true);
    }

    const kind = msg.kind;
    const p = msg.payload || {};

    if (kind === 'hello' || kind === 'presence' || kind === 'move') {
      applyPartnerPose(p);
      if (p.cinema1) handleIncomingCinemaSync(1, p.cinema1, msg.ts);
      if (p.cinema2) handleIncomingCinemaSync(2, p.cinema2, msg.ts);

      if (kind === 'hello') {
        if (!p.isReply) {
          pushHelloSnapshot(true);
          if (profile.myCode === '1711') {
            closeRtc();
            ensureRtcPeerConnection(true);
          }
        } else if (profile.myCode === '1711') {
          ensureRtcPeerConnection(!offerSentForPc);
        }
      }
      if (kind === 'presence' && !rtcConnected && profile.myCode === '1711' && (!pc || pc.connectionState === 'closed' || pc.connectionState === 'failed')) {
        ensureRtcPeerConnection(true);
      }
    } else if (kind === 'bye') {
      partner.online = false;
      if (avatar) avatar.root.visible = false;
      updateTitleBadgePresence();
      closeRtc();
    } else if (kind === 'cinema') {
      handleIncomingCinemaSync(p.hall, p, msg.ts);
    } else if (kind === 'clk_ping') {
      sendSignal('clk_pong', { p0: p.p0, w1: Date.now() }, { skipDc: false });
    } else if (kind === 'clk_pong') {
      if (typeof p.p0 === 'number' && typeof p.w1 === 'number') {
        const rtt = performance.now() - p.p0;
        if (rtt >= 0 && rtt < 1500 && (rtt <= bestClockRttMs * 1.25 || bestClockRttMs === Infinity)) {
          bestClockRttMs = Math.min(bestClockRttMs, rtt);
          clockOffsetMs = (p.w1 + rtt * 0.5) - Date.now();
        }
      }
    } else if (kind === 'voice_pcm') {
      if (!rtcAudioFlowing) {
        playFallbackVoicePcm(p);
      }
    } else if (kind === 'rtc_offer') {
      handleRtcOffer(p);
    } else if (kind === 'rtc_answer') {
      handleRtcAnswer(p);
    } else if (kind === 'rtc_ice') {
      handleRtcIce(p);
    }
  }

  function applyPartnerPose(p) {
    if (!p || typeof p.x !== 'number') return;
    partner.targetX = p.x;
    partner.targetY = typeof p.y === 'number' ? p.y : 1.7;
    partner.targetZ = p.z;
    partner.targetYaw = typeof p.yaw === 'number' ? p.yaw : 0;
    partner.targetPitch = typeof p.pitch === 'number' ? p.pitch : 0;
    partner.seated = !!p.seated;
    partner.sofa = !!p.sofa;
    partner.hall = p.hall || 0;
    partner.seatLabel = p.seatLabel || '';
    partner.seatFloorY = typeof p.seatFloorY === 'number' ? p.seatFloorY : 0;
    partner.isVip = !!p.isVip;

    if (!partner.hasInitialPos) {
      partner.hasInitialPos = true;
      partner.curX = partner.targetX;
      partner.curY = partner.targetY;
      partner.curZ = partner.targetZ;
      partner.curYaw = partner.targetYaw;
      partner.curPitch = partner.targetPitch;
    }
    updateTitleBadgePresence();
  }

  // -------------------------------------------------------------------------
  // Auto Microphone + WebRTC P2P Voice & Relay Fallback (Zero extra buttons)
  // -------------------------------------------------------------------------
  function precreateAudioElements() {
    if (!remoteAudioEl) {
      remoteAudioEl = document.createElement('audio');
      remoteAudioEl.id = 'viev-mp-remote-audio';
      remoteAudioEl.autoplay = true;
      remoteAudioEl.playsInline = true;
      remoteAudioEl.setAttribute('playsinline', '');
      remoteAudioEl.volume = 1.0;
      remoteAudioEl.muted = false;
      remoteAudioEl.style.display = 'none';
      document.body.appendChild(remoteAudioEl);
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = window.__vievMpAudioCtx || (window.__vievMpAudioCtx = new AC());
        if (ctx.state === 'suspended') ctx.resume().catch(() => { });
      }
    } catch (_) { }
  }

  function unlockAudioPlayback() {
    if (window.__vievMpAudioCtx && window.__vievMpAudioCtx.state === 'suspended') {
      window.__vievMpAudioCtx.resume().catch(() => { });
    }
    if (remoteAudioEl && remoteAudioEl.srcObject && remoteAudioEl.paused) {
      remoteAudioEl.play().catch(() => { });
    }
  }

  function attachLocalTrackToPeer(stream) {
    if (!pc || !stream) return;
    const track = stream.getAudioTracks()[0];
    if (!track) return;
    try {
      if (audioTransceiver && audioTransceiver.sender) {
        audioTransceiver.direction = 'sendrecv';
        audioTransceiver.sender.replaceTrack(track).catch(() => { });
        return;
      }
      const transceivers = pc.getTransceivers ? pc.getTransceivers() : [];
      const audTr = transceivers.find((t) =>
        (t.sender && t.sender.track && t.sender.track.kind === 'audio') ||
        (t.receiver && t.receiver.track && t.receiver.track.kind === 'audio')
      );
      if (audTr && audTr.sender) {
        audioTransceiver = audTr;
        audTr.direction = 'sendrecv';
        audTr.sender.replaceTrack(track).catch(() => { });
        return;
      }
      const existing = pc.getSenders().find((s) => s.track && s.track.kind === 'audio');
      if (existing) {
        existing.replaceTrack(track).catch(() => { });
      } else {
        pc.addTrack(track, stream);
        if (profile && profile.myCode === '1711' && pc.signalingState === 'stable') {
          triggerOffer();
        }
      }
    } catch (_) { }
  }

  function ensureMicStream() {
    if (localMicStream) return Promise.resolve(localMicStream);
    if (micPromise) return micPromise;
    if (!isSecureMicContext) {
      micDenied = false;
      updateTitleBadgePresence();
      return Promise.resolve(null);
    }

    micPromise = navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: true },
        channelCount: 1
      },
      video: false
    }).then((stream) => {
      micPromise = null;
      micDenied = false;
      if (!active) {
        stream.getTracks().forEach((t) => t.stop());
        return null;
      }
      localMicStream = stream;
      attachMicMeter(stream);
      attachLocalTrackToPeer(stream);
      updateTitleBadgePresence();
      return stream;
    }).catch(() => {
      micPromise = null;
      micDenied = true;
      updateTitleBadgePresence();
      return null;
    });

    return micPromise;
  }

  function attachMicMeter(stream) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = window.__vievMpAudioCtx || (window.__vievMpAudioCtx = new AC());
      if (ctx.state === 'suspended') ctx.resume().catch(() => { });
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 32;
      src.connect(an);
      localVoiceAnalyser = an;
      localVoiceData = new Uint8Array(an.frequencyBinCount);

      // Echo-proof voice-gated fallback ONLY if WebRTC RTP bytes haven't arrived after 4.5s (strict carrier CGNAT)
      if (!fallbackVoiceProc && typeof ctx.createScriptProcessor === 'function') {
        const proc = ctx.createScriptProcessor(2048, 1, 1);
        const silent = ctx.createGain();
        silent.gain.value = 0;
        src.connect(proc);
        proc.connect(silent);
        silent.connect(ctx.destination);
        fallbackVoiceProc = proc;

        const targetRate = 12000;
        const step = Math.max(1, ctx.sampleRate / targetRate);
        proc.onaudioprocess = (ev) => {
          if (!active || !partner.online || rtcAudioFlowing) {
            fallbackSendQueue.length = 0;
            return;
          }
          const nowMs = performance.now();
          if (nowMs - partnerJoinedMs < 6000 || rtcConnected) return; // WebRTC takes priority; only fallback if ICE never connected after 6s
          // Strictly ignore mic input while partner audio is playing out of speaker + 1250ms tail (eliminates echo repeat loops)
          if (nowMs < suppressMicSendUntilMs) {
            fallbackSendQueue.length = 0;
            return;
          }

          const inp = ev.inputBuffer.getChannelData(0);
          let sumSq = 0;
          for (let i = 0; i < inp.length; i += 4) sumSq += inp[i] * inp[i];
          const rms = Math.sqrt(sumSq / Math.ceil(inp.length / 4));
          if (rms < 0.036 && fallbackSendQueue.length === 0) return;

          if (rms >= 0.034) {
            for (let pos = 0; pos < inp.length; pos += step) {
              const s = Math.max(-1, Math.min(1, inp[Math.floor(pos)]));
              fallbackSendQueue.push(Math.round(s * 127) & 0xff);
            }
          }
          if ((fallbackSendQueue.length >= 1200 && nowMs - fallbackSendLastMs >= 95) ||
              (rms < 0.034 && fallbackSendQueue.length > 0 && nowMs - fallbackSendLastMs >= 110)) {
            fallbackSendLastMs = nowMs;
            const bytes = new Uint8Array(fallbackSendQueue.splice(0, 1500));
            if (rms < 0.034) fallbackSendQueue.length = 0;
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            sendSignal('voice_pcm', { r: targetRate, d: btoa(bin) }, { skipDc: true });
          }
        };
      }
    } catch (_) { }
  }

  function playFallbackVoicePcm(p) {
    if (!p || !p.d || !active || rtcAudioFlowing) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = window.__vievMpAudioCtx || (window.__vievMpAudioCtx = new AC());
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => { });
        return;
      }
      const bin = atob(p.d);
      const len = bin.length;
      if (!len) return;
      const rate = p.r || 12000;
      const buf = ctx.createBuffer(1, len, rate);
      const ch = buf.getChannelData(0);
      let absSum = 0;
      for (let i = 0; i < len; i++) {
        let v = bin.charCodeAt(i);
        if (v > 127) v -= 256;
        const fv = v / 127;
        ch[i] = fv;
        absSum += Math.abs(fv);
      }
      fallbackVoiceLevel = Math.min(1, (absSum / len) * 4.0);
      remoteVoiceLevel = Math.max(remoteVoiceLevel, fallbackVoiceLevel);

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = 0.85;
      src.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (fallbackNextPlayTime < now || fallbackNextPlayTime > now + 0.35) {
        fallbackNextPlayTime = now + 0.03;
      }
      src.start(fallbackNextPlayTime);
      const playEndsInMs = Math.max(0, (fallbackNextPlayTime + buf.duration - now) * 1000);
      suppressMicSendUntilMs = Math.max(suppressMicSendUntilMs, performance.now() + playEndsInMs + 1250);
      fallbackNextPlayTime += buf.duration;
    } catch (_) { }
  }

  function attachRemoteAudioPlayback(stream) {
    precreateAudioElements();
    if (remoteAudioEl.srcObject === stream) return;
    remoteAudioEl.srcObject = stream;
    remoteAudioEl.muted = false;
    remoteAudioEl.volume = 0.92;

    const tryPlay = () => {
      if (!remoteAudioEl) return;
      remoteAudioEl.play().catch(() => {
        const retry = () => {
          unlockAudioPlayback();
          if (remoteAudioEl && remoteAudioEl.paused) {
            remoteAudioEl.play().catch(() => { });
          } else {
            ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => window.removeEventListener(ev, retry));
          }
        };
        ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, retry, { passive: true }));
      });
    };
    tryPlay();
  }

  // Strictly SYNCHRONOUS pc creation so rapid hello/offer packets never race or destroy pc mid-handshake!
  function ensureRtcPeerConnection(shouldOffer) {
    if (typeof RTCPeerConnection === 'undefined' || !active || !profile) return null;
    if (!pc || pc.connectionState === 'closed' || pc.connectionState === 'failed') {
      closeRtc();
      pendingIceCandidates = [];
      offerSentForPc = false;
      pc = new RTCPeerConnection({ iceServers: RTC_ICE_SERVERS });

      if (profile.myCode === '1711') {
        audioTransceiver = pc.addTransceiver('audio', { direction: 'sendrecv' });
        if (localMicStream && localMicStream.getAudioTracks()[0]) {
          audioTransceiver.sender.replaceTrack(localMicStream.getAudioTracks()[0]).catch(() => { });
        }
        dc = pc.createDataChannel('viev-space-dc', { ordered: false, maxRetransmits: 0 });
        wireDataChannel(dc);
      } else {
        pc.ondatachannel = (ev) => {
          dc = ev.channel;
          wireDataChannel(dc);
        };
      }

      pc.ontrack = (ev) => {
        const stream = (ev.streams && ev.streams[0]) || new MediaStream([ev.track]);
        attachRemoteAudioPlayback(stream);
        updateTitleBadgePresence();
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          sendSignal('rtc_ice', { candidate: ev.candidate }, { skipDc: true });
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (!pc) return;
        const st = pc.iceConnectionState;
        if (st === 'connected' || st === 'completed') {
          rtcConnected = true;
          if (remoteAudioEl && remoteAudioEl.srcObject) rtcAudioFlowing = true;
          updateTitleBadgePresence();
        } else if (st === 'failed' || st === 'disconnected' || st === 'closed') {
          rtcConnected = false;
          rtcAudioFlowing = false;
          updateTitleBadgePresence();
        }
      };

      pc.onconnectionstatechange = () => {
        if (!pc) return;
        if (pc.connectionState === 'connected') {
          rtcConnected = true;
          if (remoteAudioEl && remoteAudioEl.srcObject) rtcAudioFlowing = true;
          updateTitleBadgePresence();
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          rtcConnected = false;
          rtcAudioFlowing = false;
          updateTitleBadgePresence();
          if (profile.myCode === '1711' && performance.now() - lastIceResetMs > 4500) {
            lastIceResetMs = performance.now();
            setTimeout(() => {
              if (active && partner.online) ensureRtcPeerConnection(true);
            }, 1500);
          }
        }
      };
    }

    if (shouldOffer && profile.myCode === '1711' && !offerSentForPc) {
      triggerOffer();
    }
    return pc;
  }

  function wireDataChannel(channel) {
    if (!channel) return;
    channel.onopen = () => {
      rtcConnected = true;
      updateTitleBadgePresence();
      pushHelloSnapshot(true);
      sendSignal('clk_ping', { p0: performance.now() }, { dcOnly: true });
    };
    channel.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        handleIncoming(msg);
      } catch (_) { }
    };
    channel.onclose = () => {
      rtcConnected = false;
      updateTitleBadgePresence();
    };
  }

  async function triggerOffer() {
    if (!pc || makingOffer || !active) return;
    if (pc.signalingState !== 'stable') return;
    makingOffer = true;
    offerSentForPc = true;
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendSignal('rtc_offer', { sdp: pc.localDescription }, { skipDc: true });
    } catch (_) {
      offerSentForPc = false;
    }
    makingOffer = false;
  }

  async function handleRtcOffer(p) {
    if (!p || !p.sdp || !active) return;
    ensureRtcPeerConnection(false);
    if (!pc) return;
    try {
      if (pc.signalingState !== 'stable') {
        await pc.setLocalDescription({ type: 'rollback' }).catch(() => { });
      }
      await pc.setRemoteDescription(new RTCSessionDescription(p.sdp));

      const trs = pc.getTransceivers ? pc.getTransceivers() : [];
      const audTr = trs.find((t) =>
        (t.receiver && t.receiver.track && t.receiver.track.kind === 'audio') ||
        (t.sender && t.sender.track && t.sender.track.kind === 'audio')
      );
      if (audTr) {
        audioTransceiver = audTr;
        audTr.direction = 'sendrecv';
        if (localMicStream && localMicStream.getAudioTracks()[0]) {
          await audTr.sender.replaceTrack(localMicStream.getAudioTracks()[0]).catch(() => { });
        }
      }

      for (const c of pendingIceCandidates) {
        await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => { });
      }
      pendingIceCandidates = [];
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      sendSignal('rtc_answer', { sdp: pc.localDescription }, { skipDc: true });
    } catch (_) { }
  }

  async function handleRtcAnswer(p) {
    if (!p || !p.sdp || !pc || !active) return;
    try {
      if (pc.signalingState === 'have-local-offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(p.sdp));
        for (const c of pendingIceCandidates) {
          await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => { });
        }
        pendingIceCandidates = [];
      }
    } catch (_) { }
  }

  async function handleRtcIce(p) {
    if (!p || !p.candidate || !active) return;
    if (!pc || !pc.remoteDescription) {
      pendingIceCandidates.push(p.candidate);
      return;
    }
    await pc.addIceCandidate(new RTCIceCandidate(p.candidate)).catch(() => { });
  }

  function closeRtc() {
    rtcConnected = false;
    rtcAudioFlowing = false;
    lastRtcAudioBytes = 0;
    rtcAudioLevel = 0;
    offerSentForPc = false;
    audioTransceiver = null;
    makingOffer = false;
    if (remoteAudioEl) {
      try { remoteAudioEl.srcObject = null; } catch (_) { }
    }
    if (dc) {
      try { dc.close(); } catch (_) { }
      dc = null;
    }
    if (pc) {
      try { pc.close(); } catch (_) { }
      pc = null;
    }
    pendingIceCandidates = [];
  }

  // -------------------------------------------------------------------------
  // Cinema Real-Time Sync Helpers
  // -------------------------------------------------------------------------
  function handleIncomingCinemaSync(hall, data, sentTs) {
    if (!hall || !data) return;
    let elapsedSec = 0;
    if (sentTs) {
      if (bestClockRttMs < Infinity) {
        const transitMs = (Date.now() + clockOffsetMs) - sentTs;
        elapsedSec = Math.max(0, Math.min(2.5, transitMs / 1000));
      } else {
        elapsedSec = Math.max(0, Math.min(0.6, (Date.now() - sentTs) / 1000));
      }
    }
    const adjusted = {
      ...data,
      hall,
      syncedTime: typeof data.currentTime === 'number'
        ? (data.isPlaying ? data.currentTime + elapsedSec : data.currentTime)
        : 0,
      receivedAtMs: performance.now()
    };
    remoteCinemaCache[hall] = adjusted;

    const sig = `${adjusted.isPlaying}_${adjusted.adIndex}_${adjusted.adsDone}_${adjusted.inIntermission}_${adjusted.src}`;
    if (sig !== lastAppliedCinemaSig[hall] && adjusted.isPlaying && profile) {
      lastAppliedCinemaSig[hall] = sig;
      const pose = bridge && bridge.getPoseState ? bridge.getPoseState() : null;
      if (pose && pose.hall !== hall && adjusted.adIndex <= 0 && (adjusted.currentTime || 0) < 4) {
        showSpaceToast(`🎬 ${profile.partnerName} started Cinema ${hall}!`, profile.partnerColor);
      }
    }

    if (bridge && typeof bridge.applyCinemaSync === 'function') {
      bridge.applyCinemaSync(hall, adjusted);
    }
  }

  function onLocalCinemaAction(hall, snapshot) {
    if (!active || !snapshot) return;
    sendSignal('cinema', {
      hall,
      ...snapshot
    });
  }

  function getRemoteCinemaState(hall) {
    return remoteCinemaCache[hall] || null;
  }

  // -------------------------------------------------------------------------
  // Snapshot + 60fps Frame Update
  // -------------------------------------------------------------------------
  function pushHelloSnapshot(isReply) {
    if (!active || !bridge || !bridge.getPoseState) return;
    const pose = bridge.getPoseState();
    const c1 = bridge.getCinemaState ? bridge.getCinemaState(1) : null;
    const c2 = bridge.getCinemaState ? bridge.getCinemaState(2) : null;
    sendSignal('hello', {
      ...pose,
      isReply: !!isReply,
      cinema1: c1 && (c1.isPlaying || c1.inIntermission || c1.currentTime > 1) ? c1 : null,
      cinema2: c2 && (c2.isPlaying || c2.inIntermission || c2.currentTime > 1) ? c2 : null
    }, { skipDc: false });
  }

  function sampleAnalyserLevel(an, buf) {
    if (!an || !buf) return 0;
    an.getByteFrequencyData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i];
    return sum / (buf.length * 255);
  }

  function shortestAngleDiff(from, to) {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function updateFrame() {
    if (!active || !profile) return;
    if (!bridge && window.__vievSpaceWorldBridge) {
      bridge = window.__vievSpaceWorldBridge;
    }
    if (!bridge || !bridge.getScene || !bridge.getCamera || !bridge.getPoseState) return;

    const scene = bridge.getScene();
    const camera = bridge.getCamera();
    if (!scene || !camera) return;

    const nowMs = performance.now();
    const pose = bridge.getPoseState();

    // 1. Sample microphone & remote speaking amplitudes
    localVoiceLevel = sampleAnalyserLevel(localVoiceAnalyser, localVoiceData);
    fallbackVoiceLevel *= 0.88;
    rtcAudioLevel *= 0.85;
    remoteVoiceLevel = Math.max(rtcAudioLevel, fallbackVoiceLevel);

    // 2. Outgoing Position Streaming
    const movedDist = Math.hypot(pose.x - lastSentPos.x, pose.y - lastSentPos.y, pose.z - lastSentPos.z);
    const yawDiff = Math.abs(shortestAngleDiff(lastSentPos.yaw, pose.yaw));
    const stateChanged = pose.seated !== lastSentPos.seated || pose.sofa !== lastSentPos.sofa || pose.hall !== lastSentPos.hall;
    const isMovingOrTurning = movedDist > 0.015 || yawDiff > 0.02 || stateChanged;

    if (dc && dc.readyState === 'open') {
      if ((isMovingOrTurning && nowMs - lastFastMoveSentMs >= 20) || nowMs - lastFastMoveSentMs >= 250) {
        lastFastMoveSentMs = nowMs;
        lastSentPos = { ...pose };
        sendSignal('move', pose, { dcOnly: true });
      }
    }
    if ((isMovingOrTurning && nowMs - lastMqttMoveSentMs >= 55) || nowMs - lastPresenceSentMs >= 1800) {
      lastMqttMoveSentMs = nowMs;
      lastPresenceSentMs = nowMs;
      lastSentPos = { ...pose };
      sendSignal(stateChanged ? 'presence' : 'move', pose, { skipDc: true });
    }

    // Periodic RTT clock sync (for zero-skew cinema lockstep)
    if (partner.online && nowMs - lastClockPingMs >= 3000) {
      lastClockPingMs = nowMs;
      sendSignal('clk_ping', { p0: performance.now() }, { dcOnly: !!(dc && dc.readyState === 'open') });
    }

    // High-precision cinema lockstep sync tick every 420ms (single leader when both in same hall prevents ping-pong chase)
    if (nowMs - lastCinemaHeartbeatMs >= 420) {
      lastCinemaHeartbeatMs = nowMs;
      const c1 = bridge.getCinemaState ? bridge.getCinemaState(1) : null;
      const c2 = bridge.getCinemaState ? bridge.getCinemaState(2) : null;
      if (c1 && c1.isPlaying && (profile.myCode === '1711' || !partner.online || partner.hall !== 1)) {
        sendSignal('cinema', { hall: 1, ...c1 });
      }
      if (c2 && c2.isPlaying && (profile.myCode === '1711' || !partner.online || partner.hall !== 2)) {
        sendSignal('cinema', { hall: 2, ...c2 });
      }
    }

    // 3. Timeout offline partner only if silent for >45s (bye packet hides immediately on exit)
    if (partner.online && nowMs - partner.lastSeenMs > 45000) {
      partner.online = false;
      if (avatar) avatar.root.visible = false;
      updateTitleBadgePresence();
    }

    // 4. Create & Animate Remote BGMI 3D Character
    if (!avatar && partner.online) {
      avatar = createPartnerAvatar(profile);
      if (avatar) scene.add(avatar.root);
    }
    if (!avatar) return;
    if (!partner.online || !partner.hasInitialPos) {
      avatar.root.visible = false;
      return;
    }

    avatar.root.visible = true;
    const prevX = partner.curX;
    const prevZ = partner.curZ;
    const lerpRate = dc && dc.readyState === 'open' ? 0.55 : 0.35;
    partner.curX += (partner.targetX - partner.curX) * lerpRate;
    partner.curY += (partner.targetY - partner.curY) * lerpRate;
    partner.curZ += (partner.targetZ - partner.curZ) * lerpRate;
    partner.curYaw += shortestAngleDiff(partner.curYaw, partner.targetYaw) * 0.42;
    partner.curPitch += (partner.targetPitch - partner.curPitch) * 0.35;

    const frameSpeed = Math.hypot(partner.curX - prevX, partner.curZ - prevZ);
    partner.smoothSpeed += (frameSpeed - partner.smoothSpeed) * 0.25;

    const isSitting = partner.seated || partner.sofa;
    const feetY = isSitting
      ? (partner.sofa ? 0.0 : partner.seatFloorY)
      : Math.max(0, partner.curY - 1.70);

    avatar.root.position.set(partner.curX, feetY, partner.curZ);
    avatar.root.rotation.y = partner.curYaw;
    avatar.headPivot.rotation.x = Math.max(-0.55, Math.min(0.65, partner.curPitch * 0.8));

    if (isSitting) {
      avatar.hipsGroup.position.y = partner.sofa ? 0.44 : (partner.isVip ? 0.50 : 0.48);
      avatar.torsoGroup.rotation.x = partner.isVip ? 0.26 : 0.14;
      avatar.leftLeg.rotation.x = 1.42; // thighs forward toward -Z
      avatar.rightLeg.rotation.x = 1.42;
      avatar.leftArm.rotation.x = 0.72;
      avatar.rightArm.rotation.x = 0.72;
      avatar.footRing.visible = false;
    } else {
      avatar.hipsGroup.position.y = 0.86;
      avatar.torsoGroup.rotation.x = 0;
      avatar.footRing.visible = true;
      const walkMag = Math.min(1, partner.smoothSpeed / 0.11);
      if (walkMag > 0.04) {
        partner.walkPhase += 0.22 + walkMag * 0.14;
        const swing = Math.sin(partner.walkPhase) * 0.62 * walkMag;
        avatar.leftLeg.rotation.x = swing;
        avatar.rightLeg.rotation.x = -swing;
        avatar.leftArm.rotation.x = -swing * 0.85;
        avatar.rightArm.rotation.x = swing * 0.85;
      } else {
        // Gentle idle breathing stance
        const idleBreath = Math.sin(nowMs * 0.0028) * 0.02;
        avatar.leftLeg.rotation.x *= 0.8;
        avatar.rightLeg.rotation.x *= 0.8;
        avatar.leftArm.rotation.x = avatar.leftArm.rotation.x * 0.8 + idleBreath;
        avatar.rightArm.rotation.x = avatar.rightArm.rotation.x * 0.8 - idleBreath;
      }
    }

    // Nameplate scale & live voice redraw
    const camDist = Math.hypot(camera.position.x - partner.curX, camera.position.z - partner.curZ);
    const tagScale = Math.max(1.2, Math.min(3.2, 1.15 + camDist * 0.045));
    avatar.tagSprite.scale.set(tagScale, tagScale * 0.25, 1);

    const inSameDarkCinema = pose.hall > 0 && partner.hall === pose.hall;
    if (nowMs - avatar.lastTagDrawMs > 85) {
      avatar.lastTagDrawMs = nowMs;
      const locLabel = partner.seated && partner.seatLabel
        ? `Seat ${partner.seatLabel}`
        : (partner.hall === 1 ? 'Cinema 1' : (partner.hall === 2 ? 'Cinema 2' : (partner.sofa ? 'Lounge' : '')));
      redrawNameplate(avatar, profile, camDist, locLabel, remoteVoiceLevel, inSameDarkCinema);
    }
  }

  function getRemotePos() {
    if (!active || !partner.online || !partner.hasInitialPos) return null;
    return { x: partner.curX, y: partner.curY, z: partner.curZ, hall: partner.hall };
  }

  // -------------------------------------------------------------------------
  // Lifecycle: Start when Space Opens, Stop when Space Closes
  // -------------------------------------------------------------------------
  function onOpenSpace() {
    profile = resolveUserProfile();
    if (!profile) return;
    if (active) return;

    active = true;
    instanceId = `${profile.myCode}_${Math.random().toString(36).slice(2, 8)}`;
    bridge = window.__vievSpaceWorldBridge || null;

    const host = window.location.hostname || '';
    isLocalHost = host === 'localhost' || host === '127.0.0.1' ||
      /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);

    // 1. Auto-enable Microphone + Pre-arm Audio Playback right inside user Space entry gesture
    precreateAudioElements();
    ensureMicStream();
    firstTapHandler = () => {
      unlockAudioPlayback();
      if (!localMicStream && !micPromise && isSecureMicContext) ensureMicStream();
    };
    window.addEventListener('pointerdown', firstTapHandler, { passive: true });
    window.addEventListener('touchstart', firstTapHandler, { passive: true });

    // 2. BroadcastChannel (same browser)
    if (typeof BroadcastChannel !== 'undefined' && !bc) {
      try {
        bc = new BroadcastChannel('viev_space_mp_v1');
        bc.onmessage = (ev) => handleIncoming(ev.data);
      } catch (_) { }
    }

    // 3. Localhost / LAN SSE listener
    if (isLocalHost && typeof EventSource !== 'undefined' && !sse) {
      try {
        sse = new EventSource('/api/space/events');
        sse.addEventListener('snapshot', (ev) => {
          try {
            const snap = JSON.parse(ev.data || '{}');
            if (snap.players && snap.players[profile.partnerCode]) {
              const prev = snap.players[profile.partnerCode];
              if (!prev.serverTs || Date.now() - prev.serverTs < 12000) {
                handleIncoming(prev);
              }
            }
            if (snap.cinema) {
              if (snap.cinema[1] && Date.now() - (snap.cinema[1].serverTs || 0) < 15000) {
                handleIncomingCinemaSync(1, snap.cinema[1], snap.cinema[1].serverTs);
              }
              if (snap.cinema[2] && Date.now() - (snap.cinema[2].serverTs || 0) < 15000) {
                handleIncomingCinemaSync(2, snap.cinema[2], snap.cinema[2].serverTs);
              }
            }
          } catch (_) { }
        });
        sse.addEventListener('msg', (ev) => {
          try { handleIncoming(JSON.parse(ev.data)); } catch (_) { }
        });
      } catch (_) { }
    }

    // 4. Global Cross-Device MQTT over WSS (works seamlessly on Vercel)
    if (!mqttClient) {
      mqttClient = new MiniMqttWsClient(
        MQTT_BROKERS,
        MQTT_TOPIC,
        (msg) => handleIncoming(msg),
        () => {
          pushHelloSnapshot(false);
        }
      );
      mqttClient.start();
    }

    // Independent background heartbeat + WebRTC inbound audio stats verification
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
      if (!active || !profile) return;
      if (!bridge && window.__vievSpaceWorldBridge) bridge = window.__vievSpaceWorldBridge;
      if (bridge && bridge.getPoseState) {
        const pose = bridge.getPoseState();
        sendSignal('presence', pose, { skipDc: false });
        lastPresenceSentMs = performance.now();
      }
      if (pc && typeof pc.getStats === 'function') {
        pc.getStats().then((stats) => {
          let inBytes = 0;
          let lvl = 0;
          stats.forEach((rep) => {
            if (rep.type === 'inbound-rtp' && rep.kind === 'audio') {
              inBytes += rep.bytesReceived || 0;
              if (typeof rep.audioLevel === 'number') lvl = Math.max(lvl, rep.audioLevel);
            }
            if (rep.type === 'media-source' && rep.kind === 'audio' && typeof rep.audioLevel === 'number') {
              // Ignore remote meter fallback if local WebRTC stats already live
            }
          });
          if (inBytes > lastRtcAudioBytes) {
            lastRtcAudioBytes = inBytes;
            if (!rtcAudioFlowing) {
              rtcAudioFlowing = true;
              updateTitleBadgePresence();
            }
          }
          if (lvl > 0) rtcAudioLevel = Math.min(1, lvl * 2.5);
        }).catch(() => { });
      }
    }, 1500);

    // Announce entry cleanly
    setTimeout(() => pushHelloSnapshot(false), 180);
    updateTitleBadgePresence();
  }

  function onCloseSpace() {
    if (!active) return;
    sendSignal('bye', {});
    active = false;
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    partner.online = false;
    partner.hasInitialPos = false;
    if (avatar) avatar.root.visible = false;
    closeRtc();
    if (mqttClient) {
      mqttClient.stop();
      mqttClient = null;
    }
    if (sse) {
      try { sse.close(); } catch (_) { }
      sse = null;
    }
    if (bc) {
      try { bc.close(); } catch (_) { }
      bc = null;
    }
    if (firstTapHandler) {
      window.removeEventListener('pointerdown', firstTapHandler);
      window.removeEventListener('touchstart', firstTapHandler);
      firstTapHandler = null;
    }
    if (localMicStream) {
      localMicStream.getTracks().forEach((t) => t.stop());
      localMicStream = null;
    }
    micPromise = null;
    if (fallbackVoiceProc) {
      try { fallbackVoiceProc.disconnect(); } catch (_) { }
      fallbackVoiceProc = null;
    }
    fallbackSendQueue = [];
    if (remoteAudioEl) {
      try { remoteAudioEl.srcObject = null; } catch (_) { }
    }
    updateTitleBadgePresence();
  }

  window.addEventListener('beforeunload', () => {
    if (active) sendSignal('bye', {});
  });

  window.vievSpaceMultiplayer = {
    onOpenSpace,
    onCloseSpace,
    updateFrame,
    onLocalCinemaAction,
    getRemoteCinemaState,
    getRemotePos
  };
})();
