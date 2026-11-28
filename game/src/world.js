// Gobble Dash — world. Stages, hazard/pickup spawning, movement, collision
// and scoring. The world scrolls left; the turkey stays near a fixed x and
// the ground, hazards and pickups move past him.
import { CONFIG } from './config.js';

function rand(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.distancePx = 0; // total scrolled pixels
    this.speed = CONFIG.SPEED_START;
    this.hazards = []; // {kind, x, y, w, h, ...}
    this.pickups = []; // {kind, x, y, taken}
    this.particles = []; // {x, y, vx, vy, life, maxLife, size, color, gravity}
    this.spawnTimer = 500; // px until the next hazard group
    this.stageIndex = 0;
    this.stageBanner = null; // {text, timer}
    this.scroll = 0; // for parallax layers
    this.tableX = null; // the Thanksgiving table appears near the win
  }

  get distanceM() { return this.distancePx / CONFIG.PIXELS_PER_M; }
  get stage() { return CONFIG.STAGES[this.stageIndex]; }

  update(dt, turkey, farmer) {
    // Speed ramps with distance.
    this.speed = Math.min(
      CONFIG.SPEED_MAX,
      CONFIG.SPEED_START + this.distanceM * CONFIG.SPEED_RAMP_PER_M,
    );
    const dx = this.speed * dt;
    this.distancePx += dx;
    this.scroll += dx;

    // Stage changes.
    const m = this.distanceM;
    let idx = 0;
    if (m >= 1000) idx = 2; else if (m >= 500) idx = 1;
    if (idx !== this.stageIndex) {
      this.stageIndex = idx;
      this.stageBanner = { text: CONFIG.STAGES[idx].name, timer: 2.2 };
    }
    if (this.stageBanner) {
      this.stageBanner.timer -= dt;
      if (this.stageBanner.timer <= 0) this.stageBanner = null;
    }

    // The Thanksgiving table rolls in during the last 120 m.
    if (m > CONFIG.WIN_DISTANCE_M - 120 && this.tableX === null) {
      this.tableX = CONFIG.WIDTH + 200;
    }
    if (this.tableX !== null) this.tableX -= dx;

    // Spawning: keep a roughly constant TIME gap between groups so the
    // run stays fair as speed rises (0.85–1.25 s between groups).
    this.spawnTimer -= dx;
    if (this.spawnTimer <= 0) {
      this.spawnGroup();
      this.spawnTimer = this.speed * rand(0.95, 1.35);
    }

    // Move hazards and pickups.
    for (const h of this.hazards) {
      h.x -= dx;
      if (h.kind === 'fallingKnife') {
        h.vy = Math.min((h.vy || 0) + 2600 * dt, 900);
        h.y += h.vy * dt;
        if (h.y > CONFIG.GROUND_Y - h.h) { h.y = CONFIG.GROUND_Y - h.h; h.vy = 0; h.landed = true; }
      }
      if (h.kind === 'swingKnife') h.phase += dt * 2.4;
      if (h.kind === 'pumpkin') h.rot += dt * 3;
    }
    this.hazards = this.hazards.filter((h) => h.x > -160);
    for (const p of this.pickups) p.x -= dx;
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);

    // Particles.
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.gravity || 0) * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // Dust while running on the ground.
    if (turkey.onGround && Math.random() < dt * 14) {
      this.particles.push({
        x: turkey.x - 22, y: CONFIG.GROUND_Y - 4,
        vx: -rand(20, 70), vy: -rand(10, 50),
        life: rand(0.3, 0.6), maxLife: 0.6, size: rand(3, 6),
        color: 'rgba(210,180,140,0.7)', gravity: -30,
      });
    }
  }

  spawnGroup() {
    const stage = this.stageIndex;
    const x = CONFIG.WIDTH + rand(40, 140);
    const roll = Math.random();
    if (stage === 0) {
      // Farmyard: fences, rolling pumpkins, corn lines.
      if (roll < 0.45) this.addHazard({ kind: 'fence', x, y: CONFIG.GROUND_Y - 52, w: 26, h: 52 });
      else if (roll < 0.8) this.addHazard({ kind: 'pumpkin', x, y: CONFIG.GROUND_Y - 34, w: 34, h: 34, rot: 0 });
      else {
        this.addHazard({ kind: 'fence', x, y: CONFIG.GROUND_Y - 52, w: 26, h: 52 });
        this.addHazard({ kind: 'fence', x: x + 90, y: CONFIG.GROUND_Y - 52, w: 26, h: 52 });
      }
      this.maybeCorn(x + 60);
    } else if (stage === 1) {
      // Barn: hay bales, swinging knives, corn.
      if (roll < 0.4) this.addHazard({ kind: 'hay', x, y: CONFIG.GROUND_Y - 46, w: 52, h: 46 });
      else if (roll < 0.75) this.addHazard({ kind: 'swingKnife', x, y: 150, w: 20, h: 120, phase: rand(0, 6) });
      else {
        this.addHazard({ kind: 'hay', x, y: CONFIG.GROUND_Y - 46, w: 52, h: 46 });
        this.addHazard({ kind: 'swingKnife', x: x + 110, y: 150, w: 20, h: 120, phase: rand(0, 6) });
      }
      this.maybeCorn(x + 60);
    } else {
      // Kitchen: ovens, falling knives, swinging knives.
      if (roll < 0.4) this.addHazard({ kind: 'oven', x, y: CONFIG.GROUND_Y - 74, w: 74, h: 74 });
      else if (roll < 0.7) this.addHazard({ kind: 'fallingKnife', x, y: -90, w: 16, h: 64, vy: 0, landed: false });
      else {
        this.addHazard({ kind: 'oven', x, y: CONFIG.GROUND_Y - 74, w: 74, h: 74 });
        this.addHazard({ kind: 'fallingKnife', x: x + 190, y: -90, w: 16, h: 64, vy: 0, landed: false });
      }
      this.maybeCorn(x + 70);
    }
    // Rare golden feather.
    if (Math.random() < 0.06) {
      this.pickups.push({ kind: 'feather', x: x + 200, y: CONFIG.GROUND_Y - 120, taken: false });
    }
  }

  addHazard(h) { this.hazards.push(h); }

  maybeCorn(x) {
    if (Math.random() < 0.55) {
      const n = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        this.pickups.push({
          kind: 'corn', x: x + i * 44,
          y: CONFIG.GROUND_Y - pick([70, 110, 150]), taken: false,
        });
      }
    }
  }

  // Collision: returns 'hit' | 'corn' | 'feather' | null.
  // Hazards use a forgiving box (80% of the drawn size).
  collide(turkey) {
    if (turkey.invuln > 0) {
      // Still collect pickups while invulnerable, just no new hits.
      return this.collectPickups(turkey);
    }
    const tb = turkey.box();
    for (const h of this.hazards) {
      const hb = this.hazardBox(h);
      if (!hb) continue;
      if (tb.x < hb.x + hb.w && tb.x + tb.w > hb.x && tb.y < hb.y + hb.h && tb.y + tb.h > hb.y) {
        return 'hit';
      }
    }
    return this.collectPickups(turkey);
  }

  collectPickups(turkey) {
    const tb = turkey.box();
    for (const p of this.pickups) {
      if (p.taken) continue;
      const r = 26;
      const cx = p.x, cy = p.y;
      if (tb.x - r < cx && cx < tb.x + tb.w + r && tb.y - r < cy && cy < tb.y + tb.h + r) {
        p.taken = true;
        return p.kind === 'feather' ? 'feather' : 'corn';
      }
    }
    return null;
  }

  hazardBox(h) {
    // Shrink the box a little so near-misses feel fair.
    const s = 0.8;
    if (h.kind === 'swingKnife') {
      // The blade swings: its danger zone is near the bottom of the arc.
      const swing = Math.sin(h.phase) * 46;
      const bx = h.x + swing - 8;
      return { x: bx, y: CONFIG.GROUND_Y - 92, w: 16, h: 92 };
    }
    if (h.kind === 'fallingKnife' && !h.landed) {
      // While falling it is only dangerous once it is near the ground.
      if (h.y < CONFIG.GROUND_Y - 190) return null;
    }
    const w = h.w * s, hh = h.h * s;
    return { x: h.x + (h.w - w) / 2, y: h.y + (h.h - hh), w, h: hh };
  }

  featherBurst(x, y) {
    for (let i = 0; i < 22; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, 260);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
        life: rand(0.5, 1.0), maxLife: 1.0, size: rand(3, 7),
        color: pick(['#f2b234', '#e8762b', '#c93a2b', '#fff3d6']),
        gravity: 500,
      });
    }
  }

  confetti(x, y) {
    for (let i = 0; i < 60; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(80, 320);
      this.particles.push({
        x: x + rand(-40, 40), y: y + rand(-20, 20),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160,
        life: rand(0.8, 1.6), maxLife: 1.6, size: rand(3, 6),
        color: pick(['#f2b234', '#e8762b', '#c93a2b', '#7fae56', '#7ec8f2']),
        gravity: 420,
      });
    }
  }
}
