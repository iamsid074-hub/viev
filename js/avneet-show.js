/* =========================================================================
   AVNEET — VIEV CINEMA 1 SCREENX 270° LAYERED KATHPUTLI STAGE ENGINE
   - Layered Narrative Reveal (Curtains -> Toran -> Traced Jharokha Arch ->
     Descending Kathputli Strings & Lanterns -> Spotlights -> Igniting Diyas)
   - Zero puppet characters & zero circle chakra — clean royal velvet stage
   - Background music hook (`avneet_bgm.mp3` @ 0:13s) auto-ducked behind voice
   ========================================================================= */
(function () {
  'use strict';

  const SHOW_W = 1920;
  const SHOW_H = 1040;
  const WING_W = 1280;
  const WING_H = 512;
  const FONT_FAMILY = '"Space Grotesk", "Outfit", -apple-system, BlinkMacSystemFont, sans-serif';
  const BGM_SRC = 'assets/audio/avneet_bgm.mp3';
  const BGM_START_SEC = 13.0;

  if (document.fonts && document.fonts.load) {
    try {
      document.fonts.load('600 60px "Space Grotesk"').catch(() => { });
      document.fonts.load('italic 600 58px "Space Grotesk"').catch(() => { });
    } catch (_) { }
  }

  const SCENES = [
    {
      id: 'avneet_p1',
      audioSrc: 'assets/audio/avneet_p1.mp3',
      duration: 91.18,
      pauseAfterSec: 2.2,
      beats: [
        { start: 0.00, end: 2.15, lines: ['Kaisi ho dosto!'] },
        {
          start: 2.15,
          end: 6.85,
          lines: [
            'Aaj hum log baat karne wale hain',
            'hum sabki favourite, sabki manpasand — *Avneet ki!*'
          ]
        },
        { start: 6.85, end: 10.35, lines: ['Beta, do you know aap sabse alag kyun ho?'] },
        {
          start: 10.35,
          end: 13.65,
          lines: [
            'Janna chahti ho ki kyun',
            'maine aapko hi pasand kiya?'
          ]
        },
        { start: 13.65, end: 16.75, lines: ['Toh chalo, aaj de deta hoon *saare proofs!*'] },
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
        { start: 40.45, end: 42.30, lines: ['Bata rakha hai maine ki,'] },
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
        { start: 64.85, end: 67.25, lines: ['Jo mere baare mein itna sochti hai.'] },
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
        { start: 89.05, end: 91.18, lines: ['*I LOVE YOU! ❤️*'] }
      ]
    },
    {
      id: 'avneet_p2',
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
        { start: 9.15, end: 11.65, lines: ['Haan, ye main kya sun raha hoon?'] },
        { start: 11.65, end: 15.15, lines: ['Arey, tu meri *sherni* hai, *SHERNI!*'] },
        {
          start: 15.15,
          end: 20.75,
          lines: [
            'Apna haq jaanti hai tu, kaise lena hai',
            'aur kaise jeena hai, ye bhi achhe se jaanti hai.'
          ]
        },
        { start: 20.75, end: 23.35, lines: ['Toh bas, aakhiri baar kahunga main...'] },
        {
          start: 23.35,
          end: 29.45,
          lines: [
            'Jab bhi koi pareshani aaye, ya koi kuch kahe,',
            'toh meri ye do lines yaad rakhna. *Bas do lines!*'
          ]
        },
        { start: 29.45, end: 33.05, lines: ['*1.*  Same time par react nahi karna hai.'] },
        { start: 33.05, end: 37.35, lines: ['*2.*  Aur kisi ki bhi baat se khud ko affect nahi hone dena hai.'] },
        { start: 37.35, end: 40.14, lines: ['*Bye, boo! Aata hoon. ❤️*'] }
      ]
    }
  ];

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
    const emphFont = `italic 600 ${fontSize + 3}px ${FONT_FAMILY}`;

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
        ctx.shadowColor = boostGold ? 'rgba(255, 204, 112, 0.80)' : 'rgba(255, 118, 152, 0.72)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = boostGold ? '#fde68a' : '#ffccd8';
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.96)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#fff9f2';
      }
      ctx.fillText(r.text, curX, cy);
      curX += widths[idx];
    });
    ctx.restore();
  }

  // Draw Hanging Kathputli Marionette Strings + Brass Ghungroos + Diamond Latkans (NO characters)
  function drawHangingMotif(ctx, anchorX, topY, len, dropFrac, swayAngle, kind, phase, timeSec, goldRgb, roseRgb, glowAlpha) {
    if (dropFrac <= 0.01) return;
    const curLen = len * dropFrac;
    ctx.save();
    ctx.globalAlpha = Math.min(1, dropFrac * 1.25);
    ctx.translate(anchorX, topY);
    ctx.rotate(swayAngle);

    // Fine golden silk suture thread
    const strG = ctx.createLinearGradient(0, 0, 0, curLen);
    strG.addColorStop(0.0, `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, 0.15)`);
    strG.addColorStop(0.6, `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, 0.68)`);
    strG.addColorStop(1.0, `rgba(255, 240, 195, 0.88)`);
    ctx.strokeStyle = strG;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, curLen);
    ctx.stroke();

    // Small golden beads beaded along the thread
    for (let k = 0.28; k < 0.86; k += 0.28) {
      ctx.fillStyle = `rgb(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]})`;
      ctx.beginPath();
      ctx.arc(0, curLen * k, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Terminal ornament at bottom of string (Rajasthani lantern / brass bell / paisley diamond)
    ctx.translate(0, curLen);
    if (kind === 'lantern') {
      // Glowing miniature Rajasthani brass & crimson hanging lantern
      const pulse = 0.78 + 0.22 * Math.sin(timeSec * 3.1 + phase);
      const aura = ctx.createRadialGradient(0, 26, 2, 0, 26, 56);
      aura.addColorStop(0.0, `rgba(255, 214, 128, ${(0.52 * pulse * glowAlpha).toFixed(3)})`);
      aura.addColorStop(0.55, `rgba(${roseRgb[0]}, ${roseRgb[1]}, ${roseRgb[2]}, ${(0.22 * pulse * glowAlpha).toFixed(3)})`);
      aura.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 26, 56, 0, Math.PI * 2);
      ctx.fill();

      // Lantern cap dome
      ctx.fillStyle = '#d4a24c';
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.quadraticCurveTo(0, -4, 12, 10);
      ctx.closePath();
      ctx.fill();

      // Glowing stained glass hexagonal body
      const bodyG = ctx.createLinearGradient(0, 10, 0, 44);
      bodyG.addColorStop(0.0, '#ffefc2');
      bodyG.addColorStop(0.5, '#f59e0b');
      bodyG.addColorStop(1.0, '#b91c1c');
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.moveTo(-11, 10);
      ctx.lineTo(11, 10);
      ctx.lineTo(14, 28);
      ctx.lineTo(8, 44);
      ctx.lineTo(-8, 44);
      ctx.lineTo(-14, 28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Bottom golden tassel
      ctx.strokeStyle = '#f5c469';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(-4, 58);
      ctx.moveTo(0, 44);
      ctx.lineTo(0, 62);
      ctx.moveTo(0, 44);
      ctx.lineTo(4, 58);
      ctx.stroke();
    } else if (kind === 'bell') {
      // Rajasthani brass ghungroo bell + crimson silk latkan
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5c469';
      ctx.beginPath();
      ctx.moveTo(-10, 22);
      ctx.quadraticCurveTo(-8, 8, 0, 8);
      ctx.quadraticCurveTo(8, 8, 10, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Red-gold diamond mirror charm + tassel below bell
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.moveTo(0, 25);
      ctx.lineTo(7, 34);
      ctx.lineTo(0, 43);
      ctx.lineTo(-7, 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.stroke();

      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, 43);
      ctx.lineTo(-3, 56);
      ctx.moveTo(0, 43);
      ctx.lineTo(0, 59);
      ctx.moveTo(0, 43);
      ctx.lineTo(3, 56);
      ctx.stroke();
    } else {
      // Ornamental Mirror-work Gotapatti Diamond & Tassel
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(10, 14);
      ctx.lineTo(0, 28);
      ctx.lineTo(-10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Shisha mirror center gleam
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(0, 14, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw Layered Rajasthani Velvet Curtains + Toran Valance + Traced Jharokha Arch + Igniting Brass Diyas
  function drawKathputliTheatreFrame(ctx, w, h, layers, timeSec, goldRgb, roseRgb, glowGain) {
    const openT = layers.curtainOpen;
    const toranT = layers.toranAlpha;
    const archT = layers.archTrace;
    const diyaLevels = layers.diyaLevels;

    // LAYER 0: Swept Velvet Side Curtains (gentle opening & organic breeze sway)
    const curtainBaseW = w * 0.135;
    const pullFrac = 0.12 + 0.88 * openT;
    const curW = curtainBaseW * (1.28 - 0.38 * pullFrac);

    [-1, 1].forEach((side) => {
      ctx.save();
      const isLeft = side < 0;
      const swayBreeze = Math.sin(timeSec * 1.15 + (isLeft ? 0 : 1.7)) * 8;
      const edgeX = isLeft ? 0 : w;
      const innerTopX = isLeft ? curW * 1.15 : w - curW * 1.15;
      const waistX = isLeft ? (curW * 0.56 + swayBreeze * 0.45) : (w - curW * 0.56 + swayBreeze * 0.45);
      const innerBotX = isLeft ? (curW * 0.96 + swayBreeze) : (w - curW * 0.96 + swayBreeze);
      const waistY = h * 0.56;

      ctx.beginPath();
      ctx.moveTo(edgeX, 0);
      ctx.lineTo(innerTopX, 0);
      ctx.quadraticCurveTo(waistX + (isLeft ? 32 : -32), waistY * 0.58, waistX, waistY);
      ctx.quadraticCurveTo(innerBotX + (isLeft ? -14 : 14), waistY + (h - waistY) * 0.45, innerBotX, h);
      ctx.lineTo(edgeX, h);
      ctx.closePath();

      const cGrad = ctx.createLinearGradient(edgeX, 0, isLeft ? curW * 1.2 : w - curW * 1.2, 0);
      cGrad.addColorStop(0.0, '#190309');
      cGrad.addColorStop(0.42, '#4a0819');
      cGrad.addColorStop(0.76, '#751029');
      cGrad.addColorStop(1.0, '#2a040e');
      ctx.fillStyle = cGrad;
      ctx.fill();

      // Vertical fabric pleats inside curtain
      ctx.save();
      ctx.clip();
      const folds = 7;
      for (let f = 0; f < folds; f++) {
        const fx = isLeft ? (f / folds) * curW * 1.25 : w - (f / folds) * curW * 1.25;
        ctx.strokeStyle = f % 2 === 0 ? 'rgba(0, 0, 0, 0.42)' : 'rgba(255, 168, 192, 0.10)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.quadraticCurveTo(waistX * 0.98, waistY, fx + (isLeft ? 8 : -8), h);
        ctx.stroke();
      }
      ctx.restore();

      // Gold Zari border trim along the inner curtain sweep
      ctx.strokeStyle = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, ${(0.85 * Math.min(1, openT * 1.4)).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(innerTopX, 0);
      ctx.quadraticCurveTo(waistX + (isLeft ? 32 : -32), waistY * 0.58, waistX, waistY);
      ctx.quadraticCurveTo(innerBotX + (isLeft ? -14 : 14), waistY + (h - waistY) * 0.45, innerBotX, h);
      ctx.stroke();

      // Gold Silk Tieback Sash (`Dori`)
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(edgeX, waistY - 16);
      ctx.quadraticCurveTo(waistX + (isLeft ? -6 : 6), waistY + 6, waistX, waistY);
      ctx.stroke();

      ctx.restore();
    });

    // LAYER 1: Top Ornate Wooden Crossbar (`Taki`) & Scalloped Velvet Pelmet (`Toran / Jhalar`)
    const barH = 34;
    if (toranT > 0.01) {
      ctx.save();
      ctx.globalAlpha = toranT;
      ctx.translate(0, (1 - toranT) * -44);

      const barG = ctx.createLinearGradient(0, 0, 0, barH);
      barG.addColorStop(0.0, '#1c0b05');
      barG.addColorStop(0.5, '#461e0d');
      barG.addColorStop(1.0, '#160703');
      ctx.fillStyle = barG;
      ctx.fillRect(0, 0, w, barH);

      ctx.strokeStyle = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, 0.72)`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, barH - 2);
      ctx.lineTo(w, barH - 2);
      ctx.stroke();

      const swagCount = 12;
      const swagW = w / swagCount;
      for (let s = 0; s < swagCount; s++) {
        const sx = s * swagW;
        const midX = sx + swagW * 0.5;
        const dropY = barH + 54;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, barH);
        ctx.lineTo(sx + swagW, barH);
        ctx.quadraticCurveTo(midX, dropY + 26, sx, barH);
        const swG = ctx.createLinearGradient(0, barH, 0, dropY + 12);
        swG.addColorStop(0.0, '#5a0920');
        swG.addColorStop(0.75, '#861334');
        swG.addColorStop(1.0, '#3e0514');
        ctx.fillStyle = swG;
        ctx.fill();

        ctx.strokeStyle = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, 0.85)`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(sx, barH);
        ctx.quadraticCurveTo(midX, dropY + 26, sx + swagW, barH);
        ctx.stroke();

        if (s > 0 && s < swagCount) {
          const bob = Math.sin(timeSec * 2.1 + s * 0.9) * 2.5;
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(sx, barH + 10 + bob, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // LAYER 2: Rajasthani Cusped Jharokha Arch smoothly fading & glowing in from 13.6s
    if (archT > 0.01) {
      const archLeft = w * 0.145;
      const archRight = w * 0.855;
      const archSpan = archRight - archLeft;
      const archSpringY = h * 0.30;
      const archPeakY = barH + 64;
      const lobes = 9;

      ctx.save();
      ctx.globalAlpha = archT;
      ctx.strokeStyle = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, ${(0.56 + 0.28 * glowGain).toFixed(3)})`;
      ctx.lineWidth = 3.4;
      ctx.shadowColor = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, 0.52)`;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(archLeft, h - 22);
      ctx.lineTo(archLeft, archSpringY);
      for (let l = 0; l < lobes; l++) {
        const t0 = l / lobes;
        const t1 = (l + 1) / lobes;
        const tm = (t0 + t1) * 0.5;
        const x1 = archLeft + archSpan * t1;
        const y1 = archSpringY - Math.sin(t1 * Math.PI) * (archSpringY - archPeakY);
        const xm = archLeft + archSpan * tm;
        const ym = archSpringY - Math.sin(tm * Math.PI) * (archSpringY - archPeakY) - 22;
        ctx.quadraticCurveTo(xm, ym, x1, y1);
      }
      ctx.lineTo(archRight, h - 22);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(${roseRgb[0]}, ${roseRgb[1]}, ${roseRgb[2]}, 0.45)`;
      ctx.beginPath();
      ctx.moveTo(archLeft + 14, h - 22);
      ctx.lineTo(archLeft + 14, archSpringY + 4);
      for (let l = 0; l < lobes; l++) {
        const t0 = l / lobes;
        const t1 = (l + 1) / lobes;
        const tm = (t0 + t1) * 0.5;
        const x1 = (archLeft + 14) + (archSpan - 28) * t1;
        const y1 = (archSpringY + 4) - Math.sin(t1 * Math.PI) * (archSpringY - archPeakY - 12);
        const xm = (archLeft + 14) + (archSpan - 28) * tm;
        const ym = (archSpringY + 4) - Math.sin(tm * Math.PI) * (archSpringY - archPeakY - 12) - 18;
        ctx.quadraticCurveTo(xm, ym, x1, y1);
      }
      ctx.lineTo(archRight - 14, h - 22);
      ctx.stroke();

      // Twinkling mirror pearls along arch cusps (Layer 5 extra sparkle)
      if (layers.archSparkle > 0.01) {
        for (let l = 0; l <= lobes; l++) {
          const tl = l / lobes;
          const lx = archLeft + archSpan * tl;
          const ly = archSpringY - Math.sin(tl * Math.PI) * (archSpringY - archPeakY);
          const sparkle = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 3.2 - l * 0.85))) * layers.archSparkle;
          ctx.fillStyle = `rgba(255, 240, 195, ${(0.88 * sparkle * glowGain).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(lx, ly, 2.8 + 1.8 * sparkle, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // LAYER 4: Stage Floor Sill + Brass Footlight Diyas igniting progressively
    const floorH = 38;
    const flG = ctx.createLinearGradient(0, h - floorH, 0, h);
    flG.addColorStop(0.0, '#2a1208');
    flG.addColorStop(0.35, '#1b0b04');
    flG.addColorStop(1.0, '#070302');
    ctx.fillStyle = flG;
    ctx.fillRect(0, h - floorH, w, floorH);

    ctx.strokeStyle = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, ${(0.25 + 0.45 * archT).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, h - floorH);
    ctx.lineTo(w, h - floorH);
    ctx.stroke();

    const diyaXs = [w * 0.21, w * 0.34, w * 0.50, w * 0.66, w * 0.79];
    diyaXs.forEach((dx, di) => {
      const dl = diyaLevels[di] || 0;
      if (dl <= 0.01) return;
      const flick = 0.80 + 0.20 * Math.sin(timeSec * 5.2 + di * 1.9);
      const dy = h - floorH - 2;

      ctx.save();
      ctx.globalAlpha = dl;
      const dAura = ctx.createRadialGradient(dx, dy - 16, 2, dx, dy - 16, 76);
      dAura.addColorStop(0.0, `rgba(255, 224, 140, ${(0.52 * flick * glowGain).toFixed(3)})`);
      dAura.addColorStop(0.55, `rgba(245, 118, 42, ${(0.20 * flick * glowGain).toFixed(3)})`);
      dAura.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dAura;
      ctx.beginPath();
      ctx.arc(dx, dy - 16, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d49b3b';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 18, 6, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(dx, dy - 22 - 4 * flick);
      ctx.quadraticCurveTo(dx + 7, dy - 8, dx, dy - 3);
      ctx.quadraticCurveTo(dx - 7, dy - 8, dx, dy - 22 - 4 * flick);
      ctx.fill();
      ctx.restore();
    });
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

    // Hanging Kathputli marionette threads + ornaments across left & right stage frame (NO characters)
    const hangingMotifs = [
      { xFrac: 0.175, len: 215, kind: 'lantern', phase: 0.4 },
      { xFrac: 0.232, len: 145, kind: 'bell', phase: 1.5 },
      { xFrac: 0.295, len: 98, kind: 'mirror', phase: 2.3 },
      { xFrac: 0.705, len: 98, kind: 'mirror', phase: 3.1 },
      { xFrac: 0.768, len: 145, kind: 'bell', phase: 4.2 },
      { xFrac: 0.825, len: 215, kind: 'lantern', phase: 5.0 }
    ];

    const stars = Array.from({ length: 42 }, () => ({
      x: SHOW_W * 0.15 + Math.random() * SHOW_W * 0.70,
      y: Math.random() * SHOW_H * 0.90,
      r: 2.4 + Math.random() * 8.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.1,
      drift: 16 + Math.random() * 24,
      swayAmp: 12 + Math.random() * 22
    }));

    const wingEmbers = Array.from({ length: 36 }, () => ({
      u: Math.random(),
      yFrac: 0.18 + Math.random() * 0.70,
      r: 5 + Math.random() * 18,
      speed: 0.025 + Math.random() * 0.04,
      alpha: 0.10 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2
    }));

    const audios = SCENES.map((sc) => {
      const a = new Audio();
      a.preload = 'auto';
      a.src = sc.audioSrc;
      a.volume = 1.0;
      return a;
    });

    const bgmAudio = new Audio();
    bgmAudio.preload = 'auto';
    bgmAudio.src = BGM_SRC;
    bgmAudio.loop = true;
    bgmAudio.volume = 0;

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
      sceneIdx: 0,
      inGap: false,
      gapElapsed: 0,
      globalClock: 0,
      active: false,
      paused: false,
      elapsedFallback: 0,
      lastTickMs: 0,
      endedFired: false,
      bounceColor: [0.95, 0.52, 0.42],
      bounceIntensity: 0.28,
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

    function seekBgmToStart() {
      try {
        if (bgmAudio.readyState >= 1) {
          bgmAudio.currentTime = BGM_START_SEC;
        } else {
          bgmAudio.addEventListener('loadedmetadata', () => {
            try { bgmAudio.currentTime = BGM_START_SEC; } catch (_) { }
          }, { once: true });
        }
      } catch (_) { }
    }

    function finishShow() {
      if (state.endedFired) return;
      state.endedFired = true;
      state.active = false;
      state.paused = false;
      state.inGap = false;
      state.bgmStarted = false;
      state.bgmVolCur = 0;
      try { bgmAudio.pause(); seekBgmToStart(); bgmAudio.volume = 0; } catch (_) { }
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
        seekBgmToStart();
        const bp = bgmAudio.play();
        if (bp && typeof bp.then === 'function') {
          bp.then(() => {
            if (!state.bgmStarted) {
              bgmAudio.pause();
              seekBgmToStart();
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
      state.bgmStarted = true;
      state.bgmVolCur = 0.01;
      state.lastTickMs = performance.now();
      try {
        seekBgmToStart();
        bgmAudio.volume = 0.01;
        bgmAudio.play().catch(() => { });
      } catch (_) { }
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
      state.renderFrame();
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

      // Auto-duck background music smoothly behind voiceover (never overshadows voice)
      if (state.bgmStarted && !state.paused) {
        const isLastFade = (state.sceneIdx === SCENES.length - 1 && state.inGap);
        const targetBgmVol = isLastFade ? 0.0 : (state.inGap ? 0.19 : 0.11);
        state.bgmVolCur += (targetBgmVol - state.bgmVolCur) * Math.min(1, dt * 3.0);
        try { bgmAudio.volume = Math.max(0, Math.min(1, state.bgmVolCur)); } catch (_) { }
      }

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

      // Narrative Layer Progress (elements enter gracefully one-by-one as the story unfolds)
      const storyT = state.sceneIdx === 0 ? (state.inGap ? 91.2 : t) : (95.0 + t);
      const layers = {
        curtainOpen: clamp01(storyT / 2.4),
        toranAlpha: clamp01((storyT - 6.8) / 2.6),
        archTrace: clamp01((storyT - 13.6) / 3.2),
        mirrorDrop: clamp01((storyT - 18.5) / 3.2),
        bellDrop: clamp01((storyT - 23.0) / 3.5),
        lanternDrop: clamp01((storyT - 28.5) / 4.0),
        spotAlpha: clamp01((storyT - 33.5) / 4.2),
        diyaLevels: [
          clamp01((storyT - 49.5) / 2.2),
          clamp01((storyT - 45.8) / 2.2),
          clamp01((storyT - 42.3) / 2.2),
          clamp01((storyT - 45.8) / 2.2),
          clamp01((storyT - 49.5) / 2.2)
        ],
        emberAlpha: clamp01((storyT - 53.5) / 4.5),
        archSparkle: clamp01((storyT - 60.8) / 5.0)
      };

      // Palette transitions across Kathputli Rajasthani Stage
      const goldRgb = [245, 198, 108];
      let roseRgb = [225, 62, 104];
      let skyHoriz = [78, 16, 34];
      let boostGold = false;
      let glowGain = 0.85;

      if (state.sceneIdx === 0) {
        const deviGlow = clamp01((t - 49.0) / 8.0);
        const loveApex = clamp01((t - 86.0) / 4.8);
        const gapFade = state.inGap ? clamp01(1 - state.gapElapsed / 1.5) : 1;
        roseRgb = [235, Math.round(lerp(68, 128, deviGlow)), Math.round(lerp(110, 120, loveApex))];
        skyHoriz = [
          Math.round(lerp(56, 114, Math.max(deviGlow, loveApex)) * gapFade),
          Math.round(lerp(14, 44, deviGlow + loveApex * 0.4) * gapFade),
          Math.round(lerp(28, 46, deviGlow) * gapFade)
        ];
        boostGold = t >= 49.0;
        glowGain = (0.72 + Math.max(deviGlow, loveApex) * 0.42) * Math.max(0.28, gapFade);
      } else {
        const sherniApex = clamp01((t - 11.0) / 5.0);
        const outroFade = state.inGap ? clamp01(1 - state.gapElapsed / (scene.pauseAfterSec || 1.6)) : 1;
        roseRgb = [245, Math.round(lerp(95, 145, sherniApex)), 108];
        skyHoriz = [
          Math.round(lerp(88, 124, sherniApex) * outroFade),
          Math.round(lerp(32, 62, sherniApex) * outroFade),
          Math.round(lerp(24, 34, sherniApex) * outroFade)
        ];
        boostGold = true;
        glowGain = (0.88 + sherniApex * 0.32) * outroFade;
      }

      state.bounceColor[0] = lerp(state.bounceColor[0], 0.96, 0.08);
      state.bounceColor[1] = lerp(state.bounceColor[1], boostGold ? 0.64 : 0.44, 0.08);
      state.bounceColor[2] = lerp(state.bounceColor[2], boostGold ? 0.36 : 0.48, 0.08);
      state.bounceIntensity = lerp(state.bounceIntensity, 0.20 + glowGain * 0.16, 0.08);

      // ---------------------------------------------------------------------
      // Dedicated ScreenX 270° Wings: Layered Arches & Swaying Side Lanterns
      // ---------------------------------------------------------------------
      if (wingCtx && wingTex) {
        wingCtx.fillStyle = '#040204';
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

          // Deep Rajasthani velvet sidewall gradient
          const wBg = wingCtx.createLinearGradient(0, 0, 0, WING_H);
          wBg.addColorStop(0.0, '#100308');
          wBg.addColorStop(0.45, `rgb(${Math.round(skyHoriz[0] * 0.48)}, ${Math.round(skyHoriz[1] * 0.48)}, ${Math.round(skyHoriz[2] * 0.48)})`);
          wBg.addColorStop(0.76, `rgb(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]})`);
          wBg.addColorStop(0.84, '#18060c');
          wBg.addColorStop(1.0, '#040204');
          wingCtx.fillStyle = wBg;
          wingCtx.fillRect(wz.x0, 0, wz.w, WING_H);

          // Sidewall curtains (Layer 1+), cusped arches (Layer 2+), lanterns/bells (Layer 3+)
          const cols = 4;
          const colW = wz.w / cols;
          for (let c = 0; c < cols; c++) {
            const cx0 = wz.x0 + c * colW;
            wingCtx.fillStyle = c % 2 === 0 ? 'rgba(68, 8, 24, 0.55)' : 'rgba(42, 5, 16, 0.45)';
            wingCtx.fillRect(cx0, 0, colW, WING_H * 0.85);

            if (layers.archTrace > 0.01) {
              wingCtx.save();
              wingCtx.globalAlpha = layers.archTrace;
              wingCtx.strokeStyle = `rgba(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]}, ${(0.36 * glowGain).toFixed(3)})`;
              wingCtx.lineWidth = 2;
              wingCtx.beginPath();
              wingCtx.moveTo(cx0, 0);
              wingCtx.lineTo(cx0, WING_H * 0.86);
              wingCtx.moveTo(cx0 + 6, 78);
              wingCtx.quadraticCurveTo(cx0 + colW * 0.5, 14, cx0 + colW - 6, 78);
              wingCtx.stroke();
              wingCtx.restore();
            }

            const wDrop = c % 2 === 0 ? layers.lanternDrop : layers.bellDrop;
            if (wDrop > 0.01) {
              const lAnchor = cx0 + colW * 0.5;
              const lSway = Math.sin(totalClock * 1.45 + c * 1.3) * 0.085;
              drawHangingMotif(wingCtx, lAnchor, 18, 62 + (c % 2) * 28, wDrop, lSway, c % 2 === 0 ? 'lantern' : 'bell', c, totalClock, goldRgb, roseRgb, glowGain);
            }
          }

          if (layers.emberAlpha > 0.01) {
            wingEmbers.forEach((em) => {
              const p = (em.u + totalClock * em.speed) % 1;
              const ex = wz.dir < 0 ? (wz.frontX - p * wz.w) : (wz.frontX + p * wz.w);
              const ey = em.yFrac * WING_H - Math.sin(totalClock * 0.9 + em.phase) * 12;
              const fadeEdge = Math.sin(p * Math.PI);
              const a = em.alpha * fadeEdge * glowGain * layers.emberAlpha;
              if (a <= 0.008) return;
              const eg = wingCtx.createRadialGradient(ex, ey, 0, ex, ey, em.r);
              eg.addColorStop(0.0, `rgba(255, 224, 165, ${a.toFixed(3)})`);
              eg.addColorStop(0.45, `rgba(${roseRgb[0]}, ${roseRgb[1]}, ${roseRgb[2]}, ${(a * 0.55).toFixed(3)})`);
              eg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
              wingCtx.fillStyle = eg;
              wingCtx.beginPath();
              wingCtx.arc(ex, ey, em.r, 0, Math.PI * 2);
              wingCtx.fill();
            });
          }

          wingCtx.restore();
        });
        wingTex.needsUpdate = true;
      }

      // ---------------------------------------------------------------------
      // Main 1920x1040 Layered Kathputli Stage + Synced Typography (NO Circle)
      // ---------------------------------------------------------------------
      ctx.fillStyle = '#050205';
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      // Subtle atmospheric stage backdrop (zero circular chakra)
      const stgGlow = ctx.createRadialGradient(SHOW_W * 0.5, SHOW_H * 0.54, 40, SHOW_W * 0.5, SHOW_H * 0.54, 780);
      stgGlow.addColorStop(0.0, `rgba(${skyHoriz[0]}, ${skyHoriz[1]}, ${skyHoriz[2]}, ${(0.42 * glowGain).toFixed(3)})`);
      stgGlow.addColorStop(0.58, 'rgba(34, 7, 17, 0.36)');
      stgGlow.addColorStop(1.0, 'rgba(4, 2, 4, 0.96)');
      ctx.fillStyle = stgGlow;
      ctx.fillRect(0, 0, SHOW_W, SHOW_H);

      // LAYER 3B: Soft Sweeping Stage Spotlights (fade in from 33.5s)
      if (layers.spotAlpha > 0.01) {
        [-1, 1].forEach((side) => {
          const sweep = Math.sin(totalClock * 0.55 + (side < 0 ? 0 : 1.8)) * 220;
          const srcX = side < 0 ? SHOW_W * 0.16 : SHOW_W * 0.84;
          const dstX = SHOW_W * 0.50 + sweep + side * 90;
          ctx.save();
          ctx.globalAlpha = layers.spotAlpha;
          const beamG = ctx.createLinearGradient(srcX, 34, dstX, SHOW_H * 0.96);
          beamG.addColorStop(0.0, `rgba(255, 224, 162, ${(0.14 * glowGain).toFixed(3)})`);
          beamG.addColorStop(0.55, `rgba(${roseRgb[0]}, ${roseRgb[1]}, ${roseRgb[2]}, ${(0.06 * glowGain).toFixed(3)})`);
          beamG.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = beamG;
          ctx.beginPath();
          ctx.moveTo(srcX - 24, 34);
          ctx.lineTo(srcX + 24, 34);
          ctx.lineTo(dstX + 240, SHOW_H);
          ctx.lineTo(dstX - 240, SHOW_H);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      }

      // LAYER 4B: Rising Warm Golden Diya Sparks (bloom gently from 53.5s onward)
      if (layers.emberAlpha > 0.01) {
        stars.forEach((s) => {
          const sy = (s.y - totalClock * s.drift + SHOW_H * 10) % SHOW_H;
          const sx = s.x + Math.sin(totalClock * 0.85 + s.phase) * s.swayAmp;
          const tw = (0.45 + 0.55 * Math.sin(totalClock * s.speed + s.phase)) * glowGain * layers.emberAlpha;
          if (tw <= 0.01) return;
          const eg = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 2.2);
          eg.addColorStop(0.0, `rgba(255, 236, 186, ${(tw * 0.48).toFixed(3)})`);
          eg.addColorStop(0.45, `rgba(${roseRgb[0]}, ${roseRgb[1]}, ${roseRgb[2]}, ${(tw * 0.22).toFixed(3)})`);
          eg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // LAYER 3A: Kathputli Hanging Strings descending sequentially (mirrors -> bells -> lanterns)
      hangingMotifs.forEach((m) => {
        const dropFrac = m.kind === 'mirror' ? layers.mirrorDrop
          : (m.kind === 'bell' ? layers.bellDrop : layers.lanternDrop);
        const sway = Math.sin(totalClock * 1.38 + m.phase) * 0.068;
        drawHangingMotif(ctx, SHOW_W * m.xFrac, 34, m.len, dropFrac, sway, m.kind, m.phase, totalClock, goldRgb, roseRgb, glowGain);
      });

      // Layered Curtains, Toran, Jharokha Arch & Progressive Diyas
      drawKathputliTheatreFrame(ctx, SHOW_W, SHOW_H, layers, totalClock, goldRgb, roseRgb, glowGain);

      // Quiet dramatic breathing intermission between Part 1 & Part 2
      if (state.inGap) {
        tex.needsUpdate = true;
        return;
      }

      // Focused soft dark center scrim strictly behind text so rotating mandala rings glow visibly around it
      const textScrim = ctx.createRadialGradient(SHOW_W * 0.5, SHOW_H * 0.51, 20, SHOW_W * 0.5, SHOW_H * 0.51, 460);
      textScrim.addColorStop(0.0, 'rgba(6, 2, 5, 0.70)');
      textScrim.addColorStop(0.55, 'rgba(6, 2, 5, 0.28)');
      textScrim.addColorStop(1.0, 'rgba(6, 2, 5, 0.0)');
      ctx.fillStyle = textScrim;
      ctx.fillRect(SHOW_W * 0.20, SHOW_H * 0.28, SHOW_W * 0.60, SHOW_H * 0.46);

      // Synced Speech Lines inside Center Stage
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
        const fadeIn = Math.min(1, (t - curBeat.start) / 0.36);
        const fadeOut = Math.min(1, (curBeat.end - t) / 0.34);
        const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));
        const glideY = (1 - Math.min(1, (t - curBeat.start) / 0.42)) * 12;

        const lines = curBeat.lines || [];
        const isApexBeat = lines.length === 1 && (lines[0].includes('I LOVE YOU') || lines[0].includes('Bye, boo'));
        const fontSize = isApexBeat ? 74 : (lines.length === 1 ? 54 : 48);
        const lineGap = lines.length === 1 ? 0 : 84;
        const startY = SHOW_H * 0.51 - ((lines.length - 1) * lineGap) / 2 + glideY;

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
