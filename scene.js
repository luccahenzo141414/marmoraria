import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export async function start(root, state) {
  const hero = root.id === "stone";
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: innerWidth > 600,
  });
  root.append(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 50);
  const env = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env);
  scene.environment = target.texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();
  env.dispose();
  const group = new T.Group();
  scene.add(group);
  const light = new T.DirectionalLight(0xfff2dc, 2.1);
  light.position.set(-3, 5, 3);
  scene.add(light);
  const maps = {};
  const loader = new T.TextureLoader();
  async function load(name) {
    if (!maps[name]) {
      const map = await loader.loadAsync("/" + name + ".webp");
      map.colorSpace = T.SRGBColorSpace;
      maps[name] = map;
    }
    return maps[name];
  }
  const rock = new T.MeshStandardMaterial({
    map: await load("marmore"),
    roughness: 0.24,
  });
  const brass = new T.MeshStandardMaterial({
    color: 0xe7b85a,
    metalness: 0.85,
    roughness: 0.25,
  });
  const wood = new T.MeshStandardMaterial({ color: 0x40332a, roughness: 0.7 });
  function block(parent, mat, w, h, d, x, y, z) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.022), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const sample = new T.Group();
  group.add(sample);
  const slabs = [];
  const dark = hero
    ? new T.MeshStandardMaterial({ map: await load("noturno"), roughness: 0.2 })
    : null;
  if (hero) {
    for (let i = -1; i <= 1; i++) {
      const slab = block(
        sample,
        i === 0 ? dark : rock,
        2.72,
        3.36,
        0.38,
        i * 0.24,
        i * 0.13,
        -i * 0.85,
      );
      slab.rotation.y = i * 0.07;
      slabs.push(slab);
    }
    sample.rotation.z = -0.21;
  } else {
    block(sample, rock, 3.2, 2.48, 0.35, 0, 0, 0);
  }
  const kitchen = new T.Group();
  group.add(kitchen);
  if (!hero) {
    block(kitchen, wood, 3.55, 1.24, 1.44, 0, -0.29, 0);
    for (let i = 0; i < 4; i++) {
      block(kitchen, wood, 0.86, 1.15, 0.05, (i - 1.5) * 0.88, -0.28, 0.745);
      block(kitchen, brass, 0.44, 0.025, 0.035, (i - 1.5) * 0.88, 0.18, 0.78);
    }
    block(kitchen, rock, 3.96, 0.15, 1.82, 0, 0.405, 0);
    for (const x of [-1.9, 1.9])
      block(kitchen, rock, 0.15, 1.34, 1.82, x, -0.34, 0);
    block(kitchen, wood, 0.84, 0.012, 0.54, -0.72, 0.49, -0.02);
    block(kitchen, brass, 0.065, 0.72, 0.065, -0.7, 0.85, -0.4);
    block(kitchen, brass, 0.065, 0.07, 0.47, -0.7, 1.2, -0.2);
    block(kitchen, brass, 0.065, 0.16, 0.065, -0.7, 1.14, 0.02);
  }
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "group");
  canvas.setAttribute(
    "aria-label",
    (hero ? "Lâminas de mármore" : "Simulador de pedra") +
      " em 3D. Arraste ou use as setas direita e esquerda para girar. Home volta ao início.",
  );
  let drag = null;
  let manual = 0;
  let spin = 0;
  let previous = 0;
  let resumeAt = 0;
  let pointerY = 0;
  let frame,
    visible = false,
    lost = false,
    distance = 9;
  function render() {
    if (lost || !visible || document.hidden) return;
    const now = performance.now();
    const delta = previous ? Math.min((now - previous) / 1000, 0.08) : 0;
    previous = now;
    const moving = hero && !state.paused;
    if (moving && !drag && now > resumeAt) spin -= (delta * Math.PI) / 10;
    const progress = hero ? state.scroll : 0;
    sample.visible = hero || state.piece;
    kitchen.visible = !sample.visible;
    group.rotation.y = (hero ? -0.59 : -0.52) + manual + spin - progress * 1.35;
    group.rotation.x = hero
      ? 0.24 + pointerY * 0.13 + 0.065 * Math.sin(spin * 2)
      : state.piece
        ? 0.18
        : 0.41;
    if (hero) {
      const gap = 0.78 + progress * 0.45 + 0.075 * Math.cos(spin * 3);
      slabs.forEach((slab, i) => {
        slab.position.z = (1 - i) * gap;
      });
      light.position.x = -3 + 2 * Math.sin(spin * 1.4);
    }
    const width = root.clientWidth,
      height = root.clientHeight;
    camera.aspect = width / height;
    const goal =
      (hero ? 10.3 : state.zoom ? 5.3 : 9.1) / Math.min(1, camera.aspect);
    distance =
      state.paused || !root.classList.contains("ready")
        ? goal
        : distance + (goal - distance) * 0.15;
    camera.position.z = distance - progress * 0.7;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    root.classList.add("ready");
    if (moving || Math.abs(goal - distance) > 0.01)
      frame = requestAnimationFrame(render);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    render();
  }
  function resize() {
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth < 800 ? 1 : 1.6),
    );
    renderer.setSize(root.clientWidth, root.clientHeight, false);
    refresh();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(root);
  new ResizeObserver(resize).observe(root);
  document.addEventListener("visibilitychange", refresh);
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, angle: manual };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag?.id === e.pointerId) {
      manual =
        drag.angle + ((e.clientX - drag.x) * Math.PI * 2) / root.clientWidth;
      refresh();
    } else if (hero && !state.paused && e.pointerType === "mouse") {
      pointerY = e.offsetY / root.clientHeight - 0.5;
    }
  });
  canvas.addEventListener("lostpointercapture", (e) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    resumeAt = performance.now() + 2200;
  });
  canvas.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Home") {
      manual = spin = pointerY = 0;
    } else manual += ((e.key === "ArrowLeft" ? -1 : 1) * Math.PI) / 8;
    resumeAt = performance.now() + 2500;
    refresh();
  });
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    root.classList.remove("ready");
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    lost = false;
    resize();
  });
  window.addEventListener("pagehide", (e) => {
    if (e.persisted) return;
    lost = true;
    scene.traverse((o) => o.geometry?.dispose());
    Object.values(maps).forEach((m) => m.dispose());
    dark?.dispose();
    [rock, wood, brass, target, renderer].forEach((o) => o.dispose());
  });
  return async () => {
    const name = state.material;
    if (!hero) {
      const map = await load(name);
      if (name !== state.material) return;
      rock.map = map;
    }
    refresh();
  };
}
