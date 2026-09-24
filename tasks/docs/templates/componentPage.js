/**
 * Templates for derived component pages.
 *
 * Each component page has a header with the component's name, a
 * sub-header with its HTML tag and class name, the description in
 * large type, a blank examples section to be populated later, and
 * reference sections for slots, properties, and methods.
 */

import { escapeHtml } from './html.js';

const MISSING_VALUE = '&mdash;';

function codeOrMissing(value) {
    return value == null ? MISSING_VALUE : `<code>${escapeHtml(value)}</code>`;
}

function renderHeader({ name, tag, className, description }) {
    return (
        `<h1>${escapeHtml(name)}</h1>\n` +
        `<p class="component-subheader"><code>${escapeHtml(tag)}</code> | ` +
        `<code>${escapeHtml(className)}</code></p>\n` +
        `<p class="component-description" ` +
        `style="font-size: var(--ltc-font-size-large, 1.25rem)">` +
        `${escapeHtml(description)}</p>`
    );
}

function renderExamples() {
    return (
        `<h2 id="examples">Examples</h2>\n` +
        `<!-- Examples will be added alongside component examples. -->`
    );
}

function renderSlotsTable(slots) {
    const rows = slots.map((slot) => {
        const defaultMarker = slot.isDefault ? 'Yes' : MISSING_VALUE;

        return (
            `<tr><td><code>${escapeHtml(slot.name)}</code></td>` +
            `<td>${defaultMarker}</td>` +
            `<td>${escapeHtml(slot.description)}</td></tr>`
        );
    });

    return (
        `<table>\n` +
        `<thead><tr><th>Name</th><th>Default</th><th>Description</th></tr></thead>\n` +
        `<tbody>\n${rows.join('\n')}\n</tbody>\n` +
        `</table>`
    );
}

function renderSlots(slots) {
    const body = slots.length
        ? renderSlotsTable(slots)
        : `<p>This component defines no slots.</p>`;

    return `<h2 id="slots">Slots</h2>\n${body}`;
}

function renderPropertiesTable(properties) {
    const rows = properties.map((property) => (
        `<tr><td><code>${escapeHtml(property.name)}</code></td>` +
        `<td>${codeOrMissing(property.type)}</td>` +
        `<td>${codeOrMissing(property.default)}</td>` +
        `<td>${codeOrMissing(property.values)}</td>` +
        `<td>${escapeHtml(property.description)}</td></tr>`
    ));

    return (
        `<table>\n` +
        `<thead><tr><th>Name</th><th>Type</th><th>Default</th>` +
        `<th>Values</th><th>Description</th></tr></thead>\n` +
        `<tbody>\n${rows.join('\n')}\n</tbody>\n` +
        `</table>`
    );
}

function renderProperties(properties) {
    const body = properties.length
        ? renderPropertiesTable(properties)
        : `<p>This component defines no properties.</p>`;

    return `<h2 id="properties">Properties</h2>\n${body}`;
}

function renderMethodsTable(methods) {
    const rows = methods.map((method) => (
        `<tr><td><code>${escapeHtml(method.signature)}</code></td>` +
        `<td>${escapeHtml(method.description)}</td></tr>`
    ));

    return (
        `<table>\n` +
        `<thead><tr><th>Signature</th><th>Description</th></tr></thead>\n` +
        `<tbody>\n${rows.join('\n')}\n</tbody>\n` +
        `</table>`
    );
}

function renderMethods(methods) {
    const body = methods.length
        ? renderMethodsTable(methods)
        : `<p>This component defines no methods.</p>`;

    return `<h2 id="methods">Methods</h2>\n${body}`;
}

export function renderComponentPage(component) {
    return [
        renderHeader(component),
        renderExamples(),
        renderSlots(component.slots),
        renderProperties(component.properties),
        renderMethods(component.methods),
    ].join('\n');
}
