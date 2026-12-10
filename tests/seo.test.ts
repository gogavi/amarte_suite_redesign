import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  redirects: { source: string; destination: string; permanent: boolean }[];
  rewrites: { source: string; destination: string }[];
};
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

/**
 * Primer destino de Vercel para una ruta (las reglas se evalúan en orden).
 * Imita path-to-regexp de Vercel: :p(regex) con grupos (?:…) anidados, /:p* y :p.
 * Vercel NO agrega la barra final opcional: cada regla debe aceptarla en su patrón.
 */
function aRegex(source: string): RegExp {
  let out = '';
  for (let i = 0; i < source.length; ) {
    if (source[i] === ':') {
      let j = i + 1;
      while (/\w/.test(source[j] ?? '')) j++;
      if (source[j] === '(') {
        let depth = 0, k = j;
        for (; k < source.length; k++) {
          if (source[k] === '(') depth++;
          else if (source[k] === ')' && --depth === 0) break;
        }
        out += '(' + source.slice(j + 1, k) + ')';
        i = k + 1;
      } else if (source[j] === '*') { out = out.replace(/\/$/, '') + '(?:/[^/]+)*'; i = j + 1; }
      else { out += '[^/]+'; i = j; }
    } else { out += source[i] === '.' ? '\\.' : source[i]; i++; }
  }
  return new RegExp('^' + out + '$');
}

function destino(path: string): string | null {
  for (const r of vercel.redirects) if (aRegex(r.source).test(path)) return r.destination;
  return null;
}

test('la home tiene descripción, canonical, Open Graph y datos del hotel sin estrellas', () => {
  assert.match(html, /<meta name="description" content="[^"]{80,160}" \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.amartesuite\.com\/" \/>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/www\.amartesuite\.com\/og\.jpg" \/>/);
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? '{}');
  assert.equal(ld['@type'], 'LodgingBusiness');
  assert.equal(ld.aggregateRating, undefined);
});

test('robots.txt y sitemap.xml apuntan al dominio con www', () => {
  assert.match(robots, /Sitemap: https:\/\/www\.amartesuite\.com\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/www\.amartesuite\.com\/<\/loc>/);
});

test('las páginas viejas de WordPress redirigen (301) a su nuevo lugar', () => {
  assert.ok(vercel.redirects.every((r) => r.permanent));
  const casos: [string, string][] = [
    ['/habitacion/suite-deluxe-diamante/', 'https://tematica.amartesuite.com/'],
    ['/habitacion/gotica/', 'https://tematica.amartesuite.com/'],
    ['/habitacion/arabe/', 'https://tematica.amartesuite.com/'],
    ['/habitacion/suite-gold/', 'https://deluxe.amartesuite.com/'],
    ['/habitacion/suite-jacuzzi/', 'https://suitejacuzzi.amartesuite.com/'],
    ['/habitacion/suite-gamer/', 'https://suitegamer.amartesuite.com/'],
    ['/habitacion/suite-cabana/', 'https://reservas.amartesuite.com/'],
    ['/habitacion/suite-cabana', 'https://reservas.amartesuite.com/'],
    ['/tienda', 'https://hotelamartesuite.store/'],
    ['/contacto/', '/#contacto'],
    ['/suites/', '/#suites-section'],
    ['/blog', '/'],
    ['/category/noticias/', '/'],
    ['/formulario_reservas/', 'https://reservas.amartesuite.com/'],
    ['/formulario-reservas-amarte-suite/', 'https://reservas.amartesuite.com/'],
    ['/plan_humedo/', '/#planes'],
    ['/tienda/', 'https://hotelamartesuite.store/'],
    ['/producto/kit-romantico/', 'https://hotelamartesuite.store/'],
    ['/amartips-blog/', '/'],
    ['/sitemap_index.xml', '/sitemap.xml'],
  ];
  for (const [desde, hacia] of casos) assert.equal(destino(desde), hacia, desde);
});

test('no se redirigen la home, /gracias, los archivos del sitio ni el sitemap nuevo', () => {
  for (const p of ['/', '/gracias', '/gracias/', '/assets/index.css', '/media/planeta-687.avif', '/sitemap.xml', '/robots.txt', '/og.jpg']) {
    assert.equal(destino(p), null, p);
  }
  assert.ok(vercel.rewrites.some((r) => r.source === '/gracias'));
});
