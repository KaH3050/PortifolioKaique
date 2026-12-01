import { onLang, getLang, t, reduceMotion, gsap, ScrollTrigger } from "./main.js";
import { projects } from "./data/projects.js";
import { esc, caseUrl, desktopDevice, phoneDevice, kindLabel, addTilt } from "./render.js";
import { lakeField } from "./field.js";

// Selected work rows
const list = document.querySelector("[data-work-list]");
function renderWork(lang) {
  list.innerHTML = projects.map((p) => {
    const c = p[lang];
    return `
      <li class="work-row" style="--accent: ${p.accent}">
        <a class="work-media" href="${caseUrl(p)}" tabindex="-1" aria-hidden="true">
          <div class="work-media-scroll"><div class="work-media-inner">
            ${desktopDevice(p)}
            ${phoneDevice(p)}
          </div></div>
        </a>
        <div class="work-text">
          ${kindLabel(p)}
          <h3><a href="${caseUrl(p)}">${esc(p.name)}</a></h3>
          <p class="work-type">${esc(c.type)}</p>
          <p class="work-summary">${esc(c.summary)}</p>
          <p class="work-stack">${esc(p.stack.join(", "))}</p>
          <p class="work-links">
            <a class="text-link" href="${caseUrl(p)}">${t("work.case")}</a>
            <a class="text-link ext" href="${p.url}" target="_blank" rel="noreferrer">${t("work.live")}</a>
          </p>
        </div>
      </li>`;
  }).join("");
  addTilt(list);
  scrollIn();
}

// Each window turns toward you as it scrolls into view.
let triggers = [];
function scrollIn() {
  triggers.forEach((tr) => tr.kill());
  triggers = [];
  if (reduceMotion) return;
  list.querySelectorAll(".work-row").forEach((row, i) => {
    const el = row.querySelector(".work-media-scroll");
    const dir = i % 2 ? -1 : 1;
    const tween = gsap.fromTo(el,
      { rotateY: 22 * dir, rotateX: 8, z: -120 },
      { rotateY: 0, rotateX: 0, z: 0, ease: "none",
        scrollTrigger: { trigger: row, start: "top 95%", end: "top 35%", scrub: 0.6 } });
    triggers.push(tween.scrollTrigger);
  });
  ScrollTrigger.refresh();
}

onLang(renderWork);

// Timeline line draws as you read down it.
const line = document.querySelector("[data-timeline-line]");
if (line && !reduceMotion) {
  gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none",
    scrollTrigger: { trigger: "[data-timeline]", start: "top 70%", end: "bottom 60%", scrub: true } });
}

// Name: one orchestrated entrance, wide and light to narrow and heavy.
if (!reduceMotion) {
  gsap.fromTo(".hero-name span",
    { fontVariationSettings: '"wdth" 100, "wght" 250', opacity: 0, y: 30 },
    { fontVariationSettings: '"wdth" 75, "wght" 800', opacity: 1, y: 0, duration: 1.6, ease: "power4.out", stagger: 0.12, delay: 0.15 });
  gsap.from(".hero-lede, .hero-actions", { opacity: 0, y: 16, duration: 1, ease: "power3.out", delay: 0.9, stagger: 0.1 });
}

// Lab band background
const field = document.querySelector("[data-field]");
if (field) lakeField(field, { heat: 0.9 });

// 3D hero (loaded separately so the page shows before Three.js arrives)
const stage = document.querySelector("[data-stage]");
const readout = document.querySelector("[data-readout]");
const fallback = () => {
  document.documentElement.classList.add("no-webgl");
  document.querySelector("[data-fallback]").innerHTML = projects.map((p) => `<img src="/shots/${p.slug}-thumb.webp" alt="" />`).join("");
};
const canWebGL = (() => {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
})();
if (canWebGL) {
  import("./hero3d.js").then(({ initHero }) =>
    initHero({
      stage, readout, projects, lang: getLang,
      onOpen: (p) => { window.location.href = caseUrl(p); },
    }))
    .then((hero) => {
      if (!hero) return fallback();
      onLang(() => hero.setHint(t("hero.hint")));
    })
    .catch(fallback);
} else {
  fallback();
}
