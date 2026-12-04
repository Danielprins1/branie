/**
 * SEO en GEO bij het bouwen van de site.
 * ------------------------------------------------------------------
 * De site is een React-app: zonder JavaScript is elke pagina leeg. Zoekmachines
 * en AI-crawlers lezen vaak alleen de ruwe HTML. Deze plugin maakt daarom bij
 * elke build voor elke pagina een eigen HTML-bestand met:
 *  - een eigen titel, omschrijving, canonical en Open Graph-gegevens
 *  - gestructureerde data (JSON-LD: organisatie, product, FAQ, artikelen)
 *  - de kerntekst van de pagina (verborgen zodra de app laadt)
 * en schrijft sitemap.xml en llms.txt. De teksten komen uit src/config/.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { faq } from '../src/config/faq.js';
import { pillars, pillarsPage } from '../src/config/pillars.js';
import { about } from '../src/config/about.js';
import { gift } from '../src/config/gift.js';
import { sales } from '../src/config/sales.js';
import { terms } from '../src/config/terms.js';
import { privacy } from '../src/config/privacy.js';
import { december, magazine, brand } from '../src/config/site.js';

const SITE = 'https://braniemagazine.nl';
const OG = `${SITE}/og/branie.jpg`;
const price = december.enabled ? '19.95' : '21.79';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (t) => String(t).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '');
const cut = (t, n = 155) => {
  const s = plain(t).replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const c = s.slice(0, n - 1);
  return `${c.slice(0, c.lastIndexOf(' '))}…`;
};

const seller = terms.seller;
const organization = {
  '@type': 'Organization',
  '@id': `${SITE}/#organisatie`,
  name: 'BRANIE Magazine',
  alternateName: 'BRANIE',
  url: `${SITE}/`,
  logo: `${SITE}/apple-touch-icon.png`,
  email: seller.email,
  description: 'BRANIE is een magazine over Amsterdam van 1950 tot nu, gemaakt door studenten van de Hogeschool van Amsterdam.',
  address: { '@type': 'PostalAddress', streetAddress: 'Rhijnspoorplein 1', postalCode: '1091 GC', addressLocality: 'Amsterdam', addressCountry: 'NL' },
  sameAs: (sales.contact?.socialLinks ?? []).map((s) => s.url),
};
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'BRANIE', inLanguage: 'nl-NL', publisher: { '@id': organization['@id'] } };
const product = {
  '@type': 'Product',
  '@id': `${SITE}/#magazine`,
  name: 'BRANIE, magazine over Amsterdam (editie 1)',
  description: plain(magazine.intro),
  image: [OG],
  brand: { '@type': 'Brand', name: 'BRANIE' },
  category: 'Magazine',
  inLanguage: 'nl',
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'Aantal pagina’s', value: '164' },
    { '@type': 'PropertyValue', name: 'Formaat', value: '24 × 30 cm' },
    { '@type': 'PropertyValue', name: 'Oplage', value: '750' },
    { '@type': 'PropertyValue', name: 'Verschijningsdatum', value: '2027-01-14' },
  ],
  offers: { '@type': 'Offer', url: `${SITE}/`, price, priceCurrency: 'EUR', availability: 'https://schema.org/PreOrder', itemCondition: 'https://schema.org/NewCondition', seller: { '@id': organization['@id'] } },
};
const crumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});

function buildPages() {
  const pages = [];
  const links = [['Het magazine', '/'], ['De pijlers', '/pijlers'], ['Over ons', '/over-ons'], ['Kadobon', '/cadeau'], ['Veelgestelde vragen', '/faq'], ['Adverteren', '/sales']];

  pages.push({
    path: '/',
    title: 'BRANIE: magazine over Amsterdam van 1950 tot nu',
    description: 'BRANIE is een magazine over Amsterdam van 1950 tot nu, gemaakt door jonge makers. 164 pagina’s, oplage 750. Pre-order nu, verschijnt 14 januari 2027.',
    h1: 'BRANIE: geen blad voor de mond',
    body: [
      plain(magazine.intro),
      plain(magazine.closing),
      'BRANIE is een bookazine van 164 pagina’s op 24 × 30 cm, met een oplage van 750 exemplaren. Het verschijnt eenmalig op 14 januari 2027, in print en in het Nederlands. Het wordt gemaakt door studenten van de Hogeschool van Amsterdam.',
      `Pre-order BRANIE via deze website. ${december.enabled ? `Tijdens de decemberkorting kost een exemplaar ${december.price} inclusief 9% btw. ` : ''}Verzenden binnen Nederland met PostNL kost €4,63. In de winkel kost BRANIE €24,99.`,
    ],
    list: pillars.map((p) => [p.title, `/pijlers/${p.slug}`, p.subtitle]),
    links,
    jsonld: [organization, website, product],
  });

  pages.push({
    path: '/pijlers',
    title: 'De vijf pijlers van BRANIE: verhalen over Amsterdam',
    description: cut(`De verhalen in BRANIE rusten op vijf pijlers: ${pillars.map((p) => p.title).join(', ')}.`),
    h1: pillarsPage.title,
    body: ['BRANIE vertelt het Amsterdam van vroeger en nu in vijf pijlers. Lees een introductie en een eerste stuk van elk verhaal. Het hele verhaal staat in het magazine.'],
    list: pillars.map((p) => [p.title, `/pijlers/${p.slug}`, p.subtitle]),
    links,
    crumbs: [['BRANIE', '/'], ['De pijlers', '/pijlers']],
    jsonld: [crumbs([['BRANIE', '/'], ['De pijlers', '/pijlers']])],
  });

  for (const p of pillars) {
    pages.push({
      path: `/pijlers/${p.slug}`,
      title: `${p.title} | BRANIE`,
      description: cut(`${p.subtitle} ${p.intro?.[0] ?? ''}`),
      h1: p.title,
      body: [p.subtitle, ...(p.intro ?? [])],
      list: (p.articles ?? []).map((a) => [a.title, `/pijlers/${p.slug}/${a.slug}`, a.category]),
      links,
      jsonld: [crumbs([['BRANIE', '/'], ['De pijlers', '/pijlers'], [p.title, `/pijlers/${p.slug}`]])],
    });
    for (const a of p.articles ?? []) {
      pages.push({
        path: `/pijlers/${p.slug}/${a.slug}`,
        title: `${a.title} | BRANIE`,
        description: cut(a.intro?.[0] ?? p.subtitle),
        h1: a.title,
        body: a.intro ?? [],
        links,
        jsonld: [
          { '@type': 'Article', headline: a.title, ...(a.author ? { author: { '@type': 'Person', name: a.author } } : {}), articleSection: p.title, image: [OG], inLanguage: 'nl', publisher: { '@id': organization['@id'] }, mainEntityOfPage: `${SITE}/pijlers/${p.slug}/${a.slug}` },
          crumbs([['BRANIE', '/'], ['De pijlers', '/pijlers'], [p.title, `/pijlers/${p.slug}`], [a.title, `/pijlers/${p.slug}/${a.slug}`]]),
        ],
      });
    }
  }

  pages.push({
    path: '/over-ons',
    title: 'Over ons: de makers achter BRANIE',
    description: cut(about.magazine?.lead ?? 'De makers achter BRANIE, het magazine over Amsterdam van 1950 tot nu.'),
    h1: about.title ?? 'De koppen achter BRANIE',
    body: [...(about.magazine?.body ?? [])].map(plain),
    links,
    jsonld: [{ '@type': 'AboutPage', url: `${SITE}/over-ons`, name: 'Over BRANIE', about: { '@id': organization['@id'] } }, crumbs([['BRANIE', '/'], ['Over ons', '/over-ons']])],
  });

  const qa = faq.groups.flatMap((g) => g.items);
  pages.push({
    path: '/faq',
    title: 'Veelgestelde vragen over BRANIE',
    description: cut(faq.intro),
    h1: faq.title,
    body: [faq.intro],
    qa,
    links,
    jsonld: [
      { '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) },
      crumbs([['BRANIE', '/'], ['Veelgestelde vragen', '/faq']]),
    ],
  });

  pages.push({
    path: '/cadeau',
    title: gift.seo.title,
    description: gift.seo.description,
    h1: gift.buy.heading,
    og: `${SITE}/og/cadeaubon.jpg`,
    body: [gift.buy.text?.[0] ?? gift.buy.text, 'Een BRANIE-kadobon is goed voor één magazine over Amsterdam. Je ontvangt de bon per e-mail als pdf met een unieke code. De ontvanger verzilvert hem op deze pagina en krijgt BRANIE na verschijning op 14 januari 2027 thuisgestuurd.'].flat().filter(Boolean),
    links,
    jsonld: [
      { '@type': 'Product', name: 'BRANIE-kadobon', description: gift.seo.description, image: [`${SITE}/og/cadeaubon.jpg`], brand: { '@type': 'Brand', name: 'BRANIE' }, offers: { '@type': 'Offer', url: `${SITE}/cadeau`, price: '24.95', priceCurrency: 'EUR', availability: 'https://schema.org/InStock', seller: { '@id': organization['@id'] } } },
      crumbs([['BRANIE', '/'], ['Kadobon', '/cadeau']]),
    ],
  });

  pages.push({
    path: '/sales',
    title: 'Adverteren in BRANIE: saleskit en pakketten',
    description: 'Adverteer in BRANIE, het magazine over Amsterdam. Bekijk de advertentiepakketten, prijzen en mogelijkheden in print en op social media.',
    h1: 'Adverteren in BRANIE',
    body: [sales.intro, 'Download de saleskit voor alle prijzen, formaten en data, of mail naar sales@braniemagazine.nl.'],
    links,
    jsonld: [crumbs([['BRANIE', '/'], ['Adverteren', '/sales']])],
  });

  pages.push({ path: '/voorwaarden', title: `${terms.title} | BRANIE`, description: cut(terms.intro), h1: terms.title, body: [terms.intro], links, jsonld: [] });
  pages.push({ path: '/privacy', title: `${privacy.title} | BRANIE`, description: cut(privacy.intro), h1: privacy.title, body: [privacy.intro], links, jsonld: [] });
  return pages;
}

function headFor(p) {
  const url = p.path === '/' ? `${SITE}/` : `${SITE}${p.path}`;
  const img = p.og ?? OG;
  const t = esc(p.title);
  const d = esc(p.description);
  const ld = p.jsonld?.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': p.jsonld }).replace(/</g, '\\u003c')}</script>` : '';
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${p.path.split('/').length > 3 ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="BRANIE" />`,
    `<meta property="og:locale" content="nl_NL" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    ld,
  ].filter(Boolean).join('\n    ');
}

function fallbackFor(p) {
  const hide = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
  const parts = [`<h1>${esc(p.h1)}</h1>`];
  (p.body ?? []).forEach((t) => parts.push(`<p>${esc(plain(t))}</p>`));
  if (p.list?.length) parts.push(`<ul>${p.list.map(([name, href, note]) => `<li><a href="${href}">${esc(name)}</a>${note ? `: ${esc(plain(note))}` : ''}</li>`).join('')}</ul>`);
  if (p.qa?.length) p.qa.forEach(([q, a]) => parts.push(`<h2>${esc(q)}</h2><p>${esc(plain(a))}</p>`));
  parts.push(`<nav>${p.links.map(([name, href]) => `<a href="${href}">${esc(name)}</a>`).join(' ')}</nav>`);
  return `<div id="seo-fallback" style="${hide}">${parts.join('')}</div>`;
}

function llmsTxt(pages) {
  const intro = [
    '# BRANIE',
    '',
    '> BRANIE is een magazine (bookazine) over Amsterdam van 1950 tot nu, gemaakt door jonge makers van de Hogeschool van Amsterdam. Het verschijnt eenmalig op 14 januari 2027, in print en in het Nederlands.',
    '',
    '## Feiten',
    '- Aantal pagina’s: 164, formaat 24 × 30 cm, oplage 750 exemplaren',
    '- Onderwerpen: de (on)bekende Amsterdammer, plekken en buurten, wonen en architectuur, eten en drinken, vervoer, taal en identiteit, cultuur',
    `- Pre-order: ${december.enabled ? `decemberkorting, ${december.price} inclusief 9% btw` : '€21,79 inclusief 9% btw'}; verzending in Nederland via PostNL €4,63. Winkelprijs €24,99.`,
    '- Kadobon: €24,95, digitaal per e-mail, goed voor één magazine',
    `- Contact: ${seller.email}, ${seller.address}`,
    '',
    '## Pagina’s',
  ];
  const lines = pages.filter((p) => !['/voorwaarden', '/privacy'].includes(p.path)).filter((p) => p.path.split('/').length <= 3).map((p) => `- [${p.title}](${SITE}${p.path === '/' ? '/' : p.path}): ${p.description}`);
  return [...intro, ...lines, '', `- [Algemene voorwaarden](${SITE}/voorwaarden)`, `- [Privacyverklaring](${SITE}/privacy)`, ''].join('\n');
}

export default function seoPlugin() {
  return {
    name: 'branie-seo',
    apply: 'build',
    writeBundle(options) {
      const dir = options.dir ?? 'dist';
      const template = readFileSync(join(dir, 'index.html'), 'utf8');
      const pages = buildPages();
      for (const p of pages) {
        let html = template
          .replace(/<title>[\s\S]*?<\/title>/, '')
          .replace(/<meta name="description"[^>]*>\s*/, '')
          .replace('</head>', `    ${headFor(p)}\n  </head>`)
          .replace('<div id="root"></div>', `<div id="root">${fallbackFor(p)}</div>`);
        const file = p.path === '/' ? join(dir, 'index.html') : join(dir, p.path, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      }
      const today = new Date().toISOString().slice(0, 10);
      const entries = pages
        .filter((p) => !['/voorwaarden', '/privacy'].includes(p.path))
        .map((p) => `  <url><loc>${SITE}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod></url>`);
      writeFileSync(join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`);
      writeFileSync(join(dir, 'llms.txt'), llmsTxt(pages));
    },
  };
}
