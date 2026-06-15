// ============================================================
//  SPRITES — all drawn with Canvas 2D API, no external images
// ============================================================

const Sprites = (() => {

  // ── Caveman ────────────────────────────────────────────────
  function drawCaveman(ctx, x, y, dir, frame, jumping) {
    ctx.save();
    // Flip for left direction
    if (dir === 'left') {
      ctx.translate(x + 16, y);
      ctx.scale(-1, 1);
      ctx.translate(-16, 0);
    } else {
      ctx.translate(x, y);
    }

    const f = frame % 4;
    // Leg offsets for walk cycle
    const legCycles = [
      { lf: 0,  lb: 0  },
      { lf: 6,  lb: -6 },
      { lf: 0,  lb: 0  },
      { lf: -6, lb: 6  },
    ];
    const lc = jumping ? { lf: -4, lb: 4 } : legCycles[f];

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.ellipse(16, 48, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── Legs ──
    const skinCol  = '#c8855a';
    const darkSkin = '#a0603a';
    const clothCol = '#7a4a1e';
    const hairCol  = '#3d1a00';

    // Left leg
    ctx.fillStyle = skinCol;
    ctx.fillRect(10, 32 + lc.lb, 7, 16);
    // Right leg
    ctx.fillRect(17, 32 + lc.lf, 7, 16);

    // Feet
    ctx.fillStyle = darkSkin;
    ctx.fillRect(8,  44 + lc.lb, 9, 5);
    ctx.fillRect(16, 44 + lc.lf, 9, 5);

    // ── Loincloth ──
    ctx.fillStyle = clothCol;
    ctx.fillRect(8, 28, 18, 10);
    // shading
    ctx.fillStyle = '#5a3010';
    ctx.fillRect(8, 34, 18, 4);
    // belt
    ctx.fillStyle = '#4a2008';
    ctx.fillRect(7, 28, 20, 3);

    // ── Torso ──
    ctx.fillStyle = skinCol;
    ctx.fillRect(9, 14, 16, 16);
    // chest muscle lines
    ctx.fillStyle = darkSkin;
    ctx.fillRect(16, 16, 1, 8);
    ctx.fillRect(11, 18, 4, 1);
    ctx.fillRect(18, 18, 4, 1);

    // ── Arm (left – holding side) ──
    const armSwing = jumping ? 0 : (f === 1 || f === 3 ? 4 : -4);
    ctx.fillStyle = skinCol;
    ctx.fillRect(4,  16 + armSwing, 6, 13);  // left arm
    ctx.fillRect(23, 14 - armSwing, 6, 13);  // right arm (club arm)

    // ── Club (right hand) ──
    const clubY = 22 - armSwing;
    // handle
    ctx.fillStyle = '#6b3a10';
    ctx.fillRect(27, clubY - 12, 4, 18);
    // stone head
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(24, clubY - 20, 10, 10);
    ctx.fillStyle = '#666';
    ctx.fillRect(24, clubY - 20, 10, 3);
    ctx.fillStyle = '#aaa';
    ctx.fillRect(25, clubY - 19, 3, 2);

    // ── Neck ──
    ctx.fillStyle = skinCol;
    ctx.fillRect(13, 10, 8, 6);

    // ── Head ──
    // Hair / shaggy mane first
    ctx.fillStyle = hairCol;
    ctx.fillRect(6,  2,  22, 12);
    ctx.fillRect(4,  4,   4, 10);
    ctx.fillRect(24, 4,   4, 10);
    ctx.fillRect(8,  0,  18,  5);
    // jagged hair
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(6 + i * 3, 0, 2, i % 2 === 0 ? 3 : 5);
    }
    // beard
    ctx.fillRect(9, 16, 16, 6);
    // sideburns
    ctx.fillRect(6, 10, 4, 8);
    ctx.fillRect(22, 10, 4, 8);

    // Face skin
    ctx.fillStyle = skinCol;
    ctx.fillRect(9, 5, 16, 12);

    // Eyes
    ctx.fillStyle = '#1a0a00';
    ctx.fillRect(11, 8, 3, 3);
    ctx.fillRect(19, 8, 3, 3);
    // eye shine
    ctx.fillStyle = '#fff';
    ctx.fillRect(12, 8, 1, 1);
    ctx.fillRect(20, 8, 1, 1);

    // Nose
    ctx.fillStyle = darkSkin;
    ctx.fillRect(15, 12, 4, 3);
    ctx.fillRect(14, 13, 1, 2);
    ctx.fillRect(19, 13, 1, 2);

    // Mouth
    ctx.fillStyle = '#6b2a10';
    ctx.fillRect(12, 16, 10, 2);

    // Eyebrow (angry look)
    ctx.fillStyle = hairCol;
    ctx.fillRect(10, 6, 5, 2);
    ctx.fillRect(18, 6, 5, 2);
    // tilt inward
    ctx.fillRect(14, 5, 2, 1);
    ctx.fillRect(17, 5, 2, 1);

    ctx.restore();
  }

  // ── Mammoth ────────────────────────────────────────────────
  function drawMammoth(ctx, x, y, dir, frame) {
    ctx.save();
    if (dir === 'left') {
      ctx.translate(x + 80, y);
      ctx.scale(-1, 1);
      ctx.translate(-80, 0);
    } else {
      ctx.translate(x, y);
    }

    const f = frame % 4;
    const legSwing = [0, 6, 0, -6][f];

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.ellipse(40, 72, 36, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyCol  = '#5c3820';
    const darkCol  = '#3a2010';
    const furCol   = '#7a5030';
    const tuskCol  = '#e8d890';

    // ── Legs ──
    ctx.fillStyle = bodyCol;
    // back legs
    ctx.fillRect(10, 46 - legSwing, 12, 28);
    ctx.fillRect(28, 46 + legSwing, 12, 28);
    // front legs
    ctx.fillRect(50, 44 + legSwing, 12, 28);
    ctx.fillRect(64, 44 - legSwing, 12, 28);
    // hooves
    ctx.fillStyle = darkCol;
    ctx.fillRect(9,  70 - legSwing, 14, 5);
    ctx.fillRect(27, 70 + legSwing, 14, 5);
    ctx.fillRect(49, 70 + legSwing, 14, 5);
    ctx.fillRect(63, 70 - legSwing, 14, 5);

    // ── Body ──
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.ellipse(45, 40, 38, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fur texture (darker stripes)
    ctx.fillStyle = darkCol;
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(14 + i * 12, 24 + (i % 2) * 4, 3, 20);
    }
    ctx.fillStyle = furCol;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(20 + i * 12, 28 + (i % 2) * 3, 5, 3);
    }

    // ── Hump ──
    ctx.fillStyle = furCol;
    ctx.beginPath();
    ctx.ellipse(48, 18, 18, 12, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // ── Tail ──
    ctx.fillStyle = darkCol;
    ctx.fillRect(6, 32, 4, 14);
    ctx.fillRect(4, 44, 3, 6);

    // ── Head ──
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.ellipse(74, 30, 16, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // ── Trunk ──
    const trunkSway = Math.sin(f * 1.5) * 3;
    ctx.fillStyle = bodyCol;
    ctx.fillRect(80, 36, 8, 6);
    ctx.fillRect(82 + trunkSway, 42, 7, 8);
    ctx.fillRect(80 + trunkSway, 50, 7, 8);
    ctx.fillRect(82 + trunkSway * 0.5, 58, 6, 5);
    // trunk tip
    ctx.fillStyle = darkCol;
    ctx.fillRect(81 + trunkSway * 0.5, 62, 7, 3);

    // ── Tusks ──
    ctx.fillStyle = tuskCol;
    ctx.beginPath();
    ctx.moveTo(82, 37);
    ctx.quadraticCurveTo(96, 52, 78, 62);
    ctx.lineWidth = 4;
    ctx.strokeStyle = tuskCol;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(82, 41);
    ctx.quadraticCurveTo(98, 56, 74, 66);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d4c070';
    ctx.stroke();

    // ── Eye ──
    ctx.fillStyle = '#1a0a00';
    ctx.fillRect(78, 24, 5, 5);
    ctx.fillStyle = '#fff';
    ctx.fillRect(79, 25, 2, 2);

    // ── Ear ──
    ctx.fillStyle = furCol;
    ctx.beginPath();
    ctx.ellipse(62, 20, 8, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.ellipse(62, 20, 5, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ── Cave Entrance ──────────────────────────────────────────
  function drawCave(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Rock formation around cave
    const rocks = [
      { x: 0,  y: 30, w: 25, h: 50 },
      { x: 20, y: 10, w: 30, h: 70 },
      { x: 45, y: 0,  w: 40, h: 80 },
      { x: 80, y: 10, w: 30, h: 70 },
      { x: 100, y:30, w: 25, h: 50 },
    ];

    // Rock base
    ctx.fillStyle = '#6a6a6a';
    rocks.forEach(r => ctx.fillRect(r.x, r.y, r.w, r.h));

    // Rock shading
    ctx.fillStyle = '#888';
    ctx.fillRect(22, 12, 8, 35);
    ctx.fillRect(48, 4,  10, 40);
    ctx.fillRect(82, 12, 8, 35);
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(18, 30, 5, 30);
    ctx.fillRect(47, 20, 5, 30);
    ctx.fillRect(100,30, 5, 25);

    // Cave mouth (dark oval)
    ctx.fillStyle = '#080808';
    ctx.beginPath();
    ctx.ellipse(63, 62, 32, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cave inner glow (subtle orange)
    const grd = ctx.createRadialGradient(63, 72, 5, 63, 72, 30);
    grd.addColorStop(0, 'rgba(200,80,0,0.3)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.ellipse(63, 72, 28, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rock highlights
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(25, 12, 6, 20);
    ctx.fillRect(50, 4,  5, 18);
    ctx.fillRect(83, 12, 5, 18);

    // "CAVERNA" sign above
    ctx.fillStyle = '#c8a050';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('▼ CAVERNA', 63, -6);

    ctx.restore();
  }

  // ── Tree ───────────────────────────────────────────────────
  function drawTree(ctx, x, y, variant) {
    ctx.save();
    ctx.translate(x, y);

    const trunkColor  = variant === 1 ? '#5c3010' : '#6b3a18';
    const leafColor1  = variant === 1 ? '#2d5a1a' : '#1e4010';
    const leafColor2  = variant === 1 ? '#3d7a22' : '#2a5a18';

    // Trunk
    ctx.fillStyle = trunkColor;
    ctx.fillRect(12, 40, 10, 36);
    // trunk detail
    ctx.fillStyle = variant === 1 ? '#7a4a20' : '#8a5028';
    ctx.fillRect(14, 44, 3, 28);
    ctx.fillRect(18, 50, 2, 20);

    // Root bumps
    ctx.fillStyle = trunkColor;
    ctx.fillRect(8,  68, 6, 8);
    ctx.fillRect(20, 68, 6, 8);

    // Leaves – layered circles/rects
    ctx.fillStyle = leafColor1;
    ctx.beginPath();
    ctx.ellipse(17, 30, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(10, 38, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(25, 38, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(17, 16, 12, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = leafColor2;
    ctx.beginPath();
    ctx.ellipse(17, 26, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(17, 14, 9, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Leaf highlights
    ctx.fillStyle = 'rgba(100,200,50,0.15)';
    ctx.beginPath();
    ctx.ellipse(13, 24, 6, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ── Rock cluster ───────────────────────────────────────────
  function drawRock(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    const s = size || 1;

    ctx.fillStyle = '#707070';
    ctx.beginPath();
    ctx.ellipse(10 * s, 8 * s, 12 * s, 8 * s, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.ellipse(18 * s, 6 * s, 8 * s, 6 * s, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5a5a5a';
    ctx.beginPath();
    ctx.ellipse(5 * s, 10 * s, 7 * s, 5 * s, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Highlights
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(7 * s, 4 * s, 5 * s, 3 * s);
    ctx.fillRect(16 * s, 3 * s, 4 * s, 2 * s);

    ctx.restore();
  }

  // ── Ground tile ────────────────────────────────────────────
  function drawGroundTile(ctx, x, y, type) {
    if (type === 'surface') {
      // Grass-dirt surface
      ctx.fillStyle = '#8b5c1e';
      ctx.fillRect(x, y, 32, 32);
      ctx.fillStyle = '#5a8a30';
      ctx.fillRect(x, y, 32, 8);
      ctx.fillStyle = '#4a7020';
      ctx.fillRect(x, y + 2, 32, 3);
      // dirt detail
      ctx.fillStyle = '#7a4a10';
      ctx.fillRect(x + 4,  y + 12, 6, 3);
      ctx.fillRect(x + 18, y + 18, 5, 2);
    } else {
      ctx.fillStyle = '#6b3d0e';
      ctx.fillRect(x, y, 32, 32);
      ctx.fillStyle = '#5a3008';
      ctx.fillRect(x + 2, y + 4, 8, 3);
      ctx.fillRect(x + 16, y + 16, 7, 3);
    }
  }

  // ── Particles / Fire ───────────────────────────────────────
  function drawFire(ctx, x, y, t) {
    const flicker = Math.sin(t * 0.1) * 3;
    // fire glow
    const grd = ctx.createRadialGradient(x, y, 1, x, y - 8, 16);
    grd.addColorStop(0, 'rgba(255,200,50,0.9)');
    grd.addColorStop(0.5,'rgba(255,80,0,0.5)');
    grd.addColorStop(1, 'rgba(200,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 12 + flicker, 18 + flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return { drawCaveman, drawMammoth, drawCave, drawTree, drawRock, drawGroundTile, drawFire };
})();
