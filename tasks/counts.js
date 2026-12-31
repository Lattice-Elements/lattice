import { checkCounts } from './counts/check.js';

const write = process.argv.includes('--write');

function printFacts(facts) {
    console.log(`Components: ${facts.components}; `
        + `benchmarked: ${facts.benchmarkedComponents}; `
        + `Lattice leads or ties: ${facts.leadingComponents}`);
}

function printList(heading, messages) {
    if (!messages.length) return;
    console.log(`${heading}\n  ${messages.join('\n  ')}`);
}

async function main() {
    const { facts, stale, unclaimed } = await checkCounts({ write });
    printFacts(facts);
    const staleHeading = write
        ? 'Updated stale counts:'
        : 'Stale counts (run npm run fix:counts):';
    printList(staleHeading, stale);
    printList('Unrecognized counts:', unclaimed);
    const failed = unclaimed.length > 0 || (!write && stale.length > 0);
    if (failed) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
