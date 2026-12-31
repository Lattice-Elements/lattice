import assert from 'node:assert/strict';

function cellStyle(node) {
    const computed = getComputedStyle(node);
    return {
        indent: parseFloat(computed.paddingInlineStart),
        border: computed.borderBottomStyle,
    };
}

export async function checkComponentStylesOutrankDocs({ page, base }) {
    await page.goto(`${base}/lattice/data-treegrid`);
    const row = page.locator('.ltc-data-treegrid tbody tr[aria-level="2"]').first();
    const cell = row.locator('> td').first();
    await cell.waitFor();
    const style = await cell.evaluate(cellStyle);
    assert.ok(style.indent > 0, 'Docs table rules override the treegrid indent');
    assert.equal(style.border, 'none', 'Docs table rules add borders to component cells');
}
