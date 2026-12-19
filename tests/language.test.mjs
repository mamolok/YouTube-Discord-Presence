import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const read = name => readFile(new URL('../extension/'+name, import.meta.url), 'utf8');
const {catalog, resolveLanguage} = vm.runInNewContext(
  [await read('catalog.js'), await read('language.js'), '({catalog,resolveLanguage})'].join('\n')
);

test('All popup languages include matching strings, accessible labels and manifest descriptions', async () => {
  const html = await read('popup.html');
  const manifest = JSON.parse(await read('manifest.json'));
  assert.equal(manifest.default_locale, 'en');
  assert.equal(manifest.description, '__MSG_description__');
  const keys = Object.keys(catalog.en).sort();
  for (const [,key] of html.matchAll(/data-(?:msg|label)="([^"]+)"/g)) assert.ok(keys.includes(key), key);
  assert.equal(Object.keys(catalog).length, 14);
  for (const [lang,pack] of Object.entries(catalog)) {
    assert.deepEqual(Object.keys(pack).sort(), keys, lang);
    for (const key of keys) assert.ok(pack[key].trim(), lang+' '+key);
    const file = '_locales/'+lang.replace('-', '_')+'/messages.json';
    const description = JSON.parse(await read(file)).description.message.trim();
    assert.ok(description.length && description.length <= 132, lang);
  }
});

test('Automatic language selection handles browser dialects, scripts and missing translations', () => {
  for (const [ui,expected] of Object.entries({
    'th-TH':'th', 'ja-JP':'ja', 'es-419':'es', 'ar-EG':'ar', 'pt-PT':'pt-BR',
    'zh_HK':'zh-TW', 'zh-Hant':'zh-TW', 'zh-SG':'zh-CN', 'zh-Hans-HK':'zh-CN', 'xx':'en', '':'en'
  })) assert.equal(resolveLanguage('auto',ui), expected, ui);
});

test('Manual choices override the browser and unknown preferences return to automatic selection', () => {
  for (const lang of Object.keys(catalog)) assert.equal(resolveLanguage(lang,'th-TH'),lang);
  for (const pref of ['constructor','__proto__','removed',null]) assert.equal(resolveLanguage(pref,'ko-KR'),'ko');
});
