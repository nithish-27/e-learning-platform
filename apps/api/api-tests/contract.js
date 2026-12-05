// The API contract (endpoints E01 to E31) read from docs/system-architecture.md, the source of
// truth, and the routes the Express app actually registers.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../..');
export const CONTRACT_FILE = 'docs/system-architecture.md';

const ACCESS = { P: 'Public', U: 'Any logged-in user', A: 'Admin', S: 'Student' };

// | E07 | `POST /admin/courses` | Courses | Create | A | Bearer | title, ... | 201 AdminCourse | lengths |
export function readContract() {
  const text = readFileSync(path.join(root, CONTRACT_FILE), 'utf8');
  const rows = [...text.matchAll(/^\| (E\d{2}) \| `(\w+) ([^`]+)` \|(.+)\|\s*$/gm)];
  return rows.map(([, id, method, rel, rest]) => {
    const [module, description, access, auth, input, success, validation] = rest
      .split('|')
      .map((cell) => cell.trim());
    const fullPath = rel.startsWith('/api/') ? rel : `/api/v1${rel}`;
    return {
      id,
      method,
      path: fullPath,
      module,
      description,
      access: ACCESS[access] ?? access,
      auth,
      input,
      success,
      validation,
      pattern: new RegExp(`^${fullPath.replace(/:\w+/g, '[^/]+')}$`),
    };
  });
}

// Matches a concrete request to its contract endpoint.
export function endpointOf(contract, method, url) {
  const pathname = new URL(url, 'http://x').pathname;
  return contract.find((e) => e.method === method && e.pattern.test(pathname))?.id ?? null;
}

// Every route registered on the app, read from Express's own route table.
export async function implementedRoutes() {
  const { createApp } = await import('../src/app.js');
  const { createLogger } = await import('../src/lib/logger.js');
  const env = {
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    UPLOAD_DIR: path.join(root, 'uploads'),
    JWT_ACCESS_SECRET: 'inventory-only-value-not-a-real-secret',
    APP_ORIGIN: 'http://localhost:5173',
  };
  const app = createApp({ env, logger: createLogger(env) });
  const routes = new Set();
  const walk = (stack, prefix) => {
    for (const layer of stack) {
      if (layer.route) {
        for (const method of Object.keys(layer.route.methods)) {
          const full = `${prefix}${layer.route.path}`.replace(/\/$/, '') || '/';
          routes.add(`${method.toUpperCase()} ${full}`);
        }
      } else if (layer.name === 'router') {
        const mount =
          typeof layer.rawPath === 'string' && layer.rawPath !== '/' ? layer.rawPath : '';
        walk(layer.handle.stack, prefix + mount);
      }
    }
  };
  walk(app.router.stack, '');
  return [...routes].map((route) => {
    const [method, routePath] = route.split(' ');
    return { method, path: routePath };
  });
}
