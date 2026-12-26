import * as components from '../../src/components.js';

const DECLARATION = /(?:^|[{;])\s*(--[\w-]+)\s*:/gm;
const REFERENCE = /var\(\s*(--[\w-]+)/g;
const COMMENT = /\/\*[\s\S]*?\*\//g;

function customPropertiesOf(Component) {
    const styles = [Component.Presenter?.styles ?? []].flat().join('\n').replace(COMMENT, '');
    const names = [...styles.matchAll(DECLARATION), ...styles.matchAll(REFERENCE)];
    return names.map(([, name]) => name);
}

describe('Component custom properties', () => {
    for (const [name, Component] of Object.entries(components)) {
        it(`${name} prefixes every custom property with --ltc-`, () => {
            const unprefixed = customPropertiesOf(Component)
                .filter(property => !property.startsWith('--ltc-'));

            expect(unprefixed).toEqual([]);
        });
    }
});
