import { escapeHtml } from './html.js';

const MISSING_VALUE = '&mdash;';
const INLINE_CODE_PATTERN = /`([^`]+)`/g;
const TAG_PREFIX_PATTERN = /^ltc-/;

function codeOrMissing(value) {
    return value == null ? MISSING_VALUE : `<code>${escapeHtml(value)}</code>`;
}

const PAGE_SECTION = { level: 2, prefix: '' };

function companionSection(slug) {
    return { level: 3, prefix: `${slug}-` };
}

function heading(level, id, html) {
    return `<h${level} id="${id}">${html}</h${level}>`;
}

function renderSubheader({ tag, className }) {
    return (
        `<p class="component-subheader"><code>${escapeHtml(tag)}</code> | `
        + `<code>${escapeHtml(className)}</code></p>`
    );
}

function renderHeader(component) {
    return (
        `<h1 id="root">${escapeHtml(component.name)}</h1>\n`
        + `${renderSubheader(component)}\n`
        + `<p class="component-description" `
        + `style="font-size: var(--ltc-font-size-large, 1.25rem)">`
        + `${escapeHtml(component.description)}</p>`
    );
}

function renderCompanionHeader(component) {
    const slug = component.tag.replace(TAG_PREFIX_PATTERN, '');
    return (
        `${heading(2, slug, escapeHtml(component.name))}\n`
        + `${renderSubheader(component)}\n`
        + `<p>${escapeHtml(component.description)}</p>`
    );
}

function renderExample({ id, component, name, description, source }, level) {
    const descriptionHtml = escapeHtml(description).replaceAll(
        INLINE_CODE_PATTERN,
        (value, g1) => `<code>${escapeHtml(g1)}</code>`);
    return (
        `${heading(level, `${id}-heading`, escapeHtml(name))}
        <p>${descriptionHtml}</p>
        <ltc-playground class="example" data-playground="${component}" id="${id}">
            <pre><code class="language-html">${escapeHtml(source)}</code></pre>
        </ltc-playground>`
    );
}

function renderExamples(examples, { level, prefix }) {
    if (!examples.length && prefix) return '';
    return (
        `${heading(level, `${prefix}examples`, 'Examples')}\n`
        + examples.map((example) => renderExample(example, level + 1)).join('\n')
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

function renderSlots(slots, { level, prefix }) {
    if (!slots.length) return '';

    return `${heading(level, `${prefix}slots`, 'Slots')}\n${renderSlotsTable(slots)}`;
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

function renderProperties(properties, { level, prefix }) {
    if (!properties.length) return '';

    const title = heading(level, `${prefix}properties`, 'Properties');
    return `${title}\n${renderPropertiesTable(properties)}`;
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

function renderMethods(methods, { level, prefix }) {
    if (!methods.length) return '';
    const title = heading(level, `${prefix}methods`, 'Methods');
    return `${title}\n${renderMethodsTable(methods)}`;
}

function renderPerformance({ tag, name }, { level, prefix }) {
    const component = tag.replace(TAG_PREFIX_PATTERN, '');
    return (
        `<section class="component-performance" data-capacity-embed `
        + `data-capacity-component="${escapeHtml(component)}">\n`
        + `${heading(level, `${prefix}performance`, 'Performance')}\n`
        + `<p>See how many ${escapeHtml(name)} components each library can `
        + `render in under one second. `
        + `<a href="./capacity.html">Explore the full benchmark</a>.</p>\n`
        + `<div class="component-capacity-chart" data-capacity-chart>`
        + `<p>Loading ${escapeHtml(name)} benchmark results…</p></div>\n`
        + `</section>`
    );
}

function renderSections(component, section) {
    return [
        renderExamples(component.examples ?? [], section),
        renderPerformance(component, section),
        renderSlots(component.slots, section),
        renderProperties(component.properties, section),
        renderMethods(component.methods, section),
    ];
}

function renderCompanion(component) {
    const slug = component.tag.replace(TAG_PREFIX_PATTERN, '');
    return [
        renderCompanionHeader(component),
        ...renderSections(component, companionSection(slug)),
    ].filter(Boolean).join('\n');
}

export function renderComponentPage(component) {
    return [
        renderHeader(component),
        ...renderSections(component, PAGE_SECTION),
        ...(component.companions ?? []).map(renderCompanion),
    ].filter(Boolean).join('\n');
}
