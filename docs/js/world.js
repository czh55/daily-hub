import * as THREE from "three";
import { WORKSHOP } from "./config.js";

const T = 0.12;
const H = 2.66;

function mulberry32(seed) {
  return function rand() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function woodTexture(THREE, opts) {
  const {
    w = 512,
    h = 512,
    c1 = "#2a1c12",
    c2 = "#3d2818",
    c3 = "#1a120c",
    seed = 1,
  } = opts;
  const rnd = mulberry32(seed);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 90; i += 1) {
    const x = (i / 90) * w + Math.sin(i * 0.55) * 10;
    ctx.strokeStyle = i % 4 === 0 ? c3 : c2;
    ctx.globalAlpha = 0.12 + rnd() * 0.16;
    ctx.lineWidth = 0.8 + rnd() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= h; y += 6) {
      ctx.lineTo(x + Math.sin(y * 0.035 + i) * 7 + (rnd() - 0.5) * 1.5, y);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 14;
    d[i] = Math.max(0, Math.min(210, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(190, d[i + 1] + n * 0.85));
    d[i + 2] = Math.max(0, Math.min(160, d[i + 2] + n * 0.6));
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function fabricTexture(THREE, hex, seed) {
  const rnd = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 10;
    d[i] = Math.max(0, d[i] + n);
    d[i + 1] = Math.max(0, d[i + 1] + n);
    d[i + 2] = Math.max(0, d[i + 2] + n * 0.8);
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function lamb(THREE, map, color) {
  return new THREE.MeshLambertMaterial({
    map,
    color,
  });
}

function matte(THREE, color) {
  return new THREE.MeshLambertMaterial({ color });
}

export function createMaterials(THREE) {
  const floorMap = woodTexture(THREE, {
    c1: "#6e4d32",
    c2: "#8a6240",
    c3: "#4a3220",
    seed: 11,
  });
  floorMap.repeat.set(6, 5);

  const oakMap = woodTexture(THREE, {
    c1: "#7a5536",
    c2: "#9a6c44",
    c3: "#533820",
    seed: 22,
  });
  oakMap.repeat.set(2, 1);

  const teakMap = woodTexture(THREE, {
    c1: "#644830",
    c2: "#7d5a38",
    c3: "#3f2c1c",
    seed: 33,
  });

  const extMap = woodTexture(THREE, {
    c1: "#5a422c",
    c2: "#705234",
    c3: "#3a2a1c",
    seed: 44,
  });
  extMap.repeat.set(3, 2);

  const deckMap = woodTexture(THREE, {
    c1: "#6a4c30",
    c2: "#865c3a",
    c3: "#44301e",
    seed: 55,
  });
  deckMap.repeat.set(3, 2);

  return {
    floor: lamb(THREE, floorMap, 0xe8d4bc),
    oak: lamb(THREE, oakMap, 0xe4d0b8),
    teak: lamb(THREE, teakMap, 0xd8c4a8),
    exterior: lamb(THREE, extMap, 0xd2bea4),
    deck: lamb(THREE, deckMap, 0xdcc8b0),
    plaster: matte(THREE, 0x8a8070),
    plasterDark: matte(THREE, 0x5a5248),
    stone: matte(THREE, 0x4a443c),
    glass: new THREE.MeshLambertMaterial({
      color: 0x243040,
      transparent: true,
      opacity: 0.42,
    }),
    sofa: lamb(THREE, fabricTexture(THREE, "#3a322c", 7), 0xe8dcc8),
    linen: lamb(THREE, fabricTexture(THREE, "#3c3832", 8), 0xece4d8),
    cushion: lamb(THREE, fabricTexture(THREE, "#2a3840", 9), 0xc8d0d4),
    moss: lamb(THREE, fabricTexture(THREE, "#304030", 10), 0xc8d0b0),
    rug: lamb(THREE, fabricTexture(THREE, "#2e2a24", 12), 0xc8c0b4),
    grass: matte(THREE, 0x3a4a30),
    dirt: matte(THREE, 0x4a3c2c),
    metalMatte: matte(THREE, 0x6a645c),
    lampShade: new THREE.MeshLambertMaterial({
      color: 0x8a6840,
      emissive: 0xb38950,
      emissiveIntensity: 0.22,
    }),
    screen: new THREE.MeshLambertMaterial({
      color: 0x243040,
      emissive: 0x1a2430,
      emissiveIntensity: 0.18,
    }),
    photo: new THREE.MeshLambertMaterial({
      color: 0x4a4034,
    }),
    leaf: matte(THREE, 0x4a5c3c),
    path: matte(THREE, 0x5a5448),
  };
}

function mesh(geo, mat, x, y, z, shadows = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (shadows) {
    m.castShadow = true;
    m.receiveShadow = true;
  }
  return m;
}

function box(THREE, w, h, d, mat, x, y, z) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
}

function mark(obj, data) {
  obj.userData = { ...obj.userData, ...data, clickable: true };
  obj.traverse((c) => {
    if (c.isMesh) c.userData = { ...c.userData, ...data, clickable: true };
  });
  return obj;
}

/** 家具挂锚点：锚点上有栏目就是热点，没有就只是房间的一部分。 */
function anchor(ctx, obj, anchorId) {
  const { registry } = ctx.layout;
  const roomId = registry.roomOf(anchorId) || anchorId.split(".")[0];
  ctx.built.add(anchorId);
  if (registry.sectionsAt(anchorId).length) {
    return mark(obj, { type: "hotspot", roomId, anchorId });
  }
  return mark(obj, { type: "room", roomId });
}

function plant(THREE, mats, s = 1) {
  const g = new THREE.Group();
  g.add(box(THREE, 0.16 * s, 0.14 * s, 0.16 * s, mats.teak, 0, 0.07 * s, 0));
  const pot = mesh(
    new THREE.CylinderGeometry(0.09 * s, 0.11 * s, 0.16 * s, 8),
    mats.stone,
    0,
    0.2 * s,
    0,
  );
  g.add(pot);
  g.add(
    mesh(
      new THREE.SphereGeometry(0.16 * s, 8, 6),
      mats.leaf,
      0,
      0.4 * s,
      0,
    ),
  );
  g.add(
    mesh(
      new THREE.SphereGeometry(0.12 * s, 8, 6),
      mats.leaf,
      0.08 * s,
      0.48 * s,
      0.02 * s,
    ),
  );
  return g;
}

function buildExterior(THREE, root, mats, extent) {
  const ground = mesh(
    new THREE.CircleGeometry(32, 48),
    mats.grass,
    -1.5,
    -0.04,
    -2.0,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.castShadow = false;
  root.add(ground);

  // 院子随工坊（含预留工位）往西南长
  const eastX = 9;
  const northZ = 8.3;
  const westX = Math.min(-9, extent.reserveWestX - 1.6);
  const southZ = Math.min(-8.1, extent.southZ - 1.6);
  root.add(box(THREE, eastX - westX, 0.18, northZ - southZ, mats.dirt, (eastX + westX) / 2, -0.12, (northZ + southZ) / 2));
  root.add(box(THREE, 13.4, 0.28, 11.6, mats.stone, 0, -0.02, 0));
  const slabW = extent.eastX - extent.westX + 0.8;
  const slabD = extent.northZ - extent.southZ + 0.8;
  root.add(box(THREE, slabW, 0.28, slabD, mats.stone, (extent.eastX + extent.westX) / 2, -0.02, (extent.northZ + extent.southZ) / 2));

  const fenceZ = southZ - 0.3;
  const pathFrom = -5.2;
  const path = box(THREE, 1.35, 0.04, pathFrom - fenceZ, mats.path, 0.9, 0.02, (pathFrom + fenceZ) / 2);
  root.add(path);

  const fenceMat = mats.exterior;
  for (let i = eastX; i >= westX; i -= 1.4) {
    root.add(box(THREE, 0.08, 0.7, 0.08, fenceMat, i, 0.35, fenceZ));
    root.add(box(THREE, 0.08, 0.7, 0.08, fenceMat, i, 0.35, 7.6));
  }
  const railW = eastX - westX + 0.2;
  root.add(box(THREE, railW, 0.06, 0.06, fenceMat, (eastX + westX) / 2, 0.62, fenceZ));
  root.add(box(THREE, railW, 0.06, 0.06, fenceMat, (eastX + westX) / 2, 0.62, 7.6));

  function tree(x, z, s) {
    const t = new THREE.Group();
    t.add(
      mesh(
        new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.4 * s, 6),
        mats.teak,
        0,
        0.7 * s,
        0,
      ),
    );
    t.add(
      mesh(
        new THREE.SphereGeometry(0.7 * s, 8, 6),
        mats.leaf,
        0,
        1.7 * s,
        0,
      ),
    );
    t.add(
      mesh(
        new THREE.SphereGeometry(0.5 * s, 8, 6),
        mats.leaf,
        0.35 * s,
        1.85 * s,
        -0.1 * s,
      ),
    );
    t.position.set(x, 0, z);
    root.add(t);
  }
  tree(extent.reserveWestX - 0.6, -5.6, 1.15);
  tree(8.6, -5.4, 0.95);
  tree(-8.8, 5.4, 1.05);
  tree(8.2, 6.2, 0.85);

  const bike = new THREE.Group();
  const tire = new THREE.TorusGeometry(0.22, 0.035, 8, 16);
  bike.add(mesh(tire, mats.metalMatte, -0.38, 0.22, 0));
  bike.add(mesh(tire, mats.metalMatte, 0.38, 0.22, 0));
  bike.add(box(THREE, 0.72, 0.03, 0.03, mats.metalMatte, 0, 0.38, 0));
  bike.add(box(THREE, 0.03, 0.28, 0.03, mats.metalMatte, 0.22, 0.5, 0));
  bike.position.set(-1.15, 0, -6.15);
  bike.rotation.y = 0.4;
  root.add(bike);
}

function hWall(THREE, mats, parent, x, z, len, y, h, interior = true) {
  parent.add(
    box(THREE, len, h, T, interior ? mats.plaster : mats.exterior, x, y + h / 2, z),
  );
}

function vWall(THREE, mats, parent, x, z, len, y, h, interior = true) {
  parent.add(
    box(THREE, T, h, len, interior ? mats.plaster : mats.exterior, x, y + h / 2, z),
  );
}

function windowPane(THREE, mats, parent, w, h, x, y, z, rotY = 0) {
  const g = new THREE.Group();
  g.add(box(THREE, w + 0.08, h + 0.08, 0.06, mats.oak, 0, 0, 0));
  g.add(box(THREE, w, h, 0.03, mats.glass, 0, 0, 0.01));
  g.add(box(THREE, 0.03, h, 0.04, mats.oak, 0, 0, 0.01));
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
}

function doorSwing(THREE, mats, parent, x, y, z, rotY) {
  const g = new THREE.Group();
  g.add(box(THREE, 0.86, 2.1, 0.05, mats.teak, 0, 1.05, 0));
  g.add(box(THREE, 0.06, 0.08, 0.04, mats.metalMatte, 0.34, 1.05, 0.03));
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
}

function buildStructure(THREE, root, mats, layout) {
  const house = new THREE.Group();
  house.name = "house";

  for (const room of Object.values(layout.rooms)) {
    if (room.zone !== "home") continue;
    const b = room.bounds;
    const deck = room.id === "balcony";
    const f = box(THREE, b.w - 0.02, deck ? 0.05 : 0.06, b.d - 0.02, deck ? mats.deck : mats.floor, b.x, 0.03, b.z);
    mark(f, { type: "room", roomId: room.id });
    house.add(f);
  }

  // 南外墙（大门开口 + 茶室通工坊的南门）
  const d = WORKSHOP.doorX;
  hWall(THREE, mats, house, (-6.0 + d - 0.5) / 2, -5.26, d - 0.5 + 6.0, 0, H, false);
  hWall(THREE, mats, house, (d + 0.5 + 0.3) / 2, -5.26, 0.3 - d - 0.5, 0, H, false);
  hWall(THREE, mats, house, 3.8, -5.26, 4.4, 0, H, false);
  doorSwing(THREE, mats, house, 0.55, 0, -5.18, 0.45);
  doorSwing(THREE, mats, house, d - 0.43, 0, -5.3, -1.2);

  // 北外墙（客厅 / 厨房窗）
  hWall(THREE, mats, house, -3.7, 5.26, 4.6, 0, 1.08, false);
  hWall(THREE, mats, house, 0.95, 5.26, 2.1, 0, H, false);
  hWall(THREE, mats, house, 4.85, 5.26, 2.3, 0, H, false);
  windowPane(THREE, mats, house, 1.7, 1.25, 0.95, 1.45, 5.2);
  windowPane(THREE, mats, house, 1.15, 1.05, 4.85, 1.4, 5.2);

  // 西外墙
  vWall(THREE, mats, house, -6.06, -3.1, 4.2, 0, H, false);
  vWall(THREE, mats, house, -6.06, 0.5, 3.0, 0, H, false);
  vWall(THREE, mats, house, -6.06, 3.6, 3.2, 0, 1.08, false);
  windowPane(THREE, mats, house, 1.35, 1.15, -6.0, 1.45, -3.15, Math.PI / 2);
  windowPane(THREE, mats, house, 1.25, 1.1, -6.0, 1.4, 0.45, Math.PI / 2);

  // 东外墙
  vWall(THREE, mats, house, 6.06, -3.1, 4.2, 0, H, false);
  vWall(THREE, mats, house, 6.06, 0.3, 2.6, 0, H, false);
  vWall(THREE, mats, house, 6.06, 3.4, 3.6, 0, H, false);
  windowPane(THREE, mats, house, 0.7, 0.55, 6.0, 1.7, -2.4, Math.PI / 2);
  windowPane(THREE, mats, house, 1.05, 1.1, 6.0, 1.4, 0.3, Math.PI / 2);
  windowPane(THREE, mats, house, 1.15, 1.05, 6.0, 1.4, 3.5, Math.PI / 2);

  // 内墙 x = -1.4
  vWall(THREE, mats, house, -1.4, -4.55, 1.3, 0, H, true);
  vWall(THREE, mats, house, -1.4, -1.85, 1.7, 0, H, true);
  vWall(THREE, mats, house, -1.4, -0.55, 0.9, 0, H, true);
  vWall(THREE, mats, house, -1.4, 1.55, 1.3, 0, H, true);
  vWall(THREE, mats, house, -1.4, 2.55, 1.1, 0, H, true);
  vWall(THREE, mats, house, -1.4, 4.7, 1.12, 0, H, true);

  // 内墙 x = 3.4
  vWall(THREE, mats, house, 3.4, -4.55, 1.3, 0, H, true);
  vWall(THREE, mats, house, 3.4, -1.85, 1.7, 0, H, true);
  vWall(THREE, mats, house, 3.4, 4.15, 2.1, 0, H, true);

  // 水平内墙
  hWall(THREE, mats, house, -3.7, -1.0, 4.6, 0, H, true);
  hWall(THREE, mats, house, -5.15, 2.0, 1.7, 0, H, true);
  hWall(THREE, mats, house, -2.15, 2.0, 1.5, 0, H, true);
  hWall(THREE, mats, house, -0.2, -2.6, 2.4, 0, H, true);
  hWall(THREE, mats, house, 2.85, -2.6, 1.1, 0, H, true);
  hWall(THREE, mats, house, 4.7, -1.0, 2.6, 0, H, true);
  hWall(THREE, mats, house, 5.55, 1.6, 1.0, 0, H, true);

  // 门套
  doorSwing(THREE, mats, house, -1.32, 0, -3.2, -0.15);
  doorSwing(THREE, mats, house, -1.32, 0, 0.45, 0.2);
  doorSwing(THREE, mats, house, 3.48, 0, -3.2, 0.25);

  // 踢脚线
  const base = mats.teak;
  house.add(box(THREE, 12.2, 0.08, 0.04, base, 0, 0.08, -5.18));
  house.add(box(THREE, 12.2, 0.08, 0.04, base, 0, 0.08, 5.18));

  // 屋檐外轮廓：只做一圈梁，不封屋顶，上帝视角能看进室内
  const eaveY = H + 0.06;
  house.add(box(THREE, 13.0, 0.1, 0.42, mats.exterior, 0, eaveY, -5.42));
  house.add(box(THREE, 13.0, 0.1, 0.42, mats.exterior, 0, eaveY, 5.42));
  house.add(box(THREE, 0.42, 0.1, 11.3, mats.exterior, -6.28, eaveY, 0));
  house.add(box(THREE, 0.42, 0.1, 11.3, mats.exterior, 6.28, eaveY, 0));
  house.add(box(THREE, 12.36, 0.08, 0.16, mats.oak, 0, H + 0.04, -5.2));
  house.add(box(THREE, 12.36, 0.08, 0.16, mats.oak, 0, H + 0.04, 5.2));
  house.add(box(THREE, 0.16, 0.08, 10.56, mats.oak, -6.0, H + 0.04, 0));
  house.add(box(THREE, 0.16, 0.08, 10.56, mats.oak, 6.0, H + 0.04, 0));

  // 阳台栏杆
  for (let x = -5.85; x <= -1.7; x += 0.28) {
    house.add(box(THREE, 0.04, 0.95, 0.04, mats.oak, x, 0.55, 5.12));
    house.add(box(THREE, 0.04, 0.95, 0.04, mats.oak, x, 0.55, 2.12));
  }
  for (let z = 2.2; z <= 5.05; z += 0.28) {
    house.add(box(THREE, 0.04, 0.95, 0.04, mats.oak, -5.95, 0.55, z));
  }
  house.add(box(THREE, 4.3, 0.04, 0.05, mats.oak, -3.75, 1.02, 5.12));
  house.add(box(THREE, 0.05, 0.04, 3.0, mats.oak, -5.95, 1.02, 3.6));

  root.add(house);
  return house;
}

/** 原书房，现在只用来喝茶发呆。东门进、南门出去是连廊，中间一条走道要空着。 */
function buildTeaRoom(THREE, house, mats) {
  const g = new THREE.Group();
  g.position.set(-3.7, 0, -3.1);

  const tatami = box(THREE, 1.9, 0.08, 1.7, mats.rug, -1.25, 0.08, 1.05);
  g.add(tatami);

  const table = new THREE.Group();
  table.add(box(THREE, 0.8, 0.05, 0.55, mats.oak, 0, 0.32, 0));
  for (const [x, z] of [[-0.34, -0.22], [0.34, -0.22], [-0.34, 0.22], [0.34, 0.22]]) {
    table.add(box(THREE, 0.05, 0.3, 0.05, mats.oak, x, 0.15, z));
  }
  table.add(mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.1, 12), mats.stone, -0.12, 0.4, 0.02));
  table.add(mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.05, 10), mats.oak, 0.12, 0.37, -0.08));
  table.add(mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.05, 10), mats.oak, 0.2, 0.37, 0.08));
  table.position.set(-1.25, 0.04, 1.05);
  g.add(table);

  for (const [x, z] of [[-1.25, 0.45], [-1.25, 1.65], [-0.45, 1.05]]) {
    g.add(box(THREE, 0.42, 0.08, 0.42, mats.cushion, x, 0.16, z));
  }

  const cabinet = new THREE.Group();
  cabinet.add(box(THREE, 0.42, 0.75, 1.2, mats.teak, 0, 0.38, 0));
  cabinet.add(box(THREE, 0.02, 0.6, 0.01, mats.metalMatte, 0.22, 0.4, 0));
  cabinet.position.set(-2.05, 0, -1.2);
  g.add(cabinet);
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 10), mats.stone, -2.05, 0.87, -1.45));

  const lamp = new THREE.Group();
  lamp.add(box(THREE, 0.2, 0.03, 0.2, mats.metalMatte, 0, 0.02, 0));
  lamp.add(box(THREE, 0.03, 1.2, 0.03, mats.metalMatte, 0, 0.62, 0));
  lamp.add(mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.18, 12), mats.lampShade, 0, 1.3, 0));
  lamp.position.set(-2.05, 0, 1.75);
  g.add(lamp);

  g.add(box(THREE, 0.9, 0.42, 0.36, mats.oak, 1.45, 0.21, -1.8));

  const p = plant(THREE, mats, 0.95);
  p.position.set(1.7, 0, 1.55);
  g.add(p);

  mark(g, { type: "room", roomId: "tea" });
  house.add(g);
}

/** 茶室南门到工坊北门的一段带顶连廊，顶是一排木条，俯视还能看见人走过。 */
function buildWalkway(THREE, house, mats) {
  const x = WORKSHOP.doorX;
  const z0 = WORKSHOP.houseSouthZ;
  const z1 = WORKSHOP.northZ + 0.06;
  const len = z0 - z1;
  const zc = (z0 + z1) / 2;
  const g = new THREE.Group();
  g.add(box(THREE, 1.2, 0.05, len, mats.deck, x, 0.03, zc));
  for (const dx of [-0.62, 0.62]) {
    for (const zz of [z0 - 0.15, z1 + 0.15]) {
      g.add(box(THREE, 0.08, H, 0.08, mats.oak, x + dx, H / 2, zz));
    }
    g.add(box(THREE, 0.08, 0.08, len, mats.oak, x + dx, H, zc));
  }
  for (let zz = z1 + 0.2; zz < z0; zz += 0.32) {
    g.add(box(THREE, 1.4, 0.05, 0.08, mats.exterior, x, H + 0.06, zz));
  }
  house.add(g);
}

function bookshelf(THREE, mats) {
  const shelf = new THREE.Group();
  shelf.add(box(THREE, 1.2, 1.55, 0.04, mats.teak, 0, 0.78, -0.12));
  shelf.add(box(THREE, 0.04, 1.55, 0.28, mats.teak, -0.58, 0.78, 0));
  shelf.add(box(THREE, 0.04, 1.55, 0.28, mats.teak, 0.58, 0.78, 0));
  shelf.add(box(THREE, 1.2, 0.04, 0.28, mats.teak, 0, 1.55, 0));
  for (let i = 0; i < 4; i += 1) {
    shelf.add(box(THREE, 1.12, 0.025, 0.24, mats.oak, 0, 0.28 + i * 0.36, 0.01));
  }
  for (let i = 0; i < 9; i += 1) {
    shelf.add(box(
      THREE,
      0.08 + (i % 3) * 0.02,
      0.22,
      0.16,
      i % 2 ? mats.moss : mats.cushion,
      -0.42 + (i % 5) * 0.18,
      0.42 + Math.floor(i / 5) * 0.36,
      0,
    ));
  }
  return shelf;
}

function seat(THREE, mats) {
  const chair = new THREE.Group();
  chair.add(box(THREE, 0.42, 0.05, 0.42, mats.oak, 0, 0.46, 0));
  chair.add(box(THREE, 0.42, 0.38, 0.05, mats.linen, 0, 0.68, 0.2));
  chair.add(box(THREE, 0.4, 0.04, 0.4, mats.linen, 0, 0.5, 0));
  for (const [x, z] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
    chair.add(box(THREE, 0.04, 0.46, 0.04, mats.oak, x, 0.23, z));
  }
  return chair;
}

/**
 * 工位陈设，坐标相对工位中心：+z 朝北（走廊一侧），南墙内侧在 z = -depth/2。
 * 每种 kind 提供固定的锚点槽位，锚点 id = 房间 id + "." + 槽位。
 */
const BAY_FURNISH = {
  desk(THREE, g, mats, ctx, roomId, wallZ) {
    const desk = new THREE.Group();
    desk.add(box(THREE, 1.35, 0.05, 0.62, mats.oak, 0, 0.74, 0));
    for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) {
      desk.add(box(THREE, 0.07, 0.72, 0.07, mats.oak, x, 0.36, z));
    }
    desk.add(box(THREE, 0.52, 0.32, 0.03, mats.screen, 0, 1.06, -0.2));
    desk.add(box(THREE, 0.18, 0.02, 0.2, mats.metalMatte, 0, 0.78, -0.16));
    desk.add(box(THREE, 0.22, 0.02, 0.16, mats.linen, 0.4, 0.775, 0.1));
    const lamp = new THREE.Group();
    lamp.add(box(THREE, 0.12, 0.02, 0.12, mats.metalMatte, 0, 0.01, 0));
    lamp.add(box(THREE, 0.025, 0.32, 0.025, mats.metalMatte, 0, 0.17, 0));
    lamp.add(mesh(new THREE.ConeGeometry(0.09, 0.1, 10), mats.lampShade, 0.05, 0.36, 0));
    lamp.position.set(-0.5, 0.76, -0.12);
    desk.add(lamp);
    desk.position.set(-0.45, 0, wallZ + 0.45);
    anchor(ctx, desk, `${roomId}.desk`);
    g.add(desk);

    const chair = seat(THREE, mats);
    chair.position.set(-0.45, 0, wallZ + 1.15);
    g.add(chair);

    const board = box(THREE, 0.85, 0.62, 0.03, mats.plasterDark, 0.85, 1.5, wallZ + 0.04);
    anchor(ctx, board, `${roomId}.board`);
    g.add(board);

    const p = plant(THREE, mats, 0.8);
    p.position.set(1.05, 0, wallZ + 0.35);
    g.add(p);
  },

  shelf(THREE, g, mats, ctx, roomId, wallZ) {
    const shelf = bookshelf(THREE, mats);
    shelf.position.set(-0.5, 0, wallZ + 0.18);
    anchor(ctx, shelf, `${roomId}.shelf`);
    g.add(shelf);

    g.add(box(THREE, 1.2, 0.02, 0.95, mats.rug, 0.55, 0.07, wallZ + 0.9));
    const stand = new THREE.Group();
    stand.add(mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.03, 14), mats.metalMatte, 0, 0.02, 0));
    stand.add(box(THREE, 0.025, 1.42, 0.025, mats.metalMatte, 0, 0.72, 0));
    stand.add(box(THREE, 0.025, 0.025, 0.24, mats.metalMatte, 0, 1.42, 0.1));
    stand.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), mats.plasterDark, 0, 1.44, 0.24));
    stand.add(box(THREE, 0.38, 0.03, 0.3, mats.oak, 0.38, 1.1, -0.05));
    stand.add(box(THREE, 0.02, 0.4, 0.02, mats.metalMatte, 0.38, 0.9, -0.05));
    stand.position.set(0.55, 0, wallZ + 0.8);
    anchor(ctx, stand, `${roomId}.stand`);
    g.add(stand);

    const stool = new THREE.Group();
    stool.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 14), mats.linen, 0, 0.62, 0));
    stool.add(box(THREE, 0.04, 0.6, 0.04, mats.oak, 0, 0.3, 0));
    stool.position.set(0.55, 0, wallZ + 1.25);
    g.add(stool);
  },

  reading(THREE, g, mats, ctx, roomId, wallZ) {
    const table = new THREE.Group();
    table.add(box(THREE, 0.62, 0.04, 0.44, mats.oak, 0, 0.36, 0));
    for (const [x, z] of [[-0.26, -0.18], [0.26, -0.18], [-0.26, 0.18], [0.26, 0.18]]) {
      table.add(box(THREE, 0.04, 0.34, 0.04, mats.oak, x, 0.17, z));
    }
    table.add(box(THREE, 0.18, 0.03, 0.13, mats.linen, -0.1, 0.395, 0.03));
    table.add(box(THREE, 0.14, 0.05, 0.18, mats.moss, 0.13, 0.405, -0.05));
    table.add(box(THREE, 0.16, 0.025, 0.12, mats.cushion, 0.12, 0.44, -0.04));
    table.position.set(0.25, 0, wallZ + 0.95);
    anchor(ctx, table, `${roomId}.reading`);
    g.add(table);

    const arm = new THREE.Group();
    arm.add(box(THREE, 0.72, 0.36, 0.7, mats.sofa, 0, 0.3, 0));
    arm.add(box(THREE, 0.72, 0.42, 0.14, mats.sofa, 0, 0.62, -0.28));
    arm.add(box(THREE, 0.12, 0.3, 0.7, mats.sofa, -0.33, 0.58, 0));
    arm.add(box(THREE, 0.12, 0.3, 0.7, mats.sofa, 0.33, 0.58, 0));
    arm.position.set(-0.65, 0, wallZ + 0.65);
    arm.rotation.y = 0.5;
    g.add(arm);

    const wall = new THREE.Group();
    const cards = [
      [0.36, 0.26, -0.3, 0.12],
      [0.26, 0.34, 0.08, 0.06],
      [0.3, 0.22, 0.42, 0.16],
      [0.24, 0.2, -0.12, -0.24],
      [0.32, 0.24, 0.3, -0.2],
    ];
    wall.add(box(THREE, 1.25, 0.8, 0.03, mats.plasterDark, 0, 0, 0));
    for (const [w, h, x, y] of cards) {
      wall.add(box(THREE, w, h, 0.02, mats.photo, x, y, 0.025));
    }
    wall.position.set(0.5, 1.5, wallZ + 0.04);
    anchor(ctx, wall, `${roomId}.wall`);
    g.add(wall);

    const lamp = new THREE.Group();
    lamp.add(box(THREE, 0.2, 0.03, 0.2, mats.metalMatte, 0, 0.02, 0));
    lamp.add(box(THREE, 0.03, 1.35, 0.03, mats.metalMatte, 0, 0.7, 0));
    lamp.add(mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.18, 12), mats.lampShade, 0, 1.45, 0));
    lamp.position.set(-1.15, 0, wallZ + 0.25);
    g.add(lamp);
  },
};

/** 工坊附楼：按 layout.bays 依次生成工位，加一间就自动长一间。 */
function buildWorkshop(THREE, house, mats, ctx) {
  const { layout } = ctx;
  const ext = layout.extent;
  if (!layout.bays.length) return;
  const g = new THREE.Group();
  g.name = "workshop";
  const depth = ext.northZ - ext.southZ;
  const zc = (ext.northZ + ext.southZ) / 2;
  const width = ext.eastX - ext.westX;
  const xc = (ext.eastX + ext.westX) / 2;
  const corridor = 2 * (ext.northZ - WORKSHOP.corridorZ);
  const lowH = 1.0;

  hWall(THREE, mats, g, xc, ext.southZ - 0.06, width + 0.24, 0, H, false);
  vWall(THREE, mats, g, ext.westX - 0.06, zc, depth, 0, H, false);
  vWall(THREE, mats, g, ext.eastX + 0.06, zc, depth, 0, H, false);
  windowPane(THREE, mats, g, 1.1, 1.0, ext.eastX + 0.02, 1.45, zc - 0.4, Math.PI / 2);
  windowPane(THREE, mats, g, 1.1, 1.0, ext.westX - 0.02, 1.45, zc - 0.4, Math.PI / 2);

  // 北侧半墙，留出连廊入口
  const dl = WORKSHOP.doorX - 0.6;
  const dr = WORKSHOP.doorX + 0.6;
  const nz = ext.northZ + 0.06;
  if (dl > ext.westX) hWall(THREE, mats, g, (ext.westX + dl) / 2, nz, dl - ext.westX, 0, lowH, false);
  if (dr < ext.eastX) hWall(THREE, mats, g, (dr + ext.eastX) / 2, nz, ext.eastX - dr, 0, lowH, false);

  const eaveY = H + 0.06;
  g.add(box(THREE, width + 0.6, 0.1, 0.36, mats.exterior, xc, eaveY, ext.southZ - 0.2));
  g.add(box(THREE, 0.36, 0.1, depth + 0.4, mats.exterior, ext.westX - 0.2, eaveY, zc));
  g.add(box(THREE, 0.36, 0.1, depth + 0.4, mats.exterior, ext.eastX + 0.2, eaveY, zc));

  for (const bay of layout.bays) {
    const room = layout.rooms[bay.id];
    const b = bay.bounds;
    const floor = box(THREE, b.w - 0.02, 0.06, b.d - 0.02, mats.floor, b.x, 0.03, b.z);
    mark(floor, { type: "room", roomId: bay.id });
    g.add(floor);

    if (bay.index > 0) {
      const px = b.x + b.w / 2;
      const plen = depth - corridor;
      vWall(THREE, mats, g, px, ext.southZ + plen / 2, plen, 0, 1.3, true);
    }

    const local = new THREE.Group();
    local.position.set(b.x, 0, b.z);
    const furnish = BAY_FURNISH[room.kind];
    if (furnish) {
      furnish(THREE, local, mats, ctx, bay.id, -b.d / 2);
    } else {
      console.warn(`[sections] 工位 ${bay.id} 的 kind「${room.kind}」没有对应陈设`);
      const p = plant(THREE, mats, 1);
      p.position.set(0, 0, -b.d / 2 + 0.5);
      local.add(p);
    }
    g.add(local);
  }

  house.add(g);
}

function buildBedroom(THREE, house, mats, ctx) {
  const g = new THREE.Group();
  g.position.set(-3.7, 0, 0.5);

  const bed = new THREE.Group();
  bed.add(box(THREE, 1.55, 0.22, 2.05, mats.oak, 0, 0.22, 0));
  bed.add(box(THREE, 1.48, 0.16, 1.95, mats.linen, 0, 0.38, 0));
  bed.add(box(THREE, 0.5, 0.14, 0.32, mats.linen, -0.38, 0.5, -0.78));
  bed.add(box(THREE, 0.5, 0.14, 0.32, mats.linen, 0.38, 0.5, -0.78));
  bed.add(box(THREE, 1.55, 0.55, 0.08, mats.oak, 0, 0.5, -1.02));
  bed.position.set(-0.85, 0, 0.05);
  anchor(ctx, bed, "bedroom.bed");
  g.add(bed);

  g.add(box(THREE, 0.4, 0.48, 0.4, mats.oak, -1.75, 0.24, -0.85));
  const lamp = mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 10), mats.lampShade, -1.75, 0.58, -0.85);
  g.add(lamp);

  const wardrobe = box(THREE, 1.15, 1.9, 0.48, mats.teak, 1.35, 0.95, -1.15);
  g.add(wardrobe);
  g.add(box(THREE, 0.02, 1.7, 0.01, mats.metalMatte, 1.35, 0.95, -0.9));

  const frames = new THREE.Group();
  const sizes = [
    [0.38, 0.28, 0.55, 1.55],
    [0.28, 0.36, 0.05, 1.5],
    [0.32, 0.24, -0.42, 1.62],
    [0.22, 0.22, 0.32, 1.95],
  ];
  for (const [w, h, yOff, zOff] of sizes) {
    const f = new THREE.Group();
    f.add(box(THREE, w, h, 0.03, mats.oak, 0, 0, 0));
    f.add(box(THREE, w - 0.05, h - 0.05, 0.02, mats.photo, 0, 0, 0.012));
    f.position.set(2.15, yOff, zOff - 1.4);
    f.rotation.y = -Math.PI / 2;
    frames.add(f);
  }
  anchor(ctx, frames, "bedroom.frames");
  g.add(frames);

  const cam = new THREE.Group();
  cam.add(box(THREE, 0.14, 0.08, 0.09, mats.metalMatte, 0, 0.04, 0));
  cam.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 10), mats.metalMatte, 0.08, 0.04, 0));
  cam.position.set(1.55, 0.52, 0.55);
  g.add(box(THREE, 0.7, 0.48, 0.38, mats.oak, 1.55, 0.24, 0.55));
  g.add(cam);

  house.add(g);
}

function buildBalcony(THREE, house, mats, ctx) {
  const g = new THREE.Group();
  g.position.set(-3.7, 0, 3.6);

  const table = box(THREE, 0.7, 0.06, 0.7, mats.oak, 0.15, 0.52, 0.1);
  g.add(table);
  g.add(box(THREE, 0.06, 0.5, 0.06, mats.oak, 0.15, 0.25, 0.1));

  const chair = (x, z, rot) => {
    const c = new THREE.Group();
    c.add(box(THREE, 0.4, 0.05, 0.4, mats.oak, 0, 0.42, 0));
    c.add(box(THREE, 0.4, 0.32, 0.04, mats.oak, 0, 0.6, 0.18));
    c.position.set(x, 0, z);
    c.rotation.y = rot;
    g.add(c);
  };
  chair(-0.45, 0.15, 0.6);
  chair(0.7, 0.35, -0.8);

  const map = box(THREE, 0.32, 0.01, 0.22, mats.moss, 0.2, 0.56, 0.08);
  anchor(ctx, map, "balcony.map");
  g.add(map);

  const tripod = new THREE.Group();
  tripod.add(box(THREE, 0.03, 0.95, 0.03, mats.metalMatte, 0, 0.48, 0));
  tripod.add(box(THREE, 0.16, 0.05, 0.1, mats.metalMatte, 0, 0.98, 0));
  tripod.position.set(-1.55, 0, 0.85);
  anchor(ctx, tripod, "balcony.tripod");
  g.add(tripod);

  const p1 = plant(THREE, mats, 1.05);
  p1.position.set(-1.85, 0, -1.1);
  g.add(p1);
  const p2 = plant(THREE, mats, 0.8);
  p2.position.set(1.7, 0, 1.1);
  g.add(p2);

  house.add(g);
}

function buildLiving(THREE, house, mats, ctx) {
  const g = new THREE.Group();
  g.position.set(1.0, 0, 1.3);

  const rug = box(THREE, 2.6, 0.02, 2.2, mats.rug, -0.15, 0.07, 0.15);
  g.add(rug);

  const sofa = new THREE.Group();
  sofa.add(box(THREE, 2.05, 0.38, 0.82, mats.sofa, 0, 0.32, 0));
  sofa.add(box(THREE, 2.05, 0.42, 0.16, mats.sofa, 0, 0.62, 0.34));
  sofa.add(box(THREE, 0.16, 0.42, 0.82, mats.sofa, -0.95, 0.58, 0));
  sofa.add(box(THREE, 0.16, 0.42, 0.82, mats.sofa, 0.95, 0.58, 0));
  sofa.add(box(THREE, 0.42, 0.12, 0.36, mats.cushion, -0.45, 0.58, -0.05));
  sofa.add(box(THREE, 0.42, 0.12, 0.36, mats.moss, 0.4, 0.58, -0.02));
  sofa.position.set(-0.35, 0, 1.35);
  sofa.rotation.y = Math.PI;
  anchor(ctx, sofa, "living.sofa");
  g.add(sofa);

  const table = box(THREE, 0.95, 0.06, 0.55, mats.oak, -0.3, 0.32, 0.25);
  g.add(table);
  g.add(box(THREE, 0.06, 0.3, 0.06, mats.oak, -0.65, 0.15, 0.05));
  g.add(box(THREE, 0.06, 0.3, 0.06, mats.oak, 0.05, 0.15, 0.05));
  g.add(box(THREE, 0.06, 0.3, 0.06, mats.oak, -0.65, 0.15, 0.45));
  g.add(box(THREE, 0.06, 0.3, 0.06, mats.oak, 0.05, 0.15, 0.45));

  const player = new THREE.Group();
  player.add(box(THREE, 0.42, 0.08, 0.42, mats.teak, 0, 0.04, 0));
  player.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 20), mats.metalMatte, 0, 0.09, 0));
  player.position.set(-1.55, 0.48, -0.15);
  g.add(box(THREE, 1.15, 0.42, 0.38, mats.oak, -1.55, 0.21, -0.15));
  anchor(ctx, player, "living.player");
  g.add(player);

  const speakerL = box(THREE, 0.22, 0.55, 0.2, mats.teak, -2.05, 0.35, 1.55);
  const speakerR = box(THREE, 0.22, 0.55, 0.2, mats.teak, 0.95, 0.35, 1.55);
  g.add(speakerL);
  g.add(speakerR);

  const tv = new THREE.Group();
  tv.add(box(THREE, 1.35, 0.72, 0.05, mats.screen, 0, 0.55, 0));
  tv.add(box(THREE, 1.5, 0.38, 0.36, mats.oak, 0, 0.19, 0.05));
  tv.position.set(-0.2, 0, -1.85);
  anchor(ctx, tv, "living.tv");
  g.add(tv);

  const floorLamp = new THREE.Group();
  floorLamp.add(box(THREE, 0.22, 0.03, 0.22, mats.metalMatte, 0, 0.02, 0));
  floorLamp.add(box(THREE, 0.03, 1.45, 0.03, mats.metalMatte, 0, 0.74, 0));
  floorLamp.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 12), mats.lampShade, 0, 1.55, 0));
  floorLamp.position.set(1.55, 0, 1.7);
  g.add(floorLamp);

  const p = plant(THREE, mats, 1.15);
  p.position.set(1.7, 0, -2.0);
  g.add(p);

  house.add(g);
}

function buildKitchen(THREE, house, mats, ctx) {
  const g = new THREE.Group();
  g.position.set(4.7, 0, 3.4);

  g.add(box(THREE, 2.35, 0.88, 0.58, mats.teak, 0, 0.44, 1.35));
  g.add(box(THREE, 2.35, 0.04, 0.6, mats.oak, 0, 0.9, 1.35));
  g.add(box(THREE, 0.58, 0.88, 2.1, mats.teak, 0.88, 0.44, 0.2));
  g.add(box(THREE, 0.6, 0.04, 2.1, mats.oak, 0.88, 0.9, 0.2));
  g.add(box(THREE, 1.6, 0.7, 0.32, mats.teak, -0.2, 1.85, 1.38));

  g.add(box(THREE, 0.42, 0.04, 0.38, mats.metalMatte, -0.55, 0.93, 1.35));
  g.add(box(THREE, 0.36, 0.06, 0.36, mats.metalMatte, 0.35, 0.94, 1.35));
  g.add(box(THREE, 0.58, 1.55, 0.55, mats.plasterDark, 0.88, 0.78, -1.15));

  mark(g, { type: "room", roomId: "kitchen" });

  // 冰箱门上的价格板：朝 -x（屋内）一面
  const board = new THREE.Group();
  board.add(box(THREE, 0.02, 0.44, 0.38, mats.screen, 0, 0, 0));
  [0.12, 0.2, 0.15, 0.27, 0.22].forEach((h, i) => {
    const mat = i === 3 ? mats.lampShade : mats.linen;
    board.add(box(THREE, 0.015, h, 0.045, mat, -0.015, -0.17 + h / 2, -0.13 + i * 0.065));
  });
  board.add(box(THREE, 0.015, 0.05, 0.3, mats.linen, -0.015, 0.16, 0));
  board.position.set(0.58, 1.1, -1.15);
  anchor(ctx, board, "kitchen.board");
  g.add(board);
  house.add(g);
}

function buildDining(THREE, house, mats, ctx) {
  const g = new THREE.Group();
  g.position.set(4.7, 0, 0.3);

  const table = box(THREE, 1.15, 0.06, 0.75, mats.oak, 0, 0.74, 0);
  anchor(ctx, table, "dining.table");
  g.add(table);
  g.add(box(THREE, 0.08, 0.72, 0.08, mats.oak, -0.45, 0.36, -0.28));
  g.add(box(THREE, 0.08, 0.72, 0.08, mats.oak, 0.45, 0.36, -0.28));
  g.add(box(THREE, 0.08, 0.72, 0.08, mats.oak, -0.45, 0.36, 0.28));
  g.add(box(THREE, 0.08, 0.72, 0.08, mats.oak, 0.45, 0.36, 0.28));

  const chair = (x, z, rot) => {
    const c = new THREE.Group();
    c.add(box(THREE, 0.38, 0.05, 0.38, mats.oak, 0, 0.46, 0));
    c.add(box(THREE, 0.38, 0.36, 0.04, mats.oak, 0, 0.66, 0.17));
    c.position.set(x, 0, z);
    c.rotation.y = rot;
    g.add(c);
  };
  chair(0, 0.62, Math.PI);
  chair(0, -0.62, 0);

  g.add(box(THREE, 0.12, 0.03, 0.1, mats.metalMatte, 0.22, 0.79, 0.08));
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.08, 10), mats.oak, -0.18, 0.8, -0.05));

  const pendant = mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.12, 12), mats.lampShade, 0, 1.85, 0);
  g.add(pendant);
  g.add(box(THREE, 0.015, 0.55, 0.015, mats.metalMatte, 0, 2.2, 0));

  house.add(g);
}

function buildBath(THREE, house, mats) {
  const g = new THREE.Group();
  g.position.set(4.7, 0, -3.1);

  g.add(box(THREE, 1.05, 0.78, 0.48, mats.oak, 0.55, 0.39, -1.55));
  g.add(box(THREE, 0.32, 0.06, 0.32, mats.stone, 0.55, 0.82, -1.55));
  const mirror = box(THREE, 0.7, 0.55, 0.02, mats.glass, 0.55, 1.45, -1.72);
  mirror.material = mats.glass.clone();
  mirror.material.opacity = 0.35;
  mirror.material.roughness = 0.55;
  g.add(mirror);

  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 12), mats.stone, -0.55, 0.22, -1.35));
  g.add(box(THREE, 0.95, 1.95, 0.04, mats.glass, 0.7, 0.98, 0.55));
  g.add(box(THREE, 0.04, 1.95, 1.15, mats.oak, 0.22, 0.98, 0.55));
  g.add(box(THREE, 0.28, 0.62, 0.08, mats.linen, -0.85, 0.9, -0.4));

  mark(g, { type: "room", roomId: "bath" });
  house.add(g);
}

function buildHall(THREE, house, mats) {
  const g = new THREE.Group();
  g.position.set(1.0, 0, -3.9);
  g.add(box(THREE, 1.15, 0.72, 0.36, mats.teak, -1.35, 0.36, -0.85));
  g.add(box(THREE, 0.7, 0.08, 0.28, mats.oak, 1.4, 0.92, -0.9));
  g.add(box(THREE, 0.04, 0.7, 0.04, mats.oak, 1.15, 0.55, -0.9));
  g.add(box(THREE, 0.04, 0.7, 0.04, mats.oak, 1.65, 0.55, -0.9));
  const p = plant(THREE, mats, 0.75);
  p.position.set(1.85, 0, 0.55);
  g.add(p);
  mark(g, { type: "room", roomId: "hall" });
  house.add(g);
}

export function createCharacter(THREE, mats) {
  const g = new THREE.Group();
  g.name = "resident";
  g.add(mesh(new THREE.SphereGeometry(0.09, 10, 8), mats.oak, 0, 1.52, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.13, 0.42, 6, 10), mats.linen, 0, 1.12, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.045, 0.32, 4, 6), mats.linen, -0.16, 1.08, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.045, 0.32, 4, 6), mats.linen, 0.16, 1.08, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.05, 0.38, 4, 6), mats.teak, -0.07, 0.45, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.05, 0.38, 4, 6), mats.teak, 0.07, 0.45, 0));
  const glow = new THREE.PointLight(0xb38950, 0.12, 2.2, 2);
  glow.name = "character-glow";
  glow.position.set(0, 1.2, 0);
  g.add(glow);
  g.position.set(-3.55, 0, 0.4);
  return g;
}

export function createPathLine(THREE, points) {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.15);
  const spaced = curve.getPoints(160);
  const geo = new THREE.BufferGeometry().setFromPoints(spaced);
  const mat = new THREE.LineDashedMaterial({
    color: 0x6a5840,
    dashSize: 0.18,
    gapSize: 0.12,
    transparent: true,
    opacity: 0.55,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  line.position.y = 0.08;
  line.name = "day-path";
  return { line, curve };
}

export function createWorld(THREE, layout) {
  const root = new THREE.Group();
  const mats = createMaterials(THREE);
  const ctx = { layout, built: new Set() };
  buildExterior(THREE, root, mats, layout.extent);
  const house = buildStructure(THREE, root, mats, layout);
  buildTeaRoom(THREE, house, mats);
  buildBedroom(THREE, house, mats, ctx);
  buildBalcony(THREE, house, mats, ctx);
  buildLiving(THREE, house, mats, ctx);
  buildKitchen(THREE, house, mats, ctx);
  buildDining(THREE, house, mats, ctx);
  buildBath(THREE, house, mats);
  buildHall(THREE, house, mats);
  buildWalkway(THREE, house, mats);
  buildWorkshop(THREE, house, mats, ctx);

  for (const anchorId of Object.keys(layout.registry.anchors)) {
    if (!ctx.built.has(anchorId) && layout.registry.sectionsAt(anchorId).length) {
      console.warn(`[sections] 锚点 ${anchorId} 上有栏目，但场景里没有对应家具；只会出现在目录和房间列表里`);
    }
  }

  const character = createCharacter(THREE, mats);
  root.add(character);
  return { root, mats, house, character };
}


export function createSky(THREE) {
  const geo = new THREE.SphereGeometry(42, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      void main() {
        vec3 zenith = vec3(0.055, 0.08, 0.14);
        vec3 horizon = vec3(0.10, 0.12, 0.18);
        vec3 west = vec3(0.26, 0.16, 0.10);
        float h = vDir.y;
        vec3 col = mix(horizon, zenith, smoothstep(-0.12, 0.72, h));
        float w = pow(max(dot(normalize(vDir), normalize(vec3(-1.0, 0.12, 0.18))), 0.0), 3.4);
        col += west * w * 0.42;
        float ground = smoothstep(0.02, -0.25, h);
        col = mix(col, vec3(0.04, 0.035, 0.03), ground);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}
