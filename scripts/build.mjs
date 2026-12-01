import { mkdir, copyFile } from 'node:fs/promises';
const out = new URL('../dist/', import.meta.url);
await mkdir(out, {recursive:true});
for (const file of ['index.html','style.css']) {
  await copyFile(new URL(`../apps/client/${file}`,import.meta.url),new URL(file,out));
}
console.log('Phase 0 static preview built in dist/.');
