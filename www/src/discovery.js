const fs = require('fs');
const path = require('path');
const mdToHtml = require('./md2html');
const { escapeHtml, plainText } = require('./publications');
const { popularPage } = require('./popular');

const guidePaths = ['guides/ai-coding-agents', 'guides/pricing', 'guides/model-and-harness',
  'guides/plan-mode', 'tools/alternatives'];

function readGuide(language, route) {
  const file = path.join(__dirname, '..', 'guides', language, path.basename(route) + '.md');
  const markdown = fs.readFileSync(file, 'utf8').trim().replaceAll('\r\n', '\n');
  const [heading, introduction] = markdown.split('\n\n');
  if (!heading.startsWith('# ') || !introduction) throw new Error('Invalid guide in ' + file);
  const html = mdToHtml(markdown.slice(heading.length).trim(), true)
    .replaceAll('<a target="_blank" href="/', '<a href="/');
  return { route, title: heading.slice(2), description: plainText(mdToHtml(introduction, true)), html };
}

function toolTimeline(tool, language) {
  const uk = language === 'uk';
  const years = new Map();
  for (const { post, section, occurrence } of tool.history[language]) {
    const year = post.date.slice(0, 4);
    if (!years.has(year)) years.set(year, []);
    const url = post.path + (section ? '#' + section.id : '');
    const start = section ? section.start + section.title.length : 0;
    const end = post.sections.find(part => part.start > start)?.start ?? post.searchText.length;
    const offset = Math.max(start, occurrence - 65);
    let text = post.searchText.slice(offset, end).replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
    if (offset > start) text = '…' + text.replace(/^\S+\s*/, '');
    const excerpt = text.length > 200 ? text.slice(0, 200).replace(/\s+\S*$/, '') + '…' : text;
    years.get(year).push(`<li><time>${post.date.slice(0, 10)}</time>
      <a href="${url}">${escapeHtml(section?.title || post.headline)}</a>
      ${excerpt ? '<p>' + escapeHtml(excerpt) + '</p>' : ''}</li>`);
  }
  return `<p><a href="/tools/#${tool.id}">${uk ? 'У каталозі' : 'View in Tools'}</a> ·
    ${uk ? 'Публікацій' : 'Posts'} — ${tool.history[language].length}
    ${tool.aliases.length ? ' · ' + escapeHtml(tool.aliases.join(', ')) : ''}</p>` +
    [...years].map(([year, entries]) =>
      `<h2>${year}</h2><ol class="guide-list timeline">${entries.join('')}</ol>`).join('');
}

function writeDiscovery(publicDir, language, posts, tags, tools, popularity, makeCover, render) {
  const uk = language === 'uk';
  const prefix = uk ? '/ua/' : '/';
  const guides = guidePaths.map(route => readGuide(language, route));
  const guideTitle = uk ? 'Практичні посібники' : 'Practical guides';
  const topicsTitle = uk ? 'Теми' : 'Topics';
  const searchTitle = uk ? 'Пошук в архіві' : 'Search the archive';
  const searchIntro = uk ? 'Пошук в українських публікаціях, посібниках і каталозі інструментів.'
    : 'Search English posts, guides and the tool catalog by title, full text or tag.';

  function writePage(route, title, description, body, { translated = true, feedPosts, image } = {}) {
    const url = prefix + route + '/';
    const alternate = translated ? (uk ? '/' : '/ua/') + route + '/' : undefined;
    const dir = path.join(publicDir, url);
    fs.mkdirSync(dir, { recursive: true });
    const links = [
      ['search', searchTitle], ['tags', topicsTitle], ['guides', guideTitle],
      ['popular', uk ? 'Популярне' : 'Popular']
    ].filter(([key]) => route !== key)
      .map(([key, label]) => `<a href="${prefix}${key}/">${label}</a>`);
    if (feedPosts) links.push(`<a data-subscribe="rss" href="${url}feed.xml">RSS</a>`);
    const content = `<div class="directory">
      <div class="directory-links">${links.join(' · ')}
        ${alternate ? `<a class="alternate-language" href="${alternate}" lang="${uk ? 'en' : 'uk'}">${uk ? 'English' : 'Українською'}</a>` : ''}
      </div>
      <h1>${escapeHtml(title)}</h1>${body}
    </div>`;
    fs.writeFileSync(path.join(dir, 'index.html'), render(title, content, { path: url, alternate, description, feedPosts, image }));
  }

  const popular = popularPage(language, posts, popularity);
  writePage('popular', popular.title, popular.description, popular.body);
  const guideList = guides.map(guide => `<li><a href="${prefix}${guide.route}/">${escapeHtml(guide.title)}</a>
    <p>${escapeHtml(guide.description)}</p></li>`).join('');
  writePage('guides', guideTitle, uk ? 'Вибір агентів для програмування, їхні тарифи, моделі та режими роботи.'
    : 'Compare coding agents, pricing, models and planning workflows.', `<ul class="guide-list">${guideList}</ul>`);
  for (const guide of guides) {
    const image = makeCover({ headline: guide.title, route: guide.route, tags: [] }, language);
    writePage(guide.route, guide.title, guide.description, `<article>${guide.html}</article>`, { image });
  }

  const topics = [...tags.values()].filter(tag => tag.path)
    .sort((a, b) => b.posts.length - a.posts.length || a.label.localeCompare(b.label, language));
  writePage('tags', topicsTitle, uk ? 'Теми публікацій про програмування з ШІ та практичні посібники.'
    : 'Browse AI coding topics by number of posts and explore practical guides.', `
    <div class="topic-list">${topics.map(tag => `<a href="${tag.path}">#${tag.label} <span>${tag.posts.length}</span></a>`).join('')}</div>
    <h2>${guideTitle}</h2><ul class="guide-list">${guideList}</ul>`);

  const index = posts.map(post => ({
    path: post.path, title: post.headline, date: post.date.slice(0, 10),
    kind: 'post', text: post.searchText, tags: [...post.tags], sections: post.sections,
    tools: post.tools.map(tool => tool.id)
  }));
  for (const guide of guides) {
    index.push({ path: prefix + guide.route + '/', kind: 'guide', title: guide.title, text: plainText(guide.html), tags: [] });
  }
  const names = new Set();
  for (const tool of tools) {
    const { id, name, aliases, category, text, archived, history } = tool;
    const count = history[language].length;
    const route = 'tools/' + id;
    index.push({ path: '/tools/#' + id, id, kind: 'tool', title: name, text, tags: [], category,
      aliases, archived, count, timeline: count ? prefix + route + '/' : undefined });
    for (const term of [name, ...aliases]) names.add(term);
    if (!count) continue;
    const title = uk ? name + ' — історія публікацій' : name + ' — coverage by date';
    const description = uk ? `Згадки про ${name} у дайджестах CodeWithLLM за роками, від найновіших до найдавніших.`
      : `Browse CodeWithLLM posts mentioning ${name} by year, from the latest coverage to the earliest notes.`;
    writePage(route, title, description, toolTimeline(tool, language), {
      translated: history[uk ? 'en' : 'uk'].length > 0,
      feedPosts: history[language].map(entry => entry.post)
    });
  }
  const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
  const months = Array.from({ length: 12 }, (_, i) => {
    const name = new Date(2020, i, 1).toLocaleString(language, { month: 'long' });
    return `<option value="${String(i + 1).padStart(2, '0')}">${name}</option>`;
  });
  writePage('search', searchTitle, searchIntro, `
    <form role="search" id="archive-search">
      <input type="search" name="q" maxlength="180" aria-label="${searchTitle}" autocomplete="off"
        list="tool-suggestions" placeholder="Claude Code">
      <datalist id="tool-suggestions">${[...names].sort().map(name =>
        `<option value="${escapeHtml(name)}"></option>`).join('')}</datalist>
      <button type="submit">${uk ? 'Знайти' : 'Search'}</button>
      <div class="search-filters">
        <select name="kind" aria-label="${uk ? 'Тип' : 'Type'}">
          <option value="">${uk ? 'Усі матеріали' : 'Everything'}</option>
          <option value="post">${uk ? 'Публікації' : 'Posts'}</option>
          <option value="guide">${uk ? 'Посібники' : 'Guides'}</option>
          <option value="tool">${uk ? 'Інструменти' : 'Tools'}</option>
        </select>
        <select name="year" aria-label="${uk ? 'Рік' : 'Year'}">
          <option value="">${uk ? 'Усі роки' : 'All years'}</option>
          ${years.map(year => `<option>${year}</option>`).join('')}
        </select>
        <select name="month" aria-label="${uk ? 'Місяць' : 'Month'}">
          <option value="">${uk ? 'Усі місяці' : 'All months'}</option>
          ${months.join('')}
        </select>
        <select name="sort" aria-label="${uk ? 'Сортування' : 'Sort order'}">
          <option value="">${uk ? 'За відповідністю' : 'Relevance'}</option>
          <option value="newest">${uk ? 'Спочатку нові' : 'Newest first'}</option>
          <option value="oldest">${uk ? 'Спочатку давні' : 'Oldest first'}</option>
        </select>
        <button type="reset">${uk ? 'Скинути' : 'Reset'}</button>
      </div>
    </form>
    <p class="search-hint">${uk ? 'Точна фраза' : 'Exact phrase'}
      <a href="#q=%22plan+mode%22">"plan mode"</a> · ${uk ? 'Тег' : 'Tag'} <a href="#q=%23codex">#codex</a></p>
    <noscript>${uk ? 'Для пошуку увімкніть JavaScript.' : 'Enable JavaScript to search.'}</noscript>
    <p id="search-status" role="status">${searchIntro}</p>
    <div id="search-results"></div>
    <button type="button" id="more-results" hidden>${uk ? 'Показати ще' : 'Show more'}</button>
    <script src="/js/search.js" defer></script>`);
  fs.writeFileSync(path.join(publicDir, prefix, 'search', 'index.json'), JSON.stringify(index));
}

module.exports = { writeDiscovery };
