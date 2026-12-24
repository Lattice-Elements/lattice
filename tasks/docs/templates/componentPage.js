import { escapeHtml } from './html.js';

const MISSING_VALUE = '&mdash;';
const INLINE_CODE_PATTERN = /`([^`]+)`/g;
const TAG_PREFIX_PATTERN = /^ltc-/;

function codeOrMissing(value) {
    return value == null ? MISSING_VALUE : `<code>${escapeHtml(value)}</code>`;
}

function renderHeader({ name, tag, className, description }) {
    return (
        `<h1 id="root">${escapeHtml(name)}</h1>\n`
        + `<p class="component-subheader"><code>${escapeHtml(tag)}</code> | `
        + `<code>${escapeHtml(className)}</code></p>\n`
        + `<p class="component-description" `
        + `style="font-size: var(--ltc-font-size-large, 1.25rem)">`
        + `${escapeHtml(description)}</p>`
    );
}

function renderExample({ id, component, name, description, source }) {
    const descriptionHtml = escapeHtml(description).replaceAll(
        INLINE_CODE_PATTERN,
        (value, g1) => `<code>${escapeHtml(g1)}</code>`);
    return (
        `<h3 id="${id}-heading">${escapeHtml(name)}</h3>
        <p>${descriptionHtml}</p>
        <ltc-playground class="example" data-playground="${component}" id="${id}">
            <pre><code class="language-html">${escapeHtml(source)}</code></pre>
        </ltc-playground>`
    );
}

function renderExamples(examples) {
    return (
        `<h2 id="examples">Examples</h2>\n`
        + examples.map(renderExample).join('\n')
    );
}

function renderSlotsTable(slots) {
    const rows = slots.map((slot) => {
        const defaultMarker = slot.isDefault ? 'Yes' : MISSING_VALUE;

        return (
            `<tr><td><code>${escapeHtml(slot.name)}</code></td>`
            + `<td>${defaultMarker}</td>`
            + `<td>${escapeHtml(slot.description)}</td></tr>`
        );
    });

    return (
        `<div class="table-scroll">\n<table>\n`
        + `<thead><tr><th>Name</th><th>Default</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderSlots(slots) {
    if (!slots.length) return '';

    return `<h2 id="slots">Slots</h2>\n${renderSlotsTable(slots)}`;
}

function renderPropertiesTable(properties) {
    const rows = properties.map((property) => (
        `<tr><td><code>${escapeHtml(property.name)}</code></td>`
        + `<td>${codeOrMissing(property.type)}</td>`
        + `<td>${codeOrMissing(property.default)}</td>`
        + `<td>${codeOrMissing(property.values)}</td>`
        + `<td>${escapeHtml(property.description)}</td></tr>`
    ));

    return (
        `<div class="table-scroll">\n<table>\n`
        + `<thead><tr><th>Name</th><th>Type</th><th>Default</th>`
        + `<th>Values</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderProperties(properties) {
    if (!properties.length) return '';

    return `<h2 id="properties">Properties</h2>\n${renderPropertiesTable(properties)}`;
}

function renderMethodsTable(methods) {
    const rows = methods.map((method) => (
        `<tr><td><code>${escapeHtml(method.signature)}</code></td>`
        + `<td>${escapeHtml(method.description)}</td></tr>`
    ));

    return (
        `<div class="table-scroll">\n<table>\n`
        + `<thead><tr><th>Signature</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderMethods(methods) {
    if (!methods.length) return '';
    return `<h2 id="methods">Methods</h2>\n${renderMethodsTable(methods)}`;
}

function renderPerformance({ tag, name }) {
    const component = tag.replace(TAG_PREFIX_PATTERN, '');
    return (
        `<section class="component-performance" data-capacity-embed `
        + `data-capacity-component="${escapeHtml(component)}">\n`
        + `<h2 id="performance">Performance</h2>\n`
        + `<p>See how many ${escapeHtml(name)} components each library can `
        + `render in under one second. `
        + `<a href="./capacity.html">Explore the full benchmark</a>.</p>\n`
        + `<div class="component-capacity-chart" data-capacity-chart>`
        + `<p>Loading ${escapeHtml(name)} benchmark results…</p></div>\n`
        + `</section>`
    );
}

export function renderComponentPage(component) {
    return [
        renderHeader(component),
        renderExamples(component.examples ?? []),
        renderPerformance(component),
        renderSlots(component.slots),
        renderProperties(component.properties),
        renderMethods(component.methods),
    ].filter(Boolean).join('\n');
}
