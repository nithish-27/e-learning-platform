// Writes the OpenAPI document to docs/api/openapi.json (npm run docs:openapi).
import { writeFileSync } from 'node:fs';
import { buildDocument } from './openapi.js';

const target = new URL('../../../../docs/api/openapi.json', import.meta.url);
writeFileSync(target, `${JSON.stringify(buildDocument(), null, 2)}\n`);
console.log(`Wrote ${target.pathname}`);
