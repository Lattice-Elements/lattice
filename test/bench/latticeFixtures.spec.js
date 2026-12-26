import { componentLifecycle } from '../../bench/support/component-lifecycle.js';
import { fixtures } from '../../bench/support/component-fixtures-lattice.js';

function undefinedTags(root) {
    return [root, ...root.querySelectorAll('*')]
        .map(element => element.localName)
        .filter(tag => tag.startsWith('ltc-') && !customElements.get(tag));
}

describe('Lattice benchmark fixtures', () => {
    for (const [component, fixture] of Object.entries(fixtures)) {
        it(`completes the ${component} lifecycle`, async () => {
            const [scenario] = componentLifecycle(component, 'lattice', fixture);
            const context = await scenario.setup();
            const root = context.template.content.firstElementChild;

            try {
                await expectAsync(scenario.run(context)).toBeResolved();
                expect(undefinedTags(root)).toEqual([]);
            } finally {
                scenario.teardown(context);
            }
        });
    }
});
