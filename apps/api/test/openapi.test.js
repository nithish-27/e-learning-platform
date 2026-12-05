// The API reference must not drift: every example matches its schema exactly, and every
// error example sits under the status its code is sent with.
import { describe, expect, it } from 'vitest';
import { buildDocument, operations } from '../src/docs/openapi.js';

const entries = Object.entries(operations).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, operation]) => ({ path, method, operation })),
);

// z.object drops unknown keys, so equality also catches fields the schema does not describe.
function expectMatches(schema, value, where) {
  const result = schema.safeParse(value);
  expect(result.success, `${where}: ${result.error?.message}`).toBe(true);
  expect(result.data, where).toEqual(value);
}

describe('OpenAPI document', () => {
  it('builds with every contract endpoint and a tag on each', () => {
    const document = buildDocument();
    const ops = Object.values(document.paths).flatMap((methods) => Object.values(methods));
    expect(ops).toHaveLength(31);
    const tags = new Set(document.tags.map((tag) => tag.name));
    for (const operation of ops) expect(tags.has(operation.tags[0])).toBe(true);
  });

  it.each(entries)('$method $path: examples match their schemas', ({ path, method, operation }) => {
    const body = operation.requestBody?.content['application/json'];
    if (body?.example) expectMatches(body.schema, body.example, `${method} ${path} request`);
    for (const [status, response] of Object.entries(operation.responses)) {
      const content = response.content?.['application/json'];
      if (!content) continue;
      expect(content.examples, `${method} ${path} ${status} has examples`).toBeTruthy();
      for (const [name, { value }] of Object.entries(content.examples)) {
        const where = `${method} ${path} ${status} ${name}`;
        expectMatches(content.schema, value, where);
        if (value.error) expect(name, where).toBe(value.error.code);
      }
    }
  });

  it('documents a success example for every operation', () => {
    for (const { path, method, operation } of entries) {
      const [status, response] = Object.entries(operation.responses)[0];
      const hasBody = Boolean(response.content);
      expect(Number(status) === 204 || hasBody, `${method} ${path}`).toBe(true);
    }
  });
});
