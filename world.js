// ============================================================
//  WORLD — map layout, platforms, entities placement
// ============================================================

const World = (() => {

  const TILE = 32;
  const W    = 3200;   // world width in pixels
  const H    = 480;    // world height

  // Ground level Y (top of the solid ground)
  const GROUND_Y = 352;

  // Platforms: { x, y, w, h }  (all pixel coords)
  const platforms = [
    // main ground (full width)
    { x: 0, y: GROUND_Y, w: W, h: H - GROUND_Y },
    // some raised rocks / platforms
    { x: 320,  y: GROUND_Y - 64,  w: 96,  h: 16 },
    { x: 640,  y: GROUND_Y - 80,  w: 64,  h: 16 },
    { x: 1100, y: GROUND_Y - 72,  w: 80,  h: 16 },
    { x: 1500, y: GROUND_Y - 96,  w: 96,  h: 16 },
    { x: 1800, y: GROUND_Y - 64,  w: 80,  h: 16 },
    { x: 2200, y: GROUND_Y - 88,  w: 64,  h: 16 },
    { x: 2500, y: GROUND_Y - 72,  w: 96,  h: 16 },
    { x: 2800, y: GROUND_Y - 80,  w: 64,  h: 16 },
  ];

  // Decorations: trees & rocks
  const trees = [
    { x: 250,  y: GROUND_Y - 76, v: 1 },
    { x: 450,  y: GROUND_Y - 76, v: 2 },
    { x: 600,  y: GROUND_Y - 76, v: 1 },
    { x: 800,  y: GROUND_Y - 76, v: 2 },
    { x: 950,  y: GROUND_Y - 76, v: 1 },
    { x: 1200, y: GROUND_Y - 76, v: 2 },
    { x: 1350, y: GROUND_Y - 76, v: 1 },
    { x: 1600, y: GROUND_Y - 76, v: 2 },
    { x: 1750, y: GROUND_Y - 76, v: 1 },
    { x: 2000, y: GROUND_Y - 76, v: 2 },
    { x: 2150, y: GROUND_Y - 76, v: 1 },
    { x: 2350, y: GROUND_Y - 76, v: 2 },
    { x: 2550, y: GROUND_Y - 76, v: 1 },
    { x: 2700, y: GROUND_Y - 76, v: 2 },
  ];

  const rocks = [
    { x: 180,  y: GROUND_Y - 14, s: 0.8 },
    { x: 380,  y: GROUND_Y - 14, s: 1.0 },
    { x: 550,  y: GROUND_Y - 14, s: 0.7 },
    { x: 750,  y: GROUND_Y - 14, s: 1.2 },
    { x: 1050, y: GROUND_Y - 14, s: 0.9 },
    { x: 1300, y: GROUND_Y - 14, s: 1.1 },
    { x: 1650, y: GROUND_Y - 14, s: 0.8 },
    { x: 1900, y: GROUND_Y - 14, s: 1.0 },
    { x: 2100, y: GROUND_Y - 14, s: 1.3 },
    { x: 2400, y: GROUND_Y - 14, s: 0.9 },
    { x: 2650, y: GROUND_Y - 14, s: 1.0 },
    { x: 2900, y: GROUND_Y - 14, s: 0.8 },
  ];

  // Campfire (nice visual near start)
  const campfire = { x: 150, y: GROUND_Y - 8 };

  // Cave: near far right
  const cave = { x: 2980, y: GROUND_Y - 80, w: 126, h: 80 };
  // hitbox for entering cave (the dark oval area)
  const caveHitbox = { x: 3011, y: GROUND_Y - 56, w: 64, h: 56 };

  // Mammoth patrol zone
  const mammoth = {
    x: 1400,
    y: GROUND_Y - 72,
    dir: 'right',
    speed: 1.2,
    frame: 0,
    animTimer: 0,
    patrolLeft:  1200,
    patrolRight: 1900,
  };

  function update(dt) {
    // Mammoth patrol
    mammoth.animTimer += dt;
    if (mammoth.animTimer > 10) {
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

  function drawBackground(ctx, camX, canvasW, canvasH) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, canvasH);
    sky.addColorStop(0,   '#2a4a8a');
    sky.addColorStop(0.4, '#5a7ac8');
    sky.addColorStop(0.7, '#c87040');
    sky.addColorStop(1.0, '#e89050');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Distant mountains (parallax 0.2)
    const px = -camX * 0.2;
    ctx.fillStyle = '#4a3a6a';
    for (let i = 0; i < 12; i++) {
      const mx = (px + i * 320) % (canvasW + 640) - 160;
      const mh = 80 + (i * 37) % 80;
      ctx.beginPath();
      ctx.moveTo(mx, canvasH * 0.75);
      ctx.lineTo(mx + 160, canvasH * 0.75 - mh);
      ctx.lineTo(mx + 320, canvasH * 0.75);
      ctx.fill();
    }
    // Lighter overlapping mountains
    ctx.fillStyle = '#3a506a';
    for (let i = 0; i < 10; i++) {
      const mx = (px * 1.3 + i * 380 + 100) % (canvasW + 640) - 160;
      const mh = 50 + (i * 53) % 60;
      ctx.beginPath();
      ctx.moveTo(mx, canvasH * 0.78);
      ctx.lineTo(mx + 190, canvasH * 0.78 - mh);
      ctx.lineTo(mx + 380, canvasH * 0.78);
      ctx.fill();
    }

    // Sun / moon
    const sunX = (canvasW * 0.75 - camX * 0.05 + W) % canvasW;
    const grd = ctx.createRadialGradient(sunX, 60, 5, sunX, 60, 40);
    grd.addColorStop(0, '#fff8c0');
    grd.addColorStop(0.5, '#ffcc50');
    grd.addColorStop(1, 'rgba(255,150,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(sunX, 60, 40, 0, Math.PI * 2);
    ctx.fill();

    // Distant foliage silhouette (parallax 0.4)
    const px2 = -camX * 0.4;
    ctx.fillStyle = '#1a2a0a';
    for (let i = 0; i < 20; i++) {
      const tx = (px2 + i * 200) % (canvasW + 400) - 100;
      ctx.beginPath();
      ctx.ellipse(tx + 50, canvasH * 0.73, 40, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(tx + 44, canvasH * 0.73, 12, 30);
    }
  }

  function drawGround(ctx, camX, canvasW) {
    // Ground surface tiles
    const startTile = Math.floor(camX / TILE);
    const endTile   = startTile + Math.ceil(canvasW / TILE) + 2;

    for (let tx = startTile; tx < endTile; tx++) {
      const px = tx * TILE - camX;
      Sprites.drawGroundTile(ctx, px, GROUND_Y, 'surface');
      Sprites.drawGroundTile(ctx, px, GROUND_Y + TILE, 'dirt');
      Sprites.drawGroundTile(ctx, px, GROUND_Y + TILE * 2, 'dirt');
    }
  }

  function drawPlatformTiles(ctx, camX) {
    // Skip the main ground (index 0) — drawn by drawGround
    for (let i = 1; i < platforms.length; i++) {
      const p = platforms[i];
      const screenX = p.x - camX;
      // Simple raised rock platform
      ctx.fillStyle = '#6a6a6a';
      ctx.fillRect(screenX, p.y, p.w, p.h + 20);
      ctx.fillStyle = '#888';
      ctx.fillRect(screenX, p.y, p.w, 4);
      ctx.fillStyle = '#555';
      ctx.fillRect(screenX, p.y + p.h + 16, p.w, 4);
    }
  }

  function draw(ctx, camX, canvasW, canvasH, tick) {
    drawBackground(ctx, camX, canvasW, canvasH);
    drawGround(ctx, camX, canvasW);
    drawPlatformTiles(ctx, camX);

    // Campfire
    Sprites.drawFire(ctx, campfire.x - camX, campfire.y, tick);
    // fire logs
    ctx.fillStyle = '#5c2a00';
    ctx.fillRect(campfire.x - camX - 10, campfire.y - 2, 20, 5);
    ctx.fillRect(campfire.x - camX - 6, campfire.y - 4, 12, 4);

    // Trees (with mild parallax)
    trees.forEach(t => {
      const sx = t.x - camX;
      if (sx > -80 && sx < canvasW + 80) {
        Sprites.drawTree(ctx, sx, t.y, t.v);
      }
    });

    // Rocks
    rocks.forEach(r => {
      const sx = r.x - camX;
      if (sx > -60 && sx < canvasW + 60) {
        Sprites.drawRock(ctx, sx, r.y, r.s);
      }
    });

    // Cave
    const csx = cave.x - camX;
    if (csx > -200 && csx < canvasW + 200) {
      Sprites.drawCave(ctx, csx, cave.y);
    }

    // Mammoth
    const msx = mammoth.x - camX;
    if (msx > -160 && msx < canvasW + 160) {
      Sprites.drawMammoth(ctx, msx, mammoth.y, mammoth.dir, mammoth.frame);
    }
  }

  return {
    GROUND_Y,
    platforms,
    trees,
    rocks,
    cave,
    caveHitbox,
    mammoth,
    W,
    H,
    update,
    draw,
  };
})();
