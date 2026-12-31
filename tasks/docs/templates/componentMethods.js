import { nativeControlFor, nativeMethodUrl } from '../nativeApiLinks.js';
import {
    proseHtml, renderApiList, renderMdnLink, renderNativeNote, sectionHeading,
} from './apiHtml.js';
import { escapeHtml } from './html.js';

const METHOD_SIGNATURE_PATTERN = /^(\w+(?:<[^>]+>)?)\((.*)\)(?::\s*(.+))?$/;
const METHOD_PARAM_PATTERN = /^(\.{0,3}\w+\??):\s*(.+)$/;
const BRACKET_DELTA = { '<': 1, '(': 1, '{': 1, '>': -1, ')': -1, '}': -1 };

function splitMethodParams(rawParams) {
    if (!rawParams.trim()) return [];
    const params = [];
    let depth = 0;
    let start = 0;
    for (let index = 0; index < rawParams.length; index++) {
        const char = rawParams[index];
        depth += BRACKET_DELTA[char] ?? 0;
        if (char !== ',' || depth !== 0) continue;
        params.push(rawParams.slice(start, index).trim());
        start = index + 1;
    }
    params.push(rawParams.slice(start).trim());
    return params.filter(Boolean);
}

function renderMethodParam(param) {
    const match = param.match(METHOD_PARAM_PATTERN);
    if (!match) return escapeHtml(param);
    const [, name, type] = match;
    return `${escapeHtml(name)}: <span class="api-type">${escapeHtml(type)}</span>`;
}

function renderMethodHeader(signature) {
    const match = signature.trim().match(METHOD_SIGNATURE_PATTERN);
    if (!match) return `<code class="api-name">${escapeHtml(signature)}</code>`;
    const [, name, rawParams, returnType] = match;
    const paramsHtml = splitMethodParams(rawParams).map(renderMethodParam).join(', ');
    const returnHtml = returnType
        ? ` <span class="api-return">&rarr; `
            + `<code class="api-type">${escapeHtml(returnType)}</code></span>`
        : '';
    return (
        `<code class="api-name">${escapeHtml(name)}</code>`
        + `<span class="api-params">(${paramsHtml})</span>`
        + returnHtml
    );
}

function renderStaticModifier(method) {
    return method.isStatic ? '<span class="api-modifier">static</span> ' : '';
}

function renderMethodItem(method) {
    return (
        `<div class="api-item">\n`
        + `<dt>${renderStaticModifier(method)}`
        + `${renderMethodHeader(method.signature)}</dt>\n`
        + `<dd>${proseHtml(method.description)}</dd>\n`
        + `</div>`
    );
}

function methodNameOf(signature) {
    const match = signature.trim().match(METHOD_SIGNATURE_PATTERN);
    return match ? match[1] : signature.trim();
}

export function renderMethods(methods, tag) {
    if (!methods.length) return '';

    const custom = [];
    const nativeLinks = [];
    for (const method of methods) {
        const name = methodNameOf(method.signature);
        const url = !method.isStatic && nativeMethodUrl(name, tag);
        if (url) {
            nativeLinks.push(renderMdnLink(`${name}()`, url));
            continue;
        }
        custom.push(method);
    }

    const parts = [sectionHeading('methods', 'Methods')];
    if (custom.length) parts.push(renderApiList(custom.map(renderMethodItem)));
    if (nativeLinks.length) {
        const { label } = nativeControlFor(tag);
        parts.push(renderNativeNote(`Forwards to the ${label}:`, nativeLinks));
    }
    return parts.join('\n');
}
