import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root=path.resolve('dist');
for(const page of ['index.html','projects/boba-planet.html','projects/pandora-create.html','projects/library-love.html','projects/adiatelier.html']) {
  const absolute=path.resolve(root,page),html=fs.readFileSync(absolute,'utf8');
  for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if(ref.startsWith('#')||/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
    assert(!ref.startsWith('/'),'Repository-hosted assets must use relative paths: '+ref);
    const file=path.resolve(path.dirname(absolute),decodeURIComponent(ref.split(/[?#]/)[0]));
    assert(file.startsWith(root+path.sep),'Reference leaves the built site: '+ref);
    assert(fs.existsSync(file),'Missing built file from '+page+': '+ref);
  }
}
assert(fs.readFileSync(path.join(root,'projects/boba-planet.html'),'utf8').includes('Boba Planet — Cassy Laurent'));
assert(fs.readFileSync(path.join(root,'projects/pandora-create.html'),'utf8').includes('Pandora Create — Cassy Laurent'));
assert(!fs.existsSync(path.join(root,'documents/cassy-laurent-cv-2026.pdf')),'Removed CV still in build');
console.log('All five built pages and their relative repository-hosted asset/navigation paths verified.');
