import { createHash, randomBytes } from 'node:crypto';
import { readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';

// Public Discord application identifier. Keep the snowflake as a string.
// Pairing keys are independent of this ID and must never be bundled.
export const DEFAULT_CLIENT_ID = '1583764983765012572';
const PREVIOUS_CLIENT_ID = '1583747731871240255';
const configFile = new URL('../extension/local-pairing.json', import.meta.url);
const manifestFile = new URL('../extension/manifest.json', import.meta.url);

export function extensionId(key) {
  // Chromium maps the first 128 bits of the public key fingerprint onto a-p.
  return createHash('sha256').update(Buffer.from(key, 'base64')).digest('hex')
    .slice(0, 32).replace(/./g, ch => String.fromCharCode(97 + parseInt(ch, 16)));
}

export function checkConfig(value) {
  return typeof value?.clientId === 'string' && /^[1-9]\d{16,19}$/.test(value.clientId)
    && typeof value.token === 'string' && /^[a-f0-9]{64}$/.test(value.token);
}

async function promptForId(existing) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    if (existing) {
      const answer = await rl.question('Replace settings and generate a new private pairing key? [y/N] ');
      if (answer.trim().toLowerCase() !== 'y') return null;
    }
    console.log('Press Enter for MamoLok or enter a custom Discord Application ID (digits only).');
    console.log('Never enter a password, token or Client Secret.');
    return (await rl.question('Application ID [MamoLok]: ')).trim() || DEFAULT_CLIENT_ID;
  } finally {
    rl.close();
  }
}

export async function configure(replace = false) {
  const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
  const id = extensionId(manifest.key);
  let raw;
  try {
    raw = await readFile(configFile, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error('Cannot read local pairing. Check folder permissions.');
  }
  const existing = raw !== undefined;
  if (existing && !replace) {
    let saved;
    try { saved = JSON.parse(raw); } catch { /* Do not silently overwrite damaged settings. */ }
    if (!checkConfig(saved)) throw new Error('Invalid local pairing. Run npm run setup to reset it.');
    if (saved.clientId === PREVIOUS_CLIENT_ID) {
      // Replace the old default atomically without rotating the extension pairing.
      const temp = new URL('local-pairing.json.' + randomBytes(12).toString('hex'), configFile);
      saved.clientId = DEFAULT_CLIENT_ID;
      try {
        await writeFile(temp, JSON.stringify(saved) + '\n', { mode: 0o600, flag: 'wx' });
        await rename(temp, configFile);
      } catch (error) {
        if (error.code !== 'EEXIST') await unlink(temp).catch(() => {});
        throw new Error('Cannot update MamoLok ID. Check folder permissions and restart Start.cmd.');
      }
      console.log('Updated MamoLok Application ID to ' + DEFAULT_CLIENT_ID);
    }
    return { clientId: saved.clientId, token: saved.token, extensionId: id };
  }

  // Normal launch never waits for terminal input, including on a clean install.
  const clientId = replace ? await promptForId(existing) : DEFAULT_CLIENT_ID;
  if (clientId === null) return;
  const config = { clientId, token: randomBytes(32).toString('hex') };
  if (!checkConfig(config)) throw new Error('Expected a 17-20 digit Application ID.');
  try {
    await writeFile(configFile, JSON.stringify(config) + '\n', { mode: 0o600, flag: existing ? 'w' : 'wx' });
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Pairing already created. Run only one copy of Start.cmd.');
    throw new Error('Could not save pairing. Extract the ZIP into a folder you can write to.');
  }
  console.log('Local pairing ready. Keep extension/local-pairing.json private.');
  return { ...config, extensionId: id };
}
