(() => {
  const form = document.getElementById('tools-filter');
  const catalog = document.getElementById('tools-catalog');
  const { query, category, status } = form.elements;
  const output = form.querySelector('output');
  const notes = catalog.querySelectorAll(':scope > p:not(.tools-archive), :scope > hr');

  const sections = Array.from(catalog.querySelectorAll('table'), table => {
    const heading = table.previousElementSibling;
    const title = heading.textContent.trim();
    category.add(new Option(title, title));

    // The last table prints each category only on its first row.
    const grouped = table.tHead.rows[0].cells[0].textContent.trim() === '';
    let group = '';
    const rows = Array.from(table.tBodies[0].rows, row => {
      const label = grouped ? row.cells[0].textContent.trim() : '';
      if (label) {
        group = label;
        category.add(new Option('– ' + group, group));
      }
      const text = [title, group, row.dataset.aliases, ...Array.from(row.cells, cell =>
        cell.textContent.replace(cell.querySelector('.tool-posts')?.textContent || '', ''))].join(' ');
      return { row, group, text: text.toLowerCase() };
    });

    const archive = table.nextElementSibling?.matches('.tools-archive')
      ? table.nextElementSibling : null;
    const projects = Array.from(archive?.children || [], item => ({
      item, text: (title + ' ' + item.dataset.aliases + ' ' +
        item.textContent.replace(item.querySelector('.tool-posts')?.textContent || '', '')).toLowerCase()
    }));
    return { heading, title, table, rows, archive, projects };
  });

  function filter() {
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = text => words.every(word => text.includes(word));
    const filtering = words.length > 0 || category.value || status.value;
    notes.forEach(note => { note.hidden = Boolean(filtering); });
    let count = 0;

    for (const section of sections) {
      const inSection = !category.value || category.value === section.title;
      let shownGroup = '';
      let visibleRows = 0;
      for (const { row, text, group } of section.rows) {
        row.hidden = status.value === 'archive' ||
          (!inSection && category.value !== group) || !matches(text);
        if (row.hidden) continue;
        visibleRows++;
        if (group) {
          const cell = row.cells[0];
          cell.replaceChildren();
          if (group !== shownGroup) {
            const label = document.createElement('strong');
            label.textContent = group;
            cell.append(label);
            shownGroup = group;
          }
        }
      }

      let visibleArchive = 0;
      for (const { item, text } of section.projects) {
        item.hidden = !inSection || status.value === 'listed' || !matches(text);
        if (!item.hidden) visibleArchive++;
      }
      section.table.hidden = visibleRows === 0;
      if (section.archive) section.archive.hidden = visibleArchive === 0;
      section.heading.hidden = visibleRows + visibleArchive === 0;
      count += visibleRows + visibleArchive;
    }
    output.textContent = count ? `${count} ${count === 1 ? 'tool' : 'tools'}` : 'No matching tools';
  }

  function restore() {
    const hash = location.hash.slice(1);
    const target = document.getElementById(hash);
    const params = new URLSearchParams(hash);
    query.value = params.get('q') || '';
    for (const select of [category, status]) {
      select.value = params.get(select.name) || '';
      if (select.selectedIndex < 0) select.selectedIndex = 0;
    }
    filter();
    if (target && catalog.contains(target)) {
      requestAnimationFrame(() => target.scrollIntoView({ block: 'center' }));
    }
  }

  function update() {
    filter();
    const params = new URLSearchParams();
    if (query.value.trim()) params.set('q', query.value.trim());
    for (const select of [category, status]) {
      if (select.value) params.set(select.name, select.value);
    }
    const url = new URL(location.href);
    url.hash = params.toString();
    history.replaceState(null, '', url);
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  window.addEventListener('hashchange', restore);
  form.hidden = false;
  restore();
})();
