import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';

/** Center-screen raycaster for nearby objects marked as interactable. */
export class InteractionSystem {
  constructor(camera, input, ui, scene) {
    this.camera = camera;
    this.scene = scene;
    this.input = input;
    this.ui = ui;
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = GAME_CONFIG.interaction.maxDistance;
    this.center = new THREE.Vector2(0, 0);
    this.targets = [];
    this.currentTarget = null;
  }

  register(object) {
    this.targets.push(object);
  }

  update() {
    this.currentTarget = null;
    this.raycaster.setFromCamera(this.center, this.camera);

    // Raycast the scene, not only target objects, so walls and furniture occlude interactions.
    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    if (hits.length > 0) {
      this.currentTarget = this.findInteractable(hits[0].object);
    }

    if (this.currentTarget) {
      const label = this.currentTarget.userData.interaction.label;
      this.ui.showInteractionPrompt(label);
    } else {
      this.ui.hideInteractionPrompt();
    }

    if (this.input.consumeInteract() && this.currentTarget) {
      const interaction = this.currentTarget.userData.interaction;
      interaction.onInteract?.();
    }
  }

  findInteractable(object) {
    let current = object;
    while (current) {
      if (current.userData?.interaction) return current;
      current = current.parent;
    }
    return null;
  }

  dispose() {
    this.targets.length = 0;
    this.currentTarget = null;
  }
}
