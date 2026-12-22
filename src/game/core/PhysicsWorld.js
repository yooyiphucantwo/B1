import * as CANNON from 'cannon-es';
import { GAME_CONFIG } from '../config.js';

/** Owns the Cannon-es world and the player rigid body. */
export class PhysicsWorld {
  constructor() {
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, GAME_CONFIG.physics.gravity, 0),
      allowSleep: true,
    });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.solver.iterations = 10;
    this.world.defaultContactMaterial.friction = 0.4;
    this.world.defaultContactMaterial.restitution = 0;

    this.playerBody = null;
    this._move = new CANNON.Vec3();
  }

  addGroundPlane(y = 0) {
    const body = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC });
    body.addShape(new CANNON.Plane());
    body.position.set(0, y, 0);
    body.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(body);
    return body;
  }

  addStaticBox(center, size, rotationY = 0) {
    const body = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC });
    body.addShape(new CANNON.Box(new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2)));
    body.position.set(center.x, center.y, center.z);
    if (rotationY !== 0) body.quaternion.setFromEuler(0, rotationY, 0);
    this.world.addBody(body);
    return body;
  }

  createPlayer(position) {
    const body = new CANNON.Body({
      mass: 70,
      material: new CANNON.Material('player'),
      position: new CANNON.Vec3(position.x, position.y, position.z),
      linearDamping: 0,
      angularDamping: 1,
      fixedRotation: true,
      allowSleep: false,
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(
      GAME_CONFIG.player.radius,
      GAME_CONFIG.player.height / 2,
      GAME_CONFIG.player.radius,
    )));
    body.angularFactor.set(0, 0, 0);
    body.updateMassProperties();
    this.world.addBody(body);
    this.playerBody = body;
    return body;
  }

  isPlayerGrounded() {
    if (!this.playerBody) return false;

    // Build 1 uses a single flat ground plane. Keep this check deliberately simple;
    // replace it with contact-normal/capsule checks when stairs or uneven terrain arrive.
    const restingHeight = GAME_CONFIG.player.height / 2;
    return this.playerBody.position.y <= restingHeight + 0.08
      && this.playerBody.velocity.y <= 0.25;
  }

  updatePlayer(input, yaw) {
    if (!this.playerBody) return;

    const movement = input.getMovement();
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    this._move.set(
      forwardX * movement.forward + rightX * movement.right,
      0,
      forwardZ * movement.forward + rightZ * movement.right,
    );

    if (this._move.lengthSquared() > 1) this._move.normalize();

    this.playerBody.velocity.x = this._move.x * GAME_CONFIG.player.walkSpeed;
    this.playerBody.velocity.z = this._move.z * GAME_CONFIG.player.walkSpeed;

    if (input.consumeJump() && this.isPlayerGrounded()) {
      this.playerBody.velocity.y = GAME_CONFIG.player.jumpSpeed;
    }
  }

  step(deltaSeconds) {
    this.world.step(
      GAME_CONFIG.physics.fixedStep,
      Math.min(deltaSeconds, 0.08),
      GAME_CONFIG.physics.maxSubSteps,
    );
  }

  dispose() {
    for (const body of [...this.world.bodies]) this.world.removeBody(body);
  }
}
