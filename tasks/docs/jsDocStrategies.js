/**
 * JSDoc tag strategies for derived component pages.
 *
 * Each strategy is a plain object that claims the comment lines it
 * understands via `matches` and folds them into the component doc via
 * `apply`. `getJsdocTagStrategy` returns the first matching strategy
 * with its match bound, or undefined when no strategy claims the line.
 */

function tagStrategy(pattern, apply) {
    return {
        matches: (line) => line.match(pattern),
        apply,
    };
}

const PROP_DEFAULT_PATTERN = /^\[([\w-]+)(?:=(.+))?]$/;
const PROP_NAME_PATTERN = /^[\w-]+$/;
const NAME_TAG_PATTERN = /^@name\s+(.+)$/;
const TAG_TAG_PATTERN = /^@tag\s+(\S+)$/;
const DESCRIPTION_TAG_PATTERN = /^@description\s+(.+)$/;
const USAGE_TAG_PATTERN = /^@usage\s+(.+)$/;
const ACCESSIBILITY_TAG_PATTERN = /^@accessibility\s+(.+)$/;
const SLOT_TAG_PATTERN = /^@(default-)?slot\s+([\w-]+)\s+-\s+(.+)$/;
const PROP_TAG_PATTERN = /^@prop\s+\{([^}]+)}\s+(\S+)\s+-\s+(.+)$/;
const VALUES_TAG_PATTERN = /^@values\s+([\w-]+)\s*:\s*(.+)$/;
const STATIC_METHOD_TAG_PATTERN = /^@method\s+static\s+(.+?)\s+-\s+(.+)$/;
const METHOD_TAG_PATTERN = /^@method\s+(.+?)\s+-\s+(.+)$/;
const EVENT_TAG_PATTERN = /^@event\s+(?:\{(.+)}\s+)?(\S+)\s+-\s+(.+)$/;

function parsePropertyToken(token, className) {
    const defaultMatch = token.match(PROP_DEFAULT_PATTERN);
    if (defaultMatch)
        return { name: defaultMatch[1], default: defaultMatch[2] ?? null };
    if (PROP_NAME_PATTERN.test(token)) return { name: token, default: null };
    throw new Error(`Invalid @prop name for ${className}: ${token}`);
}

const Strategies = [
    tagStrategy(NAME_TAG_PATTERN, (doc, match) => {
        doc.name = match[1];
    }),
    tagStrategy(TAG_TAG_PATTERN, (doc, match) => {
        doc.tag = match[1];
    }),
    tagStrategy(DESCRIPTION_TAG_PATTERN, (doc, match) => {
        doc.description = match[1];
    }),
    tagStrategy(USAGE_TAG_PATTERN, (doc, match) => {
        doc.usage.push(match[1]);
    }),
    tagStrategy(ACCESSIBILITY_TAG_PATTERN, (doc, match) => {
        doc.accessibility = match[1];
    }),
    tagStrategy(SLOT_TAG_PATTERN, (doc, match) => {
        doc.slots.push({
            name: match[2],
            description: match[3],
            isDefault: Boolean(match[1])
        });
    }),
    tagStrategy(PROP_TAG_PATTERN, (doc, match, options) => {
        const { propertiesByName, className } = options;
        const { name, default: defaultValue }
            = parsePropertyToken(match[2], className);
        const property = {
            name,
            type: match[1],
            default: defaultValue,
            values: null,
            description: match[3],
        };
        doc.properties.push(property);
        propertiesByName.set(name, property);
    }),
    tagStrategy(VALUES_TAG_PATTERN, (doc, match, options) => {
        const { propertiesByName, className } = options;
        const property = propertiesByName.get(match[1]);
        if (!property) {
            throw new Error(
                `@values for unknown property ${match[1]} on ${className}`
            );
        }
        property.values = match[2];
    }),
    tagStrategy(STATIC_METHOD_TAG_PATTERN, (doc, match) => {
        doc.methods.push({ signature: match[1], description: match[2], isStatic: true });
    }),
    tagStrategy(METHOD_TAG_PATTERN, (doc, match) => {
        doc.methods.push({ signature: match[1], description: match[2], isStatic: false });
    }),
    tagStrategy(EVENT_TAG_PATTERN, (doc, match) => {
        doc.events.push({
            name: match[2],
            detail: match[1] ?? null,
            description: match[3],
        });
    }),
];

export function getJsdocTagStrategy(line) {
    for (const strategy of Strategies) {
        const match = strategy.matches(line);
        if (!match) continue;
        return { apply: (doc, context) => strategy.apply(doc, match, context) };
    }
}
