import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

const TRANSPARENT_COLOR_PATTERN = /rgba\([^)]*,\s*0\)/;
const LATTICE_ONLY_PATTERN = /None of the other benchmarked libraries/;
const COMPONENTS_DIR = 'src/components';
const LATTICE_SCENARIOS_DIR = 'bench/scenarios/components/lattice';
const CAPACITY_RESULTS_FILE = 'build/docs/assets/capacity-results.json';
const SCENARIO_SUFFIX = '.lifecycle.bench.js';

async function latticeScenarioNames() {
    const files = await readdir(LATTICE_SCENARIOS_DIR);
    return files
        .filter(file => file.endsWith(SCENARIO_SUFFIX))
        .map(file => file.slice(0, -SCENARIO_SUFFIX.length));
}

export async function checkCapacityScenarioCoverage() {
    const scenarios = new Set(await latticeScenarioNames());
    const components = await readdir(COMPONENTS_DIR);
    const missing = components.filter(component => !scenarios.has(component));
    assert.deepEqual(missing, [], 'Components without a Lattice capacity scenario');
}

async function checkCapacityResultCoverage() {
    const report = JSON.parse(await readFile(CAPACITY_RESULTS_FILE, 'utf8'));
    const measured = new Set(report.results
        .filter(result => result.implementation === 'lattice')
        .map(result => result.component));
    const missing = (await latticeScenarioNames()).filter(name => !measured.has(name));
    assert.deepEqual(missing, [], 'Lattice capacity scenarios without results');
}

async function checkCapacityDotPlot(page) {
    await page.locator('.capacity-dots').waitFor();
    assert.ok(await page.locator('.capacity-dots-row').count());
    assert.ok(await page.locator('#capacity-race .capacity-bar-row').count());
    assert.ok(await page.locator('#capacity-cost .capacity-phase-row').count());
    const latticeOnly = page.locator('.capacity-dots-row[data-component="shadow"]');
    assert.equal(await latticeOnly.count(), 0);
    const selectRow = page.locator('.capacity-dots-row[data-component="select"]');
    await selectRow.click();
    assert.equal(await page.locator('#capacity-detail-heading').textContent(), 'Select');
    assert.equal(await selectRow.getAttribute('aria-pressed'), 'true');
}

async function checkCapacityHeatmap(page) {
    await page.locator('#capacity-view ltc-radio[value="heatmap"]').click();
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
    const component = await page.locator('#capacity-detail-heading').textContent();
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
}

async function capacityScriptCount(page) {
    return page.locator('script[src="./assets/capacity.js"]').count();
}

async function checkCapacityEmbeds({ page, base }) {
    await page.goto(`${base}/lattice/button`);
    await page.locator('.component-capacity-chart .capacity-bars').waitFor();
    const rows = page.locator('.component-capacity-chart .capacity-bar-row');
    assert.ok(await rows.count());
    assert.equal(await capacityScriptCount(page), 1);

    await page.goto(`${base}/lattice/shadow`);
    await page.locator('.component-capacity-chart .capacity-bars').waitFor();
    const intro = await page.locator('[data-capacity-intro]').textContent();
    assert.match(intro, LATTICE_ONLY_PATTERN);

    await page.goto(`${base}/lattice/`);
    await page.locator('.component-capacity-chart .capacity-bars').waitFor();
    assert.equal(await capacityScriptCount(page), 1);
}

export async function checkCapacityCharts(ctx) {
    await checkCapacityResultCoverage();
    await ctx.page.goto(`${ctx.base}/lattice/capacity`);
    await checkCapacityDotPlot(ctx.page);
    await checkCapacityHeatmap(ctx.page);
    await checkCapacityInteraction(ctx.page);
    await checkCapacityEmbeds(ctx);
}
