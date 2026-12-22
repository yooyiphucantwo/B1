import * as THREE from 'three';
import { GAME_CONFIG } from '../config.js';

/** Builds the first-pass house, warehouse, and bounded exterior environment. */
export class WorldBuilder {
  constructor(scene, physics, interactions) {
    this.scene = scene;
    this.physics = physics;
    this.interactions = interactions;
    this.interactables = [];
    this.houseRoof = new THREE.Group();
    this.warehouseRoof = new THREE.Group();
    this.materials = this.createMaterials();
  }

  createMaterials() {
    return {
      grass: new THREE.MeshStandardMaterial({ color: 0x172a25, roughness: 1 }),
      path: new THREE.MeshStandardMaterial({ color: 0x46423b, roughness: 1 }),
      wall: new THREE.MeshStandardMaterial({ color: 0xd5cbb8, roughness: 0.92 }),
      innerWall: new THREE.MeshStandardMaterial({ color: 0xc7bba7, roughness: 0.92 }),
      trim: new THREE.MeshStandardMaterial({ color: 0x493b32, roughness: 0.78 }),
      roof: new THREE.MeshStandardMaterial({ color: 0x182634, roughness: 0.82, metalness: 0.08 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x684b36, roughness: 0.9 }),
      darkWood: new THREE.MeshStandardMaterial({ color: 0x3d3028, roughness: 0.88 }),
      tile: new THREE.MeshStandardMaterial({ color: 0x777b7a, roughness: 0.78 }),
      bedroomFloor: new THREE.MeshStandardMaterial({ color: 0x8c7765, roughness: 0.9 }),
      livingFloor: new THREE.MeshStandardMaterial({ color: 0x8b8073, roughness: 0.9 }),
      kitchenFloor: new THREE.MeshStandardMaterial({ color: 0xb6b1a3, roughness: 0.82 }),
      bathroomFloor: new THREE.MeshStandardMaterial({ color: 0x9da9a7, roughness: 0.7 }),
      sofa: new THREE.MeshStandardMaterial({ color: 0x52636a, roughness: 0.95 }),
      fabric: new THREE.MeshStandardMaterial({ color: 0xc5b59d, roughness: 0.98 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x68747a, metalness: 0.65, roughness: 0.38 }),
      ceramic: new THREE.MeshStandardMaterial({ color: 0xe0ded5, roughness: 0.28 }),
      screen: new THREE.MeshStandardMaterial({
        color: 0x172433,
        emissive: 0x07111a,
        emissiveIntensity: 0.5,
        roughness: 0.24,
        metalness: 0.1,
      }),
      crate: new THREE.MeshStandardMaterial({ color: 0x79583a, roughness: 1 }),
    };
  }

  build() {
    this.physics.addGroundPlane(0);
    this.buildExterior();
    this.buildHouse();
    this.buildWarehouse();
    this.buildOutdoorProps();
  }

  createBox(name, position, size, material, options = {}) {
    const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(position.x, position.y, position.z);
    mesh.rotation.y = options.rotationY ?? 0;
    mesh.castShadow = options.castShadow ?? true;
    mesh.receiveShadow = options.receiveShadow ?? true;
    this.scene.add(mesh);

    if (options.collidable) {
      this.physics.addStaticBox(position, size, options.rotationY ?? 0);
    }

    if (options.interaction) {
      mesh.userData.interaction = options.interaction;
      this.interactions.register(mesh);
      this.interactables.push(mesh);
    }

    return mesh;
  }

  addRoomFloor(name, x, z, width, depth, material) {
    this.createBox(
      `${name}-floor`,
      { x, y: -0.045, z },
      { x: width, y: 0.09, z: depth },
      material,
      { castShadow: false },
    );
  }

  addRoomLight(x, z, color = 0xffd6a0, intensity = 10) {
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 10),
      new THREE.MeshBasicMaterial({ color }),
    );
    lamp.position.set(x, 2.82, z);
    this.scene.add(lamp);

    const light = new THREE.PointLight(color, intensity, 8, 2);
    light.position.set(x, 2.72, z);
    light.castShadow = false;
    this.scene.add(light);
  }

  buildExterior() {
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(GAME_CONFIG.worldRadius, 96),
      this.materials.grass,
    );
    ground.name = 'Vùng đất bên ngoài';
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.11;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // A low boundary ring keeps the playable space close to the requested 20 m radius.
    const segments = 48;
    const radius = GAME_CONFIG.worldRadius - 0.35;
    for (let i = 0; i < segments; i += 1) {
      const angle = (i / segments) * Math.PI * 2;
      const tangent = angle + Math.PI / 2;
      const position = {
        x: Math.cos(angle) * radius,
        y: 0.9,
        z: Math.sin(angle) * radius,
      };
      this.physics.addStaticBox(position, { x: 2.72, y: 1.8, z: 0.22 }, tangent);
    }
  }

  buildHouse() {
    // Room layout, top-down (north is negative Z):
    // living room: west; kitchen: north-east; bathroom: far north-east;
    // two bedrooms: south-east.
    this.addRoomFloor('Phòng khách', -4.5, 0, 9, 12, this.materials.livingFloor);
    this.addRoomFloor('Nhà bếp', 2.5, -4, 5, 4, this.materials.kitchenFloor);
    this.addRoomFloor('Phòng tắm', 7, -4, 4, 4, this.materials.bathroomFloor);
    this.addRoomFloor('Phòng ngủ thứ nhất', 2.25, 2, 4.5, 8, this.materials.bedroomFloor);
    this.addRoomFloor('Phòng ngủ thứ hai', 6.75, 2, 4.5, 8, this.materials.bedroomFloor);

    // Exterior walls. Openings are left for the front entrance and side exit.
    this.createWall('Tường phía bắc', 'x', -9, 9, 0.24, this.materials.wall, -6);
    this.createWallAt('Tường phía tây', 'z', -6, 6, -9, this.materials.wall);
    this.createWallAt('Tường phía đông - đoạn bắc', 'z', -6, 2.0, 9, this.materials.wall);
    this.createWallAt('Tường phía đông - đoạn nam', 'z', 4.0, 6, 9, this.materials.wall);
    this.createWall('Tường phía nam - đoạn trái', 'x', -9, -5.1, 0.24, this.materials.wall, 6);
    this.createWall('Tường phía nam - đoạn phải', 'x', -3.0, 9, 0.24, this.materials.wall, 6);

    // Interior partitions with door openings.
    this.createWallAt('Vách ngăn phòng khách - bắc 1', 'z', -6, -4.6, 0, this.materials.innerWall);
    this.createWallAt('Vách ngăn phòng khách - giữa', 'z', -3.4, 2.25, 0, this.materials.innerWall);
    this.createWallAt('Vách ngăn phòng khách - nam', 'z', 3.45, 6, 0, this.materials.innerWall);
    this.createWall('Vách ngăn bếp và phòng ngủ - trái', 'x', 0, 1.45, 0.22, this.materials.innerWall, -2);
    this.createWall('Vách ngăn bếp và phòng ngủ - phải', 'x', 2.55, 5, 0.22, this.materials.innerWall, -2);
    this.createWallAt('Vách ngăn bếp và phòng tắm - trên', 'z', -6, -4.75, 5, this.materials.innerWall);
    this.createWallAt('Vách ngăn bếp và phòng tắm - dưới', 'z', -3.55, -2, 5, this.materials.innerWall);
    this.createWallAt('Vách ngăn hai phòng ngủ - trên', 'z', -2, 1.85, 4.5, this.materials.innerWall);
    this.createWallAt('Vách ngăn hai phòng ngủ - dưới', 'z', 3.1, 6, 4.5, this.materials.innerWall);

    // Interior door frames mark the open passages without blocking the player.
    this.addDoorFrameAtX(0, -4.0, 'Lối vào khu bếp');
    this.addDoorFrameAtX(0, 2.85, 'Lối vào khu phòng ngủ');
    this.addDoorFrameAtZ(-2, 2.0, 'Cửa phòng ngủ thứ nhất');
    this.addDoorFrameAtX(5, -4.15, 'Cửa phòng tắm');
    this.addDoorFrameAtX(4.5, 2.48, 'Cửa phòng ngủ thứ hai');

    // Main door and the east-side exit to the warehouse path.
    this.addDoorFrameAtX(9, 3.0, 'Lối ra sân');
    this.addDoorFrameAtZ(6, -4.05, 'Cửa chính');

    // Roof and ceilings are hidden while the player is inside the house.
    this.addBoxToGroup(this.houseRoof, 'Mái nhà', { x: 0, y: 3.36, z: 0 }, { x: 18.55, y: 0.34, z: 12.55 }, this.materials.roof);
    this.addBoxToGroup(this.houseRoof, 'Sống mái', { x: 0, y: 3.56, z: 0 }, { x: 18.7, y: 0.12, z: 0.2 }, this.materials.trim);
    this.houseRoof.visible = true;
    this.scene.add(this.houseRoof);

    this.buildLivingRoom();
    this.buildKitchen();
    this.buildBedrooms();
    this.buildBathroom();
  }

  createWallAt(name, axis, start, end, fixedCoordinate, material) {
    const height = 3;
    const thickness = 0.22;
    if (axis === 'z') {
      return this.createBox(
        name,
        { x: fixedCoordinate, y: height / 2, z: (start + end) / 2 },
        { x: thickness, y: height, z: end - start },
        material,
        { collidable: true },
      );
    }
    return this.createBox(
      name,
      { x: (start + end) / 2, y: height / 2, z: fixedCoordinate },
      { x: end - start, y: height, z: thickness },
      material,
      { collidable: true },
    );
  }

  // This explicit helper avoids ambiguous coordinates when defining wall runs along X.
  createWall(name, axis, start, end, thickness, material, fixedCoordinate) {
    const height = 3;
    if (axis === 'x') {
      return this.createBox(
        name,
        { x: (start + end) / 2, y: height / 2, z: fixedCoordinate },
        { x: end - start, y: height, z: thickness },
        material,
        { collidable: true },
      );
    }
    return this.createWallAt(name, 'z', start, end, fixedCoordinate, material);
  }

  addBoxToGroup(group, name, position, size, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
    mesh.name = name;
    mesh.position.set(position.x, position.y, position.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  addDoorFrameAtX(x, z, name) {
    const height = 2.25;
    const width = 1.1;
    const sideMaterial = this.materials.trim;
    this.createBox(`${name} - trụ trái`, { x, y: height / 2, z: z - width / 2 - 0.08 }, { x: 0.28, y: height, z: 0.16 }, sideMaterial, { collidable: true });
    this.createBox(`${name} - trụ phải`, { x, y: height / 2, z: z + width / 2 + 0.08 }, { x: 0.28, y: height, z: 0.16 }, sideMaterial, { collidable: true });
    this.createBox(`${name} - đà trên`, { x, y: height, z }, { x: 0.28, y: 0.16, z: width + 0.32 }, sideMaterial, { collidable: true });
  }

  addDoorFrameAtZ(z, x, name) {
    const height = 2.25;
    const width = 1.1;
    const sideMaterial = this.materials.trim;
    this.createBox(`${name} - trụ trái`, { x: x - width / 2 - 0.08, y: height / 2, z }, { x: 0.16, y: height, z: 0.28 }, sideMaterial, { collidable: true });
    this.createBox(`${name} - trụ phải`, { x: x + width / 2 + 0.08, y: height / 2, z }, { x: 0.16, y: height, z: 0.28 }, sideMaterial, { collidable: true });
    this.createBox(`${name} - đà trên`, { x, y: height, z }, { x: width + 0.32, y: 0.16, z: 0.28 }, sideMaterial, { collidable: true });
  }

  buildLivingRoom() {
    // Sofa and coffee table are simple blockout geometry with collision bodies.
    this.createBox('Ghế sô-pha', { x: -5.3, y: 0.48, z: 1.15 }, { x: 3.2, y: 0.9, z: 1.15 }, this.materials.sofa, { collidable: true });
    this.createBox('Bàn trà', { x: -4.55, y: 0.28, z: -0.55 }, { x: 1.8, y: 0.5, z: 1.0 }, this.materials.wood, { collidable: true });
    this.createBox('Kệ ti-vi', { x: -5.2, y: 0.42, z: -5.15 }, { x: 2.8, y: 0.8, z: 0.55 }, this.materials.darkWood, { collidable: true });
    this.createBox(
      'Ti-vi phòng khách',
      { x: -5.2, y: 1.55, z: -5.28 },
      { x: 2.15, y: 1.18, z: 0.16 },
      this.materials.screen,
      {
        interaction: {
          label: 'Ti-vi phòng khách',
          onInteract: () => window.dispatchEvent(new CustomEvent('game:interaction', {
            detail: { message: 'Ti-vi đã sẵn sàng. Hệ thống phát video sẽ được kết nối ở Bản dựng 2.' },
          })),
        },
      },
    );
    this.addRoomLight(-4.5, 0.1, 0xffd7a3, 12);
  }

  buildKitchen() {
    this.createBox('Tủ bếp dưới', { x: 2.0, y: 0.48, z: -5.45 }, { x: 3.2, y: 0.95, z: 0.8 }, this.materials.wood, { collidable: true });
    this.createBox('Mặt bếp', { x: 2.0, y: 1.0, z: -5.45 }, { x: 3.3, y: 0.12, z: 0.86 }, this.materials.ceramic, { collidable: true });
    this.createBox('Tủ lạnh', { x: 4.15, y: 1.15, z: -3.15 }, { x: 0.78, y: 2.3, z: 0.85 }, this.materials.ceramic, {
      collidable: true,
      interaction: {
        label: 'Tủ lạnh',
        onInteract: () => window.dispatchEvent(new CustomEvent('game:interaction', {
          detail: { message: 'Cánh tủ lạnh khẽ rung. Nội dung bên trong sẽ được hoàn thiện ở bản tiếp theo.' },
        })),
      },
    });
    this.addRoomLight(2.5, -3.7, 0xffe1b5, 8);
  }

  buildBedrooms() {
    this.createBox('Giường phòng ngủ thứ nhất', { x: 2.25, y: 0.42, z: 3.55 }, { x: 2.35, y: 0.78, z: 3.1 }, this.materials.wood, { collidable: true });
    this.createBox('Nệm phòng ngủ thứ nhất', { x: 2.25, y: 0.88, z: 3.55 }, { x: 2.2, y: 0.18, z: 2.92 }, this.materials.fabric);
    this.createBox('Tủ áo phòng ngủ thứ nhất', { x: 0.55, y: 1.2, z: 0.1 }, { x: 0.8, y: 2.4, z: 1.6 }, this.materials.darkWood, { collidable: true });

    this.createBox('Giường phòng ngủ thứ hai', { x: 6.75, y: 0.42, z: 3.55 }, { x: 2.35, y: 0.78, z: 3.1 }, this.materials.wood, { collidable: true });
    this.createBox('Nệm phòng ngủ thứ hai', { x: 6.75, y: 0.88, z: 3.55 }, { x: 2.2, y: 0.18, z: 2.92 }, this.materials.fabric);
    this.createBox('Tủ áo phòng ngủ thứ hai', { x: 8.35, y: 1.2, z: 0.1 }, { x: 0.8, y: 2.4, z: 1.6 }, this.materials.darkWood, { collidable: true });

    this.addRoomLight(2.2, 0.1, 0xffdfb3, 7);
    this.addRoomLight(6.8, 0.1, 0xffdfb3, 7);
  }

  buildBathroom() {
    this.createBox('Bồn rửa mặt', { x: 7.0, y: 0.78, z: -5.35 }, { x: 1.25, y: 0.22, z: 0.65 }, this.materials.ceramic, { collidable: true });
    this.createBox('Chân bồn rửa', { x: 7.0, y: 0.38, z: -5.35 }, { x: 0.32, y: 0.75, z: 0.32 }, this.materials.ceramic, { collidable: true });
    this.createBox('Bồn cầu', { x: 8.1, y: 0.34, z: -3.0 }, { x: 0.62, y: 0.68, z: 0.92 }, this.materials.ceramic, { collidable: true });
    this.addRoomLight(7.0, -3.9, 0xffe7cd, 6);
  }

  buildWarehouse() {
    const centerX = 13.8;
    const centerZ = -1.5;
    const west = centerX - 2.75;
    const east = centerX + 2.75;
    const north = centerZ - 2.25;
    const south = centerZ + 2.25;

    this.addRoomFloor('Nhà kho bí mật', centerX, centerZ, 5.5, 4.5, this.materials.tile);
    this.createWallAt('Kho - tường phía bắc', 'x', west, east, north, this.materials.wall);
    this.createWallAt('Kho - tường phía nam', 'x', west, east, south, this.materials.wall);
    this.createWallAt('Kho - tường phía đông', 'z', north, south, east, this.materials.wall);
    // The west wall has a 1.45 m opening facing the side path.
    this.createWallAt('Kho - tường phía tây trên', 'z', north, -2.35, west, this.materials.wall);
    this.createWallAt('Kho - tường phía tây dưới', 'z', -0.65, south, west, this.materials.wall);
    this.addWarehouseDoorFrame(west, -1.5);

    this.addBoxToGroup(this.warehouseRoof, 'Mái nhà kho', { x: centerX, y: 3.35, z: centerZ }, { x: 5.85, y: 0.32, z: 4.85 }, this.materials.roof);
    this.scene.add(this.warehouseRoof);

    this.createBox('Thùng gỗ trong kho', { x: 14.7, y: 0.55, z: -2.65 }, { x: 1.15, y: 1.1, z: 1.0 }, this.materials.crate, {
      collidable: true,
      interaction: {
        label: 'Thùng gỗ cũ',
        onInteract: () => window.dispatchEvent(new CustomEvent('game:interaction', {
          detail: { message: 'Trên thùng có một lớp bụi mỏng. Bí mật của nơi này sẽ được mở ra trong phần sau.' },
        })),
      },
    });
    this.createBox('Kệ sắt nhà kho', { x: 16.0, y: 1.15, z: -0.3 }, { x: 0.55, y: 2.3, z: 2.7 }, this.materials.metal, { collidable: true });
    this.addRoomLight(centerX, centerZ, 0xffc98e, 8);

    // A sign is an interaction target at the entrance rather than a blocker.
    this.createBox('Biển nhỏ trước cửa kho', { x: west - 0.12, y: 2.45, z: -1.5 }, { x: 0.08, y: 0.38, z: 1.25 }, this.materials.darkWood, {
      interaction: {
        label: 'Cửa nhà kho',
        onInteract: () => window.dispatchEvent(new CustomEvent('game:interaction', {
          detail: { message: 'Cánh cửa kho cũ khẽ kêu cót két. Cơ chế mở cửa sẽ được bổ sung ở Bản dựng 2.' },
        })),
      },
    });
  }

  addWarehouseDoorFrame(x, z) {
    const height = 2.3;
    const width = 1.45;
    this.createBox('Khung cửa kho - trụ trên', { x, y: height / 2, z: z - width / 2 - 0.08 }, { x: 0.24, y: height, z: 0.16 }, this.materials.trim, { collidable: true });
    this.createBox('Khung cửa kho - trụ dưới', { x, y: height / 2, z: z + width / 2 + 0.08 }, { x: 0.24, y: height, z: 0.16 }, this.materials.trim, { collidable: true });
    this.createBox('Khung cửa kho - đà trên', { x, y: height, z }, { x: 0.24, y: 0.16, z: width + 0.32 }, this.materials.trim, { collidable: true });
  }

  buildOutdoorProps() {
    // A short stone path connects the east exit to the warehouse entrance.
    this.createPathSegment('Lối đi bên hông', { x: 9.9, y: -0.015, z: 1.45 }, { x: 1.7, y: 0.08, z: 2.1 }, -0.9);
    this.createPathSegment('Lối đi đến nhà kho', { x: 10.7, y: -0.01, z: -0.25 }, { x: 1.4, y: 0.08, z: 2.3 }, -0.3);
    this.createPathSegment('Sân trước nhà kho', { x: 11.5, y: -0.005, z: -1.5 }, { x: 1.5, y: 0.08, z: 2.3 }, 0);

    const treeSpots = [
      [-14.2, -8.0], [-15.5, 5.5], [-8.8, -15.0], [3.5, -16.0],
      [17.0, 6.0], [7.0, 16.0], [-15.0, 13.0], [0.5, 17.0],
    ];

    for (let index = 0; index < treeSpots.length; index += 1) {
      const [x, z] = treeSpots[index];
      this.addTree(x, z, index % 2 === 0 ? 1 : 0.82);
    }

    this.addBush(-11.5, 2.5, 0.8);
    this.addBush(-11.0, 4.0, 0.65);
    this.addBush(10.3, 7.1, 0.7);
    this.addBush(17.4, -7.0, 0.7);
  }

  createPathSegment(name, position, size, rotationY) {
    return this.createBox(name, position, size, this.materials.path, { rotationY, castShadow: false });
  }

  addTree(x, z, scale = 1) {
    const trunkMaterial = this.materials.darkWood;
    const leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x203a32, roughness: 1 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.22 * scale, 1.8 * scale, 8), trunkMaterial);
    trunk.position.set(x, 0.9 * scale, z);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    this.scene.add(trunk);

    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.05 * scale, 2.8 * scale, 8), leavesMaterial);
    crown.position.set(x, 2.65 * scale, z);
    crown.castShadow = true;
    this.scene.add(crown);
  }

  addBush(x, z, scale = 1) {
    const material = new THREE.MeshStandardMaterial({ color: 0x29453a, roughness: 1 });
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 * scale, 1), material);
    bush.position.set(x, 0.5 * scale, z);
    bush.castShadow = true;
    this.scene.add(bush);
  }

  update(playerPosition) {
    const insideHouse = Math.abs(playerPosition.x) < 9 && Math.abs(playerPosition.z) < 6;
    const insideWarehouse = playerPosition.x > 11.05
      && playerPosition.x < 16.55
      && playerPosition.z > -3.75
      && playerPosition.z < 0.75;

    this.houseRoof.visible = !insideHouse;
    this.warehouseRoof.visible = !insideWarehouse;
  }

  dispose() {
    // Geometry and shared materials are released centrally by Game.dispose().
    this.interactables.length = 0;
  }
}
