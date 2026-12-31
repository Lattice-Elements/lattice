import { nativeControlFor, nativeEventUrl } from '../nativeApiLinks.js';
import {
    heading, proseHtml, renderApiList, renderMdnLink, renderNativeNote, sectionHeading,
} from './apiHtml.js';
import { renderMethods } from './componentMethods.js';
import { escapeHtml } from './html.js';

const TAG_PREFIX_PATTERN = /^ltc-/;
const VALUES_SPLIT_PATTERN = /\s*,\s*/;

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

function renderSlotItem(slot) {
    const badge = slot.isDefault
        ? ' <span class="api-badge">default</span>'
        : '';
    return (
        `<div class="api-item">\n`
        + `<dt><code class="api-name">${escapeHtml(slot.name)}</code>${badge}</dt>\n`
        + `<dd>${proseHtml(slot.description)}</dd>\n`
        + `</div>`
    );
}

function renderSlots(slots) {
    if (!slots.length) return '';

    const title = sectionHeading('slots', 'Slots');
    return `${title}\n${renderApiList(slots.map(renderSlotItem))}`;
}

function renderPropertyMeta(property) {
    const parts = [];
    if (property.type != null)
        parts.push(`<code class="api-type">${escapeHtml(property.type)}</code>`);
    if (property.default != null) {
        parts.push(
            `<span class="api-default">default: `
            + `<code>${escapeHtml(property.default)}</code></span>`
        );
    }
    if (!parts.length) return '';
    return ` <span class="api-meta">${parts.join(' ')}</span>`;
}

function renderPropertyValues(values) {
    if (values == null) return '';
    const tokens = values
        .split(VALUES_SPLIT_PATTERN)
        .filter(Boolean)
        .map((value) => `<code>${escapeHtml(value)}</code>`)
        .join(', ');
    return `\n<p class="api-values">Values: ${tokens}</p>`;
}

function renderPropertyItem(property) {
    const meta = renderPropertyMeta(property);
    const values = renderPropertyValues(property.values);
    const body = values
        ? `<p>${proseHtml(property.description)}</p>${values}`
        : proseHtml(property.description);
    return (
        `<div class="api-item">\n`
        + `<dt><code class="api-name">${escapeHtml(property.name)}</code>${meta}</dt>\n`
        + `<dd>${body}</dd>\n`
        + `</div>`
    );
}

function renderProperties(properties) {
    if (!properties.length) return '';

    const title = sectionHeading('properties', 'Properties');
    return `${title}\n${renderApiList(properties.map(renderPropertyItem))}`;
}

function renderPerformance({ tag, name }) {
    const component = tag.replace(TAG_PREFIX_PATTERN, '');
    return (
        `<section class="component-performance" data-capacity-embed `
        + `data-capacity-component="${escapeHtml(component)}">\n`
        + `${sectionHeading('performance', 'Performance')}\n`
        + `<p data-capacity-intro>See how many ${escapeHtml(name)} components `
        + `each library can render in under one second. `
        + `<a href="./capacity">Explore the full benchmark</a>.</p>\n`
        + `<div class="component-capacity-chart" data-capacity-chart>`
        + `<p>Loading ${escapeHtml(name)} benchmark results…</p></div>\n`
        + `</section>`
    );
}

function renderEventItem(event) {
    const detail = event.detail == null
        ? ''
        : ` <span class="api-detail">detail: `
            + `<code class="api-type">${escapeHtml(event.detail)}</code></span>`;
    return (
        `<div class="api-item">\n`
        + `<dt><code class="api-name">${escapeHtml(event.name)}</code>${detail}</dt>\n`
        + `<dd>${proseHtml(event.description)}</dd>\n`
        + `</div>`
    );
}

function renderEvents(events, tag) {
    if (!events.length) return '';

    const custom = [];
    const nativeLinks = [];
    for (const event of events) {
        const url = nativeEventUrl(event, tag);
        if (url) {
            nativeLinks.push(renderMdnLink(event.name, url));
            continue;
        }
        custom.push(event);
    }

    const parts = [sectionHeading('events', 'Events')];
    if (custom.length) parts.push(renderApiList(custom.map(renderEventItem)));
    if (nativeLinks.length) {
        const { label } = nativeControlFor(tag);
        parts.push(
            renderNativeNote(`Emits native events from the ${label}:`, nativeLinks)
        );
    }
    return parts.join('\n');
}

function renderUsage(usage) {
    if (!usage?.length) return '';
    const title = sectionHeading('usage', 'Usage');
    const paragraphs = usage.map((text) => `<p>${proseHtml(text)}</p>`).join('\n');
    return `${title}\n${paragraphs}`;
}

function renderAccessibility(accessibility) {
    if (!accessibility) return '';
    const title = sectionHeading('accessibility', 'Accessibility');
    return `${title}\n<p>${proseHtml(accessibility)}</p>`;
}

export function renderComponentPage(component) {
    return [
        renderHeader(component),
        renderUsage(component.usage),
        renderExamples(component.examples),
        renderPerformance(component),
        renderAccessibility(component.accessibility),
        renderSlots(component.slots),
        renderProperties(component.properties),
        renderEvents(component.events, component.tag),
        renderMethods(component.methods, component.tag),
    ].filter(Boolean).join('\n');
}
