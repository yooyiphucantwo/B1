import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';

/** Night sky, stars, moonlight, and soft ambient illumination. */
export function buildLighting(scene) {
  scene.background = new THREE.Color(0x07111f);
  scene.fog = new THREE.Fog(0x07111f, 24, 48);

  const hemisphere = new THREE.HemisphereLight(0x91a8d0, 0x1a201c, 0.72);
  scene.add(hemisphere);

  const moon = new THREE.DirectionalLight(0x9eb9e8, 0.72);
  moon.position.set(-8, 16, -10);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -22;
  moon.shadow.camera.right = 22;
  moon.shadow.camera.top = 22;
  moon.shadow.camera.bottom = -22;
  moon.shadow.bias = -0.00025;
  scene.add(moon);

  const stars = createStars();
  scene.add(stars);

  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xd9e5ff }),
  );
  moonDisc.position.set(-17, 17, -28);
  scene.add(moonDisc);

  return { hemisphere, moon, stars, moonDisc };
}

function createStars() {
  const count = 650;
  const positions = new Float32Array(count * 3);
  const radius = GAME_CONFIG.worldRadius + 24;

  for (let i = 0; i < count; i += 1) {
    const y = Math.random() * 1.3 + 0.25;
    const angle = Math.random() * Math.PI * 2;
    const horizontalRadius = Math.sqrt(1 - Math.min(1, y * y / 2)) * radius;
    positions[i * 3] = Math.cos(angle) * horizontalRadius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(angle) * horizontalRadius;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xe1eaff,
    size: 0.075,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    fog: false,
  });

  return new THREE.Points(geometry, material);
}
