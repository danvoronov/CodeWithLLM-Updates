import { readFile, appendFile } from 'node:fs/promises';

const source = await readFile(new URL('../Tools.md', import.meta.url), 'utf8');
const links = new Map();
const repositories = new Map();
const headers = { 'User-Agent': 'CodeWithLLM-Tools-Link-Check' };

for (const [index, line] of source.split(/\r?\n/).entries()) {
  const archived = line.startsWith('Closed or unmaintained projects:');
  // Check destinations and bare URLs, excluding favicon image sources.
  const content = line.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
  for (const [url] of content.matchAll(/https?:\/\/[^\s<>)]+/g)) {
    if (!links.has(url)) links.set(url, index + 1);
    const match = url.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)(?:[/?#]|$)/i);
    if (!match || ['features', 'orgs', 'apps'].includes(match[1])) continue;
    const repo = (match[1] + '/' + match[2]).toLowerCase();
    if (!archived || !repositories.has(repo)) {
      repositories.set(repo, { archived, line: index + 1 });
    }
  }
}

if (!links.size || !repositories.size) throw new Error('No catalog links or repositories found');

const issues = [];
let reachable = 0;
let knownArchives = 0;
let checkedRepos = 0;
let rateLimited = false;

async function checkLink([url, line]) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      await response.body?.cancel();
      if (response.ok) {
        reachable++;
        return;
      }
      if (!attempt && response.status >= 500) continue;
      const missing = [404, 410].includes(response.status);
      issues.push({ line, url, reason: 'HTTP ' + response.status, failure: missing });
      return;
    } catch (error) {
      if (attempt) issues.push({ line, url, reason: error.cause?.code || error.name });
    }
  }
}

async function checkRepository([repo, { archived, line }]) {
  if (rateLimited) return;
  const url = 'https://github.com/' + repo;
  const apiHeaders = { ...headers, Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) apiHeaders.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  try {
    const response = await fetch('https://api.github.com/repos/' + repo, {
      headers: apiHeaders, signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0') {
        rateLimited = true;
        return;
      }
      issues.push({ line, url, reason: 'GitHub API HTTP ' + response.status });
      return;
    }
    const result = await response.json();
    if (typeof result.archived !== 'boolean') throw new Error('Missing archived flag');
    checkedRepos++;
    if (result.archived && archived) knownArchives++;
    if (result.archived && !archived) {
      issues.push({ line, url, reason: 'Archived repository in main listings', failure: true });
    }
  } catch (error) {
    issues.push({ line, url, reason: 'GitHub API ' + (error.cause?.code || error.name) });
  }
}

async function runChecks(entries, check, concurrency) {
  const iterator = entries[Symbol.iterator]();
  async function worker() {
    for (const entry of iterator) await check(entry);
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
}

await runChecks(links, checkLink, 6);
await runChecks(repositories, checkRepository, 2);

const report = [
  '# Tools.md audit',
  '',
  `Reachable URLs: ${reachable}/${links.size}. Repository statuses verified: ${checkedRepos}/${repositories.size}. Known archived repositories: ${knownArchives}.`,
  ''
];
if (rateLimited) {
  report.push('GitHub API rate limit reached. Repository audit incomplete. Retry later or use GITHUB_TOKEN.');
}
for (const issue of issues.sort((a, b) => a.line - b.line)) {
  const level = issue.failure ? 'Error' : 'Unverified';
  report.push(`- ${level} on line ${issue.line} — ${issue.reason} — <${issue.url}>`);
}
const summary = report.join('\n') + '\n';
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
if (!reachable || checkedRepos !== repositories.size || issues.some(issue => issue.failure)) {
  process.exitCode = 1;
}
