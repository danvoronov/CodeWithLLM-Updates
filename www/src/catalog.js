const mdToHtml = require('./md2html');
const { plainText, escapeHtml } = require('./publications');

// Alternate names not already present in the first column of Tools.md.
const extraNames = {
  'openai-codex-cli': ['Codex', 'OpenAI Codex', 'Codex CLI'],
  'chatgpt-desktop': ['Codex desktop', 'Codex app'],
  'deepseek-harness': ['dsh'],
  'aider-chat': ['Aider'],
  'charm-crush': ['Crush'],
  'kimi-code-cli': ['Kimi Code'],
  mimocode: ['MiMo Code'],
  'kiro-cli': ['Amazon Q Developer CLI'],
  'atlassian-rovo-dev': ['Rovo Dev'],
  'augment-code': ['Auggie'],
  cline: ['Claude Dev'],
  'roo-code': ['Roo-Cline', 'Roo Cline', 'RooCode'],
  'firebase-studio': ['Project IDX'],
  'abacus-ai-desktop': ['CodeLLM'],
  'ai-builder': ['Hostinger Horizons', 'Hostinger AI Builder'],
  atoms: ['MGX', 'MetaGPT X'],
  riff: ['Databutton'],
  'nut-new': ['Replay Builder'],
  'freebuff-code': ['Freebuff'],
  bolt: ['bolt.new', 'bolt.diy'],
  v0: ['v0.dev', 'Vercel v0'],
  continue: ['Continue.dev'],
  factory: ['Factory AI'],
  'oh-my-pi': ['omp'],
  'sourcegraph-cody': ['Cody by Sourcegraph'],
  'spec-kit': ['Spec Kit'],
  'pi-agent': ['pi-coding-agent']
};

// Common words need a product tag, an unambiguous alias or a link to the project.
const ambiguous = new Set([
  'ai builder', 'aide', 'anima', 'atoms', 'bind', 'bolt', 'charlie', 'conductor', 'continue',
  'crush', 'crystal', 'cubic', 'diamond', 'factory', 'fine', 'fx', 'goose', 'hide',
  'jam', 'line0', 'magic patterns', 'octocode', 'opcode', 'orca', 'origin', 'phoenix', 'pieces',
  'quests', 'riff', 'rocket', 'runner', 'sculptor', 'sidekick', 'sonar', 'tempo', 'trickle',
  'v0', 'void', 'von', 'warp', 'workshop', 'zap'
]);

const contextual = {
  continue: /\bContinue(?=\.dev\b| (?:chat|plugin|extension|or|IDE)\b| \(AI|, [A-Z]| - chat)/,
  factory: /\bFactory(?=, [A-Z]| AI\b| announced)/,
  goose: /\bGoose\b/,
  conductor: /\bConductor\b/,
  'charm-crush': /\bCrush (?=CLI|\d+\.)/,
  warp: /\bWarp\b/,
  v0: /\bv0 (?:from |від )?Vercel\b/i
};

function toolNames(cell) {
  const label = plainText(cell.split('<br>')[0]).split(/ \/ | & /)[0];
  const name = label.replace(/\s*\(.+\)$/, '').trim();
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const former = label.match(/\(formerly (.+)\)/i)?.[1];
  const variants = cell.split('<br>').slice(1).map(part => plainText(part))
    .filter(value => !['Desktop & Web', 'TUI', 'Universal', 'Kiro CLI'].includes(value));
  const aliases = [...new Set([former, ...variants, ...(extraNames[id] || [])].filter(Boolean))];
  return { id, name, aliases };
}

function matchTool(tool, cell, posts) {
  const names = [tool.name, ...tool.aliases];
  const tagNames = names.map(value => value.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const pattern = names.filter(value => !ambiguous.has(value.toLowerCase()))
    .map(value => value.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('|');
  const brand = pattern && new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${pattern})(?![\\p{L}\\p{N}_])`, 'iu');
  const locate = text => {
    const offset = brand ? text.search(brand) : -1;
    return offset >= 0 || !contextual[tool.id] ? offset : text.search(contextual[tool.id]);
  };
  const target = cell.match(/href="(https?:\/\/[^"]+)"/)?.[1];
  // Retain the project path on shared domains such as github.com and claude.com.
  const project = target?.replace(/^https?:\/\/(?:www\.)?/, '').split(/[?#]/)[0].replace(/\/$/, '').toLowerCase();
  const history = [];
  for (const post of posts) {
    const tagged = tagNames.some(tag => post.tags.has(tag));
    const linked = project && post.sources.some(source => source === project || source.startsWith(project + '/'));
    let occurrence = locate(post.mentionText);
    if (!tagged && !linked && occurrence < 0 && locate(post.headline) < 0) continue;
    const heading = post.sections.find(part => locate(part.title) >= 0);
    if (heading) occurrence = heading.start + locate(heading.title);
    const section = heading || post.sections.findLast(part => part.start <= occurrence);
    post.tools.push(tool);
    history.push({ post, section, occurrence });
  }
  return history;
}

function buildCatalog(markdown, languages) {
  for (const posts of Object.values(languages)) {
    for (const post of posts) {
      post.tools = [];
      // Blank URLs and tags without moving the section offsets.
      post.mentionText = post.searchText.replace(/https?:\/\/\S+|#[\p{L}\p{N}]+/gu, value => ' '.repeat(value.length));
      post.sources = [...post.html.matchAll(/href="https?:\/\/(?:www\.)?([^"?#]+)/gi)]
        .map(match => match[1].replace(/\/$/, '').toLowerCase());
    }
  }
  const tools = new Map();
  let category, grouped, group;
  function register(cell, text, archived) {
    const tool = { ...toolNames(cell), text, category: group || category, archived, history: {} };
    if (!tool.id || tools.has(tool.id)) throw new Error('Invalid or duplicate tool id: ' + tool.id);
    tools.set(tool.id, tool);
    for (const [lang, posts] of Object.entries(languages)) {
      tool.history[lang] = matchTool(tool, cell, posts);
    }
    const { id, aliases, history } = tool;
    const links = [];
    if (history.en.length) links.push(`<a href="/tools/${id}/">${history.en.length} ${history.en.length === 1 ? 'post' : 'posts'}</a>`);
    if (history.uk.length) links.push(`<a href="/ua/tools/${id}/" lang="uk">UA ${history.uk.length}</a>`);
    return {
      attrs: `id="${id}" data-aliases="${escapeHtml(aliases.join(' '))}"`,
      links: links.length ? `<small class="tool-posts">${links.join(' · ')}</small>` : ''
    };
  }
  const html = mdToHtml(markdown).replace(
    /<h[23]>(.*?)<\/h[23]>|<tr>([\s\S]*?)<\/tr>|<p>Closed or unmaintained projects: (.*?)<\/p>/g,
    (match, title, row, archive) => {
      if (title) {
        category = plainText(title);
        group = '';
        return match;
      }
      if (archive) {
        const items = archive.replace(/\.$/, '').split(' · ').map(project => {
          const name = project.match(/<a [^>]*>.*?<\/a>/)?.[0];
          if (!name) throw new Error('Missing archive link in ' + project);
          const { attrs, links } = register(name, plainText(project), true);
          return `<span ${attrs}>${project}${links}</span>`;
        });
        return `<p class="tools-archive">Closed or unmaintained projects: ${items.join('')}.</p>`;
      }
      if (row.includes('<th>')) {
        grouped = /<th>(?:&nbsp;|\s)*<\/th>/.test(row);
        return match;
      }
      const cells = [...row.matchAll(/<td>(.*?)<\/td>/gs)].map(m => m[1]);
      if (grouped && plainText(cells[0])) group = plainText(cells[0]);
      const column = grouped ? 1 : 0;
      const { attrs, links } = register(cells[column], plainText(cells[column + 1]), false);
      cells[column] += links;
      return `<tr ${attrs}>${cells.map(cell => '<td>' + cell + '</td>').join('')}</tr>`;
    }
  );
  return { html, tools: [...tools.values()] };
}

module.exports = { buildCatalog };
