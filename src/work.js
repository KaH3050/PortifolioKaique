import { onLang, reduceMotion, gsap } from "./main.js";
import { projects } from "./data/projects.js";
import { esc, caseUrl, desktopDevice, kindLabel, addTilt } from "./render.js";

const grid = document.querySelector("[data-work-grid]");
let filter = "all";

function render(lang) {
  grid.innerHTML = projects.map((p) => `
    <li class="work-card" data-group="${p.group}" style="--accent: ${p.accent}">
      <a class="work-media" href="${caseUrl(p)}" tabindex="-1" aria-hidden="true">
        <div class="work-media-inner">${desktopDevice(p)}</div>
      </a>
      <h2><a href="${caseUrl(p)}">${esc(p.name)}</a></h2>
      <p class="work-type">${esc(p[lang].type)}</p>
      ${kindLabel(p)}
    </li>`).join("");
  addTilt(grid);
  applyFilter(false);
}

function applyFilter(animate = true) {
  const cards = [...grid.children];
  cards.forEach((card) => {
    card.hidden = !(filter === "all" || card.dataset.group === filter);
  });
  if (animate && !reduceMotion) {
    gsap.fromTo(cards.filter((c) => !c.hidden), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" });
  }
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    applyFilter();
  });
});

onLang(render);
