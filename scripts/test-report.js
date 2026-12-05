// Runs the frontend and backend suites with coverage, then writes the combined summary
// (reports/summary.html and reports/summary.md) and the test case sheet (reports/test-cases.csv).
// Usage: npm run test:report            both suites
//        npm run test:report -- --skip-run   rebuild the summary from existing results
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'reports');
const SUITES = [
  {
    key: 'web',
    name: 'Frontend',
    workspace: '@elearn/web',
    dir: 'application/client',
    prefix: 'WEB',
  },
  {
    key: 'api',
    name: 'Backend',
    workspace: '@elearn/api',
    dir: 'application/server',
    prefix: 'API',
  },
  // The HTTP suite against the running server; its own report is in reports/api-testing.
  {
    key: 'api-testing',
    name: 'API (HTTP)',
    script: 'scripts/api-report.js',
    dir: 'application/server',
    prefix: 'HTTP',
    noCoverage: true,
  },
];

mkdirSync(out, { recursive: true });
const exitCodes = {};
if (!process.argv.includes('--skip-run')) {
  for (const suite of SUITES) {
    console.log(`\n=== ${suite.name} tests (${suite.workspace ?? suite.script}) ===`);
    const [cmd, cmdArgs] = suite.script
      ? [process.execPath, [suite.script]]
      : ['npm', ['run', 'test:report', '-w', suite.workspace]];
    const run = spawnSync(cmd, cmdArgs, { cwd: root, stdio: 'inherit' });
    exitCodes[suite.key] = run.status;
  }
}

const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null);
const pct = (n) => (typeof n === 'number' ? `${n.toFixed(2)}%` : 'n/a');
const ms = (n) => (n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${Math.round(n)} ms`);
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
const csvCell = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
// Vitest failure messages carry ANSI colours.
// eslint-disable-next-line no-control-regex
const plain = (s) => String(s).replace(/\u001b\[[0-9;]*m/g, '');

// Module name from a test file path: features/<name>/..., test/<name>.test.js, lib/<file>.
function moduleOf(file, dir) {
  const rel = path.relative(path.join(root, dir), file).replaceAll('\\', '/');
  const feature = rel.match(/features\/([^/]+)(?:\/([^/]+))?/);
  if (feature) return feature[1] === 'tests' && feature[2] ? `tests/${feature[2]}` : feature[1];
  const name = path.basename(rel).replace(/(\.api)?\.test\.jsx?$/, '');
  return rel.startsWith('src/') && !rel.startsWith('src/modules')
    ? `${path.dirname(rel).slice(4)}/${name}`
    : name;
}

const suites = SUITES.map((suite) => {
  const results = read(path.join(out, suite.key, 'results.json'));
  const coverageFile = path.join(out, suite.key, 'coverage', 'coverage-summary.json');
  const coverage = read(coverageFile);
  // coverage/ is git-ignored (HTML and LCOV are rebuilt); a copy of the summary is kept.
  if (coverage) copyFileSync(coverageFile, path.join(out, suite.key, 'coverage-summary.json'));
  if (!results) return { ...suite, missing: true };
  const cases = [];
  let end = results.startTime;
  for (const file of results.testResults) {
    end = Math.max(end, file.endTime ?? 0);
    for (const test of file.assertionResults) {
      cases.push({
        id: `${suite.prefix}-${String(cases.length + 1).padStart(3, '0')}`,
        suite: suite.name,
        module: moduleOf(file.name, suite.dir),
        file: path.relative(root, file.name).replaceAll('\\', '/'),
        group: test.ancestorTitles.join(' > '),
        title: test.title,
        status: test.status === 'pending' || test.status === 'todo' ? 'skipped' : test.status,
        duration: test.duration ?? 0,
        failure: plain(test.failureMessages.join('\n')).split('\n').slice(0, 6).join('\n'),
      });
    }
  }
  const count = (status) => cases.filter((c) => c.status === status).length;
  const files = coverage
    ? Object.entries(coverage)
        .filter(([key]) => key !== 'total')
        .map(([file, c]) => ({
          file: path.relative(path.join(root, suite.dir), file).replaceAll('\\', '/'),
          ...Object.fromEntries(
            ['statements', 'branches', 'functions', 'lines'].map((k) => [k, c[k].pct]),
          ),
        }))
        .sort((a, b) => a.lines - b.lines)
    : [];
  return {
    ...suite,
    cases,
    total: cases.length,
    passed: count('passed'),
    failed: count('failed'),
    skipped: count('skipped'),
    duration: end - results.startTime,
    startTime: results.startTime,
    coverage: coverage?.total,
    files,
    exitCode: exitCodes[suite.key],
  };
});

const present = suites.filter((s) => !s.missing);
const all = present.flatMap((s) => s.cases);
const totals = {
  total: all.length,
  passed: all.filter((c) => c.status === 'passed').length,
  failed: all.filter((c) => c.status === 'failed').length,
  skipped: all.filter((c) => c.status === 'skipped').length,
  duration: present.reduce((sum, s) => sum + s.duration, 0),
};
const generated = new Date().toISOString();
const METRICS = ['statements', 'branches', 'functions', 'lines'];
// Files under this line coverage are listed as gaps.
const GAP = 80;

// ---- CSV sheet ----
const header = [
  'Test ID',
  'Suite',
  'Module',
  'File',
  'Group',
  'Test case',
  'Status',
  'Duration (ms)',
  'Failure',
];
const csv = [
  header,
  ...all.map((c) => [
    c.id,
    c.suite,
    c.module,
    c.file,
    c.group,
    c.title,
    c.status,
    Math.round(c.duration),
    c.failure,
  ]),
]
  .map((row) => row.map(csvCell).join(','))
  .join('\n');
writeFileSync(path.join(out, 'test-cases.csv'), `${csv}\n`);

// ---- Markdown ----
const md = [];
md.push('# Test summary', '');
md.push(
  `Generated ${generated} by \`npm run test:report\`. Every number below comes from that run.`,
  '',
);
md.push(
  '| Suite | Total | Passed | Failed | Skipped | Duration | Statements | Branches | Functions | Lines |',
);
md.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const s of suites) {
  if (s.missing) {
    md.push(`| ${s.name} | no results | | | | | | | | |`);
    continue;
  }
  const c = s.coverage ?? {};
  md.push(
    `| ${s.name} | ${s.total} | ${s.passed} | ${s.failed} | ${s.skipped} | ${ms(s.duration)} | ${METRICS.map((m) => pct(c[m]?.pct)).join(' | ')} |`,
  );
}
md.push(
  `| **All** | **${totals.total}** | **${totals.passed}** | **${totals.failed}** | **${totals.skipped}** | **${ms(totals.duration)}** | | | | |`,
  '',
);
md.push('## Results by module', '');
for (const s of present) {
  md.push(
    `### ${s.name}`,
    '',
    '| Module | Tests | Passed | Failed | Skipped |',
    '|---|---:|---:|---:|---:|',
  );
  const modules = Map.groupBy(s.cases, (c) => c.module);
  for (const [name, list] of [...modules].sort()) {
    const n = (st) => list.filter((c) => c.status === st).length;
    md.push(`| ${name} | ${list.length} | ${n('passed')} | ${n('failed')} | ${n('skipped')} |`);
  }
  md.push('');
}
md.push('## Failures', '');
const failures = all.filter((c) => c.status === 'failed');
if (!failures.length) md.push('None.', '');
for (const f of failures)
  md.push(
    `### ${f.id} ${f.group} > ${f.title}`,
    '',
    `\`${f.file}\``,
    '',
    '```text',
    f.failure,
    '```',
    '',
  );
md.push('## Coverage gaps', '', `Files under ${GAP}% line coverage, lowest first.`, '');
for (const s of present) {
  const gaps = s.files.filter((f) => f.lines < GAP);
  md.push(`### ${s.name}`, '');
  if (s.noCoverage) {
    md.push(
      'Not measured: the server runs in a separate process. Backend coverage comes from the backend suite.',
      '',
    );
    continue;
  }
  if (!gaps.length) {
    md.push('None.', '');
    continue;
  }
  md.push('| File | Statements | Branches | Functions | Lines |', '|---|---:|---:|---:|---:|');
  for (const f of gaps) md.push(`| ${f.file} | ${METRICS.map((m) => pct(f[m])).join(' | ')} |`);
  md.push('');
}
md.push('## Report files', '');
md.push('| Report | Location |', '|---|---|');
for (const s of present) {
  md.push(`| ${s.name} JUnit XML | \`reports/${s.key}/junit.xml\` |`);
  md.push(`| ${s.name} results JSON | \`reports/${s.key}/results.json\` |`);
  if (s.noCoverage) {
    md.push(
      `| ${s.name} report (Markdown, HTML) and API reference | \`reports/${s.key}/api-test-report.md\`, \`.html\`, \`api-reference.md\` |`,
    );
    continue;
  }
  md.push(`| ${s.name} coverage HTML (not committed) | \`reports/${s.key}/coverage/index.html\` |`);
  md.push(`| ${s.name} coverage summary JSON | \`reports/${s.key}/coverage-summary.json\` |`);
  md.push(`| ${s.name} LCOV (not committed) | \`reports/${s.key}/coverage/lcov.info\` |`);
}
md.push(
  '| Test case sheet | `reports/test-cases.csv` |',
  '| This summary | `reports/summary.md`, `reports/summary.html` |',
  '',
);
writeFileSync(path.join(out, 'summary.md'), md.join('\n'));

// ---- HTML ----
const badge = (status) => `<span class="st ${status}">${status}</span>`;
const covCell = (v) => `<td class="num ${v < GAP ? 'low' : ''}">${pct(v)}</td>`;
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Test summary</title>
<style>
body{font:15px/1.5 system-ui,sans-serif;margin:0;color:#1f2328;background:#f6f8fa}
main{max-width:1200px;margin:0 auto;padding:24px}
h1{margin:0 0 4px}h2{margin-top:32px}
.muted{color:#57606a}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:16px 0}
.card{background:#fff;border:1px solid #d0d7de;border-radius:8px;padding:12px 16px}
.card b{display:block;font-size:28px;font-variant-numeric:tabular-nums}
table{border-collapse:collapse;width:100%;background:#fff;border:1px solid #d0d7de;margin:8px 0 16px}
th,td{padding:6px 10px;border-bottom:1px solid #eaeef2;text-align:left;vertical-align:top}
th{background:#f6f8fa;position:sticky;top:0}
.num{text-align:right;font-variant-numeric:tabular-nums}
.low{color:#b35900;font-weight:600}
.st{padding:1px 8px;border-radius:10px;font-size:13px;font-weight:600}
.passed{background:#dafbe1;color:#116329}.failed{background:#ffebe9;color:#a40e26}.skipped{background:#fff8c5;color:#7d4e00}
pre{white-space:pre-wrap;background:#fff5f5;padding:8px;border-radius:6px;margin:4px 0 0}
details summary{cursor:pointer;font-weight:600;margin:8px 0}
input{padding:6px 10px;width:320px;max-width:100%;border:1px solid #d0d7de;border-radius:6px}
</style></head><body><main>
<h1>Test summary</h1>
<p class="muted">Generated ${esc(generated)} by <code>npm run test:report</code>.</p>
<div class="cards">
<div class="card">Total<b>${totals.total}</b></div>
<div class="card">Passed<b style="color:#116329">${totals.passed}</b></div>
<div class="card">Failed<b style="color:${totals.failed ? '#a40e26' : 'inherit'}">${totals.failed}</b></div>
<div class="card">Skipped<b>${totals.skipped}</b></div>
<div class="card">Duration<b>${ms(totals.duration)}</b></div>
</div>
<h2>Suites</h2>
<table><thead><tr><th>Suite</th><th class="num">Total</th><th class="num">Passed</th><th class="num">Failed</th><th class="num">Skipped</th><th class="num">Duration</th>${METRICS.map((m) => `<th class="num">${m}</th>`).join('')}<th>Reports</th></tr></thead><tbody>
${suites
  .map((s) =>
    s.missing
      ? `<tr><td>${s.name}</td><td colspan="10">No results found.</td></tr>`
      : `<tr><td>${s.name}</td><td class="num">${s.total}</td><td class="num">${s.passed}</td><td class="num">${s.failed}</td><td class="num">${s.skipped}</td><td class="num">${ms(s.duration)}</td>${METRICS.map((m) => covCell(s.coverage?.[m]?.pct)).join('')}<td>${s.noCoverage ? `<a href="${s.key}/api-test-report.html">report</a>` : `<a href="${s.key}/coverage/index.html">coverage</a>`} · <a href="${s.key}/junit.xml">JUnit</a> · <a href="${s.key}/results.json">JSON</a></td></tr>`,
  )
  .join('\n')}
</tbody></table>
<p><a href="test-cases.csv">Download the test case sheet (CSV)</a></p>
<h2>Failures</h2>
${failures.length ? failures.map((f) => `<p><b>${f.id}</b> ${esc(f.group)} &gt; ${esc(f.title)}<br><code>${esc(f.file)}</code></p><pre>${esc(f.failure)}</pre>`).join('') : '<p>None.</p>'}
<h2>Coverage by file</h2>
<p class="muted">Lowest line coverage first. Values under ${GAP}% are highlighted.</p>
${present
  .map(
    (
      s,
    ) => `<details${s.files.some((f) => f.lines < GAP) ? ' open' : ''}><summary>${s.name} (${s.files.length} files)</summary>
<table><thead><tr><th>File</th>${METRICS.map((m) => `<th class="num">${m}</th>`).join('')}</tr></thead><tbody>
${s.files.map((f) => `<tr><td>${esc(f.file)}</td>${METRICS.map((m) => covCell(f[m])).join('')}</tr>`).join('\n')}
</tbody></table></details>`,
  )
  .join('\n')}
<h2>Test cases</h2>
<input type="search" id="filter" placeholder="Filter by name, module or status" aria-label="Filter test cases">
<table id="cases"><thead><tr><th>ID</th><th>Suite</th><th>Module</th><th>Test case</th><th>Status</th><th class="num">Duration</th></tr></thead><tbody>
${all.map((c) => `<tr><td>${c.id}</td><td>${c.suite}</td><td>${esc(c.module)}</td><td>${esc(c.group)} &gt; ${esc(c.title)}</td><td>${badge(c.status)}</td><td class="num">${ms(c.duration)}</td></tr>`).join('\n')}
</tbody></table>
<script>
document.getElementById('filter').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase();
  for (const row of document.querySelectorAll('#cases tbody tr')) row.hidden = !row.textContent.toLowerCase().includes(q);
});
</script>
</main></body></html>
`;
writeFileSync(path.join(out, 'summary.html'), html);

console.log(`\n=== Combined summary ===`);
for (const s of present) {
  console.log(
    `${s.name}: ${s.passed}/${s.total} passed, ${s.failed} failed, ${s.skipped} skipped, lines ${pct(s.coverage?.lines?.pct)}`,
  );
}
console.log(`Wrote reports/summary.html, reports/summary.md and reports/test-cases.csv`);
const failedRun = Object.values(exitCodes).some((code) => code !== 0);
process.exit(totals.failed || failedRun || present.length < SUITES.length ? 1 : 0);
