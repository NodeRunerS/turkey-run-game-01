// Gobble Dash — entities. The turkey (player) and the farmer (the pressure
// behind him). Physics and state live here; all drawing lives in render.js.
import { CONFIG } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CONFIG.TURKEY_X;
    this.y = CONFIG.GROUND_Y; // feet on the ground (y = bottom of the bird)
    this.vy = 0;
    this.jumps = 0; // jumps used since last landing (0, 1, 2)
    this.sliding = false;
    this.slideTimer = 0;
    this.runPhase = 0; // leg animation clock
    this.squash = 0; // squash-and-stretch amount, decays to 0
    this.invuln = 0; // seconds of mercy left
    this.dead = false;
  }

  get onGround() { return this.y >= CONFIG.GROUND_Y; }
  get height() { return this.sliding ? 34 : 62; } // collision height
  get width() { return 58; }

  jump() {
    if (this.jumps >= 2) return false;
    this.vy = this.jumps === 0 ? CONFIG.JUMP_VELOCITY : CONFIG.DOUBLE_JUMP_VELOCITY;
    this.jumps++;
    this.sliding = false;
    this.squash = -0.22; // stretch up on take-off
    return true;
  }

  slide() {
    if (!this.onGround) return false;
    this.sliding = true;
    this.slideTimer = CONFIG.SLIDE_TIME;
    this.squash = 0.25; // squash down into the slide
    return true;
  }

  update(dt, speed) {
    if (this.dead) return;
    // Gravity.
    this.vy = Math.min(this.vy + CONFIG.GRAVITY * dt, CONFIG.MAX_FALL_SPEED);
    this.y += this.vy * dt;
    if (this.y >= CONFIG.GROUND_Y) {
      if (!this.onGround && this.vy > 500) this.squash = 0.3; // land squash
      this.y = CONFIG.GROUND_Y;
      this.vy = 0;
      this.jumps = 0;
    }
    // Slide timer.
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (this.invuln > 0) this.invuln -= dt;
    this.squash *= Math.pow(0.001, dt); // decay toward 0
    if (this.onGround) this.runPhase += dt * (speed / 28);
  }

  // AABB used by the world for hazard/pickup collision. Forgiving: the
  // box is a little smaller than the drawing.
  box() {
    const w = this.width * 0.82;
    const h = this.height * 0.85;
    return {
      x: this.x - w / 2,
      y: this.y - h,
      w,
      h,
    };
  }
}

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = CONFIG.FARMER_GAP_START; // px behind the turkey
    this.runPhase = 0;
    this.grabbing = false;
  }

  // Gap shrinks slowly with distance; hits push it down in jumps.
  update(dt, speed) {
    const metres = (speed * dt) / CONFIG.PIXELS_PER_M;
    this.gap -= CONFIG.FARMER_CREEP_PER_M * metres;
    this.runPhase += dt * (speed / 24);
    if (this.gap < CONFIG.FARMER_GAP_MIN) this.gap = CONFIG.FARMER_GAP_MIN;
  }

  hitPush() {
    this.gap -= CONFIG.FARMER_HIT_PUSH;
    if (this.gap < CONFIG.FARMER_GAP_MIN) this.gap = CONFIG.FARMER_GAP_MIN;
  }

  get x() { return CONFIG.TURKEY_X - this.gap; }
  get caught() { return this.gap <= CONFIG.FARMER_GAP_MIN + 0.001; }
}
