// Gobble Dash — render. Every pixel is hand-drawn on the canvas: no image
// assets. The palette is one autumn set (orange, red, gold, brown) and each
// stage re-skins the same parallax scenery (sky, sun/moon, hills, fence,
// trees) so the game reads at a glance even in a small screenshot.
import { CONFIG } from './config.js';

const C = CONFIG.COLORS;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  // --- Scenery ------------------------------------------------------------
  drawBackground(world, time) {
    const { ctx } = this;
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    const stage = world.stageIndex;

    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (stage === 0) { sky.addColorStop(0, '#6fbdf0'); sky.addColorStop(1, '#cfeefb'); }
    else if (stage === 1) { sky.addColorStop(0, '#7a4a6e'); sky.addColorStop(0.55, '#e88a4f'); sky.addColorStop(1, '#f7c873'); }
    else { sky.addColorStop(0, '#1a2a4d'); sky.addColorStop(1, '#3a548a'); }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun / moon.
    if (stage === 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(810, 78, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,217,77,0.25)';
      ctx.beginPath(); ctx.arc(810, 78, 56, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      ctx.fillStyle = '#ff9d45';
      ctx.beginPath(); ctx.arc(810, 120, 44, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#f4ecd0';
      ctx.beginPath(); ctx.arc(810, 78, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d9cf9f';
      ctx.beginPath(); ctx.arc(800, 70, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(820, 86, 5, 0, Math.PI * 2); ctx.fill();
      // Stars.
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 26; i++) {
        const sx = (i * 173) % W, sy = (i * 97) % 180;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    // Clouds (drift slowly).
    ctx.fillStyle = stage === 2 ? 'rgba(120,130,170,0.5)' : 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 280 - world.scroll * 0.08 + time * 6) % (W + 260) + W + 260) % (W + 260) - 130;
      const cy = 52 + i * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 34, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far hills.
    ctx.fillStyle = stage === 2 ? '#2b3c60' : C.hillFar;
    this.hills(world.scroll * 0.15, 330, 90, '#00000000');
    // Near hills.
    ctx.fillStyle = stage === 2 ? '#232f4a' : C.hillNear;
    this.hills(world.scroll * 0.3, 380, 70, null);

    // Distant barn / trees silhouettes.
    this.scenery(world, stage);

    // Ground.
    const groundColor = stage === 0 ? C.groundDay : stage === 1 ? C.groundDusk : C.groundNight;
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, CONFIG.GROUND_Y, W, H - CONFIG.GROUND_Y);
    ctx.fillStyle = stage === 2 ? '#5a4a33' : '#a9743f';
    ctx.fillRect(0, CONFIG.GROUND_Y, W, 6);
    // Ground speckles scrolling by.
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let i = 0; i < 12; i++) {
      const gx = ((i * 137 - world.scroll) % (W + 40) + W + 40) % (W + 40) - 20;
      ctx.fillRect(gx, CONFIG.GROUND_Y + 22 + (i % 3) * 14, 14, 4);
    }
  }

  hills(offset, baseY, amp, _unused) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.GROUND_Y);
    for (let x = 0; x <= CONFIG.WIDTH; x += 24) {
      const y = baseY + Math.sin((x + offset) * 0.012) * amp * 0.4
        + Math.sin((x + offset) * 0.004) * amp * 0.6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(CONFIG.WIDTH, CONFIG.GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  scenery(world, stage) {
    const { ctx } = this;
    if (stage === 0) {
      // Red barn + trees in the distance.
      const bx = ((300 - world.scroll * 0.3) % 1400 + 1400) % 1400 - 200;
      ctx.fillStyle = '#a83c2e';
      ctx.fillRect(bx, 300, 130, 90);
      ctx.fillStyle = '#7c2a20';
      ctx.beginPath();
      ctx.moveTo(bx - 10, 300); ctx.lineTo(bx + 65, 250); ctx.lineTo(bx + 140, 300);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2e6c8';
      ctx.fillRect(bx + 52, 330, 26, 60);
      // Trees.
      ctx.fillStyle = '#4a7a33';
      for (let i = 0; i < 3; i++) {
        const tx = ((620 + i * 260 - world.scroll * 0.3) % 1400 + 1400) % 1400 - 200;
        ctx.beginPath(); ctx.arc(tx, 330, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6e4522'; ctx.fillRect(tx - 4, 350, 8, 42);
        ctx.fillStyle = '#4a7a33';
      }
      // Fence posts.
      ctx.fillStyle = '#8a5a2b';
      for (let i = 0; i < 10; i++) {
        const fx = ((i * 110 - world.scroll * 0.55) % (CONFIG.WIDTH + 110) + CONFIG.WIDTH + 110) % (CONFIG.WIDTH + 110) - 55;
        ctx.fillRect(fx, 400, 8, 52);
      }
      ctx.fillRect(0, 416, CONFIG.WIDTH, 5);
      ctx.fillRect(0, 434, CONFIG.WIDTH, 5);
    } else if (stage === 1) {
      // Barn interior: wooden beams + hanging lanterns.
      ctx.fillStyle = 'rgba(60,35,18,0.55)';
      ctx.fillRect(0, 0, CONFIG.WIDTH, 46);
      ctx.fillStyle = '#5d3a1e';
      for (let i = 0; i < 6; i++) {
        const bx = ((i * 190 - world.scroll * 0.2) % (CONFIG.WIDTH + 190) + CONFIG.WIDTH + 190) % (CONFIG.WIDTH + 190) - 95;
        ctx.fillRect(bx, 0, 16, 46);
      }
      // Lanterns.
      for (let i = 0; i < 3; i++) {
        const lx = ((200 + i * 300 - world.scroll * 0.25) % (CONFIG.WIDTH + 300) + CONFIG.WIDTH + 300) % (CONFIG.WIDTH + 300) - 150;
        ctx.strokeStyle = '#3d2712'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(lx, 46); ctx.lineTo(lx, 86); ctx.stroke();
        ctx.fillStyle = '#ffb84d';
        ctx.beginPath(); ctx.arc(lx, 100, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,184,77,0.25)';
        ctx.beginPath(); ctx.arc(lx, 100, 26, 0, Math.PI * 2); ctx.fill();
      }
      // Hay stacks.
      ctx.fillStyle = '#d9a83f';
      for (let i = 0; i < 2; i++) {
        const hx = ((500 + i * 480 - world.scroll * 0.4) % (CONFIG.WIDTH + 480) + CONFIG.WIDTH + 480) % (CONFIG.WIDTH + 480) - 240;
        ctx.beginPath(); ctx.ellipse(hx, 430, 70, 34, 0, Math.PI, 0); ctx.fill();
      }
    } else {
      // Kitchen: window with night sky + hanging pans.
      ctx.fillStyle = '#2c3f6e';
      rr(ctx, 90, 60, 150, 130, 8); ctx.fill();
      ctx.fillStyle = '#101a33';
      rr(ctx, 98, 68, 134, 114, 6); ctx.fill();
      ctx.fillStyle = '#f4ecd0';
      ctx.beginPath(); ctx.arc(180, 110, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(165, 68); ctx.lineTo(165, 182); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(98, 125); ctx.lineTo(232, 125); ctx.stroke();
      // Hanging pans.
      for (let i = 0; i < 3; i++) {
        const px = 560 + i * 90;
        ctx.strokeStyle = '#3d2712'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 46); ctx.stroke();
        ctx.fillStyle = '#8f97a3';
        ctx.beginPath(); ctx.arc(px, 66, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6e747e';
        ctx.beginPath(); ctx.arc(px, 66, 14, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // --- Hazards & pickups ----------------------------------------------------
  drawHazard(h, time) {
    const { ctx } = this;
    switch (h.kind) {
      case 'fence': {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(h.x, h.y, 8, h.h);
        ctx.fillRect(h.x + h.w - 8, h.y, 8, h.h);
        ctx.fillStyle = '#a9743f';
        ctx.fillRect(h.x - 4, h.y + 8, h.w + 8, 8);
        ctx.fillRect(h.x - 4, h.y + 28, h.w + 8, 8);
        break;
      }
      case 'pumpkin': {
        ctx.save();
        ctx.translate(h.x + h.w / 2, h.y + h.h / 2);
        ctx.rotate(h.rot || 0);
        ctx.fillStyle = '#e8762b';
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b85a1a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, 3, 16, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#4a7a33';
        ctx.fillRect(-2, -22, 5, 9);
        ctx.restore();
        break;
      }
      case 'hay': {
        ctx.fillStyle = '#d9a83f';
        rr(ctx, h.x, h.y, h.w, h.h, 8); ctx.fill();
        ctx.strokeStyle = '#b8892f'; ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(h.x + 6, h.y + 10 + i * 10);
          ctx.lineTo(h.x + h.w - 6, h.y + 10 + i * 10);
          ctx.stroke();
        }
        break;
      }
      case 'swingKnife': {
        const angle = Math.sin(h.phase) * 0.55;
        const px = h.x, py = 120;
        const len = 250;
        const bx = px + Math.sin(angle) * len;
        const by = py + Math.cos(angle) * len;
        ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(bx, by - 30); ctx.stroke();
        ctx.save();
        ctx.translate(bx, by - 30);
        ctx.rotate(angle);
        // Handle + steel blade pointing down.
        ctx.fillStyle = '#3d2712'; ctx.fillRect(-5, -34, 10, 22);
        ctx.fillStyle = '#c9d2dc';
        ctx.beginPath();
        ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(0, 44); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#eef3f8';
        ctx.beginPath();
        ctx.moveTo(-4, -12); ctx.lineTo(4, -12); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill();
        ctx.restore();
        break;
      }
      case 'oven': {
        const flame = 0.7 + Math.sin(time * 10 + h.x) * 0.3;
        // Body.
        ctx.fillStyle = '#33383f';
        rr(ctx, h.x, h.y, h.w, h.h, 6); ctx.fill();
        // Door window with fire glow.
        ctx.fillStyle = `rgba(255,${Math.floor(120 + 60 * flame)},30,0.9)`;
        rr(ctx, h.x + 12, h.y + 26, h.w - 24, 30, 4); ctx.fill();
        // Flames on top.
        ctx.fillStyle = '#ff8c1a';
        for (let i = 0; i < 3; i++) {
          const fx = h.x + 14 + i * 22;
          const fh = 16 * flame + 6;
          ctx.beginPath();
          ctx.moveTo(fx, h.y);
          ctx.lineTo(fx + 8, h.y - fh);
          ctx.lineTo(fx + 16, h.y);
          ctx.closePath(); ctx.fill();
        }
        // Knobs.
        ctx.fillStyle = '#c9d2dc';
        ctx.beginPath(); ctx.arc(h.x + 16, h.y + 12, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(h.x + 30, h.y + 12, 4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'fallingKnife': {
        ctx.save();
        ctx.translate(h.x + h.w / 2, h.y + h.h / 2);
        ctx.fillStyle = '#3d2712'; ctx.fillRect(-4, -h.h / 2, 8, 18);
        ctx.fillStyle = '#c9d2dc';
        ctx.beginPath();
        ctx.moveTo(-7, -h.h / 2 + 18); ctx.lineTo(7, -h.h / 2 + 18); ctx.lineTo(0, h.h / 2); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (!h.landed) {
          // Warning marker on the ground.
          ctx.fillStyle = 'rgba(201,58,43,0.5)';
          ctx.beginPath();
          ctx.moveTo(h.x + 8, CONFIG.GROUND_Y - 26);
          ctx.lineTo(h.x + 16, CONFIG.GROUND_Y - 12);
          ctx.lineTo(h.x, CONFIG.GROUND_Y - 12);
          ctx.closePath(); ctx.fill();
        }
        break;
      }
      default: break;
    }
  }

  drawPickup(p, time) {
    const { ctx } = this;
    const bob = Math.sin(time * 4 + p.x * 0.05) * 4;
    if (p.kind === 'corn') {
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.fillStyle = '#f2c230';
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d9a41f';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(i * 5 - 1, -10, 2, 20);
      }
      ctx.fillStyle = '#5d8f3e';
      ctx.beginPath();
      ctx.moveTo(-8, 8); ctx.lineTo(-16, 22); ctx.lineTo(-2, 16); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, 8); ctx.lineTo(16, 22); ctx.lineTo(2, 16); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      // Golden feather with a glow.
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.fillStyle = 'rgba(242,178,52,0.3)';
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(0.6);
      ctx.fillStyle = '#f2b234';
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c98f1b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 20); ctx.stroke();
      ctx.restore();
    }
  }

  drawTable(world) {
    const { ctx } = this;
    const x = world.tableX;
    if (x === null || x < -260 || x > CONFIG.WIDTH + 260) return;
    // Long table with white cloth, candles and the golden cloche.
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(x, CONFIG.GROUND_Y - 66, 220, 66);
    ctx.fillStyle = '#f7f2e6';
    ctx.fillRect(x - 8, CONFIG.GROUND_Y - 72, 236, 14);
    ctx.fillRect(x - 8, CONFIG.GROUND_Y - 72, 236, 72);
    ctx.fillStyle = '#d9cfae';
    ctx.fillRect(x - 8, CONFIG.GROUND_Y - 72, 236, 4);
    // Golden dome cloche.
    ctx.fillStyle = '#e8b93a';
    ctx.beginPath(); ctx.arc(x + 110, CONFIG.GROUND_Y - 72, 34, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.beginPath(); ctx.arc(x + 110, CONFIG.GROUND_Y - 72, 22, Math.PI, 0); ctx.fill();
    // Candles.
    for (let i = 0; i < 2; i++) {
      const cx = x + 30 + i * 140;
      ctx.fillStyle = '#fff3d6'; ctx.fillRect(cx, CONFIG.GROUND_Y - 96, 6, 24);
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.ellipse(cx + 3, CONFIG.GROUND_Y - 100, 3, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // --- Characters -----------------------------------------------------------
  drawTurkey(turkey, time) {
    const { ctx } = this;
    if (turkey.invuln > 0 && Math.floor(time * 12) % 2 === 0) return; // blink
    const x = turkey.x;
    const feetY = turkey.y;
    const sq = turkey.squash || 0;
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(1 - sq * 0.55, 1 + sq);
    const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 10 : 6;
    // Legs.
    ctx.strokeStyle = '#e8762b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8 + legSwing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(8 - legSwing, 0); ctx.stroke();
    // Tail feathers (fan).
    const featherCols = [C.featherGold, C.featherOrange, C.featherRed, C.featherOrange, C.featherGold];
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(-22, -34);
      ctx.rotate(a);
      ctx.fillStyle = featherCols[i];
      ctx.beginPath(); ctx.ellipse(0, -16, 8, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = C.turkeyBody;
    ctx.beginPath(); ctx.ellipse(0, -32, 26, 22, 0, 0, Math.PI * 2); ctx.fill();
    // Wing.
    const flap = turkey.onGround ? Math.sin(turkey.runPhase * 1.4) * 0.25 : -0.5;
    ctx.save();
    ctx.translate(-4, -32);
    ctx.rotate(flap);
    ctx.fillStyle = C.turkeyWing;
    ctx.beginPath(); ctx.ellipse(-6, 0, 15, 10, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Head.
    ctx.fillStyle = C.turkeyHead;
    ctx.beginPath(); ctx.arc(20, -56, 13, 0, Math.PI * 2); ctx.fill();
    // Beak + wattle.
    ctx.fillStyle = '#f2a03a';
    ctx.beginPath(); ctx.moveTo(30, -58); ctx.lineTo(42, -54); ctx.lineTo(30, -50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c93a2b';
    ctx.beginPath(); ctx.ellipse(27, -46, 4, 7, 0.2, 0, Math.PI * 2); ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(23, -60, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath(); ctx.arc(25, -60, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawFarmer(farmer, turkey) {
    const { ctx } = this;
    const x = farmer.x;
    const feetY = CONFIG.GROUND_Y;
    const swing = Math.sin(farmer.runPhase) * 12;
    ctx.save();
    ctx.translate(x, feetY);
    // Legs (overalls).
    ctx.strokeStyle = C.farmerPants; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -52); ctx.lineTo(-8 + swing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8 - swing, 0); ctx.stroke();
    // Torso: plaid shirt.
    ctx.fillStyle = C.farmerShirt;
    rr(ctx, -20, -96, 40, 48, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, -80); ctx.lineTo(20, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, -64); ctx.lineTo(20, -64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(0, -48); ctx.stroke();
    // Arms pumping forward (reaching for the turkey).
    ctx.strokeStyle = C.farmerShirt; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(14, -88); ctx.lineTo(34 + swing * 0.4, -72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -78); ctx.lineTo(32 - swing * 0.4, -60); ctx.stroke();
    // Head.
    ctx.fillStyle = C.farmerSkin;
    ctx.beginPath(); ctx.arc(2, -112, 15, 0, Math.PI * 2); ctx.fill();
    // Straw hat.
    ctx.fillStyle = C.farmerHat;
    ctx.beginPath(); ctx.ellipse(2, -122, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -124, 12, Math.PI, 0); ctx.fill();
    // Angry eyes + mustache.
    ctx.strokeStyle = '#3d2712'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(8, -116); ctx.lineTo(15, -113); ctx.stroke();
    ctx.fillStyle = '#3d2712';
    ctx.fillRect(8, -104, 12, 4);
    ctx.restore();
  }

  drawParticles(world) {
    const { ctx } = this;
    for (const p of world.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a + 1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // --- HUD & screens ----------------------------------------------------------
  drawHUD(game) {
    const { ctx } = this;
    // Hearts.
    for (let i = 0; i < CONFIG.MAX_HEARTS; i++) {
      const hx = 28 + i * 34, hy = 28;
      ctx.fillStyle = i < game.hearts ? '#e8392e' : 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 8);
      ctx.bezierCurveTo(hx - 12, hy - 4, hx - 6, hy - 14, hx, hy - 5);
      ctx.bezierCurveTo(hx + 6, hy - 14, hx + 12, hy - 4, hx, hy + 8);
      ctx.fill();
    }
    // Distance + stage, top centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, CONFIG.WIDTH / 2 - 130, 10, 260, 52, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(`${Math.floor(game.distanceM)} m`, CONFIG.WIDTH / 2, 34);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(game.stageName, CONFIG.WIDTH / 2, 53);
    // Score, top right — kept left of the pause/mute DOM buttons.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`SCORE ${game.score}`, CONFIG.WIDTH - 112, 34);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`BEST ${game.best} m`, CONFIG.WIDTH - 112, 54);
    ctx.textAlign = 'left';
    // Stage banner.
    if (game.banner) {
      const a = Math.min(1, game.banner.timer);
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillText(game.banner.text, CONFIG.WIDTH / 2 + 3, 153);
      ctx.fillStyle = '#fff';
      ctx.fillText(game.banner.text, CONFIG.WIDTH / 2, 150);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }
    // Controls hint.
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('SPACE jump (x2)  •  DOWN slide  •  P pause  •  M mute', 16, CONFIG.HEIGHT - 14);
  }

  panel(title, lines, accent) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(20,12,6,0.72)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText(title, CONFIG.WIDTH / 2, 170);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Georgia, serif';
    lines.forEach((l, i) => ctx.fillText(l, CONFIG.WIDTH / 2, 220 + i * 32));
    ctx.textAlign = 'left';
  }

  drawTitle(game, time) {
    const { ctx } = this;
    // Big turkey + farmer tableau in the middle.
    ctx.save();
    ctx.translate(CONFIG.WIDTH / 2 - 40, 330);
    ctx.scale(1.6, 1.6);
    const fake = { x: 0, y: 0, squash: Math.sin(time * 2) * 0.06, onGround: true, runPhase: time * 6, invuln: 0 };
    this.drawTurkey(fake, time);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 60, CONFIG.WIDTH, 118);
    ctx.fillStyle = '#f2b234';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText('GOBBLE DASH', CONFIG.WIDTH / 2, 128);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText("Tommy's Thanksgiving Escape", CONFIG.WIDTH / 2, 164);
    ctx.font = 'bold 22px Georgia, serif';
    const blink = Math.floor(time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press SPACE or click to run', CONFIG.WIDTH / 2, 430);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Jump the fences, dodge the ovens and the carving knives —', CONFIG.WIDTH / 2, 470);
    ctx.fillText('and do not let the farmer catch you.', CONFIG.WIDTH / 2, 492);
    if (game.best > 0) {
      ctx.fillStyle = '#fff';
      ctx.fillText(`Best escape: ${game.best} m`, CONFIG.WIDTH / 2, 516);
    }
    ctx.textAlign = 'left';
  }
}
