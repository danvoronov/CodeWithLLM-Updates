(() => {
  const track = (name, data) => window.umami?.track?.(name, data);
  let remaining = 30000;
  let started;
  let timer;

  function countVisibleTime() {
    if (timer !== undefined) {
      clearTimeout(timer);
      remaining -= performance.now() - started;
      timer = undefined;
    }
    if (document.hidden) return;
    started = performance.now();
    timer = setTimeout(() => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', countVisibleTime);
      track('read-30s', { framed: window.self !== window.top });
    }, remaining);
  }
  document.addEventListener('visibilitychange', countVisibleTime);
  countVisibleTime();

  function trackLink(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.dataset.subscribe) track('subscribe', { channel: link.dataset.subscribe });
    if (/^https?:$/.test(link.protocol) && link.origin !== location.origin) {
      track('outbound', { url: (link.origin + link.pathname).slice(0, 450) });
    }
  }
  document.addEventListener('click', trackLink);
  document.addEventListener('auxclick', trackLink);

  const search = document.querySelector('#postsFilter, #tools-filter input[name="query"]');
  if (!search) return;
  const source = search.id === 'postsFilter' ? 'posts' : 'tools';
  let pending;
  search.addEventListener('input', () => {
    clearTimeout(pending);
    const length = search.value.trim().length;
    if (length < (source === 'posts' ? 3 : 1)) return;
    pending = setTimeout(() => track('search', { source, length }), 700);
  });
  search.form?.addEventListener('reset', () => clearTimeout(pending));
  document.getElementById('clearFilter')?.addEventListener('click', () => clearTimeout(pending));
})();
