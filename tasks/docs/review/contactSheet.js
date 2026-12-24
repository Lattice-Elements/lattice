import { readFile } from 'node:fs/promises';

function escapeHtml(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

async function figure(capture) {
    const image = await readFile(capture.path, 'base64');
    const warnings = capture.warnings
        .map(warning => `<li>${escapeHtml(warning)}</li>`)
        .join('');
    return `<figure>
        <figcaption>${escapeHtml(capture.label)}</figcaption>
        <img src="data:image/png;base64,${image}">
        <ul>${warnings}</ul>
    </figure>`;
}

const SHEET_STYLE = `
    body { margin: 0; padding: 16px; background: #888; font: 14px sans-serif; }
    h1 { margin: 0 0 12px; font-size: 18px; }
    main { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    figure { margin: 0; padding: 8px; background: #fff; }
    figcaption { margin-bottom: 6px; font-weight: bold; }
    img { display: block; max-width: 100%; }
    ul { margin: 6px 0 0; padding-left: 18px; color: #b00020; }
`;

export async function writeContactSheet(browser, title, captures, path) {
    const figures = await Promise.all(captures.map(figure));
    const page = await browser.newPage({ viewport: { width: 1800, height: 800 } });
    try {
        await page.setContent(`<style>${SHEET_STYLE}</style>
            <h1>${escapeHtml(title)}</h1><main>${figures.join('')}</main>`);
        await page.screenshot({ path, fullPage: true });
    } finally {
        await page.close();
    }
}
