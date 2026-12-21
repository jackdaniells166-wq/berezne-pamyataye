import CleanCSS from 'clean-css';
import fs from 'fs';
import path from 'path';
import { glob } from 'glob';

const cleanCSS = new CleanCSS({ rebase: false });

const srcEntry = path.join('src', 'assets', 'css', 'main.css');
const outDir = path.join('_site', 'assets', 'css');
const outEntry = path.join(outDir, 'main.css');

if (fs.existsSync(outDir)) {
  if (fs.existsSync(srcEntry)) {
    const result = cleanCSS.minify([srcEntry]);
    if (result.errors.length > 0) {
      console.error('CSS minification errors:', result.errors);
      process.exitCode = 1;
    } else {
      if (result.warnings.length > 0) {
        console.warn('CSS minification warnings:', result.warnings);
      }
      fs.writeFileSync(outEntry, result.styles);
      console.log(`Bundled & minified: ${outEntry} (${Buffer.byteLength(result.styles, 'utf8')} bytes)`);
    }
  }

  const files = glob.sync(path.join(outDir, '**/*.css')).filter(f => path.resolve(f) !== path.resolve(outEntry));
  files.forEach(file => {
    const result = cleanCSS.minify([file]);
    if (result.errors.length > 0) {
      console.error(`CSS minification errors in ${file}:`, result.errors);
      process.exitCode = 1;
      return;
    }
    fs.writeFileSync(file, result.styles);
    console.log(`Minified: ${file}`);
  });
}
