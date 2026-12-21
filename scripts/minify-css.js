import CleanCSS from 'clean-css';
import fs from 'fs';
import { glob } from 'glob';

const files = glob.sync('_site/assets/css/*.css');
const cleanCSS = new CleanCSS({});

files.forEach(file => {
    const css = fs.readFileSync(file, 'utf8');
    const output = cleanCSS.minify(css).styles;
    fs.writeFileSync(file, output);
    console.log(`Minified: ${file}`);
});
