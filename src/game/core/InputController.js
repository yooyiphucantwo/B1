import { GAME_CONFIG } from '../config.js';

/** Handles keyboard input, pointer lock, and first-person mouse look. */
export class InputController {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.camera = camera;
    this.keys = new Set();
    this.yaw = 0;
    this.pitch = 0;
    this.jumpQueued = false;
    this.enabled = false;
    this.isLocked = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handlePointerLockChange = this.handlePointerLockChange.bind(this);

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    document.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  enable() {
    this.enabled = true;
    this.requestPointerLock();
  }

  requestPointerLock() {
    if (!this.enabled || document.pointerLockElement === this.canvas) return;
    this.canvas.requestPointerLock?.();
  }

  handlePointerLockChange() {
    this.isLocked = document.pointerLockElement === this.canvas;
    if (!this.isLocked) {
      this.keys.clear();
      this._interactWasDown = false;
    }
  }

  handleKeyDown(event) {
    if (!this.enabled) return;
    const key = event.key.toLowerCase();

    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
    }

    if (key === ' ' && !event.repeat) this.jumpQueued = true;
    this.keys.add(key);
  }

  handleKeyUp(event) {
    this.keys.delete(event.key.toLowerCase());
  }

  handleMouseMove(event) {
    if (!this.enabled || !this.isLocked) return;

    this.yaw -= event.movementX * GAME_CONFIG.player.mouseSensitivity;
    this.pitch -= event.movementY * GAME_CONFIG.player.mouseSensitivity;
    this.pitch = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, this.pitch));

    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  getMovement() {
    if (!this.enabled || !this.isLocked) return { forward: 0, right: 0 };

    const forward = Number(this.keys.has('w') || this.keys.has('arrowup'))
      - Number(this.keys.has('s') || this.keys.has('arrowdown'));
    const right = Number(this.keys.has('d') || this.keys.has('arrowright'))
      - Number(this.keys.has('a') || this.keys.has('arrowleft'));

    return { forward, right };
  }

  consumeJump() {
    const queued = this.jumpQueued && this.enabled && this.isLocked;
    this.jumpQueued = false;
    return queued;
  }

  consumeInteract() {
    if (!this.enabled || !this.isLocked) return false;
    const pressed = this.keys.has(GAME_CONFIG.interaction.key);
    if (pressed && !this._interactWasDown) {
      this._interactWasDown = true;
      return true;
    }
    if (!pressed) this._interactWasDown = false;
    return false;
  }

  dispose() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.keys.clear();
  }
}
