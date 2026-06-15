// ============================================================
//  WORLD — map layout, platforms, decorations
// ============================================================

const World = (() => {

  const TILE     = 32;
  const W        = 3200;
  const H        = 480;
  const GROUND_Y = 352;

  // Solid platforms: { x, y, w, h }
  const platforms = [
    { x: 0,    y: GROUND_Y, w: W,  h: H - GROUND_Y }, // main ground
    { x: 320,  y: GROUND_Y - 64,  w: 96,  h: 16 },
    { x: 640,  y: GROUND_Y - 80,  w: 64,  h: 16 },
    { x: 1100, y: GROUND_Y - 72,  w: 80,  h: 16 },
    { x: 1500, y: GROUND_Y - 96,  w: 96,  h: 16 },
    { x: 1800, y: GROUND_Y - 64,  w: 80,  h: 16 },
    { x: 2200, y: GROUND_Y - 88,  w: 64,  h: 16 },
    { x: 2500, y: GROUND_Y - 72,  w: 96,  h: 16 },
    { x: 2800, y: GROUND_Y - 80,  w: 64,  h: 16 },
  ];

  const trees = [
    { x: 250,  y: GROUND_Y - 84, v: 1 },
    { x: 450,  y: GROUND_Y - 84, v: 2 },
    { x: 600,  y: GROUND_Y - 84, v: 1 },
    { x: 800,  y: GROUND_Y - 84, v: 2 },
    { x: 950,  y: GROUND_Y - 84, v: 1 },
    { x: 1200, y: GROUND_Y - 84, v: 2 },
    { x: 1350, y: GROUND_Y - 84, v: 1 },
    { x: 1600, y: GROUND_Y - 84, v: 2 },
    { x: 1750, y: GROUND_Y - 84, v: 1 },
    { x: 2000, y: GROUND_Y - 84, v: 2 },
    { x: 2150, y: GROUND_Y - 84, v: 1 },
    { x: 2350, y: GROUND_Y - 84, v: 2 },
    { x: 2550, y: GROUND_Y - 84, v: 1 },
    { x: 2700, y: GROUND_Y - 84, v: 2 },
  ];

  const rocks = [
    { x: 180,  y: GROUND_Y - 16, s: 0.8 },
    { x: 380,  y: GROUND_Y - 16, s: 1.0 },
    { x: 550,  y: GROUND_Y - 16, s: 0.7 },
    { x: 750,  y: GROUND_Y - 16, s: 1.2 },
    { x: 1050, y: GROUND_Y - 16, s: 0.9 },
    { x: 1300, y: GROUND_Y - 16, s: 1.1 },
    { x: 1650, y: GROUND_Y - 16, s: 0.8 },
    { x: 1900, y: GROUND_Y - 16, s: 1.0 },
    { x: 2100, y: GROUND_Y - 16, s: 1.3 },
    { x: 2400, y: GROUND_Y - 16, s: 0.9 },
    { x: 2650, y: GROUND_Y - 16, s: 1.0 },
    { x: 2900, y: GROUND_Y - 16, s: 0.8 },
  ];

  const campfire = { x: 150, y: GROUND_Y - 6 };

  const cave = { x: 2980, y: GROUND_Y - 112, w: 128, h: 112 };
  const caveHitbox = { x: 3006, y: GROUND_Y - 72, w: 68, h: 72 };

  const mammoth = {
    x: 1400,
    y: GROUND_Y - 72,
    dir: 'right',
    speed: 0.9,
    frame: 0,
    animTimer: 0,
    patrolLeft:  1180,
    patrolRight: 1900,
  };

  function update(dt) {
    mammoth.animTimer += dt;
    if (mammoth.animTimer > 12) {
      mammoth.animTimer = 0;
      mammoth.frame = (mammoth.frame + 1) % 4;
    }
    if (mammoth.dir === 'right') {
      mammoth.x += mammoth.speed;
      if (mammoth.x >= mammoth.patrolRight) mammoth.dir = 'left';
    } else {
      mammoth.x -= mammoth.speed;
      if (mammoth.x <= mammoth.patrolLeft) mammoth.dir = 'right';
    }
  }

  // ── Background ─────────────────────────────────────────────
  function drawBackground(ctx, camX, cw, ch) {
    // Pixel art sky — horizontal bands
    const bands = [
      { y: 0,   h: 30,  c: '#0e1a3a' },
      { y: 30,  h: 30,  c: '#162248' },
      { y: 60,  h: 30,  c: '#1e3260' },
      { y: 90,  h: 30,  c: '#2a4a82' },
      { y: 120, h: 30,  c: '#3a6098' },
      { y: 150, h: 30,  c: '#5a7ab0' },
      { y: 180, h: 30,  c: '#7080a0' },
      { y: 210, h: 40,  c: '#906050' },
      { y: 250, h: 40,  c: '#b07040' },
      { y: 290, h: 40,  c: '#c88040' },
      { y: 330, h: 22,  c: '#d09060' },
    ];
    bands.forEach(b => {
      ctx.fillStyle = b.c;
      ctx.fillRect(0, b.y, cw, b.h);
    });

    // Stars
    Sprites.drawStars(ctx, camX, cw, ch, Math.floor(Date.now() / 50));

    // Pixel sun / moon
    const sunX = Math.floor(cw * 0.72 - camX * 0.03) % cw;
    const sunCols = ['#fff8a0','#fff060','#ffcc20','#ffaa00'];
    const sizes   = [16, 12, 8, 4];
    sunCols.forEach((c, i) => {
      ctx.fillStyle = c;
      const s = sizes[i];
      ctx.fillRect(sunX - s/2, 36 - s/2, s, s);
    });

    // Pixel mountains (far, parallax 0.15)
    const mp = -Math.floor(camX * 0.15);
    const mtnColor = ['#2a1e40','#342848','#3e3250'];
    for (let m = 0; m < 3; m++) {
      ctx.fillStyle = mtnColor[m];
      for (let i = 0; i < 10; i++) {
        const mx = ((mp + i * 350 + m * 120) % (cw + 350)) - 100;
        const mh = 60 + ((i * 37 + m * 17) % 60);
        // pixel triangle
        for (let row = 0; row < mh; row++) {
          const rowW = Math.floor((row / mh) * 140);
          ctx.fillRect(mx + 70 - rowW/2, ch * 0.68 - row, rowW, 2);
        }
      }
    }

    // Silhouette tree line (parallax 0.35)
    const tp = -Math.floor(camX * 0.35);
    ctx.fillStyle = '#0e1e08';
    for (let i = 0; i < 20; i++) {
      const tx = ((tp + i * 180 + 20) % (cw + 180)) - 60;
      // pixel tree silhouette
      ctx.fillRect(tx + 12, ch * 0.69, 8, 28);  // trunk
      ctx.fillRect(tx,      ch * 0.62, 32, 10);
      ctx.fillRect(tx + 4,  ch * 0.56, 24, 8);
      ctx.fillRect(tx + 8,  ch * 0.50, 16, 8);
      ctx.fillRect(tx + 10, ch * 0.45, 12, 6);
    }
  }

  // ── Ground ─────────────────────────────────────────────────
  function drawGround(ctx, camX, cw) {
    const startTile = Math.floor(camX / TILE);
    const endTile   = startTile + Math.ceil(cw / TILE) + 2;
    for (let tx = startTile; tx < endTile; tx++) {
      const px = tx * TILE - camX;
      Sprites.drawGroundTile(ctx, px, GROUND_Y,          'surface');
      Sprites.drawGroundTile(ctx, px, GROUND_Y + TILE,   'dirt');
      Sprites.drawGroundTile(ctx, px, GROUND_Y + TILE*2, 'dirt');
    }
  }

  // ── Platform tiles ─────────────────────────────────────────
  function drawPlatforms(ctx, camX) {
    for (let i = 1; i < platforms.length; i++) {
      const p = platforms[i];
      const sx = p.x - camX;
      // Pixel rock platform
      ctx.fillStyle = '#505050';
      ctx.fillRect(sx, p.y + p.h, p.w, 20);
      ctx.fillStyle = '#686868';
      ctx.fillRect(sx, p.y, p.w, p.h + 16);
      ctx.fillStyle = '#909090';
      ctx.fillRect(sx, p.y, p.w, 4);
      // dither top edge
      for (let d = 0; d < p.w; d += 4) {
        ctx.fillStyle = d % 8 === 0 ? '#a0a0a0' : '#787878';
        ctx.fillRect(sx + d, p.y, 2, 2);
      }
      ctx.fillStyle = '#404040';
      ctx.fillRect(sx, p.y + p.h + 14, p.w, 6);
    }
  }

  function draw(ctx, camX, cw, ch, tick) {
    drawBackground(ctx, camX, cw, ch);
    drawGround(ctx, camX, cw);
    drawPlatforms(ctx, camX);

    // Campfire
    const cfx = campfire.x - camX;
    if (cfx > -40 && cfx < cw + 40) {
      Sprites.drawFire(ctx, cfx, campfire.y, tick);
    }

    // Trees
    trees.forEach(t => {
      const sx = t.x - camX;
      if (sx > -80 && sx < cw + 80) {
        Sprites.drawTree(ctx, sx, t.y, t.v);
      }
    });

    // Rocks
    rocks.forEach(r => {
      const sx = r.x - camX;
      if (sx > -60 && sx < cw + 60) {
        Sprites.drawRock(ctx, sx, r.y, r.s);
      }
    });

    // Cave
    const csx = cave.x - camX;
    if (csx > -200 && csx < cw + 200) {
      Sprites.drawCave(ctx, csx, cave.y);
    }

    // Mammoth
    const msx = mammoth.x - camX;
    if (msx > -160 && msx < cw + 160) {
      Sprites.drawMammoth(ctx, msx, mammoth.y, mammoth.dir, mammoth.frame);
    }
  }

  return { GROUND_Y, platforms, cave, caveHitbox, mammoth, W, H, update, draw };
})();
