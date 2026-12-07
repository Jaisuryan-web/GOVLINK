import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/data/services.json' with { type: 'json' };
import { filterDirectory, languageCodes, officialURL, parseLanguage, parseSaved, scopeCodes } from '../src/lib/catalog.ts';

const categories = data.categories;
const catalog = categories.flatMap(({services}) => services);
const byId = (id) => catalog.find((service) => service.id === id);
const ids = (query, region = 'all', categoryId = '', saved = new Set(), savedOnly = false) =>
  filterDirectory(categories, {query, region, categoryId, saved, savedOnly})
    .flatMap((category) => category.services.map(({id}) => id));

test('each entry has a unique ID, complete translations, a recognized scope and a curated destination', () => {
  assert.equal(new Set(catalog.map((service) => service.id)).size, catalog.length);
  assert.equal(new Set(categories.map((category) => category.id)).size, categories.length);
  for (const item of [...categories, ...catalog]) {
    assert.match(item.id, /^[a-z0-9-]+$/);
    for (const language of languageCodes) assert.ok(item.name[language]?.trim(), `${item.id}: ${language}`);
  }
  for (const item of catalog) {
    assert.ok(officialURL(item.url), item.id);
    assert.ok(scopeCodes.includes(item.scope), item.id);
    assert.ok(['portal', 'guidance'].includes(item.mode), item.id);
    assert.ok(item.keywords.length > 0, item.id);
  }
});

test('destination policy permits reviewed exact HTTPS hosts only, with no user info or query', () => {
  assert.equal(officialURL('https://www.irctc.co.in/').hostname, 'www.irctc.co.in');
  for (const url of ['', 'http://voters.eci.gov.in/', 'https://unlisted.gov.in/',
    'https://voters.eci.gov.in:8443/', 'https://name@voters.eci.gov.in/',
    'https://voters.eci.gov.in/?x=1', 'https://www.example.com/', '/unlisted', ' https://voters.eci.gov.in/']) {
    assert.equal(officialURL(url), null, url);
  }
});

test('search tolerates extra spaces and casing and searches aliases and translated titles', () => {
  assert.deepEqual(ids(' AADHAR '), ['aadhaar-update']);
  assert.deepEqual(ids('நீர் கட்டணம்'), ['water-bill']);
  assert.deepEqual(ids('  food   subsidy '), ['ration-card']);
  assert.deepEqual(ids('zebra soup'), []);
  assert.equal(ids('   ').length, catalog.length);
});

test('location, categories and saved-only filters combine instead of sharing data externally', () => {
  assert.deepEqual(ids('', 'tamil-nadu', 'bills'), ['water-bill', 'electricity-bill', 'property-tax']);
  assert.ok(!ids('', 'national').includes('water-bill'));
  assert.deepEqual(ids('', 'local', 'certificates'), ['birth-certificate', 'death-certificate', 'marriage-certificate']);
  assert.deepEqual(ids('', 'tamil-nadu', 'bills', new Set(['electricity-bill','voter-id']), true), ['electricity-bill']);
  assert.equal(byId('voter-id').url, 'https://voters.eci.gov.in/');
  assert.equal(byId('marriage-certificate').mode, 'guidance');
});

test('invalid local preferences are ignored and saved IDs validated and deduplicated', () => {
  assert.equal(parseLanguage('ta'), 'ta');
  assert.equal(parseLanguage('unsupported'), 'en');
  assert.equal(parseLanguage(null), 'en');
  const valid = new Set(['water-bill','voter-id']);
  assert.deepEqual(parseSaved('no json', valid), []);
  assert.deepEqual(parseSaved('{"id":"water-bill"}', valid), []);
  assert.deepEqual(parseSaved('["water-bill","water-bill",7,"unknown","voter-id"]', valid), ['water-bill','voter-id']);
});

test('all five locale bundles define every visible directory message', async () => {
  const { translations } = await import('../src/lib/locale.ts');
  const keys = Object.keys(translations('en'));
  for (const locale of languageCodes) {
    const text = translations(locale);
    assert.deepEqual(Object.keys(text), keys);
    for (const key of keys) assert.ok(text[key]?.trim(), `${locale}: ${key}`);
    assert.ok(data.ui[locale].searchPlaceholder.trim());
    assert.ok(data.ui[locale].noResults.trim());
  }
});
