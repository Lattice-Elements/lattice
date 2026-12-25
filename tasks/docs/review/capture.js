const CAPTURE_PADDING = 16;
const INSET_PATTERN = /inset\(([^)]*)\)/;

function measureExample(example, insetSource) {
    const insetPattern = new RegExp(insetSource);
    const visibleRect = element => {
        const rect = element.getBoundingClientRect();
        const match = element.style.clipPath.match(insetPattern);
        const values = match ? match[1].split(' ').map(parseFloat) : [0];
        const [top, right = top, bottom = top, left = right] = values;
        return {
            top: rect.top + top,
            right: rect.right - right,
            bottom: rect.bottom - bottom,
            left: rect.left + left,
        };
    };
    const toRect = rect => ({
        top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left,
    });
    const preview = example.querySelector('.component-preview') ?? example;
    const stage = example.querySelector('.preview-stage') ?? preview;
    const popovers = [...example.querySelectorAll('[popover]')]
        .filter(popover => popover.matches(':popover-open'))
        .filter(popover => getComputedStyle(popover).visibility !== 'hidden')
        .map(visibleRect);
    const modals = [...example.querySelectorAll('dialog')]
        .filter(dialog => dialog.matches(':modal'))
        .map(dialog => toRect(dialog.getBoundingClientRect()));
    return {
        preview: toRect(preview.getBoundingClientRect()),
        stage: toRect(stage.getBoundingClientRect()),
        popovers,
        modals,
        overflowX: stage.scrollWidth - stage.clientWidth,
        viewport: { width: innerWidth, height: innerHeight },
    };
}

function union(rects) {
    return {
        top: Math.min(...rects.map(rect => rect.top)),
        right: Math.max(...rects.map(rect => rect.right)),
        bottom: Math.max(...rects.map(rect => rect.bottom)),
        left: Math.min(...rects.map(rect => rect.left)),
    };
}

function clipFor(measurement) {
    const area = union([
        measurement.preview, ...measurement.popovers, ...measurement.modals,
    ]);
    const { width, height } = measurement.viewport;
    const x = Math.max(0, area.left - CAPTURE_PADDING);
    const y = Math.max(0, area.top - CAPTURE_PADDING);
    return {
        x,
        y,
        width: Math.min(width, area.right + CAPTURE_PADDING) - x,
        height: Math.min(height, area.bottom + CAPTURE_PADDING) - y,
    };
}

const SIDES = {
    top: (popover, stage) => stage.top - popover.top,
    right: (popover, stage) => popover.right - stage.right,
    bottom: (popover, stage) => popover.bottom - stage.bottom,
    left: (popover, stage) => stage.left - popover.left,
};

function escapedSides(popover, stage) {
    const escapes = [];
    for (const [side, distance] of Object.entries(SIDES)) {
        const pixels = Math.round(distance(popover, stage));
        if (pixels > 1) escapes.push(`${side} ${pixels}px`);
    }
    return escapes;
}

function escapeWarnings(measurement) {
    const warnings = [];
    for (const popover of measurement.popovers) {
        const escapes = escapedSides(popover, measurement.stage);
        if (!escapes.length) continue;
        warnings.push(`popover escapes the preview (${escapes.join(', ')})`);
    }
    return warnings;
}

function overflowWarnings(measurement) {
    if (measurement.overflowX <= 1) return [];
    return [`preview content overflows horizontally by ${measurement.overflowX}px`];
}

export async function captureState(page, example, path) {
    const measurement = await example.evaluate(measureExample, INSET_PATTERN.source);
    await page.screenshot({ path, clip: clipFor(measurement), animations: 'disabled' });
    return [...escapeWarnings(measurement), ...overflowWarnings(measurement)];
}
