// Gobble Dash — boot, game loop and state machine.
// States: title -> playing -> paused | caught | escaped.
// Test hooks (harmless in normal play): ?start=<metres> begins a run that
// far in, and window.__game exposes the state for automated play-testing.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { Turkey, Farmer } from './entities.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { AudioEngine } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const renderer = new Renderer(ctx);
const input = new Input(canvas);
const audio = new AudioEngine();

const params = new URLSearchParams(location.search);
const startMetres = Math.max(0, Math.min(CONFIG.WIN_DISTANCE_M - 60, Number(params.get('start') || 0)));

const game = {
  state: 'title',
  score: 0,
  distanceM: 0,
  hearts: CONFIG.START_HEARTS,
  best: Number(localStorage.getItem('gobble-dash-best') || 0),
  banner: null,
  stageName: CONFIG.STAGES[0].name,
  time: 0,
  endReason: '',
  muted: false,
};

const turkey = new Turkey();
const farmer = new Farmer();
const world = new World();
if (startMetres > 0) {
  world.distancePx = startMetres * CONFIG.PIXELS_PER_M;
  world.stageIndex = startMetres >= 1000 ? 2 : startMetres >= 500 ? 1 : 0;
  game.distanceM = startMetres;
  game.stageName = CONFIG.STAGES[world.stageIndex].name;
}

function saveBest() {
  if (Math.floor(game.distanceM) > game.best) {
    game.best = Math.floor(game.distanceM);
    try { localStorage.setItem('gobble-dash-best', String(game.best)); } catch (e) { /* private mode */ }
  }
}

function startRun() {
  turkey.reset();
  farmer.reset();
  world.reset();
  if (startMetres > 0) {
    world.distancePx = startMetres * CONFIG.PIXELS_PER_M;
    world.stageIndex = startMetres >= 1000 ? 2 : startMetres >= 500 ? 1 : 0;
    game.distanceM = startMetres;
  } else {
    game.distanceM = 0;
  }
  game.score = 0;
  game.hearts = CONFIG.START_HEARTS;
  game.stageName = CONFIG.STAGES[world.stageIndex].name;
  game.banner = null;
  game.state = 'playing';
  audio.ensure();
  audio.startMusic();
  audio.click();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  saveBest();
  audio.stopMusic();
  if (escaped) {
    world.confetti(turkey.x + 120, turkey.y - 120);
    audio.win();
  } else {
    farmer.grabbing = true;
    audio.caught();
  }
}

function hitTurkey() {
  game.hearts -= 1;
  turkey.invuln = CONFIG.INVULN_TIME;
  farmer.hitPush();
  world.featherBurst(turkey.x, turkey.y - 30);
  audio.hit();
  if (game.hearts <= 0 || farmer.caught) {
    endRun(false);
  }
}

function update(dt) {
  game.time += dt;
  if (game.state === 'title') {
    world.update(dt, turkey, farmer); // scenery drifts behind the title
    if (input.anyQueued) startRun();
    return;
  }
  if (game.state === 'paused') {
    if (input.pauseQueued || input.anyQueued) {
      game.state = 'playing';
      audio.click();
    }
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    world.update(dt, turkey, farmer); // particles keep falling
    if (input.restartQueued || input.anyQueued) startRun();
    return;
  }

  // --- playing ---
  if (input.pauseQueued) {
    game.state = 'paused';
    audio.click();
    return;
  }
  if (input.muteQueued) {
    game.muted = !game.muted;
    audio.setMuted(game.muted);
    document.getElementById('mute-btn').textContent = game.muted ? '🔇' : '🔊';
  }
  if (input.jumpQueued && turkey.jump()) audio.gobble();
  if (input.slideQueued) turkey.slide();

  world.update(dt, turkey, farmer);
  turkey.update(dt, world.speed);
  farmer.update(dt, world.speed);
  game.distanceM = world.distanceM;
  game.stageName = world.stage.name;
  game.banner = world.stageBanner;
  game.score = Math.floor(game.distanceM) + game._cornScore;

  const result = world.collide(turkey);
  if (result === 'hit') {
    hitTurkey();
  } else if (result === 'corn') {
    game._cornScore = (game._cornScore || 0) + CONFIG.CORN_SCORE;
    audio.pickup();
  } else if (result === 'feather') {
    if (game.hearts < CONFIG.MAX_HEARTS) game.hearts += 1;
    audio.feather();
  }

  // Win: reach the table at the end of the kitchen.
  if (game.distanceM >= CONFIG.WIN_DISTANCE_M) {
    endRun(true);
  }
}
game._cornScore = 0;

function draw() {
  renderer.drawBackground(world, game.time);
  renderer.drawTable(world);
  for (const p of world.pickups) renderer.drawPickup(p, game.time);
  for (const h of world.hazards) renderer.drawHazard(h, game.time);
  if (game.state !== 'title') {
    renderer.drawFarmer(farmer, turkey);
    renderer.drawTurkey(turkey, game.time);
  }
  renderer.drawParticles(world);
  if (game.state === 'title') {
    renderer.drawTitle(game, game.time);
  } else {
    renderer.drawHUD(game);
  }
  if (game.state === 'paused') {
    renderer.panel('PAUSED', ['Press P or click to keep running'], '#ffe9a8');
  } else if (game.state === 'caught') {
    renderer.panel('CAUGHT!', [
      'The farmer grabbed Tommy at ' + Math.floor(game.distanceM) + ' m.',
      'Score: ' + game.score + '   •   Best: ' + game.best + ' m',
      'Press R or click to run again',
    ], '#ff6b57');
  } else if (game.state === 'escaped') {
    renderer.panel('ESCAPED!', [
      'Tommy raced past the Thanksgiving table — free at last!',
      'Score: ' + game.score + '   •   Best: ' + game.best + ' m',
      'Press R or click to run again',
    ], '#f2b234');
  }
}

// Mute + pause buttons (DOM, always clickable with the mouse).
document.getElementById('mute-btn').addEventListener('click', () => {
  audio.ensure();
  game.muted = !game.muted;
  audio.setMuted(game.muted);
  document.getElementById('mute-btn').textContent = game.muted ? '🔇' : '🔊';
});
document.getElementById('pause-btn').addEventListener('click', () => {
  if (game.state === 'playing') { game.state = 'paused'; audio.click(); }
  else if (game.state === 'paused') { game.state = 'playing'; audio.click(); }
});

// Main loop with a clamped delta so tab-switches do not teleport the bird.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  input.consume();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook for automated play-testing (does not affect normal play).
window.__game = {
  game, turkey, farmer, world,
  start: startRun,
  state: () => game.state,
};
