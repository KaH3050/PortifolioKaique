// Header and footer shared by every page (inserted at build time by vite.config.js).

export const header = `
<a class="skip-link" href="#main" data-i18n="skip">Skip to content</a>
<header class="site-header" data-header>
  <a class="brand" href="/" data-i18n-aria-label="brand.label" aria-label="Kaique Ronie, home">
    <img class="brand-mark" src="/brand/logo-k-96.webp" width="40" height="40" alt="" />
    <span>Kaique Ronie</span>
  </a>
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-button>
    <span class="visually-hidden" data-i18n="menu.open">Open menu</span>
    <span class="menu-lines" aria-hidden="true"><i></i><i></i></span>
  </button>
  <nav class="site-nav" id="site-nav" data-i18n-aria-label="nav.label" aria-label="Main">
    <a href="/work/" data-nav="work" data-i18n="nav.work">Work</a>
    <a href="/#about" data-nav="about" data-i18n="nav.about">About</a>
    <a href="/lab/" data-nav="lab" data-i18n="nav.lab">Lab</a>
    <a href="/#contact" data-nav="contact" data-i18n="nav.contact">Contact</a>
    <button class="lang-toggle" type="button" data-lang-toggle aria-label="Mudar para português">
      <span data-lang="en">EN</span><span data-lang="pt">PT</span>
    </button>
  </nav>
</header>
`;

export const footer = `
<footer class="site-footer">
  <p>© <span data-year>2026</span> Kaique Ronie Satil da Silva</p>
  <p data-i18n="footer.built">Designed and built by me with Vite and Three.js.</p>
  <a href="#main" class="footer-top" data-i18n="footer.top">Back to top</a>
</footer>
`;
