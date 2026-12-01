// Small HTML builders shared by the home page, the work page and case studies.
import { t } from "./main.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const host = (url) => new URL(url).host.replace(/^www\./, "");
export const caseUrl = (p) => `/work/${p.slug}/`;

export function desktopDevice(p, { tall = true, name = true } = {}) {
  const src = tall ? `/shots/${p.slug}-tall.webp` : `/shots/${p.slug}-desktop.webp`;
  return `
    <div class="device-desktop"${name ? ` style="view-transition-name: shot-${p.slug}"` : ""}>
      <div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span>${esc(host(p.url))}</span></div>
      <div class="screen"><img class="${tall ? "is-tall" : ""}" src="${src}" alt="" loading="lazy" decoding="async" width="1000" height="${tall ? 3125 : 625}" /></div>
    </div>`;
}

export function phoneDevice(p) {
  return `<div class="device-phone"><img src="/shots/${p.slug}-mobile.webp" alt="" loading="lazy" decoding="async" width="540" height="1169" /></div>`;
}

export function kindLabel(p) {
  return `<p class="work-kind${p.kind === "client" ? " is-client" : ""}">${t(`kind.${p.kind}`)}</p>`;
}

// Pointer tilt for any .work-media element (desktop pointers only).
export function addTilt(root = document) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.querySelectorAll(".work-media").forEach((media) => {
    const inner = media.querySelector(".work-media-inner");
    media.addEventListener("pointermove", (event) => {
      const r = media.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      inner.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    media.addEventListener("pointerleave", () => { inner.style.transform = ""; });
  });
}
