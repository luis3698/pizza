/* Compila el CSS y el JS del sitio (npm run build) y actualiza el número de versión en los HTML.
   Edita siempre src/ y negocio.js / menu-local.js; los archivos de assets/ se generan. */
import { build } from 'esbuild';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const comunes = { bundle: true, minify: true, logLevel: 'warning', legalComments: 'none' };

await build({ ...comunes, entryPoints: ['src/js/main.js'], outfile: 'assets/app.min.js', format: 'iife', target: 'es2020' });
await build({ ...comunes, entryPoints: ['src/css/main.css'], outfile: 'assets/app.min.css', external: ['*.woff2'], target: ['chrome100', 'firefox100', 'safari15'] });

const hash = createHash('sha1')
  .update(readFileSync('assets/app.min.js')).update(readFileSync('assets/app.min.css'))
  .digest('hex').slice(0, 8);

for (const f of ['index.html', '404.html', 'legal.html']) {
  try {
    let s = readFileSync(f, 'utf8');
    s = s.replace(/(assets\/app\.min\.(?:js|css))(\?v=[a-z0-9]+)?/g, `$1?v=${hash}`);
    writeFileSync(f, s);
  } catch (e) { /* el archivo aún no existe */ }
}
let sw = readFileSync('sw.js', 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${hash}';`);
writeFileSync('sw.js', sw);
console.log('Listo · js', Math.round(statSync('assets/app.min.js').size / 1024) + ' KB · css', Math.round(statSync('assets/app.min.css').size / 1024) + ' KB · versión', hash);
