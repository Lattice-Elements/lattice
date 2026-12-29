import { sanitizeSvg } from './sanitizeSvg.js';

const templates = new Map();

function isFormatting(textNode) {
    return !textNode.data.trim() && !textNode.parentElement?.closest('text');
}

function removeFormatting(content) {
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const formatting = [];
    while (walker.nextNode())
        if (isFormatting(walker.currentNode)) formatting.push(walker.currentNode);
    for (const node of formatting) node.remove();
}

function parseIcon(svg) {
    const template = document.createElement('template');
    template.innerHTML = svg;
    sanitizeSvg(template.content);
    removeFormatting(template.content);
    templates.set(svg, template);
    return template;
}

export function iconContent(svg) {
    const template = templates.get(svg) ?? parseIcon(svg);
    return template.content.cloneNode(true);
}
