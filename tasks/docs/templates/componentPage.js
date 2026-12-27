import { escapeHtml } from './html.js';

const MISSING_VALUE = '&mdash;';
const INLINE_CODE_PATTERN = /`([^`]+)`/g;
const TAG_PREFIX_PATTERN = /^ltc-/;

function proseHtml(text) {
    return escapeHtml(text)
        .replaceAll(INLINE_CODE_PATTERN, (match, code) => `<code>${code}</code>`);
}

function codeOrMissing(value) {
    return value == null ? MISSING_VALUE : `<code>${escapeHtml(value)}</code>`;
}

function heading(level, id, html) {
    return `<h${level} id="${id}">${html}</h${level}>`;
}

function sectionHeading(id, title) {
    return heading(2, id, title);
}

function renderSubheader({ tag, className }) {
    return (
        `<p class="component-subheader"><code>${escapeHtml(tag)}</code> | `
        + `<code>${escapeHtml(className)}</code></p>`
    );
}

function renderHeader(component) {
    return (
        `<header class="page-heading">\n`
        + `<h1 id="root">${escapeHtml(component.name)}</h1>\n`
        + `${renderSubheader(component)}\n`
        + `<p class="component-description">${proseHtml(component.description)}</p>\n`
        + `</header>`
    );
}

function renderExample({ id, component, name, description, source }) {
    return (
        `${heading(3, `${id}-heading`, escapeHtml(name))}
        <p>${proseHtml(description)}</p>
        <ltc-playground class="example" data-playground="${component}" id="${id}">
            <pre><code class="language-html">${escapeHtml(source)}</code></pre>
        </ltc-playground>`
    );
}

function renderExamples(examples) {
    if (!examples.length) return '';
    return (
        `${sectionHeading('examples', 'Examples')}\n`
        + examples.map(renderExample).join('\n')
    );
}

function renderSlotsTable(slots) {
    const rows = slots.map((slot) => {
        const defaultMarker = slot.isDefault ? 'Yes' : MISSING_VALUE;

        return (
            `<tr><td><code>${escapeHtml(slot.name)}</code></td>`
            + `<td>${defaultMarker}</td>`
            + `<td>${proseHtml(slot.description)}</td></tr>`
        );
    });

    return (
        `<div class="table-scroll" tabindex="0">\n<table>\n`
        + `<thead><tr><th>Name</th><th>Default</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderSlots(slots) {
    if (!slots.length) return '';

    return `${sectionHeading('slots', 'Slots')}\n${renderSlotsTable(slots)}`;
}

function renderPropertiesTable(properties) {
    const rows = properties.map((property) => (
        `<tr><td><code>${escapeHtml(property.name)}</code></td>`
        + `<td>${codeOrMissing(property.type)}</td>`
        + `<td>${codeOrMissing(property.default)}</td>`
        + `<td>${codeOrMissing(property.values)}</td>`
        + `<td>${proseHtml(property.description)}</td></tr>`
    ));

    return (
        `<div class="table-scroll" tabindex="0">\n<table>\n`
        + `<thead><tr><th>Name</th><th>Type</th><th>Default</th>`
        + `<th>Values</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderProperties(properties) {
    if (!properties.length) return '';

    const title = sectionHeading('properties', 'Properties');
    return `${title}\n${renderPropertiesTable(properties)}`;
}

function renderMethodsTable(methods) {
    const rows = methods.map((method) => (
        `<tr><td><code>${escapeHtml(method.signature)}</code></td>`
        + `<td>${proseHtml(method.description)}</td></tr>`
    ));

    return (
        `<div class="table-scroll" tabindex="0">\n<table>\n`
        + `<thead><tr><th>Signature</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderMethods(methods) {
    if (!methods.length) return '';
    return `${sectionHeading('methods', 'Methods')}\n${renderMethodsTable(methods)}`;
}

function renderPerformance({ tag, name }) {
    const component = tag.replace(TAG_PREFIX_PATTERN, '');
    return (
        `<section class="component-performance" data-capacity-embed `
        + `data-capacity-component="${escapeHtml(component)}">\n`
        + `${sectionHeading('performance', 'Performance')}\n`
        + `<p>See how many ${escapeHtml(name)} components each library can `
        + `render in under one second. `
        + `<a href="./capacity">Explore the full benchmark</a>.</p>\n`
        + `<div class="component-capacity-chart" data-capacity-chart>`
        + `<p>Loading ${escapeHtml(name)} benchmark results…</p></div>\n`
        + `</section>`
    );
}

function renderEventsTable(events) {
    const rows = events.map((event) => (
        `<tr><td><code>${escapeHtml(event.name)}</code></td>`
        + `<td>${codeOrMissing(event.detail)}</td>`
        + `<td>${proseHtml(event.description)}</td></tr>`
    ));

    return (
        `<div class="table-scroll" tabindex="0">\n<table>\n`
        + `<thead><tr><th>Name</th><th>Detail</th><th>Description</th></tr></thead>\n`
        + `<tbody>\n${rows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );
}

function renderEvents(events) {
    if (!events.length) return '';
    return `${sectionHeading('events', 'Events')}\n${renderEventsTable(events)}`;
}

function renderAccessibility(accessibility) {
    if (!accessibility) return '';
    const title = sectionHeading('accessibility', 'Accessibility');
    return `${title}\n<p>${proseHtml(accessibility)}</p>`;
}

export function renderComponentPage(component) {
    return [
        renderHeader(component),
        renderExamples(component.examples),
        renderPerformance(component),
        renderAccessibility(component.accessibility),
        renderSlots(component.slots),
        renderProperties(component.properties),
        renderEvents(component.events),
        renderMethods(component.methods),
    ].filter(Boolean).join('\n');
}
