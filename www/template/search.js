(() => {
  const uk = document.documentElement.lang === 'uk';
  const form = document.getElementById('archive-search');
  const input = form.elements.q;
  const { kind, year, month, sort } = form.elements;
  const filters = [kind, year, month, sort];
  const status = document.getElementById('search-status');
  const hint = status.textContent;
  const results = document.getElementById('search-results');
  const more = document.getElementById('more-results');
  const alternate = document.querySelector('.alternate-language');
  const batchSize = 20;
  let documents;
  let version = 0;
  let timer;
  let rows = [];
  let shown = 0;

  const normalize = str => str.toLowerCase().replace(/[’ʼ]/g, "'");

  async function load() {
    const response = await fetch('./index.json');
    if (!response.ok) throw new Error('Search index unavailable');
    const index = await response.json();
    const names = new Map();
    const entries = index.map((doc, order) => {
      const terms = [doc.title, ...(doc.aliases || [])].map(normalize);
      if (doc.kind === 'tool') {
        for (const term of terms) {
          names.set(term, { id: doc.id, terms });
          names.set(term.replaceAll(' ', ''), { id: doc.id, terms });
        }
      }
      return { ...doc, order, terms, body: normalize(doc.text), group: normalize(doc.category || '') };
    });
    return { entries, names };
  }

  function find({ entries, names }, query) {
    const terms = (normalize(query).match(/"[^"]+"|[^\s"]+/g) || [])
      .map(token => ({ tag: token.startsWith('#'), term: token.replaceAll('"', '').trim() }))
      .filter(({ term }) => term);
    if (query && !terms.length) return [];
    const product = names.get(normalize(query));
    const matches = [];
    for (const doc of entries) {
      if (kind.value && doc.kind !== kind.value) continue;
      if (year.value && doc.date?.slice(0, 4) !== year.value) continue;
      if (month.value && doc.date?.slice(5, 7) !== month.value) continue;
      let score = 0;
      let position = -1;
      let length = 0;
      const isLinked = product && doc.tools?.includes(product.id);
      if (product && doc.kind === 'post' && !isLinked) continue;
      const words = isLinked ? product.terms.map(term => ({ term })) : terms;
      const found = words.every(({ tag, term }) => {
        if (tag) return doc.tags.includes(term.slice(1));
        const offset = doc.body.indexOf(term);
        const titleMatch = doc.terms.some(name => name.includes(term));
        if (!isLinked && !titleMatch && offset === -1 && !doc.group.includes(term)) return false;
        if (titleMatch) score += 5;
        if (doc.tags.includes(term)) score += 2;
        if (offset !== -1 && term.length > length) {
          position = offset;
          length = term.length;
        }
        return true;
      });
      if (!found) continue;
      if (doc.id && doc.id === product?.id) score += 100;
      if (isLinked) score += 3;
      // Prefer a section covering the whole query over a passing mention in the intro.
      let section;
      let best = 0;
      for (const [i, part] of (doc.sections || []).entries()) {
        const text = doc.body.slice(part.start, doc.sections[i + 1]?.start);
        const title = normalize(part.title);
        let relevance = 0;
        let hit;
        for (const { tag, term } of words) {
          if (tag) continue;
          const offset = text.indexOf(term);
          if (offset < 0) continue;
          const inTitle = title.includes(term);
          relevance += inTitle ? 3 : 2;
          if (!hit || Number(inTitle) > Number(hit.inTitle) ||
              (inTitle === hit.inTitle && term.length > hit.length)) {
            hit = { offset, inTitle, length: term.length };
          }
        }
        if (relevance > best) {
          best = relevance;
          section = part;
          position = part.start + hit.offset;
          length = hit.length;
        }
      }
      if (section && position < section.start + section.title.length) score += 4;
      matches.push({ doc, score, position, length, section });
    }
    if (sort.value) {
      const direction = sort.value === 'oldest' ? -1 : 1;
      return matches.sort((a, b) => {
        if (!a.doc.date || !b.doc.date) return Number(Boolean(b.doc.date)) - Number(Boolean(a.doc.date)) || b.score - a.score;
        return direction * (a.doc.order - b.doc.order);
      });
    }
    return matches.sort((a, b) => b.score - a.score);
  }

  function showBatch() {
    const batch = rows.slice(shown, shown + batchSize);
    for (const { doc, position, length, section } of batch) {
      const item = document.createElement('article');
      const date = document.createElement('small');
      if (doc.kind === 'tool') {
        date.textContent = 'Tools · ' + doc.category + (doc.archived ? (uk ? ' · Архів' : ' · Archived') : '');
        if (doc.timeline) {
          const history = document.createElement('a');
          history.href = doc.timeline;
          history.textContent = (uk ? 'Публікацій — ' : 'Posts — ') + doc.count;
          date.append(' · ', history);
        }
      } else {
        date.textContent = doc.date || (uk ? 'Посібник' : 'Guide');
      }
      const heading = document.createElement('h2');
      const link = document.createElement('a');
      link.href = doc.path + (section ? '#' + section.id : '');
      link.textContent = section?.title || doc.title;
      if (doc.aliases?.length) link.textContent += ' (' + doc.aliases.join(', ') + ')';
      heading.append(link);
      const snippet = document.createElement('p');
      const start = Math.max(section?.start || 0, position - 65);
      const end = Math.min(start + 250, doc.sections?.find(part => part.start > start)?.start ?? Infinity);
      if (length) {
        const mark = document.createElement('mark');
        mark.textContent = doc.text.slice(position, position + length);
        snippet.append((start > (section?.start || 0) ? '…' : '') + doc.text.slice(start, position), mark,
          doc.text.slice(position + length, end));
      } else {
        snippet.textContent = doc.text.slice(0, 250);
      }
      if (doc.text.length > end) snippet.append('…');
      item.append(date, heading);
      if (doc.text) item.append(snippet);
      results.append(item);
    }
    shown += batch.length;
    more.hidden = shown >= rows.length;
  }

  async function search(query, current) {
    let index;
    try {
      documents ??= load().catch(error => {
        documents = undefined;
        throw error;
      });
      index = await documents;
    } catch {
      if (current !== version) return;
      status.textContent = uk ? 'Не вдалося завантажити архів. Натисніть «Знайти» ще раз.'
        : 'Could not load the archive. Press Search to retry.';
      return;
    }
    if (current !== version) return;
    rows = find(index, query);
    shown = 0;
    status.textContent = rows.length
      ? (uk ? 'Знайдено — ' : 'Results — ') + rows.length
      : (uk ? 'Нічого не знайдено. Спробуйте іншу фразу.' : 'No results. Try a different phrase.');
    showBatch();
    window.umami?.track?.('search', { source: 'archive', length: query.length, results: rows.length });
  }

  function update(delay) {
    clearTimeout(timer);
    const current = ++version;
    const q = input.value.trim();
    const undated = kind.value === 'guide' || kind.value === 'tool';
    for (const field of [year, month, sort]) {
      field.disabled = undated;
      if (undated) field.value = '';
    }
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    for (const field of filters) if (field.value) params.set(field.name, field.value);
    const url = new URL(location.href);
    url.hash = params.toString();
    if (url.href !== location.href) history.replaceState(null, '', url);
    alternate.hash = url.hash;
    results.replaceChildren();
    more.hidden = true;
    status.textContent = url.hash ? (uk ? 'Пошук…' : 'Searching…') : hint;
    if (url.hash) timer = setTimeout(() => search(q, current), delay);
  }

  function restore() {
    const params = new URLSearchParams(location.hash.slice(1));
    input.value = (params.get('q') || '').slice(0, input.maxLength);
    for (const field of filters) {
      field.value = params.get(field.name) || '';
      if (field.selectedIndex < 0) field.selectedIndex = 0;
    }
    update(0);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    update(0);
  });
  input.addEventListener('input', () => update(400));
  for (const field of filters) field.addEventListener('change', () => update(0));
  form.addEventListener('reset', () => requestAnimationFrame(() => update(0)));
  more.addEventListener('click', showBatch);
  window.addEventListener('hashchange', restore);
  restore();
})();
