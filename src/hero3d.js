// Hero stage: the six sites as browser windows on a slowly turning ring.
// Drag to spin it, hover to lift a window, click to open that project's case study.
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const BG = 0x1c1c1e;
const CARD_W = 3.2;
const TEX_W = 1280;
const CHROME = 44;
const TEX_H = 800 + CHROME;
const CARD_H = CARD_W * (TEX_H / TEX_W);

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Draw a browser window (top bar + screenshot) into a canvas and use it as a texture.
function windowTexture(img, url, renderer) {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d");
  roundedRect(ctx, 0, 0, TEX_W, TEX_H, 26);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#0E0E0F";
  ctx.fillRect(0, 0, TEX_W, CHROME);
  ["#3A3A3D", "#3A3A3D", "#3A3A3D"].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(26 + i * 22, CHROME / 2, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#232325";
  roundedRect(ctx, 110, 9, 360, CHROME - 18, 8);
  ctx.fill();
  ctx.fillStyle = "#A8A099";
  ctx.font = "500 17px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(url, 126, CHROME / 2 + 1);
  ctx.drawImage(img, 0, CHROME, TEX_W, 800);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

function backTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = Math.round(256 * (TEX_H / TEX_W));
  const ctx = c.getContext("2d");
  roundedRect(ctx, 0, 0, c.width, c.height, 6);
  ctx.fillStyle = "#1F1F21";
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// A soft radial light, used for the red glow under the ring (like a pendant lamp).
function glowTexture(inner, outer) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function initHero({ stage, readout, projects, lang, onOpen }) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(BG, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 10, 22);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  const n = projects.length;
  const R = 4.3;
  const ring = new THREE.Group();
  ring.rotation.x = 0.07;
  ring.rotation.z = -0.035;
  scene.add(ring);

  const host = (url) => new URL(url).host.replace(/^www\./, "");
  const images = await Promise.all(projects.map((p) => loadImage(`/shots/${p.slug}-desktop.webp`)));
  const geo = new THREE.PlaneGeometry(CARD_W, CARD_H);
  const backMat = new THREE.MeshBasicMaterial({ map: backTexture(), transparent: true });
  const cards = projects.map((project, i) => {
    const angle = (i / n) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const card = new THREE.Group();
    card.position.z = R;
    const front = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: windowTexture(images[i], host(project.url), renderer), transparent: true }));
    const back = new THREE.Mesh(geo, backMat);
    back.rotation.y = Math.PI;
    back.position.z = -0.01;
    card.add(front, back);
    pivot.add(card);
    ring.add(pivot);
    front.userData = { index: i };
    return { pivot, card, front, project, lift: 0, phase: i * 1.3 };
  });

  // Floating dust for depth
  const dustCount = 360;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 22;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xe2c17e, size: 0.028, transparent: true, opacity: 0.5, sizeAttenuation: true }));
  scene.add(dust);

  // Red light pooling on the floor under the ring, plus a faint haze behind it.
  const floorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ map: glowTexture("rgba(200,32,42,0.95)", "rgba(122,12,18,0.45)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = -CARD_H / 2 - 0.55;
  scene.add(floorGlow);
  const haze = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9),
    new THREE.MeshBasicMaterial({ map: glowTexture("rgba(160,20,28,0.5)", "rgba(90,8,12,0.2)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  );
  haze.position.set(0, -1.2, -R - 3);
  scene.add(haze);

  // State. The ring rests on one window at a time (`target`), and eases toward it.
  const STEP = (Math.PI * 2) / n;
  const state = { rot: reduce ? 0 : -2.6, target: 0, scroll: 0, intro: reduce ? 1 : 0, px: 0, py: 0, tpx: 0, tpy: 0 };
  let hovered = -1;
  let shown = -2;
  let layout = { dist: 9, lift: 1.1 };
  const frontIndex = () => ((Math.round(-state.target / STEP) % n) + n) % n;

  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    if (camera.aspect < 0.9) {
      // Phones: ring in the upper half, sized so the front window fits the width.
      const dist = (CARD_W * 1.2) / camera.aspect / (2 * tan);
      camera.setViewOffset(width, height, 0, height * 0.3, width, height);
      layout = { dist, lift: 1.4 };
    } else {
      // Wide screens: front window takes ~40% of the width; the whole ring is shifted right
      // with a view offset so it stays symmetric and leaves room for the name on the left.
      const dist = (CARD_W / 0.4) / (2 * tan * camera.aspect);
      camera.setViewOffset(width, height, -width * 0.2, height * 0.17, width, height);
      layout = { dist: Math.max(dist, 7), lift: 1.1 };
    }
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  // Readout: the window under the pointer, or else the one in front.
  let hint = readout.textContent.trim();
  const setReadout = (index) => {
    const p = projects[index];
    readout.innerHTML = `<strong>${p.name}</strong><span>${p[lang()].type}</span><em>${hint}</em>`;
  };

  // Autoplay: move to the next window every few seconds while nobody is interacting.
  let idleSince = performance.now();
  const touch = () => { idleSince = performance.now(); };

  // Pointer: parallax, hover, drag, click
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  let drag = null;
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    state.tpx = ndc.x;
    state.tpy = ndc.y;
    if (drag) {
      const dx = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.startX));
      drag.vel = dx * 0.0062;
      state.rot += drag.vel;
      state.target = state.rot;
      drag.x = e.clientX;
      touch();
    }
  });
  stage.addEventListener("pointerleave", () => { ndc.set(9, 9); state.tpx = 0; state.tpy = 0; });
  stage.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, startX: e.clientX, moved: 0, vel: 0 };
    stage.classList.add("is-dragging");
    if (e.pointerType === "mouse") stage.setPointerCapture(e.pointerId);
    touch();
  });
  const endDrag = (e) => {
    if (!drag) return;
    stage.classList.remove("is-dragging");
    if (drag.moved < 6) {
      // Touch has no hover, so pick the window under the finger now.
      const r = stage.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      const hit = pick();
      if (hit >= 0) onOpen(projects[hit]);
    } else {
      // Flick: carry the motion a little, then rest on the nearest window.
      state.target = Math.round((state.rot + drag.vel * 10) / STEP) * STEP;
    }
    drag = null;
    touch();
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", () => {
    drag = null;
    stage.classList.remove("is-dragging");
    state.target = Math.round(state.rot / STEP) * STEP;
  });

  const fronts = cards.map((c) => c.front);
  const normal = new THREE.Vector3();
  function pick() {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(fronts, false)[0];
    if (!hit) return -1;
    // Ignore windows facing away from the camera.
    normal.set(0, 0, 1).transformDirection(hit.object.matrixWorld);
    return normal.dot(raycaster.ray.direction) < 0 ? hit.object.userData.index : -1;
  }

  // Scroll: the camera rises and pulls back as the hero leaves.
  ScrollTrigger.create({
    trigger: stage.closest("section"),
    start: "top top",
    end: "bottom top",
    onUpdate: (self) => { state.scroll = self.progress; },
  });

  if (!reduce) gsap.to(state, { intro: 1, duration: 2.4, ease: "power3.out" });

  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(stage);

  const clock = new THREE.Clock();
  function frame() {
    clock.getDelta();
    const time = clock.elapsedTime;
    if (!visible || document.hidden) return;

    if (!reduce && !drag && hovered < 0 && performance.now() - idleSince > 3800) {
      state.target -= STEP;
      touch();
    }
    if (!drag) state.rot += (state.target - state.rot) * (state.intro < 1 ? 0.035 : 0.06);
    ring.rotation.y = state.rot;

    state.px += (state.tpx - state.px) * 0.05;
    state.py += (state.tpy - state.py) * 0.05;
    const s = state.scroll;
    camera.position.set(state.px * 0.45, layout.lift + state.py * 0.3 + s * 1.6, R + layout.dist + s * 4);
    camera.lookAt(0, 0.1 + s * 0.4, 0);
    ring.scale.setScalar(0.86 + state.intro * 0.14);

    hovered = drag ? -1 : pick();
    stage.classList.toggle("is-hovering", hovered >= 0);
    const show = hovered >= 0 ? hovered : frontIndex();
    if (show !== shown) { shown = show; setReadout(show); }

    cards.forEach((c, i) => {
      const target = i === hovered ? 1 : 0;
      c.lift += (target - c.lift) * 0.12;
      c.card.position.z = R + c.lift * 0.45;
      c.card.position.y = reduce ? 0 : Math.sin(time * 0.8 + c.phase) * 0.07;
      c.card.scale.setScalar(1 + c.lift * 0.05);
    });

    floorGlow.material.opacity = reduce ? 1 : 0.88 + Math.sin(time * 0.9) * 0.12;
    haze.lookAt(camera.position);
    dust.rotation.y = time * 0.01;
    dust.position.y = Math.sin(time * 0.2) * 0.1;
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);

  return {
    setHint: (text) => { hint = text; if (shown >= 0) setReadout(shown); },
  };
}
