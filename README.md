# Portfólio do Kaique Ronie

Site pessoal com Vite, Three.js e GSAP. Inglês por padrão, português com um toque (o idioma do navegador decide na primeira visita).

## Páginas

- `/`: topo 3D com os sites girando num anel, projetos em destaque, sobre, experiência, habilidades, faixa do Lab e contato
- `/work/`: todos os projetos, com filtro
- `/work/<projeto>/`: um estudo de caso por projeto (gerado por `scripts/pages.mjs`)
- `/lab/`: experimentos com WebGL (shader, texto em pontos, vidro)
- `404.html`

## Rodar

```bash
npm install
npm run dev      # http://localhost:5180
npm run build    # gera a pasta dist/
npm run preview  # serve a dist/ em http://localhost:5181
```

## Onde mudar as coisas

- Projetos (textos EN/PT, links, stack, cor): `src/data/projects.js`. Depois de mudar, `npm run dev` ou `npm run build` recria as páginas dos projetos.
- Textos da interface: `src/i18n.js`
- Estilos: `src/styles/main.css` (cores e fontes no topo do arquivo)
- Topo 3D: `src/hero3d.js`
- Capturas dos sites: `public/shots/` (`-desktop`, `-mobile`, `-tall` para a rolagem e `-thumb`)
- Fotos: `public/img/`. As versões atuais são ampliações provisórias; veja `fotos-para-ia/PROMPT.md`.
- Currículos: `public/resume/`

## Publicar

Publique a pasta `dist/` em qualquer hospedagem estática (Cloudflare Workers, Vercel, GitHub Pages).
