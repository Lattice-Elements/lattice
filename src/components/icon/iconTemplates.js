const templates = new Map();

function parseIcon(svg) {
    const template = document.createElement('template');
    template.innerHTML = svg;
    templates.set(svg, template);
    return template;
}

export function iconContent(svg) {
    const template = templates.get(svg) ?? parseIcon(svg);
    return template.content.cloneNode(true);
}
