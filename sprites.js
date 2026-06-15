// ============================================================
//  SPRITES — True pixel art, only fillRect, no curves
//  Virtual pixel = P (2x2 real pixels at 2x upscale)
// ============================================================

const Sprites = (() => {

  const P = 2; // pixel size (world coords are 2x of virtual grid)

  function px(ctx, gx, gy, color, ox, oy, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(ox + gx * P, oy + gy * P, (w || 1) * P, (h || 1) * P);
  }

  // ── Palette ────────────────────────────────────────────────
  const C = {
    skin:      '#c87848',
    skinDark:  '#a05830',
    skinShad:  '#7a3818',
    hair:      '#2a1000',
    hairMid:   '#3d1800',
    cloth:     '#7a4010',
    clothDark: '#4a2000',
    belt:      '#3a1800',
    club:      '#5a2e08',
    stone:     '#888080',
    stoneLt:   '#aaacac',
    stoneDk:   '#505050',
    white:     '#f0f0e0',
    eye:       '#100808',
    nose:      '#904030',
    mouth:     '#601808',
    // mammoth
    mBody:     '#4a2e18',
    mFur:      '#6a4028',
    mFurLt:    '#8a5838',
    mDark:     '#2a1808',
    tusk:      '#e8d870',
    tuskDk:    '#c0a840',
    mEye:      '#100808',
    mEar:      '#3a1a08',
    // cave
    rock:      '#686868',
    rockLt:    '#909090',
    rockDk:    '#404040',
    caveBlack: '#080808',
    caveFire:  '#c84000',
    caveGlow:  '#ff8820',
    // tree
    trunk:     '#5c2e0c',
    trunkLt:   '#7a4018',
    leaf1:     '#1e4a10',
    leaf2:     '#2a6018',
    leaf3:     '#386820',
    // rock deco
    rk1:       '#686868',
    rk2:       '#909090',
    rk3:       '#484848',
    // ground
    gGrass:    '#4a8030',
    gGrassLt:  '#5a9838',
    gDirt:     '#7a4818',
    gDirtDk:   '#5a3010',
    gDirtMid:  '#6a4014',
    // sky
    skyTop:    '#1e3a7a',
    skyMid:    '#4a6ab0',
    skyHor:    '#b05c30',
    // fire
    fireYel:   '#ffd040',
    fireOra:   '#ff8010',
    fireRed:   '#cc2000',
  };

  // ── Caveman ────────────────────────────────────────────────
  // 16 wide × 24 tall virtual pixels → 32×48 world pixels
  const CAVEMAN_FRAMES = [
    // frame 0: stand / walk A
    { lLegDY: 0, rLegDY: 0, lArmDY: 0, rArmDY: 0 },
    { lLegDY: 2, rLegDY:-2, lArmDY:-1,rArmDY: 1 },
    { lLegDY: 0, rLegDY: 0, lArmDY: 0, rArmDY: 0 },
    { lLegDY:-2, rLegDY: 2, lArmDY: 1, rArmDY:-1 },
  ];

  function drawCaveman(ctx, wx, wy, dir, frame, jumping) {
    ctx.save();
    if (dir === 'left') {
      ctx.translate(wx + 32, wy);
      ctx.scale(-1, 1);
      ctx.translate(0, 0);
    } else {
      ctx.translate(wx, wy);
    }

    const f  = CAVEMAN_FRAMES[frame % 4];
    const lL = jumping ? -3 : f.lLegDY;
    const rL = jumping ? 3  : f.rLegDY;
    const rA = jumping ? -3 : f.rArmDY;

    const o = { x: 0, y: 0 };
    const p = (gx, gy, color, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(gx * P, gy * P, (w||1)*P, (h||1)*P);
    };

    // ── Legs ──
    // Left leg
    for (let i = 0; i < 7; i++) p(4, 16 + i + lL, C.skin, 3);
    p(3, 22 + lL, C.skinDark, 5); // foot
    // Right leg
    for (let i = 0; i < 7; i++) p(8, 16 + i + rL, C.skin, 3);
    p(7, 22 + rL, C.skinDark, 5); // foot

    // ── Loincloth ──
    p(3, 14, C.clothDark, 10, 2);
    p(3, 16, C.cloth, 10, 3);
    p(3, 13, C.belt,  10, 2);
    // fringe
    p(3, 18, C.clothDark, 2);
    p(6, 18, C.clothDark, 2);
    p(9, 18, C.clothDark, 2);

    // ── Torso ──
    p(3,  7, C.skin, 10, 7);
    // muscle shading
    p(7,  8, C.skinDark, 1, 5);
    p(4, 10, C.skinDark, 2);
    p(9, 10, C.skinDark, 2);
    p(4, 12, C.skinDark, 2);
    p(9, 12, C.skinDark, 2);

    // ── Arms ──
    // Left arm
    p(1,  8 + f.lArmDY, C.skin, 3, 5);
    p(1, 12 + f.lArmDY, C.skinDark, 3); // hand
    // Right arm (club arm)
    p(11, 6 + rA, C.skin, 3, 6);
    p(11,11 + rA, C.skinDark, 3); // hand

    // ── Club ──
    const cy = 1 + rA;
    p(12, cy,     C.club,    2, 5); // handle
    p(10, cy - 4, C.stone,   5, 4); // stone head
    p(10, cy - 4, C.stoneLt, 2, 1); // stone highlight
    p(13, cy - 4, C.stoneDk, 2, 1); // stone shadow

    // ── Neck ──
    p(6,  5, C.skin, 4, 3);

    // ── Hair (back/sides) drawn before face ──
    p(3,  0, C.hair, 10, 6); // top hair
    p(1,  2, C.hair,  3, 6); // left side hair
    p(12, 2, C.hair,  3, 6); // right side hair
    // hair spikes
    p(3,  0, C.hairMid, 2, 1);
    p(6,  0, C.hairMid, 1, 2);
    p(9,  0, C.hairMid, 2, 1);
    p(12, 0, C.hair,    1, 1);
    // beard
    p(3, 12, C.hair, 10, 3);
    p(3, 14, C.hair, 2);  // beard fringe
    p(6, 14, C.hair, 2);
    p(10, 14, C.hair,2);

    // ── Face ──
    p(4,  3, C.skin, 8, 8);
    // brow ridge
    p(4,  3, C.skinDark, 8, 1);
    // eyebrows (angry)
    p(4,  2, C.hair, 3, 1);
    p(9,  2, C.hair, 3, 1);
    p(6,  1, C.hair, 1, 1);  // inner brow droop left
    p(9,  1, C.hair, 1, 1);  // inner brow droop right

    // Eyes
    p(5,  4, C.eye, 2, 2);
    p(9,  4, C.eye, 2, 2);
    p(5,  4, C.white, 1, 1); // shine
    p(9,  4, C.white, 1, 1);

    // Nose
    p(7,  7, C.nose, 2, 2);
    p(6,  8, C.skinShad, 1);
    p(9,  8, C.skinShad, 1);

    // Mouth
    p(5, 10, C.mouth, 6, 1);
    p(5, 11, C.mouth, 1);
    p(10,11, C.mouth, 1);

    ctx.restore();
  }

  // ── Mammoth ────────────────────────────────────────────────
  // 40 wide × 36 tall virtual pixels → 80×72 world pixels
  function drawMammoth(ctx, wx, wy, dir, frame) {
    ctx.save();
    if (dir === 'left') {
      ctx.translate(wx + 80, wy);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(wx, wy);
    }

    const f = frame % 4;
    const lA = [0, 3, 0, -3][f]; // leg animation
    const trunkY = [0, 1, 2, 1][f];

    const p = (gx, gy, color, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(gx * P, gy * P, (w||1)*P, (h||1)*P);
    };

    // ── Body ──
    p(5, 8,  C.mBody, 28, 20);
    p(4, 10, C.mBody, 2,  14); // side indent
    p(33,10, C.mBody, 2,  14);

    // ── Hump ──
    p(18, 2, C.mFur,  16, 10);
    p(16, 4, C.mFur,  20, 8);
    p(19, 1, C.mFurLt, 8, 2);

    // ── Fur texture ──
    p(8,  10, C.mFur,   4, 2);
    p(14, 12, C.mFur,   4, 2);
    p(20, 10, C.mFur,   4, 2);
    p(26, 12, C.mFur,   4, 2);
    p(10, 16, C.mDark,  3, 1);
    p(18, 18, C.mDark,  3, 1);
    p(24, 15, C.mDark,  3, 1);

    // ── Legs (4) ──
    p(7,  24 - lA, C.mBody, 5, 12);  // back-left
    p(13, 24 + lA, C.mBody, 5, 12);  // back-right
    p(22, 24 + lA, C.mBody, 5, 12);  // front-left
    p(28, 24 - lA, C.mBody, 5, 12);  // front-right
    // hooves
    p(6,  34 - lA, C.mDark, 7, 3);
    p(12, 34 + lA, C.mDark, 7, 3);
    p(21, 34 + lA, C.mDark, 7, 3);
    p(27, 34 - lA, C.mDark, 7, 3);

    // ── Tail ──
    p(3, 14, C.mDark, 3, 8);
    p(2, 20, C.mDark, 2, 4);
    p(1, 23, C.mFur,  3, 3);

    // ── Head ──
    p(30,  6, C.mBody, 10, 12);
    p(29,  8, C.mBody, 2, 8);
    p(32,  5, C.mFur,  6, 4);

    // ── Ear ──
    p(26,  3, C.mFur, 6, 8);
    p(27,  4, C.mEar, 4, 6);

    // ── Eye ──
    p(36,  8, C.mEye, 2, 2);
    p(36,  8, C.white, 1, 1);

    // ── Trunk ──
    const ty = trunkY;
    p(37, 16,    C.mBody, 4, 4);
    p(36, 20+ty, C.mBody, 4, 4);
    p(37, 24+ty, C.mBody, 3, 4);
    p(36, 28+ty, C.mBody, 3, 3);
    p(37, 31+ty, C.mDark, 3, 2); // tip

    // ── Tusks ──
    // tusk 1
    p(37, 17, C.tusk,  2, 2);
    p(38, 19, C.tusk,  2, 2);
    p(39, 21, C.tusk,  2, 2);
    p(38, 23, C.tusk,  2, 2);
    p(36, 25, C.tusk,  2, 2);
    p(35, 26, C.tuskDk,2, 1);
    // tusk 2
    p(37, 19, C.tuskDk,2, 2);
    p(38, 21, C.tuskDk,2, 2);
    p(39, 23, C.tuskDk,2, 2);
    p(37, 25, C.tuskDk,2, 2);

    ctx.restore();
  }

  // ── Cave Entrance ──────────────────────────────────────────
  // 64 wide × 56 tall virtual pixels → 128×112 world pixels
  function drawCave(ctx, wx, wy) {
    ctx.save();
    ctx.translate(wx, wy);

    const p = (gx, gy, color, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(gx * P, gy * P, (w||1)*P, (h||1)*P);
    };

    // Rock formation — left pillar
    p(0,  12, C.rockDk, 12, 44);
    p(1,  10, C.rock,   10, 44);
    p(0,  8,  C.rock,   8,  6);
    p(2,  6,  C.rockLt, 4,  2);
    p(1,  10, C.rockLt, 3,  14);

    // Rock formation — center arch
    p(10,  2, C.rockDk, 44, 14);
    p(11,  3, C.rock,   42, 12);
    p(14,  1, C.rockLt, 8,  2);
    p(28,  0, C.rockLt, 8,  2);
    p(14,  3, C.rock,   36, 10);

    // Rock formation — right pillar
    p(52, 12, C.rockDk, 12, 44);
    p(53, 10, C.rock,   10, 44);
    p(56,  8, C.rock,   8,  6);
    p(57,  6, C.rockLt, 4,  2);
    p(59,  10,C.rockLt, 3,  14);

    // Cave mouth — dark interior
    // Outer dark
    p(12, 12, C.caveBlack, 40, 44);
    p(10, 16, C.caveBlack,  4, 36);
    p(50, 16, C.caveBlack,  4, 36);
    p(14,  8, C.caveBlack, 36, 6);

    // Cave glow (inner) — pixel fire glow
    p(22, 36, C.caveFire, 20, 4);
    p(20, 32, C.caveFire, 24, 6);
    p(24, 28, C.caveGlow, 16, 6);
    p(26, 24, C.caveGlow, 12, 6);
    p(28, 20, '#ffcc40', 8,  5);
    p(29, 16, '#fff080', 6,  5);

    // Stalactites
    p(16,  14, C.rockDk, 4, 6);
    p(18,  14, C.rock,   4, 8);
    p(24,  14, C.rockDk, 3, 5);
    p(34,  14, C.rockDk, 3, 5);
    p(40,  14, C.rock,   4, 7);
    p(44,  14, C.rockDk, 3, 4);

    // Rock texture dots
    p(2,  22, C.rockLt, 2);
    p(2,  30, C.rockLt, 2);
    p(2,  38, C.rockLt, 2);
    p(58, 22, C.rockLt, 2);
    p(58, 30, C.rockLt, 2);
    p(58, 38, C.rockLt, 2);
    p(14,  4, C.rockLt, 2);
    p(24,  4, C.rockLt, 2);
    p(40,  4, C.rockLt, 2);

    // Objective label
    ctx.fillStyle = '#ffd040';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('▼ CAVERNA', 64, -6);

    ctx.restore();
  }

  // ── Tree ───────────────────────────────────────────────────
  // 18 wide × 42 tall virtual → 36×84 world pixels
  function drawTree(ctx, wx, wy, variant) {
    ctx.save();
    ctx.translate(wx, wy);

    const p = (gx, gy, color, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(gx * P, gy * P, (w||1)*P, (h||1)*P);
    };

    const lc  = variant === 1 ? C.leaf1 : '#163a0a';
    const lc2 = variant === 1 ? C.leaf2 : '#1e4e0e';
    const lc3 = variant === 1 ? C.leaf3 : '#2a5e18';
    const tc  = variant === 1 ? C.trunk : '#4a2208';
    const tl  = variant === 1 ? C.trunkLt : '#643010';

    // Trunk
    p(7, 24, tc,  4, 18);
    p(8, 26, tl,  2, 14);
    p(6, 36, tc,  2, 6);  // root left
    p(10,36, tc,  2, 6);  // root right

    // Canopy — layered pixel art
    // bottom layer
    p(2, 18, lc,  14, 8);
    p(1, 20, lc,  16, 6);
    p(0, 22, lc,  18, 4);
    // mid layer
    p(3, 11, lc2, 12, 9);
    p(2, 13, lc2, 14, 7);
    p(1, 15, lc2, 16, 5);
    // top layer
    p(5,  5, lc3, 8, 8);
    p(4,  7, lc3, 10, 6);
    p(6,  3, lc3, 6, 4);
    // tip
    p(7,  1, lc2, 4, 3);
    p(8,  0, lc3, 2, 2);

    // Highlights
    p(3, 12, '#4a8828', 3, 2);
    p(5,  6, '#3a7020', 2, 2);
    p(8,  3, '#5a9030', 2, 1);

    // Trunk bark
    p(7, 28, '#3a1808', 1, 4);
    p(9, 32, '#3a1808', 1, 3);

    ctx.restore();
  }

  // ── Rock decoration ────────────────────────────────────────
  // 16 wide × 10 tall virtual → 32×20 world pixels
  function drawRock(ctx, wx, wy, scale) {
    ctx.save();
    ctx.translate(wx, wy);
    const s = scale || 1;

    const p = (gx, gy, color, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(gx * P * s, gy * P * s, (w||1)*P*s, (h||1)*P*s);
    };

    // Main rock
    p(2,  2, C.rk3,  8, 7);
    p(1,  3, C.rk1, 10, 5);
    p(1,  4, C.rk2,  3, 3); // lit face
    p(3,  2, C.rk2,  4, 2); // top lit
    p(9,  5, C.rk3,  2, 3); // shadow side

    // Small rock right
    p(10, 4, C.rk3, 6, 5);
    p(11, 3, C.rk1, 5, 4);
    p(11, 3, C.rk2, 2, 2);

    // Pebbles
    p(0,  7, C.rk1,  2, 2);
    p(13, 8, C.rk1,  2, 1);

    ctx.restore();
  }

  // ── Ground tile ────────────────────────────────────────────
  function drawGroundTile(ctx, x, y, type) {
    const TW = 32, TH = 32;
    if (type === 'surface') {
      // Grass top
      ctx.fillStyle = C.gGrass;
      ctx.fillRect(x, y, TW, 8);
      ctx.fillStyle = C.gGrassLt;
      ctx.fillRect(x, y, TW, 3);
      ctx.fillStyle = '#386018';
      ctx.fillRect(x, y + 3, TW, 2);
      // Dithered grass edge
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 === 0 ? C.gGrass : C.gDirt;
        ctx.fillRect(x + i * 2, y + 6, 2, 2);
      }
      // Dirt body
      ctx.fillStyle = C.gDirt;
      ctx.fillRect(x, y + 8, TW, TH - 8);
      // Dirt pixels
      ctx.fillStyle = C.gDirtDk;
      ctx.fillRect(x + 4,  y + 12, 4, 2);
      ctx.fillRect(x + 18, y + 20, 4, 2);
      ctx.fillRect(x + 10, y + 26, 3, 2);
      ctx.fillStyle = C.gDirtMid;
      ctx.fillRect(x + 12, y + 16, 6, 2);
      ctx.fillRect(x + 2,  y + 24, 5, 2);
    } else {
      ctx.fillStyle = C.gDirtDk;
      ctx.fillRect(x, y, TW, TH);
      ctx.fillStyle = C.gDirt;
      ctx.fillRect(x + 2, y + 4, 4, 2);
      ctx.fillRect(x + 14, y + 14, 5, 2);
      ctx.fillRect(x + 8, y + 22, 4, 2);
      ctx.fillStyle = C.gDirtMid;
      ctx.fillRect(x + 20, y + 8, 6, 2);
    }
  }

  // ── Campfire ───────────────────────────────────────────────
  function drawFire(ctx, wx, wy, tick) {
    ctx.save();
    ctx.translate(wx, wy);

    const p = (gx, gy, color, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(gx * P, gy * P, (w||1)*P, (h||1)*P);
    };

    const flicker = Math.floor(tick / 4) % 3;

    // Logs
    p(-4, 2, '#5c2a00', 8, 2);
    p(-3, 1, '#3a1800', 6, 2);
    // Ember
    p(-1, 1, '#ff6010', 2, 1);
    p(0,  0, '#ffcc00', 1, 1);

    // Fire layers
    const fireFrames = [
      [ // frame 0
        { x:-2, y:-7, w:4, c: C.fireYel },
        { x:-3, y:-5, w:6, c: C.fireOra },
        { x:-2, y:-3, w:4, c: C.fireRed },
        { x:-1, y:-8, w:2, c: '#fff080' },
      ],
      [ // frame 1
        { x:-2, y:-8, w:4, c: C.fireYel },
        { x:-4, y:-5, w:7, c: C.fireOra },
        { x:-3, y:-3, w:5, c: C.fireRed },
        { x:-1, y:-9, w:2, c: '#fff080' },
      ],
      [ // frame 2
        { x:-3, y:-7, w:5, c: C.fireYel },
        { x:-3, y:-5, w:6, c: C.fireOra },
        { x:-2, y:-3, w:4, c: C.fireRed },
        { x: 0, y:-8, w:2, c: '#fff080' },
      ],
    ];

    fireFrames[flicker].forEach(f => {
      p(f.x, f.y, f.c, f.w, 2);
    });

    // Glow (semi-transparent orange block)
    ctx.fillStyle = 'rgba(255,100,0,0.12)';
    ctx.fillRect(-14, -18, 28, 24);

    ctx.restore();
  }

  // ── Star ───────────────────────────────────────────────────
  function drawStars(ctx, camX, canvasW, canvasH, tick) {
    const stars = [
      {x:40,y:30},{x:120,y:18},{x:200,y:40},{x:280,y:22},{x:360,y:35},
      {x:440,y:15},{x:520,y:42},{x:600,y:28},{x:680,y:18},{x:760,y:36},
      {x:80,y:55},{x:180,y:60},{x:320,y:50},{x:480,y:58},{x:640,y:52},
    ];
    stars.forEach((s, i) => {
      const blink = Math.floor((tick + i * 7) / 20) % 2;
      ctx.fillStyle = blink ? '#ffffff' : '#c0c8e0';
      const sx = (s.x - camX * 0.02 + canvasW * 2) % canvasW;
      ctx.fillRect(sx, s.y, 2, 2);
    });
  }

  return {
    drawCaveman,
    drawMammoth,
    drawCave,
    drawTree,
    drawRock,
    drawGroundTile,
    drawFire,
    drawStars,
  };
})();
