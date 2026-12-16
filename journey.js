import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  palette,
  vase,
  kitchen,
  quarry,
  sculpt,
  stagePose,
  ease,
} from "./spline-kitchen.js";

export async function createJourney(root) {
  const map = await new T.TextureLoader().loadAsync(
    window.localFiles?.["/noturno.webp"] ?? "/noturno.webp",
  );
  map.colorSpace = T.SRGBColorSpace;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 10, 4000);
  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const pmrem = new T.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  scene.environment = pmrem.fromScene(env).texture;
  scene.environmentIntensity = 0.54;
  env.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff5e2, 2.05);
  key.position.set(-220, 370, 190);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -325,
    right: 325,
    top: 325,
    bottom: -325,
    near: 10,
    far: 1000,
  });
  key.shadow.normalBias = 0.6;
  const rim = new T.DirectionalLight(0xd6eaff, 1.25);
  rim.position.set(250, 150, -170);
  scene.add(key, rim);
  const finishes = Object.fromEntries(
    Object.entries(palette).map(([name, color]) => [
      name,
      new T.MeshStandardMaterial({ color, roughness: 0.66 }),
    ]),
  );
  Object.assign(finishes.brass, { metalness: 0.82, roughness: 0.23 });
  Object.assign(finishes.stone, { map, roughness: 0.25 });
  finishes.glow.emissive.set(0xffebba);
  // Warm oak grain, generated once and shared by the cabinet fronts.
  const grain = document.createElement("canvas");
  grain.width = 256;
  grain.height = 512;
  const ctx = grain.getContext("2d");
  const pixels = ctx.createImageData(256, 512);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const y = Math.floor(i / 1024),
      x = ((i / 4) % 256) + Math.sin(y * 0.018) * 0.6;
    const ring = Math.hypot((x - 163) * 0.19, (y - 181) * 0.021);
    const v =
      222 +
      10 * Math.sin(x * 1.1 + 2 * Math.sin(ring)) +
      9 * Math.cos(x * 0.24 + ring) +
      5 * Math.sin(x * 5) +
      5 * Math.sin(12 * ring);
    pixels.data.set([v, v, v, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
  finishes.oak.map = new T.CanvasTexture(grain);
  finishes.oak.map.colorSpace = T.SRGBColorSpace;
  const set = kitchen().map((part) => {
    const { w, h, d, x, y, z, finish } = part;
    const geo =
      finish === "clay"
        ? new T.LatheGeometry(
            vase.map(([r, h]) => new T.Vector2(r, h - 13.5)),
            48,
          )
        : new RoundedBoxGeometry(w, h, d, 1, Math.min(0.6, h * 0.15, d * 0.15));
    const mesh = new T.Mesh(geo, finishes[finish]);
    mesh.position.set(x, y, z);
    mesh.name = part.name;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return { part, mesh };
  });
  const rock = quarry(25);
  const geo = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(rock.raw, 3).setUsage(
    T.DynamicDrawUsage,
  );
  geo.setAttribute("position", pos);
  geo.setAttribute("uv", new T.Float32BufferAttribute(rock.uvs, 2));
  geo.setIndex(rock.indices);
  const material = finishes.stone.clone();
  const slab = new T.Mesh(geo, material);
  slab.castShadow = slab.receiveShadow = true;
  slab.frustumCulled = false;
  scene.add(slab);
  root.append(canvas);
  canvas.addEventListener("webglcontextlost", () =>
    root.classList.remove("live"),
  );
  let width, height, last;
  return function render(t) {
    const w = root.clientWidth,
      h = root.clientHeight;
    if (!w || !h || renderer.getContext().isContextLost()) return;
    if (w === width && h === height && t === last) return;
    if (w !== width || h !== height) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      width = w;
      height = h;
    }
    last = t;
    sculpt(rock, pos.array, t);
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const polish = ease(0.4, 0.69, t);
    material.roughness = 0.94 - 0.74 * polish;
    material.emissive.setRGB(
      0.042 * (1 - polish),
      0.039 * (1 - polish),
      0.034 * (1 - polish),
    );
    material.color.set("#ded9d4").lerp(finishes.stone.color, polish);
    for (const { part, mesh } of set) {
      const { amount, dy } = stagePose(part.phase, t);
      mesh.visible = amount > 0.001;
      mesh.scale.y = Math.max(0.001, amount);
      mesh.position.y = part.y + dy;
    }
    const turn = ease(0, 0.75, t),
      reveal = ease(0.64, 1, t);
    const az = -0.68 + 0.99 * turn;
    const tilt =
      0.34 + 0.48 * Math.sin(Math.PI * ease(0.12, 0.96, t)) + 0.035 * reveal;
    const distance =
      Math.max(251 + 76 * reveal, 364 / camera.aspect) /
      (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    camera.position
      .set(
        Math.sin(az) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(az) * Math.cos(tilt),
      )
      .multiplyScalar(distance);
    camera.lookAt(0, -12 * reveal, 0);
    key.position.x = -250 + 230 * ease(0.43, 0.72, t) - 165 * reveal;
    renderer.render(scene, camera);
    root.classList.add("live");
  };
}
