const fs = require('fs');
const path = require('path');
const { siteUrl, siteConfig, menuItems } = require('../config');
const { escapeHtml } = require('./publications');

function metadata(title, activeMenu, options) {
  const language = activeMenu === 'ukr' ? 'uk' : 'en';
  const menu = menuItems.find(item => item.id === activeMenu);
  const url = new URL(options.path || menu.path, siteUrl).href;
  const alternate = options.alternate || (!options.path && menu.lang && (language === 'en' ? '/ua/' : '/'));
  const image = new URL(options.image || '/img/favicon.png', siteUrl).href;
  const pageTitle = escapeHtml(title.endsWith(' - ' + siteConfig.title) ? title : title + ' - ' + siteConfig.title);
  const description = options.description || siteConfig.descriptions[activeMenu] || siteConfig.descriptions.default;
  const post = options.article;
  const schema = post && {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.headline,
    description,
    datePublished: post.published || post.date.slice(0, 10),
    author: { '@type': 'Person', name: 'Dan Voronov' },
    inLanguage: language,
    mainEntityOfPage: url,
    url,
    image,
    keywords: [...post.tags]
  };
  return `<title>${pageTitle}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${url}">
    ${alternate ? `<link rel="alternate" hreflang="${language}" href="${url}">
    <link rel="alternate" hreflang="${language === 'en' ? 'uk' : 'en'}" href="${new URL(alternate, siteUrl).href}">` : ''}
    <meta property="og:type" content="${post ? 'article' : 'website'}">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${pageTitle}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:image" content="${image}">
    ${options.image ? `<meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${pageTitle}">
    <meta name="twitter:image:alt" content="${pageTitle}">` : ''}
    <meta name="twitter:card" content="${options.image ? 'summary_large_image' : 'summary'}">
    <meta name="twitter:url" content="${url}">
    <meta name="twitter:title" content="${pageTitle}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${image}">
    ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>` : ''}`;
}

function writeSitemap(publicDir) {
  const urls = fs.readdirSync(publicDir, { recursive: true })
    .filter(file => path.basename(file) === 'index.html')
    .sort().map(file => {
      const route = file.split(path.sep).join('/').slice(0, -'index.html'.length);
      return `  <url><loc>${escapeHtml(new URL(route, siteUrl).href)}</loc></url>`;
    });
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`);
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
}

module.exports = { metadata, writeSitemap };
