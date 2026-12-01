import { onLang, t, reduceMotion, gsap } from "./main.js";
import { projects, bySlug } from "./data/projects.js";
import { esc, caseUrl, desktopDevice, phoneDevice, kindLabel } from "./render.js";

const slug = document.body.dataset.slug;
const p = bySlug[slug];
const main = document.querySelector("[data-case]");
const next = projects[(projects.indexOf(p) + 1) % projects.length];

function render(lang) {
  const c = p[lang];
  document.title = `${p.name} — Kaique Ronie`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", c.summary);
  main.innerHTML = `
    <section class="page-top">
      <div class="wrap">
        <a class="case-back" href="/work/">${t("case.back")}</a>
        <div class="case-head">
          <div>
            ${kindLabel(p)}
            <h1 class="page-title">${esc(p.name)}</h1>
            <p class="case-type">${esc(c.type)}</p>
          </div>
          <div>
            <p class="case-summary">${esc(c.summary)}</p>
            <a class="btn btn-primary ext" href="${p.url}" target="_blank" rel="noreferrer">${t("case.visit")}</a>
          </div>
        </div>
        <dl class="case-meta">
          <div><dt>${t("case.type")}</dt><dd>${t(`kind.${p.kind}`)}</dd></div>
          <div><dt>${t("case.role")}</dt><dd>${t("case.roleText")}</dd></div>
          <div><dt>${t("case.stack")}</dt><dd>${esc(p.stack.join(", "))}</dd></div>
          <div><dt>${t("case.status")}</dt><dd>${t("case.statusLive")}</dd></div>
        </dl>
        <div class="case-hero-shot">${desktopDevice(p, { tall: false })}</div>
      </div>
    </section>

    <section class="section">
      <div class="wrap case-body">
        <div>
          <h2>${t("case.context")}</h2>
          <p class="context">${esc(c.context)}</p>
          ${p.kind === "concept" ? `<p class="case-note">${t("case.conceptNote")}</p>` : ""}
        </div>
        <div>
          <h2>${t("case.built")}</h2>
          <ul class="built-list">${c.built.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        </div>
      </div>
    </section>

    <div class="gold-rule" aria-hidden="true"></div>
    <section class="section case-hard">
      <div class="wrap">
        <h2>${t("case.hard")}</h2>
        <p>${esc(c.hard)}</p>
      </div>
    </section>
    <div class="gold-rule" aria-hidden="true"></div>

    <section class="section case-pages">
      <div class="wrap">
        <h2>${t("case.pages")}</h2>
        <p class="muted">${t("case.scroll")}</p>
        <div class="case-pages-grid">
          <div class="scroll-window">${desktopDevice(p, { name: false })}</div>
          ${phoneDevice(p)}
        </div>
      </div>
    </section>

    <div class="wrap">
      <a class="case-next" href="${caseUrl(next)}">
        <span><small>${t("case.next")}</small><strong>${esc(next.name)}</strong></span>
        <img src="/shots/${next.slug}-thumb.webp" alt="" loading="lazy" width="720" height="450" />
      </a>
    </div>`;

  // The scrolling window gets a real label, since it can be scrolled with the keyboard.
  const screen = main.querySelector(".scroll-window .screen");
  screen.tabIndex = 0;
  screen.setAttribute("data-lenis-prevent", "");
  screen.setAttribute("role", "region");
  screen.setAttribute("aria-label", `${p.name}: ${t("case.scroll")}`);
  main.querySelector(".scroll-window img").alt = `${p.name}, full page`;
  main.querySelector(".case-hero-shot img").alt = `${p.name}, home page`;
}

onLang(render);

if (!reduceMotion) {
  gsap.from(".case-head .page-title", { fontVariationSettings: '"wdth" 100, "wght" 300', opacity: 0, y: 24, duration: 1.2, ease: "power4.out" });
}
