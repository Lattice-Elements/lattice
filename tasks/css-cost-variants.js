const NO_RULES = 'no extra rules';
const FLAT = 'flat: $ > button';
const FLAT_SPANS = 'flat: $ > button > span';
const INLINE_SLOTS = 'slots display: inline';
const HOST_PATTERN = /\$/g;
const ATTRIBUTE_PATTERN = /@/g;
const BODY_PATTERN = /#/g;

function declaration(index) {
    return `{ outline-color: rgb(${index % 256} 0 0); }`;
}

function repeat(count, template) {
    return Array.from({ length: count }, (_, index) => template(index)).join('\n');
}

function expand(pattern, index) {
    return pattern
        .replace(HOST_PATTERN, '.h@')
        .replace(ATTRIBUTE_PATTERN, `[data-v="v${index}"]`)
        .replace(BODY_PATTERN, declaration(index));
}

function rules(name, reference, pattern) {
    const css = count => repeat(count, index => expand(pattern, index));
    return { name, reference, css };
}

function selector(name, reference, pattern = name) {
    return rules(name, reference, `${pattern} #`);
}

function wrapped(name, before, after) {
    const flat = count => repeat(count, index => expand('$ > button #', index));
    const css = count => `${before}${flat(count)}${after}`;
    return { name, reference: FLAT, css };
}

function fixed(name, reference, css) {
    return { name, reference, css: () => css };
}

function customProperties(target) {
    return `${target} { ${repeat(20, index => `--p${index}: ${index}px;`)} }`;
}

const selectors = [
    selector(FLAT, NO_RULES, '$ > button'),
    selector('$ > .c', FLAT),
    selector('$ > button, $ > a', FLAT),
    selector('$ button', FLAT),
    selector('$ > :is(button, a)', FLAT),
    selector('$ > :where(button, a)', FLAT),
    selector(':is(.h, .k)@ > button', FLAT),
    rules('nested: $ { & > button }', FLAT, '$ { & > button # }'),
    rules('nested list parent: $, .k { & > button }', FLAT, '$, .k { & > button # }'),
    rules('nested two levels: .h { &@ { > button } }', FLAT, '.h { &@ { > button # } }'),
    selector('$ > button:not([disabled])', FLAT),
    selector('$ > button:not(:disabled, [aria-disabled])', FLAT),
    selector('$ > *', FLAT),
    selector('$ > button:hover, $ > button:focus-visible', FLAT),
    selector('$:not(:defined) > button', FLAT),
    selector('$ > button:has(> [data-slot])', FLAT),
    selector('$ > button:not(:has(> [data-slot]))', FLAT),
    selector('$:has([data-slot])', FLAT),
    selector('$:has(+ .h)', FLAT),
    fixed('one :has() rule in the sheet', NO_RULES,
          '.h[data-v="none"] > button:has(> [data-slot]) { outline-color: red; }'),
    selector(FLAT_SPANS, NO_RULES, '$ > button > span'),
    selector('$ > button > span + span', FLAT_SPANS),
    selector('$ > button > span ~ span', FLAT_SPANS),
    selector('$ > button > :first-child', FLAT_SPANS),
    selector('$ > button > :last-child', FLAT_SPANS),
    selector('$ > button > :not(:last-child)', FLAT_SPANS),
    selector('$ > button > :nth-child(2)', FLAT_SPANS),
];

const atRules = [
    wrapped('flat rules inside @layer', '@layer a { ', ' }'),
    wrapped('flat rules inside @container',
            '.h { container-type: inline-size; }\n@container (min-width: 1px) { ', ' }'),
];

const declarations = [
    fixed('::before with content on every button', NO_RULES,
          '.h > button::before { content: "\\200b"; }'),
    fixed('20 custom properties on the host', NO_RULES,
          `${customProperties('.h')}\n.h > button { padding-inline: var(--p8); }`),
    fixed('20 custom properties on every element', NO_RULES,
          customProperties('.h, .h *')),
    fixed('var() chain, 5 deep', NO_RULES, '.h { --a: 4px; --b: var(--a); --c: var(--b); '
        + '--d: var(--c); --e: var(--d); }\n.h > button { padding-inline: var(--e); }'),
    fixed('contain: content on the host', NO_RULES, '.h { contain: content; }'),
    fixed('transition on the button', NO_RULES,
          '.h > button { transition: background-color 150ms, color 150ms; }'),
    fixed('box-shadow and border-radius', NO_RULES,
          '.h > button { border-radius: 6px; box-shadow: 0 1px 2px rgb(0 0 0 / 20%); }'),
];

const layouts = [
    fixed(INLINE_SLOTS, NO_RULES, '.h > button > [data-slot] { display: inline; }'),
    fixed('slots display: inline-block', INLINE_SLOTS,
          '.h > button > [data-slot] { display: inline-block; }'),
    fixed('slots display: inline-flex', INLINE_SLOTS,
          '.h > button > [data-slot] { display: inline-flex; align-items: center; }'),
    fixed('slots display: inline-grid', INLINE_SLOTS,
          '.h > button > [data-slot] { display: inline-grid; place-items: center; }'),
    fixed('host display: flex', NO_RULES, '.h { display: flex; align-items: center; }'),
    fixed('host display: grid', NO_RULES, '.h { display: grid; }'),
];

export const variants = [
    fixed(NO_RULES, null, ''),
    ...selectors,
    ...atRules,
    ...declarations,
    ...layouts,
];
