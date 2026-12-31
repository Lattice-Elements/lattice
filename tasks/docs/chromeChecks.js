import assert from 'node:assert/strict';

function hasHorizontalOverflow() {
    return document.documentElement.scrollWidth > innerWidth;
}

export async function checkNoOverflow(page, widths, label, height = 900) {
    for (const width of widths) {
        await page.setViewportSize({ width, height });
        const overflow = await page.evaluate(hasHorizontalOverflow);
        assert.equal(overflow, false, `${label}overflow at ${width}px`);
    }
}

export async function checkSeedExamples({ page, base }) {
    for (const [slug, example, heading] of [
        ['button', 'button-basic', 'Basic'],
        ['button', 'button-sizes', 'Sizes'],
        ['menu-item', 'menu-item-basic', 'Basic'],
        ['icon', 'icon-basic', 'Basic'],
    ]) {
        await page.goto(`${base}/lattice/${slug}`);
        const title = await page.locator(`h3#${example}-heading`).textContent();
        assert.equal(title, heading);
        const source = await page.locator(`#${example}-markup`).textContent();
        assert.ok(source.trim(), `Example source: ${example}`);
    }
}

async function checkCopyAndSearch(page) {
    const staticPanel = page.locator('.code-panel')
        .filter({ has: page.locator('code.language-html') })
        .first();
    const staticCode = await staticPanel.locator('code').textContent();
    await staticPanel.locator('.copy').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copied, staticCode, 'Copy excludes highlight spans');
    await page.locator('#nav-search').fill('ltc-menu-item');
    assert.equal(await page.locator('#navigation a:visible').count(), 1);
    await page.locator('#nav-search').press('Enter');
    await page.waitForURL('**/lattice/menu-item');
    await page.locator('#nav-search').fill('');
}

async function checkMobileSidebar(page) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.locator('#menu-toggle').click();
    await page.locator('#navigation a[href="./button"]').click();
    await page.waitForURL('**/lattice/button');
    assert.equal(await page.locator('#sidebar').isVisible(), false);
}

export async function checkChrome({ page, base, failures }) {
    await page.goto(`${base}/lattice/`);
    await checkCopyAndSearch(page);
    await page.locator('#theme-toggle').click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await checkNoOverflow(page, [320, 375, 720, 768, 1024, 1440], '');
    await checkMobileSidebar(page);
    assert.deepEqual(failures, []);
}
