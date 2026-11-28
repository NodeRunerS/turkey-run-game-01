// Gobble Dash — tuning constants. One place for every number that shapes
// how the game feels, so difficulty and feel can be tuned without touching
// the simulation or the drawing code.
export const CONFIG = {
  // Canvas (internal resolution; CSS scales it to the window).
  WIDTH: 960,
  HEIGHT: 540,
  GROUND_Y: 452, // top edge of the ground strip

  // The run: win by surviving this far.
  WIN_DISTANCE_M: 1500,
  PIXELS_PER_M: 20, // 20 px of travel = 1 metre of distance

  // Stage boundaries in metres.
  STAGES: [
    { name: 'FARMYARD', start: 0, end: 500 },
    { name: 'THE BARN', start: 500, end: 1000 },
    { name: 'THE KITCHEN', start: 1000, end: 1500 },
  ],

  // Turkey physics.
  TURKEY_X: 190,
  GRAVITY: 2400,
  JUMP_VELOCITY: -830,
  DOUBLE_JUMP_VELOCITY: -720,
  MAX_FALL_SPEED: 1100,
  SLIDE_TIME: 0.5,

  // World speed (px/s) ramps with distance.
  SPEED_START: 300,
  SPEED_MAX: 560,
  SPEED_RAMP_PER_M: 0.17, // px/s gained per metre travelled

  // Spawning.
  SPAWN_MIN_GAP: 340, // px between hazard groups, shrinks with speed
  SPAWN_MAX_GAP: 620,

  // Farmer pressure: the gap (px) between farmer and turkey.
  FARMER_GAP_START: 150,
  FARMER_GAP_MIN: 46, // at this gap the farmer grabs Tommy
  FARMER_HIT_PUSH: 30, // gap lost per hit (3 hits + creep = caught, matching 3 hearts)
  FARMER_CREEP_PER_M: 0.012, // gap lost per metre (slow pressure)

  // Lives and scoring.
  START_HEARTS: 3,
  MAX_HEARTS: 3,
  CORN_SCORE: 10,
  INVULN_TIME: 1.6, // seconds of mercy after a hit

  // Colours — one coherent autumn palette.
  COLORS: {
    skyDay: '#7ec8f2',
    skyDusk: '#e88a4f',
    skyNight: '#1d2b4d',
    groundDay: '#8a5a2b',
    groundDusk: '#6e4522',
    groundNight: '#4d3a24',
    hillFar: '#7fae56',
    hillNear: '#5d8f3e',
    turkeyBody: '#8a5a2b',
    turkeyWing: '#6e4522',
    turkeyHead: '#a06a35',
    featherGold: '#f2b234',
    featherOrange: '#e8762b',
    featherRed: '#c93a2b',
    farmerShirt: '#b83a2e',
    farmerPants: '#2f4d7a',
    farmerSkin: '#f0c08a',
    farmerHat: '#d9b25f',
  },
};
