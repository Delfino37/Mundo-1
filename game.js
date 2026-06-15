// ============================================================
//  GAME — main loop, physics, input, camera, HUD
// ============================================================

(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx    = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const CW = canvas.width;
  const CH = canvas.height;

  // ── Input ──────────────────────────────────────────────────
  const keys = {};
  window.addEventListener('keydown', e => { keys[e.code] = true;  e.preventDefault(); });
  window.addEventListener('keyup',   e => { keys[e.code] = false; });

  function isLeft()  { return keys['ArrowLeft']  || keys['KeyA']; }
  function isRight() { return keys['ArrowRight'] || keys['KeyD']; }
  function isJump()  { return keys['ArrowUp'] || keys['KeyW'] || keys['Space']; }

  // ── Player ─────────────────────────────────────────────────
  const GRAVITY    = 0.55;
  const MOVE_SPEED = 3.2;
  const JUMP_FORCE = -13;
  const PLAYER_W   = 32;
  const PLAYER_H   = 48;

  const player = {
    x: 80,
    y: World.GROUND_Y - PLAYER_H,
    vx: 0,
    vy: 0,
    onGround: false,
    dir: 'right',
    frame: 0,
    animTimer: 0,
    jumpPressed: false,
    alive: true,
  };

  // ── Camera ─────────────────────────────────────────────────
  let camX = 0;

  // ── State ──────────────────────────────────────────────────
  const STATE = { PLAY: 0, WIN: 1, DEAD: 2 };
  let state   = STATE.PLAY;
  let tick    = 0;
  let winTimer = 0;
  let shakeTimer = 0;

  // ── Collision helper ───────────────────────────────────────
  function rectOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx &&
           ay < by + bh && ay + ah > by;
  }

  function resolveCollisions() {
    const px = player.x;
    const py = player.y;
    const pw = PLAYER_W - 4;  // slightly narrower hitbox
    const ph = PLAYER_H;

    player.onGround = false;

    for (const p of World.platforms) {
      if (!rectOverlap(px + 2, py, pw, ph, p.x, p.y, p.w, p.h)) continue;

      const overlapLeft   = (px + 2 + pw) - p.x;
      const overlapRight  = (p.x + p.w) - (px + 2);
      const overlapTop    = (py + ph) - p.y;
      const overlapBottom = (p.y + p.h) - py;

      const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

      if (minOverlap === overlapTop && player.vy >= 0) {
        player.y = p.y - ph;
        player.vy = 0;
        player.onGround = true;
      } else if (minOverlap === overlapBottom && player.vy < 0) {
        player.y = p.y + p.h;
        player.vy = 0;
      } else if (minOverlap === overlapLeft) {
        player.x = p.x - pw - 2;
        player.vx = 0;
      } else if (minOverlap === overlapRight) {
        player.x = p.x + p.w - 2;
        player.vx = 0;
      }
    }
  }

  function updatePlayer(dt) {
    if (state !== STATE.PLAY) return;

    // Horizontal movement
    player.vx = 0;
    if (isLeft()) {
      player.vx  = -MOVE_SPEED;
      player.dir = 'left';
    }
    if (isRight()) {
      player.vx  = MOVE_SPEED;
      player.dir = 'right';
    }

    // Jump
    if (isJump() && player.onGround && !player.jumpPressed) {
      player.vy = JUMP_FORCE;
      player.jumpPressed = true;
    }
    if (!isJump()) player.jumpPressed = false;

    // Gravity
    player.vy += GRAVITY;
    if (player.vy > 20) player.vy = 20;

    // Apply velocity
    player.x += player.vx;
    player.y += player.vy;

    // Clamp to world bounds
    if (player.x < 0) player.x = 0;
    if (player.x > World.W - PLAYER_W) player.x = World.W - PLAYER_W;

    resolveCollisions();

    // Fell off world
    if (player.y > World.H + 100) {
      player.y = World.GROUND_Y - PLAYER_H;
      player.x = Math.max(80, player.x - 100);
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

    // Check mammoth collision (death / scare)
    const m = World.mammoth;
    if (rectOverlap(player.x + 4, player.y + 8, PLAYER_W - 8, PLAYER_H - 8,
                    m.x + 10, m.y + 10, 60, 55)) {
      // Bounce player away from mammoth
      shakeTimer = 20;
      player.vy  = JUMP_FORCE * 0.7;
      player.vx  = player.x < m.x + 40 ? -6 : 6;
    }

    // Check cave entrance (win)
    const ch = World.caveHitbox;
    if (rectOverlap(player.x + 4, player.y + 8, PLAYER_W - 8, PLAYER_H - 8,
                    ch.x, ch.y, ch.w, ch.h)) {
      state    = STATE.WIN;
      winTimer = 0;
    }
  }

  function updateCamera() {
    const targetX = player.x - CW / 2 + PLAYER_W / 2;
    camX += (targetX - camX) * 0.1;
    camX  = Math.max(0, Math.min(World.W - CW, camX));
  }

  // ── HUD ────────────────────────────────────────────────────
  function drawHUD() {
    // Distance indicator
    const progress = Math.min(player.x / (World.W - 200), 1);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(20, 14, 200, 10);
    ctx.fillStyle = '#c8a050';
    ctx.fillRect(20, 14, 200 * progress, 10);
    ctx.fillStyle = '#fff';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CAVERNA', 228, 23);

    // Cave icon at end of bar
    ctx.fillStyle = '#555';
    ctx.fillRect(222, 12, 14, 14);
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.ellipse(229, 19, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Player icon on bar
    ctx.fillStyle = '#ff8844';
    ctx.fillRect(18 + 200 * progress, 11, 6, 14);

    // Hint text
    if (tick < 300) {
      const alpha = tick < 240 ? 1 : (300 - tick) / 60;
      ctx.globalAlpha = alpha;
      ctx.fillStyle   = '#ffe090';
      ctx.font        = 'bold 14px monospace';
      ctx.textAlign   = 'center';
      ctx.fillText('Chegue à CAVERNA para sobreviver!', CW / 2, CH - 24);
      ctx.globalAlpha = 1;
    }
  }

  function drawWin() {
    winTimer++;
    // Darken
    ctx.fillStyle = `rgba(0,0,0,${Math.min(winTimer / 80, 0.75)})`;
    ctx.fillRect(0, 0, CW, CH);

    if (winTimer < 60) return;

    // Panel
    const alpha = Math.min((winTimer - 60) / 40, 1);
    ctx.globalAlpha = alpha;

    ctx.fillStyle = '#1a0800';
    ctx.fillRect(CW / 2 - 240, CH / 2 - 110, 480, 220);
    ctx.strokeStyle = '#c8a050';
    ctx.lineWidth = 4;
    ctx.strokeRect(CW / 2 - 240, CH / 2 - 110, 480, 220);

    ctx.fillStyle = '#c8a050';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🪨  VOCÊ SOBREVIVEU!  🪨', CW / 2, CH / 2 - 60);

    ctx.fillStyle = '#e0c080';
    ctx.font = '16px monospace';
    ctx.fillText('Você encontrou a caverna e sobreviveu', CW / 2, CH / 2 - 20);
    ctx.fillText('ao mundo primitivo!', CW / 2, CH / 2 + 4);

    ctx.fillStyle = '#a07830';
    ctx.font = '13px monospace';
    ctx.fillText('Pressione F5 para jogar novamente', CW / 2, CH / 2 + 50);

    // Trophy icons
    ctx.font = '36px serif';
    ctx.fillText('🏆', CW / 2 - 160, CH / 2 - 40);
    ctx.fillText('🏆', CW / 2 + 160, CH / 2 - 40);

    ctx.globalAlpha = 1;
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
    let shakeX = 0, shakeY = 0;
    if (shakeTimer > 0) {
      shakeTimer--;
      shakeX = (Math.random() - 0.5) * 6;
      shakeY = (Math.random() - 0.5) * 4;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    World.draw(ctx, camX, CW, CH, tick);
    Sprites.drawCaveman(
      ctx,
      player.x - camX,
      player.y,
      player.dir,
      player.frame,
      !player.onGround
    );

    ctx.restore();

    drawHUD();

    if (state === STATE.WIN) drawWin();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(ts => { last = ts; requestAnimationFrame(loop); });
})();
