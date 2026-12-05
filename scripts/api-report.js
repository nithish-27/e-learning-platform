// API testing report. Runs the HTTP suite against the real server (application/server/api-tests), then
// builds the inventory, the API reference and the report from what actually happened:
//   reports/api-testing/results.json         Vitest results (machine-readable)
//   reports/api-testing/calls.jsonl          every HTTP call: request, expected, actual, timing
//   reports/api-testing/endpoint-results.json per-endpoint summary (machine-readable)
//   reports/api-testing/api-test-report.md / .html
//   reports/api-testing/api-reference.md
//   reports/api-testing/api-test-cases.csv
// Usage: npm run api:test:report                 run everything, then write the reports
//        npm run api:test:report -- auth attempts run only those files (a partial report)
//        npm run api:inventory                    reports from the last run, no new run
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apiDir = path.join(root, 'application/server');
const out = path.join(root, 'reports/api-testing');
const args = process.argv.slice(2);
const skipRun = args.includes('--skip-run');
const filters = args.filter((a) => !a.startsWith('--'));

let runExit = null;
if (!skipRun) {
  const run = spawnSync(
    'npx',
    [
      'vitest',
      'run',
      '--config',
      'api-tests/vitest.config.js',
      '--reporter=default',
      '--reporter=json',
      '--reporter=junit',
      '--outputFile.json=../../reports/api-testing/results.json',
      '--outputFile.junit=../../reports/api-testing/junit.xml',
      ...filters,
    ],
    { cwd: apiDir, stdio: 'inherit' },
  );
  runExit = run.status;
}

const { readContract, implementedRoutes, CONTRACT_FILE } = await import(
  path.join(apiDir, 'api-tests/contract.js')
);
const { buildDocument, createDocsRouter } = await import(path.join(apiDir, 'src/docs/openapi.js'));

const contract = readContract();
const results = JSON.parse(readFileSync(path.join(out, 'results.json'), 'utf8'));
const calls = existsSync(path.join(out, 'calls.jsonl'))
  ? readFileSync(path.join(out, 'calls.jsonl'), 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
  : [];
const openapi = buildDocument();

// ---- Implemented routes, read from the app (plus the development-only docs router) ----
const implemented = await implementedRoutes();
const docsRoutes = [];
for (const layer of createDocsRouter().stack) {
  if (layer.route) {
    for (const m of Object.keys(layer.route.methods))
      docsRoutes.push({ method: m.toUpperCase(), path: `/api${layer.route.path}` });
  }
}
const routeKey = (method, p) => `${method} ${p.replace(/\{(\w+)\}/g, ':$1')}`;
const implementedKeys = new Set(implemented.map((r) => routeKey(r.method, r.path)));
const contractKeys = new Set(contract.map((e) => routeKey(e.method, e.path)));
const undocumentedRoutes = [
  ...implemented.filter((r) => !contractKeys.has(routeKey(r.method, r.path))),
  ...docsRoutes.map((r) => ({ ...r, note: 'development only (not served in production)' })),
];

// ---- Tests, mapped to endpoints by the id in their describe block or title ----
const tagOf = (title) => title.match(/^\[([\w-]+)\]/)?.[1] ?? 'other';
// Vitest failure messages carry ANSI colours.
// eslint-disable-next-line no-control-regex
const plain = (s) => String(s).replace(/\u001b\[[0-9;]*m/g, '');
const tests = [];
for (const file of results.testResults) {
  const rel = path.relative(root, file.name);
  for (const t of file.assertionResults) {
    const id =
      t.ancestorTitles[0]?.match(/^(E\d{2})\b/)?.[1] ?? t.title.match(/\b(E\d{2})\b/)?.[1] ?? null;
    const fullName = [...t.ancestorTitles, t.title].join(' > ');
    tests.push({
      endpoint: id,
      file: rel,
      module: path.basename(rel).replace('.api.test.js', ''),
      group: t.ancestorTitles.join(' > '),
      title: t.title,
      fullName,
      category: tagOf(t.title),
      status: t.status === 'pending' || t.status === 'todo' ? 'skipped' : t.status,
      duration: t.duration ?? 0,
      failure: plain(t.failureMessages.join('\n')).split('\n').slice(0, 8).join('\n'),
      calls: calls.filter((c) => c.file === rel && c.test === fullName),
    });
  }
}

// ---- Envelope checks over every recorded response ----
const envelopeProblem = (c) => {
  const body = c.response.body;
  // Preflight requests are answered by Express itself and are not contract endpoints.
  if (c.method === 'OPTIONS') return null;
  if (c.status === 204) return body ? '204 with a body' : null;
  if (c.path.startsWith('/uploads/')) return null;
  if (!/application\/json/.test(c.response.contentType ?? '')) return 'not JSON';
  // Bodies over 4000 characters are logged truncated, as a string.
  if (typeof body === 'string') {
    const start = c.status >= 400 ? '{"error":{' : '{"data":';
    return body.startsWith(start) ? null : 'unexpected body';
  }
  if (c.status >= 400) {
    const e = body?.error;
    if (
      !e ||
      typeof e.code !== 'string' ||
      typeof e.message !== 'string' ||
      !Array.isArray(e.details)
    )
      return 'error envelope missing code, message or details';
    return null;
  }
  return body && 'data' in body ? null : 'success envelope missing data';
};
const envelopeIssues = calls
  .map((c) => ({ c, problem: envelopeProblem(c) }))
  .filter((x) => x.problem);

// ---- Per endpoint ----
const pick = (id, list, match) =>
  list.find((c) => c.test?.startsWith(`${id} `) && match(c)) ?? list.find(match) ?? null;
const opOf = (e) => openapi.paths[e.path.replace(/:(\w+)/g, '{$1}')]?.[e.method.toLowerCase()];
const endpoints = contract.map((e) => {
  const own = tests.filter((t) => t.endpoint === e.id);
  const ownCalls = calls.filter((c) => c.endpoint === e.id);
  const op = opOf(e);
  const documentedStatuses = op
    ? Object.keys(op.responses)
        .map(Number)
        .sort((a, b) => a - b)
    : [];
  const observed = [...new Set(ownCalls.map((c) => c.status))].sort((a, b) => a - b);
  const errors = new Map();
  for (const c of ownCalls) {
    if (c.status >= 400 && c.response.body?.error) {
      const key = `${c.status} ${c.response.body.error.code}`;
      if (!errors.has(key)) errors.set(key, c.response.body.error.message);
    }
  }
  const count = (s) => own.filter((t) => t.status === s).length;
  return {
    ...e,
    pattern: undefined,
    implemented: implementedKeys.has(routeKey(e.method, e.path)),
    inOpenApi: Boolean(op),
    tested: own.length > 0 && ownCalls.length > 0,
    tests: own.length,
    passed: count('passed'),
    failed: count('failed'),
    skipped: count('skipped'),
    calls: ownCalls.length,
    categories: [...new Set(own.map((t) => t.category))].sort(),
    documentedStatuses,
    observedStatuses: observed,
    documentedButNotObserved: documentedStatuses.filter((s) => !observed.includes(s)),
    observedButNotDocumented: observed.filter((s) => !documentedStatuses.includes(s)),
    errors: [...errors]
      .map(([key, message]) => ({
        status: Number(key.split(' ')[0]),
        code: key.split(' ')[1],
        message,
      }))
      .sort((a, b) => a.status - b.status || a.code.localeCompare(b.code)),
    // Prefer calls made by the endpoint's own tests over fixture calls from other tests.
    exampleSuccess: pick(e.id, ownCalls, (c) => c.status < 300 && c.expectedStatus === c.status),
    exampleError: pick(
      e.id,
      ownCalls,
      (c) => c.status >= 400 && c.status !== 401 && c.status !== 403,
    ),
    op,
  };
});

// The OpenAPI operation and examples stay out of the JSON summary.
const stripInternal = (e) =>
  Object.fromEntries(
    Object.entries(e).filter(([k]) => !['op', 'exampleSuccess', 'exampleError'].includes(k)),
  );

const totals = {
  endpointsDocumented: contract.length,
  endpointsImplemented: endpoints.filter((e) => e.implemented).length,
  endpointsTested: endpoints.filter((e) => e.tested).length,
  tests: tests.length,
  passed: tests.filter((t) => t.status === 'passed').length,
  failed: tests.filter((t) => t.status === 'failed').length,
  skipped: tests.filter((t) => t.status === 'skipped').length,
  calls: calls.length,
  durationMs: Math.max(...results.testResults.map((f) => f.endTime)) - results.startTime,
};
totals.passRate = totals.tests ? (totals.passed / totals.tests) * 100 : 0;
const generated = new Date().toISOString();
const environment = {
  node: process.version,
  platform: `${os.type()} ${os.release()}`,
  server:
    'node application/server/src/server.js, NODE_ENV=test, one process per test file on a free local port',
  database:
    'MongoDB 8 replica set, database elearn_api_test (dropped and re-created per test file)',
  data: 'Admin seeded with the db:seed function; all other data created through the API; test-only credentials',
  partialRun: filters.length ? `only: ${filters.join(', ')}` : null,
};

writeFileSync(
  path.join(out, 'endpoint-results.json'),
  `${JSON.stringify(
    {
      generated,
      environment,
      totals,
      endpoints: endpoints.map(stripInternal),
      undocumentedRoutes,
      envelopeIssues: envelopeIssues.map(({ c, problem }) => ({
        problem,
        method: c.method,
        path: c.path,
        status: c.status,
        test: c.test,
      })),
    },
    null,
    2,
  )}\n`,
);

// ---- CSV of test cases ----
const csvCell = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
const csvRows = [
  [
    'Test ID',
    'Endpoint',
    'Module',
    'Category',
    'Scenario',
    'Requests (method path: expected -> actual)',
    'Status',
    'Duration (ms)',
    'Failure',
  ],
  ...tests.map((t, i) => [
    `API-HTTP-${String(i + 1).padStart(3, '0')}`,
    t.endpoint ?? 'shared',
    t.module,
    t.category,
    t.fullName,
    t.calls
      .map((c) => `${c.method} ${c.path}: ${c.expectedStatus ?? '-'} -> ${c.status}`)
      .join('; '),
    t.status,
    Math.round(t.duration),
    t.failure,
  ]),
];
writeFileSync(
  path.join(out, 'api-test-cases.csv'),
  `${csvRows.map((r) => r.map(csvCell).join(',')).join('\n')}\n`,
);

// ---- Helpers for the documents ----
const json = (v) => JSON.stringify(v, null, 2);
const ms = (n) => (n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${Math.round(n)} ms`);
const yes = (b) => (b ? 'yes' : '**no**');
const resolveRef = (schema) => {
  if (!schema) return null;
  if (schema.$ref) return openapi.components?.schemas?.[schema.$ref.split('/').pop()] ?? schema;
  return schema;
};
const requestSchemaOf = (op) => {
  const content = op?.requestBody?.content ?? {};
  const [type] = Object.keys(content);
  return type ? { type, schema: resolveRef(content[type].schema) } : null;
};
const paramsOf = (op) =>
  (op?.parameters ?? []).map((p) => `\`${p.name}\` (${p.in}${p.required ? ', required' : ''})`);
const headersFor = (e) => {
  const list = [];
  if (e.auth === 'Bearer') list.push('`Authorization: Bearer <access token>`');
  if (e.auth === 'Cookie')
    list.push('`Cookie: refreshToken=<token>` (set by login)', `\`Origin: <APP_ORIGIN>\``);
  if (['POST', 'PUT', 'PATCH'].includes(e.method))
    list.push(
      e.id === 'E11' ? '`Content-Type: multipart/form-data`' : '`Content-Type: application/json`',
    );
  return list.length ? list.join(', ') : 'none';
};
const example = (c) =>
  c
    ? `Recorded from test "${c.test}":\n\n\`\`\`http\n${c.method} ${c.path}\n\`\`\`\n\n${
        c.request.body !== undefined && c.request.body !== null
          ? `Request body:\n\n\`\`\`json\n${typeof c.request.body === 'string' ? c.request.body : json(c.request.body)}\n\`\`\`\n\n`
          : ''
      }Response ${c.status}:\n\n\`\`\`json\n${c.response.body === null ? '(empty body)' : json(c.response.body)}\n\`\`\`\n`
    : '_No recorded example._\n';
const MODULE_ORDER = [...new Set(contract.map((e) => e.module))];

// ---- API reference (Markdown) ----
const ref = [];
ref.push('# API reference', '');
ref.push(
  `Generated ${generated} by \`npm run api:test:report\`. Endpoint list and rules from the contract table in \`${CONTRACT_FILE}\`; request schemas and documented responses from the OpenAPI document (\`docs/api/openapi.json\`, built from the same Zod schemas the routes validate with); every example below is a real request and response recorded while the API tests ran against the running server. Tokens, cookies and passwords are replaced with placeholders.`,
  '',
);
ref.push(
  'All paths except `/api/health` are under `/api/v1`. Success bodies are `{ data }` or `{ data, meta }`; errors are `{ error: { code, message, details } }`.',
  '',
);
ref.push(
  '## Inventory',
  '',
  '| ID | Method | Path | Module | Access | Documented | In OpenAPI | Implemented | Tested |',
  '|---|---|---|---|---|---|---|---|---|',
);
for (const e of endpoints)
  ref.push(
    `| ${e.id} | ${e.method} | \`${e.path}\` | ${e.module} | ${e.access} | yes | ${yes(e.inOpenApi)} | ${yes(e.implemented)} | ${yes(e.tested)} |`,
  );
ref.push('', 'Routes the server has that are not in the contract:', '');
for (const r of undocumentedRoutes)
  ref.push(`- \`${r.method} ${r.path}\`${r.note ? ` (${r.note})` : ''}`);
ref.push('');
for (const module of MODULE_ORDER) {
  ref.push(`## ${module}`, '');
  for (const e of endpoints.filter((x) => x.module === module)) {
    const body = requestSchemaOf(e.op);
    ref.push(`### ${e.id} ${e.method} ${e.path}`, '');
    ref.push(`${e.description}.${e.op?.description ? ` ${e.op.description}` : ''}`, '');
    ref.push('| | |', '|---|---|');
    ref.push(
      `| Module | ${e.module} |`,
      `| Access | ${e.access} |`,
      `| Authentication | ${e.auth} |`,
      `| Headers | ${headersFor(e)} |`,
    );
    ref.push(
      `| Parameters | ${paramsOf(e.op).join(', ') || 'none'} |`,
      `| Input (contract) | ${e.input} |`,
      `| Success (contract) | ${e.success} |`,
      `| Validation (contract) | ${e.validation} |`,
    );
    ref.push(
      `| Documented responses | ${e.documentedStatuses.join(', ') || 'none'} |`,
      `| Responses seen in tests | ${e.observedStatuses.join(', ') || 'none'} |`,
      '',
    );
    if (body)
      ref.push(
        `Request body schema (\`${body.type}\`):`,
        '',
        '```json',
        json(body.schema),
        '```',
        '',
      );
    ref.push('**Success example**', '', example(e.exampleSuccess));
    ref.push('**Error example**', '', example(e.exampleError));
    if (e.errors.length) {
      ref.push(
        'Errors returned during testing:',
        '',
        '| Status | Code | Message |',
        '|---|---|---|',
      );
      for (const x of e.errors) ref.push(`| ${x.status} | \`${x.code}\` | ${x.message} |`);
      ref.push('');
    }
  }
}
writeFileSync(path.join(out, 'api-reference.md'), ref.join('\n'));

// ---- Report (Markdown) ----
const failures = tests.filter((t) => t.status === 'failed');
const untested = endpoints.filter((e) => !e.tested);
const missing = endpoints.filter((e) => !e.implemented);
const docGaps = endpoints.filter((e) => e.observedButNotDocumented.length);
const securityTests = tests.filter((t) => ['security', 'role', 'auth'].includes(t.category));
const statusCounts = Object.entries(
  calls.reduce((acc, c) => ({ ...acc, [c.status]: (acc[c.status] ?? 0) + 1 }), {}),
).sort(([a], [b]) => a - b);
const codeCounts = Object.entries(
  calls.reduce((acc, c) => {
    const code = c.response.body?.error?.code;
    return code ? { ...acc, [code]: (acc[code] ?? 0) + 1 } : acc;
  }, {}),
).sort(([, a], [, b]) => b - a);
const durations = calls.map((c) => c.durationMs).sort((a, b) => a - b);
const pctile = (p) =>
  durations[Math.min(durations.length - 1, Math.floor((p / 100) * durations.length))] ?? 0;
const slowest = [...calls].sort((a, b) => b.durationMs - a.durationMs).slice(0, 5);

const SECURITY_CHECKS = [
  [
    'Students are refused on every admin endpoint (403 FORBIDDEN)',
    (t) => t.category === 'role' && /refuses a student/.test(t.title),
  ],
  [
    'Admins are refused on every student endpoint (403 FORBIDDEN)',
    (t) => t.category === 'role' && /refuses an admin/.test(t.title),
  ],
  [
    'Every protected endpoint answers 401 without a token or with a forged one',
    (t) =>
      t.category === 'auth' && /answers 401 (without a token|for a token signed)/.test(t.title),
  ],
  [
    'Expired, tampered, wrong-audience and role-forged tokens are refused',
    (t) => /expired|forged admin role|tampered|wrongly signed/.test(t.title),
  ],
  [
    'Correct answers are not sent before submission (start, summary, list, in-progress result)',
    (t) =>
      /without (correct answers|questions or answers)|no questions or answers|without the questions or answers/.test(
        t.title,
      ) ||
      (t.endpoint === 'E25' && t.category === 'success'),
  ],
  [
    'Duplicate attempts are prevented (resume, concurrent start, second attempt, second submit)',
    (t) => ['E27', 'E28'].includes(t.endpoint) && t.category === 'duplicate',
  ],
  [
    'Scores are computed on the server; a client-sent score is rejected',
    (t) => /scores on the server|client is rejected/.test(t.title),
  ],
  [
    'Students cannot read or submit other students’ attempts',
    (t) => /another student|other students/.test(t.title),
  ],
  ['Registration cannot create an admin', (t) => /cannot register as an admin/.test(t.title)],
  [
    'Refresh and logout refuse foreign origins; refresh tokens rotate and reuse revokes the session',
    (t) => /Origin|rotates the cookie/.test(t.title),
  ],
  [
    'Query operators are rejected instead of being used in filters',
    (t) => /operators/.test(t.title),
  ],
  ['Rate limits apply to login, registration and all API routes', (t) => t.module === 'ratelimit'],
  [
    'Security headers are sent; other origins get no CORS access',
    (t) => /security headers|CORS/.test(t.title),
  ],
];
const securityRows = SECURITY_CHECKS.map(([label, match]) => {
  const list = tests.filter(match);
  const failed = list.filter((t) => t.status !== 'passed').length;
  return {
    label,
    count: list.length,
    verdict: list.length === 0 ? 'NOT TESTED' : failed ? `FAIL (${failed})` : 'PASS',
  };
});

const md = [];
md.push('# API testing report', '');
md.push('## 1. Executive summary', '');
md.push('| | |', '|---|---|');
md.push(
  '| Project | E-Learning Platform API (`application/server`) |',
  `| Date | ${generated} |`,
  `| Environment | ${environment.server}; ${environment.database}; Node ${environment.node}; ${environment.platform} |`,
  `| Test data | ${environment.data} |`,
  `| Contract (source of truth) | \`${CONTRACT_FILE}\`, endpoints E01 to E31 |`,
  `| Endpoints documented | ${totals.endpointsDocumented} |`,
  `| Endpoints implemented | ${totals.endpointsImplemented} |`,
  `| Endpoints tested | ${totals.endpointsTested} |`,
  `| Test cases | ${totals.tests} |`,
  `| Passed | ${totals.passed} |`,
  `| Failed | ${totals.failed} |`,
  `| Skipped | ${totals.skipped} |`,
  `| Pass rate | ${totals.passRate.toFixed(1)}% |`,
  `| HTTP requests made | ${totals.calls} recorded (plus ${calls.length ? 'unrecorded bulk requests in the 300-request rate limit test' : 'none'}) |`,
  `| Duration | ${ms(totals.durationMs)} |`,
);
if (environment.partialRun) md.push(`| Partial run | ${environment.partialRun} |`);
md.push(
  '',
  'Every number and example in this report comes from the run above: the tests started the real server, sent the requests over HTTP and recorded each response.',
  '',
);

md.push('## 2. Endpoint inventory by module', '');
for (const module of MODULE_ORDER) {
  md.push(
    `### ${module}`,
    '',
    '| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |',
    '|---|---|---|---|---|---:|---:|---:|---|',
  );
  for (const e of endpoints.filter((x) => x.module === module))
    md.push(
      `| ${e.id} | ${e.method} | \`${e.path}\` | ${e.access} | ${yes(e.implemented)} | ${e.tests} | ${e.passed} | ${e.failed} | ${e.categories.join(', ')} |`,
    );
  md.push('');
}
md.push('Implemented but not in the contract:', '');
for (const r of undocumentedRoutes)
  md.push(`- \`${r.method} ${r.path}\`${r.note ? ` (${r.note})` : ''}`);
md.push('');

md.push('## 3. Results by endpoint and scenario', '');
md.push(
  'Each row is one test case. "Requests" lists every HTTP call it made: method, path, expected status (where the test asserts one in the call) and the status the server returned.',
  '',
);
const groups = [
  ...endpoints.map((e) => [e.id, `${e.id} ${e.method} ${e.path}`]),
  [null, 'Shared behaviour (all endpoints)'],
];
for (const [id, label] of groups) {
  const list = tests.filter((t) => t.endpoint === id);
  if (!list.length) continue;
  md.push(
    `### ${label}`,
    '',
    '| Scenario | Type | Requests: expected → actual | Result | Duration |',
    '|---|---|---|---|---:|',
  );
  for (const t of list) {
    const reqs = t.calls.length
      ? t.calls
          .map(
            (c) =>
              `\`${c.method} ${c.path.replace(/[a-f\d]{24}/g, ':id')}\` ${c.expectedStatus ?? '–'} → ${c.status}`,
          )
          .join('<br>')
      : '(no recorded call)';
    md.push(
      `| ${t.title.replace(/^\[[\w-]+\] /, '')} | ${t.category} | ${reqs} | ${t.status === 'passed' ? 'PASS' : t.status.toUpperCase()} | ${ms(t.duration)} |`,
    );
  }
  md.push('');
}

md.push('## 4. Security', '', '| Check | Test cases | Result |', '|---|---:|---|');
for (const r of securityRows) md.push(`| ${r.label} | ${r.count} | ${r.verdict} |`);
md.push(
  '',
  `${securityTests.length} test cases are tagged auth, role or security; ${securityTests.filter((t) => t.status === 'passed').length} passed.`,
  '',
);

md.push('## 5. Responses and errors', '');
md.push('### Status codes returned', '', '| Status | Responses |', '|---|---:|');
for (const [s, n] of statusCounts) md.push(`| ${s} | ${n} |`);
md.push('', '### Error codes returned', '', '| Code | Responses |', '|---|---:|');
for (const [c, n] of codeCounts) md.push(`| \`${c}\` | ${n} |`);
md.push('', '### Envelope conformance', '');
md.push(
  envelopeIssues.length
    ? `${envelopeIssues.length} of ${calls.filter((c) => c.method !== 'OPTIONS').length} responses did not match the documented envelope:\n\n${envelopeIssues.map(({ c, problem }) => `- ${c.method} ${c.path} ${c.status}: ${problem} (${c.test})`).join('\n')}`
    : `All ${calls.filter((c) => c.method !== 'OPTIONS').length} recorded responses match the documented envelope: \`{ data }\` or \`{ data, meta }\` for success, \`{ error: { code, message, details } }\` for errors, and an empty body for 204.`,
  '',
);
const preflight = calls.filter((c) => c.method === 'OPTIONS');
if (preflight.length) {
  md.push(
    `Not counted above: ${preflight.length} OPTIONS request(s) from the CORS check. Express answers OPTIONS itself with \`${preflight[0].status}\` and a plain-text \`Allow\` list, without CORS headers; OPTIONS is not part of the contract.`,
    '',
  );
}
md.push('### Documented versus observed status codes', '');
md.push(
  'Compared with the responses each operation lists in the OpenAPI document. 429 is documented on every operation because one limiter covers all `/api` routes; it is exercised on login, register, refresh and the shared limit. 500 is documented for unexpected failures and is not triggered on purpose; the error handler unit tests cover it.',
  '',
);
md.push(
  '| Endpoint | Documented | Observed | Observed but not documented | Documented but not observed |',
  '|---|---|---|---|---|',
);
for (const e of endpoints)
  md.push(
    `| ${e.id} | ${e.documentedStatuses.join(', ')} | ${e.observedStatuses.join(', ')} | ${e.observedButNotDocumented.join(', ') || '–'} | ${e.documentedButNotObserved.join(', ') || '–'} |`,
  );
md.push('', '### Response times (recorded requests, local machine)', '');
md.push(
  `Median ${pctile(50)} ms, 95th percentile ${pctile(95)} ms, slowest ${durations.at(-1) ?? 0} ms.`,
  '',
);
md.push('| Slowest requests | Status | Time |', '|---|---|---:|');
for (const c of slowest)
  md.push(
    `| ${c.method} ${c.path.replace(/[a-f\d]{24}/g, ':id')} | ${c.status} | ${c.durationMs} ms |`,
  );
md.push('');

md.push(
  '## 6. Final results',
  '',
  '### By module',
  '',
  '| Module | Endpoints | Tested | Tests | Passed | Failed | Skipped |',
  '|---|---:|---:|---:|---:|---:|---:|',
);
for (const module of MODULE_ORDER) {
  const list = endpoints.filter((e) => e.module === module);
  const sum = (k) => list.reduce((a, e) => a + e[k], 0);
  md.push(
    `| ${module} | ${list.length} | ${list.filter((e) => e.tested).length} | ${sum('tests')} | ${sum('passed')} | ${sum('failed')} | ${sum('skipped')} |`,
  );
}
const shared = tests.filter((t) => !t.endpoint);
md.push(
  `| Shared behaviour | – | – | ${shared.length} | ${shared.filter((t) => t.status === 'passed').length} | ${shared.filter((t) => t.status === 'failed').length} | ${shared.filter((t) => t.status === 'skipped').length} |`,
  '',
);
md.push('### Failures', '');
if (!failures.length) md.push('None. No test failed in this run.', '');
for (const f of failures)
  md.push(`#### ${f.fullName}`, '', `\`${f.file}\``, '', '```text', f.failure, '```', '');
md.push(
  '### Endpoints not tested',
  '',
  untested.length
    ? untested.map((e) => `- ${e.id} ${e.method} ${e.path}`).join('\n')
    : 'None: every documented endpoint was called and checked.',
  '',
);
md.push(
  '### Missing functionality',
  '',
  missing.length
    ? missing
        .map((e) => `- ${e.id} ${e.method} ${e.path} is in the contract but not implemented`)
        .join('\n')
    : 'None: every endpoint in the contract is implemented.',
  '',
);
md.push('### Documentation gaps found', '');
md.push(
  docGaps.length
    ? docGaps
        .map(
          (e) =>
            `- ${e.id}: the server returned ${e.observedButNotDocumented.join(', ')}, which the OpenAPI document does not list for this operation.`,
        )
        .join('\n')
    : 'None.',
  '',
);
const findingsFile = path.join(apiDir, 'api-tests/FINDINGS.md');
md.push('### Investigation notes: defects and unresolved issues', '');
md.push(existsSync(findingsFile) ? readFileSync(findingsFile, 'utf8').trim() : '_No notes._', '');
md.push('### Recommendations', '');
const recs = [];
if (failures.length) recs.push('Fix the failing cases above and rerun `npm run api:test:report`.');
if (docGaps.length)
  recs.push(
    'Add the undocumented status codes listed above to the OpenAPI operations (most are 429 from the rate limiters or 400 for malformed ids), so clients can rely on the document.',
  );
recs.push(
  'Run `npm run api:test:report` in CI against a disposable MongoDB so contract regressions fail the build.',
);
recs.push(
  'Rate limits are kept per process in memory; with more than one API instance they would need a shared store to stay accurate.',
);
md.push(recs.map((r) => `- ${r}`).join('\n'), '');
md.push('## Files', '', '| File | Contents |', '|---|---|');
md.push(
  '| `reports/api-testing/api-test-report.md`, `.html` | This report |',
  '| `reports/api-testing/api-reference.md` | Endpoint reference with recorded examples |',
  '| `reports/api-testing/endpoint-results.json` | Per-endpoint results, machine-readable |',
  '| `reports/api-testing/results.json` | Vitest results, machine-readable |',
  '| `reports/api-testing/calls.jsonl` | Every recorded request and response |',
  '| `reports/api-testing/api-test-cases.csv` | Test case sheet |',
  '| `postman/E-Learning-Platform.postman_collection.json` | Postman collection (all 31 endpoints, admin and student journeys, negative and security cases) |',
  '| `reports/postman/newman-run.txt` | Output of the last collection run against a running server |',
  '',
);
const reportMd = md.join('\n');
writeFileSync(path.join(out, 'api-test-report.md'), reportMd);

// ---- Report (HTML): the same content, rendered with a small Markdown subset ----
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
const inline = (s) =>
  esc(s)
    .replace(/&lt;br&gt;/g, '<br>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\b(PASS)\b/g, '<span class="pass">PASS</span>')
    .replace(/\b(FAIL(?: \(\d+\))?|FAILED|NOT TESTED)\b/g, '<span class="fail">$1</span>');
function toHtml(markdown) {
  const lines = markdown.split('\n');
  const html = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const block = [];
      for (i += 1; i < lines.length && !lines[i].startsWith('```'); i += 1) block.push(lines[i]);
      html.push(`<pre>${esc(block.join('\n'))}</pre>`);
    } else if (/^#{1,4} /.test(line)) {
      const level = line.match(/^#+/)[0].length;
      const text = line.slice(level + 1);
      html.push(
        `<h${level} id="${text.toLowerCase().replace(/[^\w]+/g, '-')}">${inline(text)}</h${level}>`,
      );
    } else if (line.startsWith('|')) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith('|'); i += 1) rows.push(lines[i]);
      i -= 1;
      const cells = (r) =>
        r
          .slice(1, -1)
          .split(' | ')
          .map((c) => c.trim());
      const [head, , ...body] = rows;
      html.push(
        `<table><thead><tr>${cells(head)
          .map((c) => `<th>${inline(c)}</th>`)
          .join('')}</tr></thead><tbody>${body
          .map(
            (r) =>
              `<tr>${cells(r)
                .map((c) => `<td>${inline(c)}</td>`)
                .join('')}</tr>`,
          )
          .join('')}</tbody></table>`,
      );
    } else if (line.startsWith('- ')) {
      const items = [];
      for (; i < lines.length && lines[i].startsWith('- '); i += 1) items.push(lines[i].slice(2));
      i -= 1;
      html.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
    } else if (line.trim()) html.push(`<p>${inline(line)}</p>`);
  }
  return html.join('\n');
}
const cards = [
  ['Endpoints documented', totals.endpointsDocumented],
  ['Implemented', totals.endpointsImplemented],
  ['Tested', totals.endpointsTested],
  ['Test cases', totals.tests],
  ['Passed', totals.passed],
  ['Failed', totals.failed],
  ['Skipped', totals.skipped],
  ['Pass rate', `${totals.passRate.toFixed(1)}%`],
];
writeFileSync(
  path.join(out, 'api-test-report.html'),
  `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>API testing report</title>
<style>
body{font:15px/1.5 system-ui,sans-serif;margin:0;color:#1f2328;background:#f6f8fa}
main{max-width:1200px;margin:0 auto;padding:24px}
h2{margin-top:36px;border-bottom:1px solid #d0d7de;padding-bottom:4px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:16px 0}
.card{background:#fff;border:1px solid #d0d7de;border-radius:8px;padding:10px 14px}
.card b{display:block;font-size:26px;font-variant-numeric:tabular-nums}
table{border-collapse:collapse;width:100%;background:#fff;border:1px solid #d0d7de;margin:8px 0 16px;font-size:14px}
th,td{padding:6px 10px;border-bottom:1px solid #eaeef2;text-align:left;vertical-align:top}
th{background:#f6f8fa}
code{background:#eff1f3;padding:1px 4px;border-radius:4px;font-size:13px}
pre{background:#fff;border:1px solid #d0d7de;padding:10px;border-radius:6px;overflow:auto;font-size:13px}
.pass{color:#116329;font-weight:700}.fail{color:#a40e26;font-weight:700}
</style></head><body><main>
<div class="cards">${cards.map(([k, v]) => `<div class="card">${k}<b>${v}</b></div>`).join('')}</div>
${toHtml(reportMd)}
</main></body></html>
`,
);

console.log(
  `\nAPI testing: ${totals.passed}/${totals.tests} passed, ${totals.failed} failed, ${totals.skipped} skipped`,
);
console.log(
  `Endpoints: ${totals.endpointsDocumented} documented, ${totals.endpointsImplemented} implemented, ${totals.endpointsTested} tested`,
);
console.log(
  'Wrote reports/api-testing/api-test-report.md, .html, api-reference.md, endpoint-results.json, api-test-cases.csv',
);
process.exit(totals.failed || (runExit !== null && runExit !== 0) ? 1 : 0);
