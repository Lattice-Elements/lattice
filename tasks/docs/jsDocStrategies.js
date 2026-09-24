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

function parsePropertyToken(token, className) {
    const defaultMatch = token.match(PROP_DEFAULT_PATTERN);
    if (defaultMatch) return { name: defaultMatch[1], default: defaultMatch[2] ?? null };
    if (PROP_NAME_PATTERN.test(token)) return { name: token, default: null };
    throw new Error(`Invalid @prop name for ${className}: ${token}`);
}

const Strategies = [
    tagStrategy(/^@name\s+(.+)$/, (doc, match) => {
        doc.name = match[1];
    }),
    tagStrategy(/^@tag\s+(\S+)$/, (doc, match) => {
        doc.tag = match[1];
    }),
    tagStrategy(/^@description\s+(.+)$/, (doc, match) => {
        doc.description = match[1];
    }),
    tagStrategy(/^@(default-)?slot\s+([\w-]+)\s+-\s+(.+)$/, (doc, match) => {
        doc.slots.push({
            name: match[2],
            description: match[3],
            isDefault: Boolean(match[1])
        });
    }),
    tagStrategy(/^@prop\s+\{([^}]+)}\s+(\S+)\s+-\s+(.+)$/, (doc, match, options) => {
        const { propertiesByName, className } = options;
        const { name, default: defaultValue } = parsePropertyToken(match[2], className);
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
    tagStrategy(/^@values\s+([\w-]+)\s*:\s*(.+)$/, (doc, match, options) => {
        const { propertiesByName, className } = options;
        const property = propertiesByName.get(match[1]);
        if (!property)
            throw new Error(`@values for unknown property ${match[1]} on ${className}`);
        property.values = match[2];
    }),
    tagStrategy(/^@method\s+(\S+)\s+-\s+(.+)$/, (doc, match) => {
        doc.methods.push({ signature: match[1], description: match[2] });
    }),
];

export function getJsdocTagStrategy(line) {
    for (const strategy of Strategies) {
        const match = strategy.matches(line);
        if (!match) continue;
        return { apply: (doc, context) => strategy.apply(doc, match, context) };
    }
}
