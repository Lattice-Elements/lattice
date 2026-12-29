const MISSING_VALUE = '—';
const PIPE_PATTERN = /\|/g;
const NEWLINE_PATTERN = /\r?\n/g;

function escapeCell(value) {
    return String(value)
        .replace(PIPE_PATTERN, '\\|')
        .replace(NEWLINE_PATTERN, ' ');
}

function codeOrMissing(value) {
    if (value == null) return MISSING_VALUE;
    return `\`${escapeCell(value)}\``;
}

function renderTable(headers, rows) {
    const headerRow = `| ${headers.join(' | ')} |`;
    const dividerRow = `| ${headers.map(() => '---').join(' | ')} |`;
    const bodyRows = rows.map((cells) => `| ${cells.join(' | ')} |`);
    return [headerRow, dividerRow, ...bodyRows].join('\n');
}

function renderHeader({ name, tag, className, description }) {
    return [
        `# ${name}`,
        '',
        `Tag: \`${tag}\` | Class: \`${className}\``,
        '',
        description,
    ].join('\n');
}

function renderExample(examples) {
    const example = examples?.[0];
    if (!example) return '';
    return [
        '## Example',
        '',
        `### ${example.name}`,
        '',
        example.description,
        '',
        '```html',
        example.source.trimEnd(),
        '```',
    ].join('\n');
}

function renderSlots(slots) {
    if (!slots.length) return '';
    const rows = slots.map((slot) => [
        codeOrMissing(slot.name),
        slot.isDefault ? 'Yes' : MISSING_VALUE,
        escapeCell(slot.description),
    ]);
    return ['## Slots', '', renderTable(['Name', 'Default', 'Description'], rows)]
        .join('\n');
}

function renderProperties(properties) {
    if (!properties.length) return '';
    const rows = properties.map((property) => [
        codeOrMissing(property.name),
        codeOrMissing(property.type),
        codeOrMissing(property.default),
        codeOrMissing(property.values),
        escapeCell(property.description),
    ]);
    const headers = ['Name', 'Type', 'Default', 'Values', 'Description'];
    return ['## Properties', '', renderTable(headers, rows)].join('\n');
}

function renderEvents(events) {
    if (!events.length) return '';
    const rows = events.map((event) => [
        codeOrMissing(event.name),
        codeOrMissing(event.detail),
        escapeCell(event.description),
    ]);
    return ['## Events', '', renderTable(['Name', 'Detail', 'Description'], rows)]
        .join('\n');
}

function renderMethods(methods) {
    if (!methods.length) return '';
    const rows = methods.map((method) => [
        codeOrMissing(method.isStatic ? `static ${method.signature}` : method.signature),
        escapeCell(method.description),
    ]);
    return ['## Methods', '', renderTable(['Signature', 'Description'], rows)]
        .join('\n');
}

function renderUsage(usage) {
    if (!usage?.length) return '';
    return ['## Usage', ...usage].join('\n\n');
}

function renderAccessibility(accessibility) {
    if (!accessibility) return '';
    return ['## Accessibility', '', accessibility].join('\n');
}

export function renderComponentMarkdown(component) {
    return [
        renderHeader(component),
        renderUsage(component.usage),
        renderExample(component.examples),
        renderAccessibility(component.accessibility),
        renderSlots(component.slots),
        renderProperties(component.properties),
        renderEvents(component.events),
        renderMethods(component.methods),
    ].filter(Boolean).join('\n\n') + '\n';
}
