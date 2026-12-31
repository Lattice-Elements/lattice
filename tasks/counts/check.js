import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import {
    COUNT_CLAIMS,
    IGNORED_COUNT_PHRASES,
    UNCLAIMED_COUNT_PATTERN
} from './claims.js';
import { loadCountFacts } from './facts.js';

const COUNTED_FILES = [
    'README.md',
    'context7.json',
    'skills/*.md',
    'docs/_pages/*.html',
    'templates/*/README.md'
];

function countedFiles() {
    const output = execFileSync('git', ['ls-files', '--', ...COUNTED_FILES], {
        encoding: 'utf8'
    });
    return output.split('\n').filter(Boolean);
}

function lineOf(text, index) {
    return text.slice(0, index).split('\n').length;
}

function claimEdits(text, claim, facts) {
    const edits = [];
    for (const match of text.matchAll(claim.pattern)) {
        claim.facts.forEach((fact, group) => {
            const [start, end] = match.indices[group + 1];
            const found = match[group + 1];
            edits.push({ start, end, fact, found, expected: String(facts[fact]) });
        });
    }
    return edits;
}

function countEdits(text, facts) {
    return COUNT_CLAIMS.flatMap(claim => claimEdits(text, claim, facts));
}

function isClaimed(index, edits) {
    return edits.some(edit => edit.start === index);
}

function unclaimedCounts(text, edits) {
    const unclaimed = [];
    for (const match of text.matchAll(UNCLAIMED_COUNT_PATTERN)) {
        if (isClaimed(match.index, edits)) continue;
        if (IGNORED_COUNT_PHRASES.includes(match[0])) continue;
        unclaimed.push(match);
    }
    return unclaimed;
}

function applyEdits(text, edits) {
    let result = text;
    const ordered = [...edits].sort((a, b) => b.start - a.start);
    for (const edit of ordered)
        result = result.slice(0, edit.start) + edit.expected + result.slice(edit.end);
    return result;
}

function describeStale(file, text, edit) {
    return `${file}:${lineOf(text, edit.start)}: says ${edit.found}, `
        + `but ${edit.fact} is ${edit.expected}`;
}

function describeUnclaimed(file, text, match) {
    return `${file}:${lineOf(text, match.index)}: "${match[0]}" `
        + 'is not a known count claim; add a pattern to tasks/counts/claims.js '
        + 'or list it in IGNORED_COUNT_PHRASES';
}

async function inspectFile(file, facts) {
    const text = await readFile(file, 'utf8');
    const edits = countEdits(text, facts);
    const stale = edits.filter(edit => edit.found !== edit.expected);
    return {
        file,
        text,
        stale,
        staleMessages: stale.map(edit => describeStale(file, text, edit)),
        unclaimedMessages: unclaimedCounts(text, edits)
            .map(match => describeUnclaimed(file, text, match))
    };
}

export async function checkCounts({ write = false } = {}) {
    const facts = await loadCountFacts();
    const files = countedFiles();
    const reports = await Promise.all(files.map(file => inspectFile(file, facts)));
    for (const report of reports) {
        if (!write || !report.stale.length) continue;
        await writeFile(report.file, applyEdits(report.text, report.stale));
    }
    return {
        facts,
        stale: reports.flatMap(report => report.staleMessages),
        unclaimed: reports.flatMap(report => report.unclaimedMessages)
    };
}
