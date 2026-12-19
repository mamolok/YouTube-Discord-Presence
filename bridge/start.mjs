import { configure } from './config.mjs';
import { startBridge } from './index.mjs';

try {
  console.log('\n  MamoLok Presence  /  Browser + Discord\n');
  const config = await configure();
  if (config) startBridge(config);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
