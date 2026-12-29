import assert from 'node:assert/strict';

async function assertThemeLoaded(page) {
    const token = await page.evaluate(() => {
        const value = getComputedStyle(document.documentElement)
            .getPropertyValue('--ltc-color-primary-600')
            .trim();
        return value;
    });
    assert.ok(token.length > 0, 'Expected --ltc-color-primary-600 theme token');
}

async function verifyViteTs(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector('ltc-button.ltc-button');
    await page.click('#theme-toggle button');
    const isLight = await page.evaluate(
        () => document.documentElement.classList.contains('ltc-theme-light'),
    );
    assert.equal(isLight, true, 'Expected theme toggle to switch to ltc-theme-light');
    await page.fill('#name-input input', 'Grace Hopper');
    await page.click('#profile-form ltc-button[type="submit"] button');
    await page.waitForSelector('#status-alert[open]');
    await page.click('#open-dialog button');
    await page.waitForSelector('#preview-dialog[open]');
    const json = await page.textContent('#preview-json');
    assert.ok(json?.includes('Grace Hopper'), 'Expected preview dialog JSON');
}

async function verifyTailwind(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector('#utility-button.ltc-button > button');
    const styles = await page.evaluate(() => {
        const button = document.querySelector('#utility-button > button');
        const computed = getComputedStyle(button);
        return {
            textTransform: computed.textTransform,
            backgroundColor: computed.backgroundColor,
        };
    });
    assert.equal(styles.textTransform, 'uppercase', 'Tailwind utility should win');
    assert.notEqual(
        styles.backgroundColor,
        'rgba(0, 0, 0, 0)',
        'Tailwind Preflight must not strip Lattice button background',
    );
    await page.fill('#email-input input', 'ada@example.com');
    await page.click('#utility-button button');
    await page.waitForSelector('#invite-alert[open]');
}

async function assertStylesAttached(page) {
    const attached = await page.evaluate(
        () => Boolean(document.head.querySelector('style[data-lattice]')),
    );
    assert.equal(attached, true, 'Expected style[data-lattice] to stay in document.head');
}

async function verifyAstro(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector('#ping-button.ltc-button > button');
    await page.click('#ping-button button');
    await page.waitForSelector('#home-alert[open]');
    await page.click('#about-link');
    await page.waitForSelector('#about-card.ltc-card');
    await assertStylesAttached(page);
    const headers = await page.locator('#about-card > [data-slot="header"]').count();
    assert.equal(headers, 1, 'Expected single card header after View Transition');
    await page.click('#home-link');
    await page.waitForSelector('#ping-button.ltc-button > button');
    await assertStylesAttached(page);
}

async function verifyHtmlCdn(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector('#increment-btn.ltc-button > button');
    await page.click('#increment-btn button');
    assert.equal(
        await page.textContent('#count-output'),
        'Clicked 1 time.',
        'Expected counter to increment',
    );
}

async function verifyHtmx(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector('#load-announcement.ltc-button[data-ssr] > button');
    const staticCssSkippedRuntime = await page.evaluate(
        () => !document.head.querySelector('style[data-lattice]'),
    );
    assert.equal(
        staticCssSkippedRuntime,
        true,
        'Expected data-lattice-components to skip runtime style[data-lattice] injection',
    );
    await page.click('#load-announcement button');
    await page.waitForSelector('#server-alert.ltc-alert[open][data-ssr]');
    await page.fill('#task-title input', 'Verify HTMX swap');
    await page.click('#add-task-btn button');
    await page.waitForFunction(
        () => document.querySelectorAll('.task-card.ltc-card[data-ssr]').length === 2,
    );
    const text = await page.textContent('#task-list');
    assert.ok(text?.includes('Verify HTMX swap'), 'Expected swapped task card');
}

async function verifyExtendingLattice(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector(
        '#service-status.app-status-badge.ltc-badge > .status-dot',
    );
    await page.click('#cycle-btn button');
    assert.equal(
        await page.getAttribute('#service-status', 'status'),
        'degraded',
        'Expected custom cycle() method to update status',
    );
    assert.equal(
        await page.textContent('#status-readout'),
        'Current status: degraded',
    );
}

async function verifyReact19(page) {
    await assertThemeLoaded(page);
    await page.waitForSelector('#react-submit.ltc-button > button');
    await page.fill('#react-name input', 'Katherine Johnson');
    await page.click('#react-submit button');
    await page.waitForSelector('#react-alert[open]');
    const alertText = await page.textContent('#react-alert');
    assert.ok(alertText?.includes('Katherine Johnson'), 'Expected React state in alert');
    await page.click('#react-alert ltc-button button');
    await page.waitForSelector('#react-alert:not([open])');
}

export const TEMPLATE_SPECS = [
    { name: 'vite-ts', mode: 'build', verify: verifyViteTs },
    { name: 'tailwind', mode: 'build', verify: verifyTailwind },
    { name: 'astro', mode: 'build', verify: verifyAstro },
    { name: 'html-cdn', mode: 'cdn', verify: verifyHtmlCdn },
    { name: 'htmx', mode: 'server', script: 'server.js', verify: verifyHtmx },
    { name: 'extending-lattice', mode: 'build', verify: verifyExtendingLattice },
    { name: 'react-19', mode: 'build', verify: verifyReact19 },
];
