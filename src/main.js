// Shared behavior for every page: language, menu, smooth scroll and contact links.
import "./styles/main.css";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ui } from "./i18n.js";

gsap.registerPlugin(ScrollTrigger);

export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EMAIL = "Kaiqueronie3050@gmail.com";

const STORAGE_KEY = "kaique-portfolio-language";
const listeners = new Set();
let lang = "en";
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "pt" || saved === "en") lang = saved;
  else if (navigator.language?.toLowerCase().startsWith("pt")) lang = "pt";
} catch { /* storage blocked: keep the default */ }

export const getLang = () => lang;
export const t = (key) => ui[lang][key] ?? ui.en[key] ?? key;
export const onLang = (fn) => { listeners.add(fn); fn(lang); };

function applyLanguage() {
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel)));
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => el.setAttribute("alt", t(el.dataset.i18nAlt)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder)));
  const titleKey = document.body.dataset.titleKey;
  if (titleKey) document.title = t(titleKey);
  const descKey = document.body.dataset.descKey;
  if (descKey) document.querySelector('meta[name="description"]')?.setAttribute("content", t(descKey));

  const toggle = document.querySelector("[data-lang-toggle]");
  if (toggle) {
    toggle.setAttribute("aria-label", t("lang.switch"));
    toggle.querySelectorAll("[data-lang]").forEach((s) => s.classList.toggle("is-active", s.dataset.lang === lang));
  }

  const mail = new URLSearchParams({ view: "cm", fs: "1", to: EMAIL, su: t("contact.subject"), body: t("contact.body") });
  document.querySelectorAll("[data-email]").forEach((a) => {
    a.href = `https://mail.google.com/mail/?${mail}`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
  document.querySelectorAll("[data-resume]").forEach((a) => {
    a.href = lang === "pt" ? "/resume/kaique-curriculo-pt.pdf" : "/resume/kaique-resume-en.pdf";
    a.download = lang === "pt" ? "Kaique-Ronie-Curriculo.pdf" : "Kaique-Ronie-Resume.pdf";
  });
  setMenuLabel();
  listeners.forEach((fn) => fn(lang));
}

document.querySelector("[data-lang-toggle]")?.addEventListener("click", () => {
  lang = lang === "en" ? "pt" : "en";
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
  applyLanguage();
});

// Mobile menu
const menuButton = document.querySelector("[data-menu-button]");
const nav = document.querySelector("#site-nav");
function setMenuLabel() {
  if (!menuButton) return;
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.querySelector(".visually-hidden").textContent = t(open ? "menu.close" : "menu.open");
}
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
  setMenuLabel();
  if (open) lenis?.stop(); else lenis?.start();
}
menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760 && menuButton?.getAttribute("aria-expanded") === "true") setMenu(false);
});

// Current page in the nav
const section = document.body.dataset.section;
if (section) document.querySelector(`[data-nav="${section}"]`)?.setAttribute("aria-current", "page");

// Header turns solid once the page scrolls
const headerEl = document.querySelector("[data-header]");
const updateHeader = () => headerEl?.classList.toggle("is-scrolled", window.scrollY > 24);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

// Smooth scroll (off for reduced motion and touch, where native scrolling feels better)
export let lenis = null;
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (!reduceMotion && finePointer) {
  lenis = new Lenis({ lerp: 0.11, anchors: { offset: -72 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

applyLanguage();

export { gsap, ScrollTrigger };
