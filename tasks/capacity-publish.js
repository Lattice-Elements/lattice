import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const SUMMARY_FILE = 'benchmark-results/capacity-results-summary.json';
const SNAPSHOT_FILE = 'docs/_data/capacity-results.json';

async function readResultIds(file) {
    const report = JSON.parse(await readFile(file, 'utf8'));
    return report.results.map(result => result.id);
}

async function readPublishedIds() {
    try {
        return await readResultIds(SNAPSHOT_FILE);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        return [];
    }
}

function warnAboutDroppedResults(publishedIds, currentIds) {
    const current = new Set(currentIds);
    const dropped = publishedIds.filter(id => !current.has(id));
    if (!dropped.length) return;
    console.warn(`Warning: ${dropped.length} published results have no local `
        + `counterpart and were removed:\n  ${dropped.join('\n  ')}`);
}

async function main() {
    const publishedIds = await readPublishedIds();
    const currentIds = await readResultIds(SUMMARY_FILE);
    await mkdir(dirname(SNAPSHOT_FILE), { recursive: true });
    await copyFile(SUMMARY_FILE, SNAPSHOT_FILE);
    warnAboutDroppedResults(publishedIds, currentIds);
    console.log(`Published ${currentIds.length} capacity results to ${SNAPSHOT_FILE}`);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
