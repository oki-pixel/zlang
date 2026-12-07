// Checks the slang dataset before you commit: `npm run validate-data`
import { readFileSync } from 'node:fs';

const LANGS = ['en', 'fr', 'zh'];
const REGISTERS = ['neutral', 'casual', 'very informal', 'vulgar'];
const FRESHNESS = ['evergreen', 'trending', 'dated'];
const TOPICS = ['greetings', 'emotions', 'food', 'dating', 'school-work', 'money', 'internet', 'going-out'];
let errors = 0;
const ids = new Set();
const fail = (id, msg) => { errors++; console.error(`✗ ${id}: ${msg}`); };

for (const lang of LANGS) {
  const data = JSON.parse(readFileSync(new URL(`../src/data/${lang}.json`, import.meta.url)));
  for (const e of data) {
    if (ids.has(e.id)) fail(e.id, 'duplicate id');
    ids.add(e.id);
    if (e.lang !== lang) fail(e.id, `lang should be ${lang}`);
    for (const f of ['term', 'meaning']) if (!e[f]) fail(e.id, `missing ${f}`);
    if (lang === 'zh' && !e.pinyin) fail(e.id, 'Chinese entries need pinyin');
    if (!REGISTERS.includes(e.register)) fail(e.id, `bad register "${e.register}"`);
    if (!FRESHNESS.includes(e.freshness)) fail(e.id, `bad freshness "${e.freshness}"`);
    if (!(e.difficulty >= 1 && e.difficulty <= 5)) fail(e.id, 'difficulty must be 1-5');
    if (!e.topic?.length || e.topic.some((t) => !TOPICS.includes(t))) fail(e.id, `topics must be from: ${TOPICS.join(', ')}`);
    if (!e.examples?.length) fail(e.id, 'needs at least one example');
    for (const other of LANGS.filter((l) => l !== lang)) {
      if (!e.equivalents?.[other]?.length) fail(e.id, `missing equivalents.${other}`);
      for (const ex of e.examples || []) if (!ex[other]) fail(e.id, `example missing ${other} translation`);
    }
  }
  console.log(`${lang}: ${data.length} entries`);
}
if (errors) { console.error(`\n${errors} problem(s) found.`); process.exit(1); }
console.log('✓ Dataset looks good.');
