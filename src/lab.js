import { reduceMotion } from "./main.js";
import { lakeField } from "./field.js";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

if (reduceMotion) document.querySelector("[data-reduced]").hidden = false;

// Runs `frame` only while `el` is on screen and the tab is visible.
function whenVisible(el, frame) {
  let visible = false;
  let raf = 0;
  const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
  const update = () => {
    const run = visible && !document.hidden;
    if (run && !raf) raf = requestAnimationFrame(loop);
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(el);
  document.addEventListener("visibilitychange", update);
}

function makeRenderer(box) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  box.appendChild(renderer.domElement);
  return renderer;
}

// 1. Lake field
lakeField(document.querySelector("[data-lab-field]"), { heat: 1.2 });

// 2. Point type
(async function pointType() {
  const box = document.querySelector("[data-lab-type]");
  const input = document.querySelector("[data-type-input]");
  const renderer = makeRenderer(box);
  renderer.setClearColor(0x121213, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);

  const MAX = 9000;
  const pos = new Float32Array(MAX * 3);
  const home = new Float32Array(MAX * 2);
  const vel = new Float32Array(MAX * 2);
  const colors = new Float32Array(MAX * 3);
  const paper = new THREE.Color("#EFE9E1");
  const canola = new THREE.Color("#E2C17E");
  const mist = new THREE.Color("#C8202A");
  for (let i = 0; i < MAX; i++) {
    const c = Math.random() < 0.14 ? canola : Math.random() < 0.25 ? mist : paper;
    colors.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const dctx = dot.getContext("2d");
  dctx.beginPath(); dctx.arc(16, 16, 14, 0, Math.PI * 2); dctx.fillStyle = "#fff"; dctx.fill();
  const mat = new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, map: new THREE.CanvasTexture(dot), alphaTest: 0.5 });
  scene.add(new THREE.Points(geo, mat));

  let W = 1, H = 1, count = 0;
  const pointer = { x: -9999, y: -9999 };

  await document.fonts.ready;
  function sample(word) {
    const c = document.createElement("canvas");
    c.width = Math.round(W);
    c.height = Math.round(H);
    const ctx = c.getContext("2d");
    let size = H * 0.5;
    ctx.font = `800 ${size}px "Bricolage Grotesque", sans-serif`;
    const w = ctx.measureText(word).width;
    if (w > W * 0.86) size *= (W * 0.86) / w;
    ctx.font = `800 ${size}px "Bricolage Grotesque", sans-serif`;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(word || " ", W / 2, H / 2);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const pts = [];
    const step = Math.max(2, Math.round(Math.sqrt((W * H) / 26000)));
    for (let y = 0; y < c.height; y += step) {
      for (let x = 0; x < c.width; x += step) {
        if (data[(y * c.width + x) * 4 + 3] > 140) pts.push(x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step);
      }
    }
    const prev = count;
    count = Math.min(MAX, pts.length / 2);
    for (let i = 0; i < count; i++) {
      home[i * 2] = pts[i * 2];
      home[i * 2 + 1] = pts[i * 2 + 1];
      if (i >= prev) { // new points burst in from the center
        pos[i * 3] = W / 2 + (Math.random() - 0.5) * 40;
        pos[i * 3 + 1] = H / 2 + (Math.random() - 0.5) * 40;
      }
    }
    geo.setDrawRange(0, count);
    if (reduceMotion) {
      for (let i = 0; i < count; i++) { pos[i * 3] = home[i * 2]; pos[i * 3 + 1] = home[i * 2 + 1]; }
      geo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }
  }

  const resize = () => {
    const r = box.getBoundingClientRect();
    W = r.width; H = r.height;
    renderer.setSize(W, H, false);
    camera.right = W; camera.bottom = H; camera.updateProjectionMatrix();
    sample(input.value.trim());
  };
  new ResizeObserver(resize).observe(box);
  input.addEventListener("input", () => sample(input.value.trim()));
  box.addEventListener("pointermove", (e) => {
    const r = box.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    if (reduceMotion) step();
  });
  box.addEventListener("pointerleave", () => { pointer.x = pointer.y = -9999; });

  const radius = 80;
  function step() {
    for (let i = 0; i < count; i++) {
      const ix = i * 3, iv = i * 2;
      let x = pos[ix], y = pos[ix + 1];
      let vx = vel[iv], vy = vel[iv + 1];
      vx += (home[iv] - x) * 0.045;
      vy += (home[iv + 1] - y) * 0.045;
      const dx = x - pointer.x, dy = y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < radius * radius && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const f = (1 - d / radius) * 6;
        vx += (dx / d) * f; vy += (dy / d) * f;
      }
      vx *= 0.82; vy *= 0.82;
      pos[ix] = x + vx; pos[ix + 1] = y + vy;
      vel[iv] = vx; vel[iv + 1] = vy;
    }
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  if (!reduceMotion) whenVisible(box, step);
})();

// 3. Glass knot
(function glassKnot() {
  const box = document.querySelector("[data-lab-glass]");
  const renderer = makeRenderer(box);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#262628");
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 1.5;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 7.5);

  // Stripes behind the glass, so the refraction has something to bend.
  const stripeColors = ["#C9A45C", "#121213", "#C8202A", "#121213", "#EFE9E1"];
  stripeColors.forEach((color, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 9), new THREE.MeshBasicMaterial({ color }));
    m.position.set(-2.4 + i * 1.2, 0, -2.5);
    m.rotation.z = 0.35;
    scene.add(m);
  });

  const material = new THREE.MeshPhysicalMaterial({
    color: "#EFE9E1", metalness: 0, roughness: 0.08, transmission: 1, thickness: 0.7, ior: 1.45, dispersion: 0.35,
    clearcoat: 1, clearcoatRoughness: 0.05, attenuationColor: new THREE.Color("#EFE9E1"), attenuationDistance: 4,
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.15, 0.36, 260, 40), material);
  scene.add(knot);

  const rot = { x: 0.3, y: 0, vx: 0, vy: reduceMotion ? 0 : 0.004 };
  let drag = null;
  box.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", (e) => {
    if (!drag) return;
    rot.vy = (e.clientX - drag.x) * 0.004;
    rot.vx = (e.clientY - drag.y) * 0.004;
    drag = { x: e.clientX, y: e.clientY };
    if (reduceMotion) render();
  });
  const end = () => { drag = null; };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);

  document.querySelector("[data-glass-rough]").addEventListener("input", (e) => { material.roughness = Number(e.target.value); render(); });
  document.querySelectorAll("[data-tint]").forEach((b) => b.addEventListener("click", () => {
    material.color.set(b.dataset.tint);
    material.attenuationColor.set(b.dataset.tint);
    document.querySelectorAll("[data-tint]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    render();
  }));

  function render() {
    rot.y += rot.vy; rot.x += rot.vx;
    if (!drag) { rot.vx *= 0.95; rot.vy += ((reduceMotion ? 0 : 0.004) - rot.vy) * 0.03; }
    knot.rotation.set(rot.x, rot.y, 0);
    renderer.render(scene, camera);
  }
  const resize = () => {
    const r = box.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    render();
  };
  new ResizeObserver(resize).observe(box);
  if (!reduceMotion) whenVisible(box, render);
})();
