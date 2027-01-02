/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTS, check } from '../public/checker.js';

const found = (prompt) => check(prompt).filter(({ match }) => match !== null).map(({ id }) => id);

const PROMPTS = {
  'Write an email to our customers about the new opening hours.': ['task', 'context', 'format'],
  'How do I fix a leaking tap?': ['task'],
  'Please summarise the text below in at most 80 words. Input: a note': ['task', 'material', 'limits', 'example'],
  'Aşağıdaki metni müşterilerimiz için en fazla 100 kelimeyle özetle, madde madde yaz. Örneğin: kısa': ['task', 'context', 'material', 'limits', 'format', 'example'],
  'Bana bir tablo hazırlar mısın?': ['task', 'format'],
  'Bu yazı çok uzun': [],
  'The rewriter is here': [],
  '': []
};
for (const [prompt, parts] of Object.entries(PROMPTS)) {
  test(`finds ${parts.join(', ') || 'nothing'} in: ${prompt || 'an empty prompt'}`, () => assert.deepEqual(found(prompt), parts));
}

for (const { id, line } of PARTS) {
  test(`the line that the ${id} button adds is found as ${id} and has a gap to fill`, () => {
    assert.ok(found(line).includes(id));
    assert.match(line, /\[[^\]]+\]/);
  });
}

test('a long prompt is checked in a moment', () => {
  const start = performance.now();
  check('make the thing and then '.repeat(340));
  check(`"${'a '.repeat(4000)}`);
  check('0'.repeat(8000));
  assert.ok(performance.now() - start < 500);
});

test('every template holds a task, its context, limits and a format, as the page says', () => {
  const html = readFileSync('public/index.html', 'utf8');
  const templates = [...html.match(/<div class="templates">([\s\S]*?)<\/section>/)[1].matchAll(/<pre>([\s\S]*?)<\/pre>/g)].map(([, text]) => text);
  assert.ok(templates.length > 3);
  for (const text of templates) for (const part of ['task', 'context', 'limits', 'format']) assert.ok(found(text).includes(part), `${part} is missing in: ${text.slice(0, 60)}`);
});
