import { build } from './build.js';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import esbuild from 'esbuild';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash.js';

const pages = JSON.parse(await readFile('docs/_pages/pages.json', 'utf8'));
const layout = await readFile('docs/_layout.html', 'utf8');
const escape = value => value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const decode = value => value.replace(/&(lt|gt|amp|quot|apos|#39);/g, (_, entity) => ({
    lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", '#39': "'"
})[entity]);

for (const [index, page] of pages.entries()) {
    let content = await readFile(`docs/_pages/${page.slug}.html`, 'utf8');
    const headings = [...content.matchAll(/<h([23])\s+id="([^"]+)">([^<]+)<\/h[23]>/g)];
    const toc = headings.map(([, level, id, title]) =>
        `<a href="#${id}"${level === '3' ? ' class="toc-subsection"' : ''}>${title}</a>`).join('\n');
    content = content.replace(/<pre>\s*<code class="language-([a-z]+)">([\s\S]*?)<\/code>\s*<\/pre>/g,
        (_, language, code) => {
            if (!Prism.languages[language]) throw new Error(`Unknown code language: ${language}`);
            const highlighted = Prism.highlight(decode(code), Prism.languages[language], language);
            const label = { html: 'HTML', javascript: 'JavaScript', css: 'CSS', bash: 'Terminal' }[language];
            return `<div class="code-panel"><div class="code-heading"><span>${label}</span><button class="copy" type="button">Copy</button></div><pre><code class="language-${language}">${highlighted}</code></pre></div>`;
        });
    content = content.replace(/<div\s+class="example"\s+data-playground="([a-z-]+)"\s+id="([^"]+)"\s*>/g,
        (opening, component, id) => `${opening}<div class="example-label">LIVE PREVIEW <span>Current source / dark theme</span></div><div class="component-preview"><iframe sandbox="allow-scripts" hidden title="Live ${component} example: ${id}"></iframe></div>`);
    const navigation = [...new Set(pages.map(item => item.group))].map(group =>
        `<div class="nav-group"><h2>${escape(group)}</h2>${pages.filter(item => item.group === group).map(item =>
            `<a href="./${item.slug}.html"${item.slug === page.slug ? ' aria-current="page"' : ''}>${escape(item.title)}${item.tag ? ` <code>${item.tag}</code>` : ''}</a>`
        ).join('\n')}</div>`).join('\n');
    const pagination = [pages[index - 1], pages[index + 1]].map((item, direction) => item ?
        `<a href="./${item.slug}.html" class="${direction ? 'next-page' : 'previous-page'}"><span>${direction ? 'Next' : 'Previous'}</span>${escape(item.title)}</a>` : '<span></span>').join('\n');
    const values = { title: escape(page.title), description: escape(page.description), navigation, content, toc, pagination };
    await writeFile(`docs/${page.slug}.html`, layout.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        if (!(key in values)) throw new Error(`Unknown layout placeholder: ${key}`);
        return values[key];
    }));
}

await esbuild.build({
    entryPoints: ['docs/_scripts/highlight.js'],
    outfile: 'docs/assets/highlight.js',
    bundle: true,
    format: 'iife',
    minify: true,
    target: ['es2020'],
});
await copyFile('node_modules/prismjs/LICENSE', 'docs/assets/prism-LICENSE.txt');

// Keep a deployable snapshot inside docs; Pages cannot serve the sibling dist/.
await build({ outdir: 'docs/assets/components' });
console.log(`[docs] generated ${pages.length} pages and local syntax highlighting`);
