import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { createCapacitySummary } from '../bench/support/capacity-report.js';
import { discover } from './browser.js';

const inputDirectory = resolve('benchmark-results/capacity');
const outputFile = resolve('benchmark-results/capacity-results-summary.json');

async function writeJson(file, value) {
    await mkdir(dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify(value, null, 4) + '\n');
    await rename(temporary, file);
}

async function main() {
    let files = [];
    try {
        files = await discover(inputDirectory, '.json');
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
    const entries = await Promise.all(files.map(async file => ({
        report: JSON.parse(await readFile(file, 'utf8')),
        resultFile: relative(process.cwd(), file)
    })));
    await writeJson(outputFile, createCapacitySummary(entries));
    console.log(`Capacity summary written to ${relative(process.cwd(), outputFile)}`);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
