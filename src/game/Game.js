import * as THREE from 'three';
import { GAME_CONFIG } from './config.js';
import { GameClock } from './core/GameClock.js';
import { InputController } from './core/InputController.js';
import { PhysicsWorld } from './core/PhysicsWorld.js';
import { InteractionSystem } from './systems/InteractionSystem.js';
import { GameUI } from './ui/GameUI.js';
import { WorldBuilder } from './world/WorldBuilder.js';
import { buildLighting } from './world/Lighting.js';

/** Application composition root. Systems are intentionally separated by responsibility. */
export class Game {
  constructor(root) {
    this.root = root;
    this.started = false;
    this.disposed = false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      GAME_CONFIG.render.fov,
      window.innerWidth / window.innerHeight,
      GAME_CONFIG.render.near,
      GAME_CONFIG.render.far,
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, GAME_CONFIG.render.maxPixelRatio));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = 'game-canvas';
    this.renderer.domElement.setAttribute('aria-label', 'Khung nhìn trò chơi 3D');

    this.ui = new GameUI(root, () => this.handleStart());
    const gameShell = this.root.querySelector('.game-shell');
    gameShell.prepend(this.renderer.domElement);
    this.physics = new PhysicsWorld();
    this.input = new InputController(this.renderer.domElement, this.camera);
    this.interactions = new InteractionSystem(this.camera, this.input, this.ui, this.scene);
    this.worldBuilder = new WorldBuilder(this.scene, this.physics, this.interactions);
    this.worldBuilder.build();
    this.lighting = buildLighting(this.scene);

    this.playerBody = this.physics.createPlayer({ x: -5.4, y: 0.93, z: 3.0 });
    this.camera.position.set(-5.4, 1.65, 3.0);
    this.clock = new GameClock((timeData) => this.ui.updateClock(timeData));

    this.clockEventHandler = (event) => {
      if (event.detail?.message) this.ui.showToast(event.detail.message);
    };
    window.addEventListener('game:interaction', this.clockEventHandler);

    this.handleResize = this.handleResize.bind(this);
    this.handleCanvasClick = this.handleCanvasClick.bind(this);
    this.renderer.domElement.addEventListener('click', this.handleCanvasClick);
    window.addEventListener('resize', this.handleResize);

    this.clockTimer = new THREE.Clock();
  }

  start() {
    this.clockTimer.start();
    this.renderer.setAnimationLoop(() => this.animate());
  }

  handleStart() {
    if (this.started) return;
    this.started = true;
    this.ui.hideStartScreen();
    this.input.enable();
  }

  handleCanvasClick() {
    if (this.started && !this.input.isLocked) this.input.requestPointerLock();
  }

  handleResize() {
    if (this.disposed) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, GAME_CONFIG.render.maxPixelRatio));
  }

  animate() {
    if (this.disposed) return;

    const delta = Math.min(this.clockTimer.getDelta(), 0.05);
    if (this.started) {
      this.clock.update(delta);
      this.physics.updatePlayer(this.input, this.input.yaw);
      this.physics.step(delta);

      const playerPosition = this.playerBody.position;
      this.camera.position.set(
        playerPosition.x,
        playerPosition.y + GAME_CONFIG.player.eyeOffset,
        playerPosition.z,
      );
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.input.yaw;
      this.camera.rotation.x = this.input.pitch;

      this.worldBuilder.update(playerPosition);
      if (this.input.isLocked) {
        this.interactions.update();
      } else {
        this.ui.hideInteractionPrompt();
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;

    this.renderer.setAnimationLoop(null);
    this.renderer.domElement.removeEventListener('click', this.handleCanvasClick);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('game:interaction', this.clockEventHandler);
    this.input.dispose();
    this.interactions.dispose();
    this.worldBuilder.dispose();
    this.physics.dispose();
    this.ui.dispose();

    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    this.scene.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) {
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of objectMaterials) {
          materials.add(material);
          for (const value of Object.values(material)) {
            if (value?.isTexture) textures.add(value);
          }
        }
      }
    });
    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    for (const geometry of geometries) geometry.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
