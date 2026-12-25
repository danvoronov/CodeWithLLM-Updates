const mdToHtml = require('./md2html');
const headlines = require('./headlines');

const tagThreshold = 5;
const tagPattern = /<span class="post-tag">#([^<]+)<\/span>/g;

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function plainText(html, omitUrls = false) {
  const text = html.replace(/<br\s*\/?>|<\/(?:p|li|h[1-6]|td|th)>/gi, ' ').replace(/<[^>]+>/g, '');
  return (omitUrls ? text.replace(/https?:\/\/\S+/gi, '') : text)
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

function textOf(html) {
  return plainText(html.replace(tagPattern, ''), true);
}

function shorten(text, limit) {
  if (text.length <= limit) return text;
  const end = text.lastIndexOf(' ', limit);
  return text.slice(0, end > limit / 2 ? end : limit - 1).replace(/[\s,;:–—-]+$/, '') + '…';
}

function summarize(post, language) {
  const html = post.html.replace(/<pre>[\s\S]*?<\/pre>/g, '');
  const lines = html.split(/<br\s*\/?>|<\/(?:p|li|h[1-6])>|\n/i)
    .map(textOf).filter(line => /\p{L}{2}/u.test(line));
  const first = lines[0] || (language === 'uk' ? 'Інструменти ШІ для програмування' : 'AI coding tools');
  const sentence = first.split(/(?<=[.!?])\s+/)[0];
  const editorial = (headlines[post.path] || headlines[post.alternate])?.[language];
  const sections = [...html.matchAll(/<p><strong>([^<]+)<\/strong>(?=<br>|<\/p>)/g)]
    .map(match => textOf(match[1])).filter(line => line && line.length < 65);
  const digest = [];
  if (sections[0] === first || first.length > 100 || /^(New Models|Нові моделі)$/i.test(first)) {
    for (const section of sections) {
      if (digest.length === 3 || [...digest, section].join(' · ').length > 98) break;
      digest.push(section);
    }
  }
  const headline = editorial || (digest.length > 1 ? digest.join(' · ') :
    shorten(first.length <= 100 || sentence.length < 15 ? first : sentence, 100));
  const body = lines.slice(1).join(' ');
  post.headline = headline;
  const summary = (first === headline || editorial) && body.length >= 60 ? body : lines.join(' ');
  post.description = shorten(summary.length < 20 && editorial ? editorial : summary || headline, 165);
  post.terms = new Set((headline + ' ' + post.description).match(/\b[A-Z][a-zA-Z0-9-]{2,}\b/g)
    ?.filter(word => !/^(The|This|How|What|Why|You|For|New|Can|From|And|With|They|When|Now|But|That|There|Here|After|One|Also|Just|More|Some|All|LLM|API)$/.test(word)));
}

function setPaths(posts, language) {
  const prefix = language === 'uk' ? '/ua/' : '/';
  const paths = new Set();
  posts.forEach((post, i) => {
    post.previous = posts[i + 1];
    post.next = posts[i - 1];
    // The oldest entry in each minute historically owned the unsuffixed URL.
    const minute = post.date.slice(0, 16);
    post.suffix = post.previous?.date.startsWith(minute) ? '-' + post.date.slice(17) : '';
    post.slug = Number(minute.slice(8, 10)) + '_' + minute.slice(11).replace(':', '-') + post.suffix;
    post.archive = prefix + minute.slice(0, 7) + '/';
    post.path = post.archive + post.slug + '/';
    if (paths.has(post.path)) throw new Error('Duplicate post URL ' + post.path);
    paths.add(post.path);
  });
}

function preparePosts(posts, language) {
  const prefix = language === 'uk' ? '/ua/' : '/';
  const tags = new Map();
  const titles = new Set();
  posts.forEach(post => {
    post.html = mdToHtml(post.rawContent, true);
    summarize(post, language);
    if (titles.has(post.headline)) post.headline += ' · ' + post.date.slice(0, 10);
    titles.add(post.headline);
    post.tags = new Set();
    for (const [, label] of post.html.matchAll(tagPattern)) {
      const key = label.toLowerCase();
      if (post.tags.has(key)) continue;
      post.tags.add(key);
      if (!tags.has(key)) tags.set(key, { label, posts: [] });
      tags.get(key).posts.push(post);
    }
  });
  for (const [key, tag] of tags) {
    if (tag.posts.length >= tagThreshold) tag.path = prefix + 'tags/' + key + '/';
  }
  for (const post of posts) {
    post.html = post.html.replace(tagPattern, (_, label) => {
      const url = tags.get(label.toLowerCase()).path || prefix + 'search/#q=%23' + encodeURIComponent(label);
      return `<a class="post-tag" href="${url}">#${label}</a>`;
    });
    post.body = articleBody(post);
    const indexed = indexSections(post.body);
    post.searchText = indexed.text;
    post.sections = indexed.sections;
    const candidates = posts.filter(other => other !== post && other !== post.previous && other !== post.next);
    const score = other => {
      let points = 0;
      for (const key of post.tags) {
        if (other.tags.has(key)) points += 1 + 10 / tags.get(key).posts.length;
      }
      for (const term of post.terms) if (other.terms.has(term)) points += 0.15;
      return points;
    };
    post.related = candidates.map(other => ({ other, points: score(other) }))
      .sort((a, b) => b.points - a.points).slice(0, 3);
  }
  return tags;
}

function pairTranslations(english, ukrainian) {
  const byDate = new Map(ukrainian.map(post => [post.date, post]));
  for (const post of english) {
    post.published = post.date + 'Z';
    // Older exports preserve the source date. Newer filenames differ by 2 or 3 hours.
    const times = [2, 3].map(hours =>
      new Date(Date.parse(post.published) + hours * 3600000).toISOString().slice(0, 19));
    const matches = times.map(time => byDate.get(time)).filter(Boolean);
    let translation = byDate.get(post.sourceDate) || (matches.length === 1 && matches[0]);
    if (!translation) {
      // Allow a small publishing delay only when both versions link to the same source.
      const link = post.rawContent.match(/https?:\/\/[^\s)]+/)?.[0];
      const nearby = ukrainian.filter(other => link && other.rawContent.includes(link)
        && times.some(time => Math.abs(Date.parse(time + 'Z') - Date.parse(other.date + 'Z')) <= 60000));
      if (nearby.length === 1) translation = nearby[0];
    }
    if (!translation || translation.alternate) continue;
    post.alternate = translation.path;
    translation.alternate = post.path;
    translation.published = post.published;
  }
}

function articleBody(post) {
  const ids = new Set();
  function heading(tag, title) {
    const slug = 'section-' + textOf(title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    let id = slug;
    for (let i = 2; ids.has(id); i++) id = slug + '-' + i;
    ids.add(id);
    return `<${tag} data-section="${id}">${title}<a class="heading-anchor" id="${id}" href="#${id}" aria-label="Permalink">#</a></${tag}>`;
  }
  // Promote the opening line only when the complete plain text is retained.
  let body = post.html.replace(/^<p>((?:<strong>)?[^<]+(?:<\/strong>)?)(<\/p>|<br>\s*)/,
    (match, line, end) => textOf(line) === post.headline && !line.includes('http')
      ? end === '</p>' ? '' : '<p>' : match);
  body = body.replace(/<h([1-6])>(.*?)<\/h\1>/g, (_, level, title) => {
    const tag = 'h' + Math.max(2, Number(level));
    return heading(tag, title);
  });
  return body.replace(/(<p>|<br>\s*)<strong>((?:(?!<\/strong>).)+)<\/strong>(?=<br>|<\/p>)/g,
    (_, start, title) => start + heading('strong', title));
}

// Keep offsets in the exact text shipped to the browser, including Unicode titles.
function indexSections(body) {
  const parts = body.replace(/<a class="heading-anchor" [^>]+>#<\/a>/g, '')
    .split(/<(?:strong|h[2-6]) data-section="([^"]+)">/);
  let text = plainText(parts[0]);
  const sections = [];
  for (let i = 1; i < parts.length; i += 2) {
    const fragment = parts[i + 1];
    const title = plainText(fragment.split(/<\/(?:strong|h[2-6])>/, 1)[0]);
    if (text) text += ' ';
    sections.push({ id: parts[i], title, start: text.length });
    text += plainText(fragment);
  }
  return { text, sections };
}

function postFooter(post, language, ui) {
  const uk = language === 'uk';
  const related = post.related.every(item => item.points > 0)
    ? (uk ? 'Схожі публікації' : 'Related posts') : (uk ? 'Читайте також' : 'More to read');
  const link = other => `<a href="${other.path}">${escapeHtml(other.headline)}</a>`;
  return `<footer class="post-footer">
    ${post.tools.length ? `<div class="post-tools">${uk ? 'Інструменти' : 'Tools'} · ${post.tools.map(tool =>
      `<a href="/tools/#${tool.id}">${escapeHtml(tool.name)}</a>`).join(' · ')}</div>` : ''}
    <div class="post-neighbors">
      ${post.previous ? `<div>← ${ui.previous}<br>${link(post.previous)}</div>` : ''}
      ${post.next ? `<div>${ui.next} →<br>${link(post.next)}</div>` : ''}
    </div>
    <h2>${related}</h2>
    <ul>${post.related.map(({ other }) => '<li>' + link(other) + '</li>').join('')}</ul>
    <a href="https://t.me/llms4coding" data-subscribe="telegram">Telegram</a> ·
    <a href="${uk ? '/ua' : ''}/feed.xml" data-subscribe="rss">RSS</a>
  </footer>`;
}

module.exports = { setPaths, preparePosts, pairTranslations, postFooter, escapeHtml, plainText };
