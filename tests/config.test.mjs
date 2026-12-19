import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkConfig, DEFAULT_CLIENT_ID } from '../bridge/config.mjs';

async function install(t) {
  const dir = await mkdtemp(join(tmpdir(), 'MamoLok test-'));
  t.after(() => rm(dir, {recursive:true,force:true}));
  for (const file of ['bridge/config.mjs','extension/manifest.json']) {
    await mkdir(join(dir,file.split('/')[0]));
    await copyFile(new URL('../'+file,import.meta.url),join(dir,file));
  }
  const file = join(dir,'extension','local-pairing.json');
  const { configure } = await import(pathToFileURL(join(dir,'bridge','config.mjs')).href);
  return {dir, file, configure};
}

test('Clean installs use the MamoLok ID without input and keep their own random pairing keys', async t => {
  const a = await install(t), b = await install(t);
  assert.equal(DEFAULT_CLIENT_ID,'1583764983765012572');
  for (const {dir,file} of [a,b]) {
    const p = spawnSync(process.execPath,['--input-type=module','-e',
      "import {configure} from './bridge/config.mjs'; await configure();"],
      {cwd:dir, input:'', encoding:'utf8', timeout:5000});
    assert.equal(p.status,0,p.stderr);
    const saved = JSON.parse(await readFile(file,'utf8'));
    assert.ok(checkConfig(saved));
    assert.equal(saved.clientId,DEFAULT_CLIENT_ID);
    assert.ok(!(p.stdout+p.stderr).includes(saved.token));
    assert.equal(p.stdout.includes('Application ID'),false);
  }
  const first = await a.configure();
  assert.equal(first.token,JSON.parse(await readFile(a.file,'utf8')).token);
  const other = await b.configure();
  assert.equal(first.extensionId,other.extensionId);
  assert.ok(first.token!==other.token);
});

test('Upgrades reuse existing custom Application IDs and local pairing',async t => {
  const a = await install(t);
  const prior = {clientId:'123456789012345678',token:'a'.repeat(64)};
  await writeFile(a.file, JSON.stringify(prior));
  const config = await a.configure();
  assert.equal(config.clientId,prior.clientId);
  assert.equal(config.token,prior.token);
  assert.equal(await readFile(a.file,'utf8'),JSON.stringify(prior));
});

test('Invalid settings cannot silently reset pairing',async t => {
  const a = await install(t);
  await writeFile(a.file,'{');
  await assert.rejects(a.configure(), /npm run setup/);
  assert.equal(await readFile(a.file,'utf8'),'{');
});

test('Explicit setup can use the default or a custom ID and rejects invalid input',async t => {
  for (const [input,expected] of [['\n',DEFAULT_CLIENT_ID],['123456789012345678\n','123456789012345678'],['invalid-id\n',null]]) {
    const {dir,file} = await install(t);
    const p = spawnSync(process.execPath,['--input-type=module','-e',
      "import {configure} from './bridge/config.mjs'; await configure(true);"],
      {cwd:dir, input, encoding:'utf8', timeout:5000});
    if (expected) {
      assert.equal(p.status,0,p.stderr);
      assert.equal(JSON.parse(await readFile(file,'utf8')).clientId, expected);
    } else {
      assert.notEqual(p.status,0);
      await assert.rejects(readFile(file),{code:'ENOENT'});
    }
  }
});

test('Previous MamoLok ID upgrades on launch without changing the pairing key', async t => {
  const a = await install(t);
  const token = 'b'.repeat(64);
  await writeFile(a.file, JSON.stringify({clientId:'1583747731871240255',token}));
  for (let i=0; i<2; i++) {
    const config = await a.configure();
    assert.equal(config.clientId, '1583764983765012572');
    assert.equal(config.token, token);
    assert.deepEqual(JSON.parse(await readFile(a.file,'utf8')), {clientId:DEFAULT_CLIENT_ID,token});
  }
});
