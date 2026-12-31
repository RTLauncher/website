import {readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {render} from '../dist-ssr/entry-server.js';

let html = readFileSync('dist/index.html', 'utf8');

// Inline the small stylesheet so it no longer blocks rendering
html = html.replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/, (_, file) => {
  const css = readFileSync(`dist/${file}`, 'utf8');
  rmSync(`dist/${file}`);
  return `<style>${css}</style>`;
});

// Preload the body font (used by the LCP paragraph)
const font = readdirSync('dist/assets').find((f) => /^roboto-latin-400-normal.*\.woff2$/.test(f));
html = html.replace('</head>', () => `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin></head>`);

// Prerender the home screen; other hash routes start empty to avoid a flash of Home
const guard = `<script>if(!['','#home','#about','#stuff'].includes(location.hash.toLowerCase()))document.getElementById('root').textContent=''</script>`;
html = html.replace('<div id="root"></div>', () => `<div id="root">${render()}</div>${guard}`);

writeFileSync('dist/index.html', html);
rmSync('dist-ssr', {recursive: true});
