import { configure } from './config.mjs';
try {
  if (await configure(true)) console.log('Run Start.cmd and reload MamoLok Presence in your browser.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
