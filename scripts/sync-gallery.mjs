import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

export const SITE_URL = 'https://starexx.live';
export const GALLERY_DIR = path.resolve('public/images/gallary');
const GALLERY_PUBLIC = '/images/gallary';
const INDEX_PATH = path.resolve('index.html');
const SITEMAP_PATH = path.resolve('public/sitemap.xml');

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export const formatTitle = (filename) =>
  filename
    .replace(/\.[^.]+$/, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const formatSlug = (filename) =>
  filename
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'image';

export const escapeXml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function readImageSize(buf) {
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'GIF') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      return {
        width: 1 + buf.readUIntLE(24, 3),
        height: 1 + buf.readUIntLE(27, 3),
      };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      i += 2;
      if (marker === 0xd8 || marker === 0xd9) continue;
      if (marker >= 0xc0 && marker <= 0xc3) {
        return { height: buf.readUInt16BE(i + 3), width: buf.readUInt16BE(i + 5) };
      }
      const len = buf.readUInt16BE(i);
      if (len < 2) break;
      i += len;
    }
  }
  return null;
}

export function loadGalleryImages() {
  const files = fs.existsSync(GALLERY_DIR)
    ? fs
        .readdirSync(GALLERY_DIR, { withFileTypes: true })
        .filter((d) => d.isFile() && Object.hasOwn(MIME_BY_EXT, path.extname(d.name).toLowerCase()))
        .map((d) => d.name)
        .sort((a, b) => a.localeCompare(b))
    : [];

  return files.map((name) => {
    const ext = path.extname(name).toLowerCase();
    const fullPath = path.join(GALLERY_DIR, name);
    const size = readImageSize(fs.readFileSync(fullPath));
    const encoded = encodeURIComponent(name);
    const title = formatTitle(name);
    const caption = `RTLauncher: ${title}`;
    const slug = formatSlug(name);
    return {
      name,
      title,
      caption,
      slug,
      pagePath: `/gallery/${slug}/`,
      pageUrl: `${SITE_URL}/gallery/${slug}/`,
      relUrl: `${GALLERY_PUBLIC}/${encoded}`,
      absUrl: `${SITE_URL}${GALLERY_PUBLIC}/${encoded}`,
      mime: MIME_BY_EXT[ext],
      width: size?.width ?? null,
      height: size?.height ?? null,
    };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const images = loadGalleryImages();
  const today = new Date().toISOString().slice(0, 10);

  // 1. Update public/sitemap.xml with homepage + dedicated gallery image pages so
  //    search engines associate each screenshot with its own "RTLauncher: <ImageName>" title.
  const galleryUrlEntries = images
    .map(
      (img) => `  <url>
    <loc>${escapeXml(img.pageUrl)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
    <image:image>
      <image:loc>${escapeXml(img.absUrl)}</image:loc>
      <image:title>${escapeXml(img.caption)}</image:title>
    </image:image>
  </url>`
    )
    .join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
${galleryUrlEntries}
</urlset>
`;
  fs.writeFileSync(SITEMAP_PATH, sitemap, 'utf8');

  // 2. Update index.html JSON-LD ImageGallery, SoftwareSourceCode.image, WebPage.dateModified, and <noscript> gallery
  let html = fs.readFileSync(INDEX_PATH, 'utf8');
  const ldMatch = html.match(/(<script type="application\/ld\+json">\s*)([\s\S]*?)(\s*<\/script>)/);
  if (ldMatch) {
    const ld = JSON.parse(ldMatch[2]);
    if (Array.isArray(ld['@graph'])) {
      for (const node of ld['@graph']) {
        if (node['@type'] === 'ImageGallery') {
          node.associatedMedia = images.map((img) => {
            const obj = {
              '@type': 'ImageObject',
              name: img.caption,
              caption: img.caption,
              contentUrl: img.absUrl,
              url: img.pageUrl,
              encodingFormat: img.mime,
              author: { '@id': `${SITE_URL}/#creator` },
              isPartOf: { '@id': `${SITE_URL}/#webpage` },
            };
            if (img.width && img.height) {
              obj.width = img.width;
              obj.height = img.height;
            }
            return obj;
          });
        } else if (node['@type'] === 'SoftwareSourceCode') {
          node.image = images.map((img) => img.absUrl);
        } else if (node['@type'] === 'WebPage') {
          node.dateModified = today;
        }
      }
    }
    const serialized = JSON.stringify(ld, null, 2).replace(/<\//g, '<\\/');
    html = html.replace(ldMatch[0], `${ldMatch[1]}${serialized}${ldMatch[3]}`);
  }

  const noscriptGallery = images
    .map((img) => {
      const dims = img.width && img.height ? ` width="${img.width}" height="${img.height}"` : '';
      return `          <figure>
            <a href="${escapeHtml(img.pagePath)}"><img src="${escapeHtml(img.relUrl)}" alt="${escapeHtml(img.caption)}"${dims} /></a>
            <figcaption><a href="${escapeHtml(img.pagePath)}">${escapeHtml(img.caption)}</a></figcaption>
          </figure>`;
    })
    .join('\n');

  html = html.replace(
    /(<section id="gallery">\s*<h2>Gallery<\/h2>\n)[\s\S]*?(\n\s*<\/section>)/,
    `$1${noscriptGallery}$2`
  );

  fs.writeFileSync(INDEX_PATH, html, 'utf8');
  console.log(`sync-gallery: synced ${images.length} image(s) into sitemap.xml and index.html (date ${today})`);
}
