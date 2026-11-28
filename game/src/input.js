// Gobble Dash — input. Keyboard, mouse and touch in one place.
// The game loop polls the flags; edge-triggered actions (jump) are queued
// as "pressed" events that the loop consumes once, so a key held down does
// not auto-repeat a jump.
export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.slideQueued = false;
    this.pauseQueued = false;
    this.restartQueued = false;
    this.muteQueued = false;
    this.anyQueued = false; // any key/click: used to start from title
    this.slideHeld = false;
    this._listeners = [];

    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      this._listeners.push([target, type, fn, opts]);
    };

    on(window, 'keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.jumpQueued = true;
        this.anyQueued = true;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        this.slideQueued = true;
        this.slideHeld = true;
        this.anyQueued = true;
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        this.pauseQueued = true;
      } else if (e.code === 'KeyR') {
        this.restartQueued = true;
      } else if (e.code === 'KeyM') {
        this.muteQueued = true;
      } else if (e.code === 'Enter') {
        this.anyQueued = true;
      }
    });
    on(window, 'keyup', (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
    });

    // Mouse: click anywhere on the canvas jumps (and starts the game).
    on(canvas, 'mousedown', (e) => {
      e.preventDefault();
      this.jumpQueued = true;
      this.anyQueued = true;
    });

    // Touch buttons are DOM elements with data-action attributes.
    document.querySelectorAll('[data-action]').forEach((el) => {
      const action = el.getAttribute('data-action');
      on(el, 'touchstart', (e) => {
        e.preventDefault();
        this._press(action);
      }, { passive: false });
      on(el, 'mousedown', (e) => {
        e.preventDefault();
        this._press(action);
      });
    });
  }

  _press(action) {
    if (action === 'jump') { this.jumpQueued = true; this.anyQueued = true; }
    if (action === 'slide') { this.slideQueued = true; this.slideHeld = true; this.anyQueued = true; }
    if (action === 'pause') this.pauseQueued = true;
    if (action === 'restart') this.restartQueued = true;
    if (action === 'mute') this.muteQueued = true;
  }

  // Consume the edge queues after each frame's update.
  consume() {
    this.jumpQueued = false;
    this.slideQueued = false;
    this.pauseQueued = false;
    this.restartQueued = false;
    this.muteQueued = false;
    this.anyQueued = false;
  }

  destroy() {
    for (const [t, type, fn, opts] of this._listeners) t.removeEventListener(type, fn, opts);
    this._listeners = [];
  }
}
