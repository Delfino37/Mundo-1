// ============================================================
//  GAME — main loop, physics, camera, HUD
//  Renders to 400×240 offscreen canvas, upscaled 2× → true pixel art
// ============================================================

(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx    = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const CW = canvas.width;   // 800
  const CH = canvas.height;  // 480

  // Offscreen low-res canvas (true pixel art resolution)
  const oc   = document.createElement('canvas');
  oc.width   = CW / 2;   // 400
  oc.height  = CH / 2;   // 240
  const octx = oc.getContext('2d');
  octx.imageSmoothingEnabled = false;

  const VW = oc.width;   // virtual width
  const VH = oc.height;  // virtual height
  const SCALE = 2;       // upscale factor

  // ── Input ──────────────────────────────────────────────────
  const keys = {};
  window.addEventListener('keydown', e => { keys[e.code] = true;  e.preventDefault(); });
  window.addEventListener('keyup',   e => { keys[e.code] = false; });

  const isLeft  = () => keys['ArrowLeft']  || keys['KeyA'];
  const isRight = () => keys['ArrowRight'] || keys['KeyD'];
  const isJump  = () => keys['ArrowUp'] || keys['KeyW'] || keys['Space'];

  // ── Player ─────────────────────────────────────────────────
  const GRAVITY    = 0.55;
  const MOVE_SPEED = 3.2;
  const JUMP_FORCE = -13;
  const PLAYER_W   = 32;
  const PLAYER_H   = 48;

  const player = {
    x: 80,
    y: World.GROUND_Y - PLAYER_H,
    vx: 0, vy: 0,
    onGround: false,
    dir: 'right',
    frame: 0,
    animTimer: 0,
    jumpPressed: false,
  };

  // ── Camera ─────────────────────────────────────────────────
  let camX = 0;

  // ── State ──────────────────────────────────────────────────
  let state    = 'play'; // 'play' | 'win'
  let tick     = 0;
  let winTimer = 0;
  let shakeTimer = 0;

  // ── Collision ──────────────────────────────────────────────
  function overlap(ax,ay,aw,ah, bx,by,bw,bh) {
    return ax < bx+bw && ax+aw > bx && ay < by+bh && ay+ah > by;
  }

  function resolveCollisions() {
    player.onGround = false;
    for (const p of World.platforms) {
      const px = player.x + 2, pw = PLAYER_W - 4;
      const py = player.y,     ph = PLAYER_H;
      if (!overlap(px, py, pw, ph, p.x, p.y, p.w, p.h)) continue;

      const oL = (px + pw) - p.x;
      const oR = (p.x + p.w) - px;
      const oT = (py + ph)   - p.y;
      const oB = (p.y + p.h) - py;
      const m  = Math.min(oL, oR, oT, oB);

      if (m === oT && player.vy >= 0) {
        player.y  = p.y - ph;
        player.vy = 0;
        player.onGround = true;
      } else if (m === oB && player.vy < 0) {
        player.y  = p.y + p.h;
        player.vy = 0;
      } else if (m === oL) {
        player.x  = p.x - pw - 2;
        player.vx = 0;
      } else if (m === oR) {
        player.x  = p.x + p.w - 2;
        player.vx = 0;
      }
    }
  }

  function updatePlayer(dt) {
    if (state !== 'play') return;

    player.vx = 0;
    if (isLeft())  { player.vx = -MOVE_SPEED; player.dir = 'left'; }
    if (isRight()) { player.vx =  MOVE_SPEED; player.dir = 'right'; }

    if (isJump() && player.onGround && !player.jumpPressed) {
      player.vy = JUMP_FORCE;
      player.jumpPressed = true;
    }
    if (!isJump()) player.jumpPressed = false;

    player.vy += GRAVITY;
    if (player.vy > 20) player.vy = 20;

    player.x += player.vx;
    player.y += player.vy;

    if (player.x < 0) player.x = 0;
    if (player.x > World.W - PLAYER_W) player.x = World.W - PLAYER_W;

    resolveCollisions();

    if (player.y > World.H + 100) {
      player.y  = World.GROUND_Y - PLAYER_H;
      player.x  = Math.max(80, player.x - 100);
      player.vy = 0;
    }

    // Animation
    const moving = Math.abs(player.vx) > 0.1;
    if (moving || !player.onGround) {
      player.animTimer++;
      if (player.animTimer >= 8) {
        player.animTimer = 0;
        player.frame = (player.frame + 1) % 4;
      }
    } else {
      player.frame = 0;
    }

    // Mammoth bump
    const m = World.mammoth;
    if (overlap(player.x+4, player.y+8, PLAYER_W-8, PLAYER_H-8,
                m.x+10, m.y+10, 60, 55)) {
      shakeTimer = 20;
      player.vy  = JUMP_FORCE * 0.7;
      player.vx  = player.x < m.x + 40 ? -6 : 6;
    }

    // Win condition
    const ch = World.caveHitbox;
    if (overlap(player.x+4, player.y+8, PLAYER_W-8, PLAYER_H-8,
                ch.x, ch.y, ch.w, ch.h)) {
      state    = 'win';
      winTimer = 0;
    }
  }

  function updateCamera() {
    const target = player.x - VW * SCALE / 2 + PLAYER_W / 2;
    camX += (target - camX) * 0.1;
    camX  = Math.max(0, Math.min(World.W - VW * SCALE, camX));
  }

  // ── HUD (drawn at virtual resolution) ──────────────────────
  function drawHUD(vCamX) {
    const progress = Math.min(player.x / (World.W - 200), 1);
    const barW = 160, barX = 12, barY = 10;

    // Progress bar background
    octx.fillStyle = '#1a1008';
    octx.fillRect(barX - 1, barY - 1, barW + 2, 8);
    octx.fillStyle = '#302010';
    octx.fillRect(barX, barY, barW, 6);

    // Progress fill — pixel dithered
    for (let i = 0; i < Math.floor(barW * progress); i++) {
      const bright = (i + Math.floor(tick / 4)) % 4 < 2;
      octx.fillStyle = bright ? '#d4941e' : '#a06c10';
      octx.fillRect(barX + i, barY, 1, 6);
    }

    // Player dot on bar
    octx.fillStyle = '#ff4400';
    octx.fillRect(barX + Math.floor(barW * progress) - 1, barY - 1, 3, 8);

    // Cave icon
    octx.fillStyle = '#484848';
    octx.fillRect(barX + barW + 2, barY, 8, 8);
    octx.fillStyle = '#080808';
    octx.fillRect(barX + barW + 4, barY + 1, 4, 6);
    octx.fillStyle = '#ff8820';
    octx.fillRect(barX + barW + 5, barY + 3, 2, 3);

    // Label
    octx.fillStyle = '#c89040';
    octx.font      = '7px monospace';
    octx.textAlign = 'left';
    octx.fillText('CAVERNA', barX + barW + 2, barY - 2);

    // Hint
    if (tick < 360) {
      const alpha = tick < 280 ? 1 : (360 - tick) / 80;
      octx.globalAlpha = alpha;
      octx.fillStyle   = '#ffd040';
      octx.font        = 'bold 8px monospace';
      octx.textAlign   = 'center';
      octx.fillText('Chegue à CAVERNA para sobreviver!', VW / 2, VH - 12);
      // pixel underline
      octx.fillStyle = '#ff8800';
      octx.fillRect(VW/2 - 90, VH - 10, 180, 1);
      octx.globalAlpha = 1;
    }

    // Controls hint (very first seconds)
    if (tick < 180) {
      octx.fillStyle = 'rgba(0,0,0,0.5)';
      octx.fillRect(VW/2 - 72, VH - 32, 144, 18);
      octx.fillStyle = '#a0c080';
      octx.font      = '6px monospace';
      octx.textAlign = 'center';
      octx.fillText('← → MOVER   ↑/ESPAÇO PULAR', VW/2, VH - 20);
    }
  }

  // ── Win screen ─────────────────────────────────────────────
  function drawWin() {
    winTimer++;
    const darken = Math.min(winTimer / 60, 0.8);
    octx.fillStyle = `rgba(0,0,0,${darken})`;
    octx.fillRect(0, 0, VW, VH);

    if (winTimer < 40) return;

    const a = Math.min((winTimer - 40) / 30, 1);
    octx.globalAlpha = a;

    // Pixel border box
    const bx = VW/2 - 130, by = VH/2 - 60, bw = 260, bh = 120;
    octx.fillStyle = '#0a0500';
    octx.fillRect(bx, by, bw, bh);
    // border — 2px pixel perfect
    octx.fillStyle = '#c89030';
    octx.fillRect(bx,        by,        bw, 2);
    octx.fillRect(bx,        by+bh-2,   bw, 2);
    octx.fillRect(bx,        by,        2, bh);
    octx.fillRect(bx+bw-2,   by,        2, bh);
    // inner border
    octx.fillStyle = '#6a4010';
    octx.fillRect(bx+3,    by+3,    bw-6, 2);
    octx.fillRect(bx+3,    by+bh-5, bw-6, 2);
    octx.fillRect(bx+3,    by+3,    2, bh-6);
    octx.fillRect(bx+bw-5, by+3,    2, bh-6);

    octx.fillStyle = '#ffd040';
    octx.font      = 'bold 14px monospace';
    octx.textAlign = 'center';
    octx.fillText('VOCÊ SOBREVIVEU!', VW / 2, by + 28);

    // Stars decoration
    ['★', '★', '★'].forEach((s, i) => {
      octx.fillStyle = i === 1 ? '#ffd040' : '#c09020';
      octx.font = i === 1 ? '16px serif' : '12px serif';
      octx.fillText(s, VW/2 - 28 + i*28, by + 50);
    });

    octx.fillStyle = '#e0c070';
    octx.font      = '8px monospace';
    octx.fillText('Você encontrou a caverna e', VW / 2, by + 66);
    octx.fillText('sobreviveu ao mundo primitivo!', VW / 2, by + 78);

    octx.fillStyle = '#806030';
    octx.font      = '7px monospace';
    octx.fillText('[ F5 para jogar novamente ]', VW / 2, by + 100);

    octx.globalAlpha = 1;
  }

  // ── CRT scanline overlay ────────────────────────────────────
  function drawScanlines() {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < CH; y += 4) {
      ctx.fillRect(0, y, CW, 2);
    }
    // Vignette corners
    const vgrd = ctx.createRadialGradient(CW/2, CH/2, CH*0.3, CW/2, CH/2, CH*0.8);
    vgrd.addColorStop(0, 'rgba(0,0,0,0)');
    vgrd.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vgrd;
    ctx.fillRect(0, 0, CW, CH);
  }

  // ── Main loop ──────────────────────────────────────────────
  let last = 0;

  function loop(ts) {
    const dt = Math.min((ts - last) / 16.67, 3);
    last = ts;
    tick++;

    World.update(dt);
    updatePlayer(dt);
    updateCamera();

    // Camera shake
    let sx = 0, sy = 0;
    if (shakeTimer > 0) {
      shakeTimer--;
      sx = Math.floor((Math.random() - 0.5) * 4);
      sy = Math.floor((Math.random() - 0.5) * 3);
    }

    // ── Draw to offscreen at virtual resolution ──
    octx.save();
    octx.translate(sx, sy);

    // Scale by 0.5 so world coordinates map to VW×VH
    octx.scale(0.5, 0.5);

    const vCamX = camX;
    World.draw(octx, vCamX, VW * 2, VH * 2, tick);

    Sprites.drawCaveman(
      octx,
      player.x - vCamX,
      player.y,
      player.dir,
      player.frame,
      !player.onGround
    );

    octx.restore();

    // HUD & screens at virtual resolution (no scaling)
    drawHUD(camX / 2);
    if (state === 'win') drawWin();

    // ── Upscale to main canvas 2× (pixel perfect) ──
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(oc, 0, 0, CW, CH);

    // CRT overlay on top
    drawScanlines();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(ts => { last = ts; requestAnimationFrame(loop); });
})();
