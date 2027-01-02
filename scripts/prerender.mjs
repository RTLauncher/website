import {mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {render} from '../dist-ssr/entry-server.js';
import {SITE_URL, escapeHtml, loadGalleryImages} from './sync-gallery.mjs';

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

// Emit a dedicated static SEO page per gallery screenshot so Google Images displays
// "RTLauncher: <ImageName>" instead of the homepage title.
for (const img of loadGalleryImages()) {
  const outDir = path.join('dist', 'gallery', img.slug);
  mkdirSync(outDir, {recursive: true});
  const dims = img.width && img.height ? ` width="${img.width}" height="${img.height}"` : '';
  const ldJson = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      name: img.caption,
      caption: img.caption,
      description: `${img.caption} screenshot from RTLauncher, a Minecraft Rust launcher for Android.`,
      contentUrl: img.absUrl,
      url: img.pageUrl,
      encodingFormat: img.mime,
      ...(img.width && img.height ? {width: img.width, height: img.height} : {}),
      author: {
        '@type': 'Person',
        name: 'Ankit Mehta',
        alternateName: 'realstarexx',
        url: 'https://github.com/realstarexx',
      },
      isPartOf: {
        '@type': 'WebSite',
        name: 'RTLauncher',
        url: `${SITE_URL}/`,
      },
    },
    null,
    2
  ).replace(/<\//g, '<\\/');

  const pageHtml = `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#121212" />
    <title>${escapeHtml(img.caption)}</title>
    <meta name="description" content="${escapeHtml(`${img.caption} — screenshot from RTLauncher, a Minecraft Rust launcher for Android.`)}" />
    <meta name="application-name" content="RTLauncher" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${escapeHtml(img.pageUrl)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="48x48" href="/icon-48.png" />
    <meta property="og:site_name" content="RTLauncher" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${escapeHtml(img.pageUrl)}" />
    <meta property="og:title" content="${escapeHtml(img.caption)}" />
    <meta property="og:description" content="${escapeHtml(`${img.caption} — screenshot from RTLauncher, a Minecraft Rust launcher for Android.`)}" />
    <meta property="og:image" content="${escapeHtml(img.absUrl)}" />
    <meta property="og:image:type" content="${escapeHtml(img.mime)}" />
    ${img.width && img.height ? `<meta property="og:image:width" content="${img.width}" />\n    <meta property="og:image:height" content="${img.height}" />` : ''}
    <meta property="og:image:alt" content="${escapeHtml(img.caption)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(img.caption)}" />
    <meta name="twitter:image" content="${escapeHtml(img.absUrl)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(img.caption)}" />
    <script type="application/ld+json">${ldJson}</script>
    <style>
      body{margin:0;background:#111;color:#f1f1f1;font-family:system-ui,-apple-system,sans-serif;line-height:1.5}
      main{max-width:1040px;margin:0 auto;padding:24px 16px 48px}
      nav{display:flex;gap:16px;margin-bottom:20px;font-size:14px}
      a{color:#f0323e;text-decoration:none}
      a:hover{text-decoration:underline}
      h1{font-size:clamp(22px,4vw,30px);font-weight:500;margin:0 0 16px}
      figure{margin:0;background:#181818;border:1px solid #2a2a2a;border-radius:8px;overflow:hidden}
      img{display:block;width:100%;height:auto}
      figcaption{padding:12px 16px;color:#a3a3a3;font-size:14px}
    </style>
  </head>
  <body>
    <main>
      <nav aria-label="Breadcrumb">
        <a href="/">RTLauncher</a>
        <a href="/#gallery">Gallery</a>
      </nav>
      <h1>${escapeHtml(img.caption)}</h1>
      <figure>
        <img src="${escapeHtml(img.relUrl)}" alt="${escapeHtml(img.caption)}"${dims} />
        <figcaption>${escapeHtml(img.caption)} — RTLauncher is a Minecraft Rust launcher for Android.</figcaption>
      </figure>
    </main>
  </body>
</html>
`;
  writeFileSync(path.join(outDir, 'index.html'), pageHtml, 'utf8');
}

rmSync('dist-ssr', {recursive: true});
