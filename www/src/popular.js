const { siteUrl } = require('../config');
const { escapeHtml } = require('./publications');

// Public channel counters, retained for offline builds. Each row is a message id, post and views.
const snapshot = {
  date: '2026-12-25',
  rows: [
    [262, '2026-07/5_16-40', 69], [263, '2026-07/9_20-29', 65],
    [264, '2026-07/17_14-55', 74], [265, '2026-08/1_12-22', 70],
    [266, '2026-08/8_17-32', 85], [267, '2026-08/24_16-54', 94],
    [268, '2026-08/29_14-28', 78], [269, '2026-09/13_09-42', 65],
    [270, '2026-09/19_16-41', 63], [271, '2026-09/22_16-36', 63],
    [272, '2026-10/3_12-57', 59], [273, '2026-10/17_11-12', 52],
    [274, '2026-10/20_14-32', 52], [275, '2026-11/2_00-39', 54],
    [276, '2026-11/4_23-12', 49], [277, '2026-11/15_12-32', 44],
    [278, '2026-12/5_23-54', 36], [279, '2026-12/7_14-51', 37],
    [280, '2026-12/18_14-15', 20], [281, '2026-12/22_16-01', 10]
  ].map(([id, slug, count]) => ({ id, path: '/ua/' + slug + '/', count }))
};

async function loadPopularity(env = process.env) {
  if (env.GITHUB_ACTIONS === 'true' || env.REFRESH_POPULAR === '1') {
    try {
      const response = await fetch('https://t.me/s/llms4coding', { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error();
      const rows = [];
      for (const message of (await response.text()).split('data-post="llms4coding/').slice(1)) {
        const id = Number(message.match(/^\d+/)?.[0]);
        const count = Number(message.match(/message_views">([\d.]+)</)?.[1]);
        const link = [...message.matchAll(/href="([^"]+)"/g)].find(m => m[1].startsWith(siteUrl));
        if (id && count && link) rows.push({ id, path: new URL(link[1]).pathname, count });
      }
      if (rows.length >= 10) return { rows, date: new Date().toISOString().slice(0, 10) };
    } catch {
      console.warn('Telegram unavailable. Using the dated offline snapshot.');
    }
  }
  return snapshot;
}

function popularPage(language, posts, data) {
  const uk = language === 'uk';
  const byPath = new Map(posts.map(post => [post.path, post]));
  for (const post of posts) if (post.alternate) byPath.set(post.alternate, post);
  const ranked = new Map();
  for (const row of data.rows) {
    const post = byPath.get(row.path);
    if (!post || ranked.get(post)?.count >= row.count) continue;
    ranked.set(post, row);
  }
  if (!ranked.size && data !== snapshot) return popularPage(language, posts, snapshot);
  const top = [...ranked].sort(([a, x], [b, y]) => y.count - x.count || b.date.localeCompare(a.date)).slice(0, 10);
  const description = uk ? 'За переглядами останніх анонсів у Telegram.' : 'Ranked by views of recent announcements on Telegram.';
  const items = top.map(([post, row]) => {
    const views = ` · <a href="https://t.me/llms4coding/${row.id}">Telegram · ${row.count} ${uk ? 'перегл.' : 'views'}</a>`;
    return `<li><a href="${post.path}">${escapeHtml(post.headline)}</a>
      <div><time>${post.date.slice(0, 10)}</time>${views}</div>
      <p>${escapeHtml(post.description)}</p></li>`;
  }).join('');
  const body = `<p class="search-hint">${description} ${uk ? 'Оновлено' : 'Updated'} ${data.date}</p>
    <ol class="popular-posts">${items}</ol>`;
  return { title: uk ? 'Популярні публікації' : 'Popular posts', description, body };
}

module.exports = { loadPopularity, popularPage };
