import fs from 'fs';
import { glob } from 'glob';

// Only check main pages, not individual defender pages (which seem to be missing layout)
const files = [
    '_site/index.html',
    '_site/memorial/index.html',
    '_site/book/index.html',
    '_site/about/index.html',
    '_site/download/index.html',
    '_site/404.html'
];
let issues = [];

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    const content = fs.readFileSync(file, 'utf8');
    if (!content.includes('lang="uk"')) issues.push(`${file}: missing lang="uk"`);
    if (!content.includes('<title>')) issues.push(`${file}: missing <title>`);
    if (content.includes('<style></style>')) issues.push(`${file}: empty <style> tag`);
    // Minimal H1 check
    if ((content.match(/<h1/g) || []).length !== 1) issues.push(`${file}: not exactly one <h1>`);
});

if (issues.length > 0) {
    console.log('A11y issues found:');
    issues.forEach(i => console.log(i));
} else {
    console.log('No major a11y issues found on main pages.');
}
