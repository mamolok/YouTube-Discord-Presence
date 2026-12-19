import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
for (const dir of ['bridge','extension','tests']) {
  for (const file of readdirSync(dir).filter(name=>/\.m?js$/.test(name))) {
    execFileSync(process.execPath,['--check',dir+'/'+file],{stdio:'inherit'});
  }
}
console.log('JavaScript syntax checks passed.');
