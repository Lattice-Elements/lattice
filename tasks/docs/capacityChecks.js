import assert from 'node:assert/strict';

const TRANSPARENT_COLOR_PATTERN = /rgba\([^)]*,\s*0\)/;
const DOM_ELEMENTS_PATTERN = /DOM elements/;
const NOT_BENCHMARKED_PATTERN = /has not been benchmarked yet/;

async function checkCapacityDotPlot(page) {
    await page.locator('.capacity-dots').waitFor();
    assert.ok(await page.locator('.capacity-dots-row').count());
    assert.ok(await page.locator('#capacity-race .capacity-bar-row').count());
    assert.ok(await page.locator('#capacity-cost .capacity-phase-row').count());
    const selectRow = page.locator('.capacity-dots-row[data-component="select"]');
    await selectRow.click();
    assert.equal(await page.locator('#capacity-race-component').textContent(), 'Select');
    assert.equal(await selectRow.getAttribute('aria-pressed'), 'true');
}

async function checkCapacityHeatmap(page) {
    await page.locator('input[name="capacity-view"][value="heatmap"]').check();
    await page.locator('.capacity-heatmap').waitFor();
    assert.ok(await page.locator('.capacity-heatmap-cell').count());
    const selectRow = page.locator('tr[data-component="select"]');
    assert.equal(await selectRow.getAttribute('data-selected'), '');
}

async function checkCapacityInteraction(page) {
    const checkboxCell = page
        .locator('tr[data-component="checkbox"] .capacity-heatmap-cell')
        .first();
    await checkboxCell.click();
    const component = await page.locator('#capacity-race-component').textContent();
    assert.equal(component, 'Checkbox');
    assert.equal(await checkboxCell.getAttribute('aria-pressed'), 'true');
    await checkboxCell.focus();
    await checkboxCell.press('ArrowRight');
    const tooltip = page.locator('.capacity-tooltip');
    await tooltip.waitFor({ state: 'visible' });
    const background = await tooltip.evaluate(element => {
        return getComputedStyle(element).backgroundColor;
    });
    assert.doesNotMatch(background, TRANSPARENT_COLOR_PATTERN);
    await page.locator('input[name="capacity-unit"][value="dom"]').check();
    const firstBar = page.locator('#capacity-race .capacity-bar-row').first();
    assert.match(await firstBar.getAttribute('aria-label'), DOM_ELEMENTS_PATTERN);
}

async function capacityScriptCount(page) {
    return page.locator('script[src="./assets/capacity.js"]').count();
}

async function checkCapacityEmbeds({ page, base }) {
    await page.goto(`${base}/lattice/button.html`);
    await page.locator('.component-capacity-chart .capacity-bars').waitFor();
    const rows = page.locator('.component-capacity-chart .capacity-bar-row');
    assert.ok(await rows.count());
    assert.equal(await capacityScriptCount(page), 1);

    await page.goto(`${base}/lattice/shadow.html`);
    const unavailable = page.locator('.capacity-unavailable');
    await unavailable.waitFor();
    assert.match(await unavailable.textContent(), NOT_BENCHMARKED_PATTERN);

    await page.goto(`${base}/lattice/index.html`);
    await page.locator('.component-capacity-chart .capacity-bars').waitFor();
    assert.equal(await capacityScriptCount(page), 1);
}

export async function checkCapacityCharts(ctx) {
    await ctx.page.goto(`${ctx.base}/lattice/capacity.html`);
    await checkCapacityDotPlot(ctx.page);
    await checkCapacityHeatmap(ctx.page);
    await checkCapacityInteraction(ctx.page);
    await checkCapacityEmbeds(ctx);
}
