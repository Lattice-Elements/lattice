import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const MAX_INLINE_CODES = 5;
const MAX_CONSECUTIVE_CODES = 3;

const KEYBOARD_KEY_NAMES = new Set([
    'Arrow',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'Backspace',
    'Delete',
    'End',
    'Enter',
    'Escape',
    'Home',
    'PageDown',
    'PageUp',
    'Shift',
    'Space',
    'Tab',
]);

const CONTENT_START_MARKER = '<div class="content-container">';
const FOOTER_START_MARKER = '<footer class="page-footer">';
const STRIPPED_BLOCKS_PATTERN
    = /<(pre|table|ltc-playground)\b[^>]*>[\s\S]*?<\/\1>/g;
const EXEMPT_PARAGRAPHS_PATTERN = new RegExp(
    '<p\\s[^>]*class="[^"]*\\b(?:api-native-note|api-values|component-subheader)\\b'
        + '[^"]*"[^>]*>[\\s\\S]*?<\\/p>',
    'g'
);
const PROSE_BLOCK_PATTERN = /<(p|li|dd)(\s[^>]*)?>([\s\S]*?)<\/\1>/g;
const INLINE_CODE_PATTERN = /<code\b[^>]*>([\s\S]*?)<\/code>/g;
const HTML_TAG_PATTERN = /<[^>]+>/g;
const WHITESPACE_PATTERN = /\s+/g;
const RUN_SEPARATOR_PATTERN = /^[\s,/()+—–-]*(?:(?:and|or)\b[\s,/()+—–-]*)*$/i;

function extractProseHtml(html) {
    const start = html.indexOf(CONTENT_START_MARKER);
    if (start === -1) return '';
    const end = html.indexOf(FOOTER_START_MARKER, start);
    const body = end === -1 ? html.slice(start) : html.slice(start, end);
    return body
        .replace(STRIPPED_BLOCKS_PATTERN, '')
        .replace(EXEMPT_PARAGRAPHS_PATTERN, '');
}

function plainText(fragment) {
    return fragment
        .replace(HTML_TAG_PATTERN, ' ')
        .replace(WHITESPACE_PATTERN, ' ')
        .trim();
}

function snippetOf(fragment) {
    const text = plainText(fragment);
    return text.length > 90 ? `${text.slice(0, 90)}…` : text;
}

function keyboardKeyViolations(matches) {
    const keys = [];
    for (const match of matches) {
        const text = plainText(match[1]);
        if (KEYBOARD_KEY_NAMES.has(text)) keys.push(text);
    }
    if (!keys.length) return [];
    return [`keyboard key(s) in <code>: ${[...new Set(keys)].join(', ')}`];
}

function consecutiveCodeViolation(body, matches) {
    let run = 1;
    let maxRun = 1;
    for (let index = 1; index < matches.length; index++) {
        const prev = matches[index - 1];
        const between = body.slice(prev.index + prev[0].length, matches[index].index);
        const textBetween = plainText(between);
        run = RUN_SEPARATOR_PATTERN.test(textBetween) ? run + 1 : 1;
        if (run > maxRun) maxRun = run;
    }
    if (maxRun <= MAX_CONSECUTIVE_CODES) return [];
    return [`${maxRun} consecutive <code> tokens (max ${MAX_CONSECUTIVE_CODES})`];
}

function checkBlock(file, body) {
    const matches = [...body.matchAll(INLINE_CODE_PATTERN)];
    if (!matches.length) return [];

    const reasons = [
        ...keyboardKeyViolations(matches),
        ...consecutiveCodeViolation(body, matches),
    ];
    if (matches.length > MAX_INLINE_CODES)
        reasons.push(`${matches.length} <code> tokens (max ${MAX_INLINE_CODES})`);

    if (!reasons.length) return [];
    return [`${file}: ${reasons.join('; ')} — "${snippetOf(body)}"`];
}

async function checkHtmlFile(root, file) {
    const html = await readFile(join(root, file), 'utf8');
    const prose = extractProseHtml(html);
    const violations = [];
    for (const [, , , body] of prose.matchAll(PROSE_BLOCK_PATTERN))
        violations.push(...checkBlock(file, body));
    return violations;
}

export async function checkProseInlineCode(root) {
    const entries = await readdir(root);
    const htmlFiles = entries.filter((name) => name.endsWith('.html')).sort();
    const violations = [];
    for (const file of htmlFiles)
        violations.push(...await checkHtmlFile(root, file));
    assert.deepEqual(
        violations,
        [],
        `Prose inline <code> policy violations:\n${violations.join('\n')}`
    );
}
