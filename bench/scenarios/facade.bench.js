import { createFacade } from '../../src/core/shared.js';

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

export default {
    name: 'facade property forwarding and method calls',
    async setup() {
        const root = document.createElement('div');
        root.presenter = {
            value: 0,
            get doubled() { return this.value * 2; },
            add(amount) {
                this.value += amount;
                return this.value;
            }
        };
        Object.defineProperties(root, createFacade({
            properties: ['value'],
            getters: ['doubled'],
            methods: ['add']
        }));
        root.value = 3;
        assert(root.presenter.value === 3 && root.value === 3, 'Facade must forward property writes and reads');
        assert(root.doubled === 6, 'Facade must forward getters');
        assert(root.add(2) === 5 && root.presenter.value === 5, 'Facade must forward arguments, return values and method receiver');
        document.body.append(root);
        return { root, operations: 0, value: 0, doubled: 0, returned: 0 };
    },
    async run(context) {
        const { root } = context;
        root.value = ++context.operations;
        context.value = root.value;
        context.doubled = root.doubled;
        context.returned = root.add(2);
    },
    async teardown(context) {
        if (!context) return;
        const { root, operations, value, doubled, returned } = context;
        try {
            assert(value === operations, 'Facade property read returned an incorrect value');
            assert(doubled === operations * 2, 'Facade getter returned an incorrect value');
            assert(returned === operations + 2 && root.presenter.value === returned, 'Facade method returned an incorrect value');
        } finally {
            root.remove();
        }
    }
};
