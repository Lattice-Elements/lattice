import assert from 'node:assert/strict';
import { checkCounts } from '../counts/check.js';

export async function checkWrittenCounts() {
    const { stale, unclaimed } = await checkCounts();
    assert.deepEqual(
        [...stale, ...unclaimed],
        [],
        'Written component counts disagree with the sources; run npm run fix:counts'
    );
}
