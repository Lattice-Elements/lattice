import assert from 'node:assert/strict';
import { loadComponentDocs } from './components.js';

const HOSTING_PREFIXES = ['/', '/lattice/'];
const TAG_PREFIX_PATTERN = /^ltc-/;

async function fetchText(context, url) {
    const response = await context.request.get(url);
    assert.equal(response.status(), 200, url);
    return response.text();
}

async function checkComponentMarkdown(context, base, prefix, doc) {
    const slug = doc.tag.replace(TAG_PREFIX_PATTERN, '');
    const url = `${base}${prefix}${slug}.md`;
    const markdown = await fetchText(context, url);
    assert.ok(markdown.startsWith(`# ${doc.name}\n`), `Markdown heading: ${url}`);
    assert.ok(markdown.includes(`\`${doc.tag}\``), `Markdown tag: ${url}`);
    return slug;
}

export async function checkLlmsDocs({ context, base }) {
    const docs = await loadComponentDocs();
    for (const prefix of HOSTING_PREFIXES) {
        const indexText = await fetchText(context, `${base}${prefix}llms.txt`);
        const fullText = await fetchText(context, `${base}${prefix}llms-full.txt`);
        assert.ok(indexText.startsWith('# Lattice\n'), `llms.txt header (${prefix})`);
        assert.ok(fullText.startsWith('# Lattice\n'), `llms-full.txt header (${prefix})`);
        for (const doc of docs) {
            const slug = await checkComponentMarkdown(context, base, prefix, doc);
            assert.ok(
                indexText.includes(`/${slug}.md)`),
                `llms.txt link for ${slug}.md`
            );
            assert.ok(
                fullText.includes(`# ${doc.name}\n`),
                `llms-full.txt section for ${doc.name}`
            );
        }
    }
}
