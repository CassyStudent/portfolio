import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const html = fs.readFileSync('index.html', 'utf8');
for (const page of ['index.html', 'projects/boba-planet.html', 'projects/pandora-create.html','projects/library-love.html','projects/adiatelier.html']) {
  const markup = fs.readFileSync(page, 'utf8');
  for (const [, ref] of markup.matchAll(/(?:src|href|srcset)="([^"]+)"/g)) {
    if (!ref.startsWith('.')) continue;
    const [file, fragment] = ref.split('#');
    const resolved = path.resolve(path.dirname(page), file);
    const publicFile = path.resolve('public', path.relative(process.cwd(), resolved));
    assert(fs.existsSync(resolved) || fs.existsSync(publicFile), 'Missing page/asset: ' + page + ' → ' + ref);
    if (fragment && file.endsWith('.html')) {
      assert(fs.readFileSync(resolved, 'utf8').includes('id="' + fragment + '"'), 'Missing destination: ' + ref);
    }
  }
  assert(!/href="#"/.test(markup), 'No placeholder links');
  assert(!markup.includes('C:'), 'No local disk paths');
}
for (const file of fs.readdirSync('src/styles')) {
  const css = fs.readFileSync(path.join('src/styles', file), 'utf8');
  for (const [, ref] of css.matchAll(/url\(['"]?(\.\.[^'"\)]+)['"]?\)/g)) {
    assert(fs.existsSync(path.resolve('src/styles', ref)), 'Missing CSS asset: ' + ref + '. See docs/fonts.md for local font setup.');
  }
}
const css = fs.readFileSync('src/styles/base.css', 'utf8');
for (const color of ['#F8CDDA', '#D95F8F', '#FBF4EE', '#FBB936', '#2D2D2D']) assert(css.includes(color), 'Missing palette color ' + color);
assert.deepEqual([...html.matchAll(/href="(tel:[^"]+)"/g)].map(match => match[1]), ['tel:+32470960839'], 'Only the explicitly approved phone link is allowed');
assert(!html.includes('cv-link'), 'The CV link was removed at the user’s request');
assert(!fs.existsSync('public/documents/cassy-laurent-cv-2026.pdf'), 'The removed CV must not remain in public output');
assert.deepEqual([...html.matchAll(/<a class="project-title" href="([^"]+)"/g)].map(match => match[1]), ['./projects/pandora-create.html', './projects/boba-planet.html', './projects/library-love.html', './projects/adiatelier.html'], 'Only the completed project detail pages are linked');
console.log('Multi-page links, assets, exact palette and approved contact details verified.');
