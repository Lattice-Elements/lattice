import { componentLifecycle } from '../../bench/support/component-lifecycle.js';

describe('componentLifecycle', () => {
    it('separates settled latency from normalized batched throughput', () => {
        const scenarios = componentLifecycle('test', 'synthetic', {
            markup: '<div></div>',
            batchSize: 3
        });

        expect(scenarios.map(scenario => scenario.name)).toEqual([
            'components/test/synthetic settled latency',
            'components/test/synthetic batched throughput'
        ]);
        expect(scenarios[0].operationsPerRun).toBe(1);
        expect(scenarios[1].operationsPerRun).toBe(3);
        expect(scenarios[1].batchSize).toBe(3);
    });

    it('connects and mutates a batch before awaiting shared settlement', async () => {
        const phases = [];
        const [latency, throughput] = componentLifecycle('test', 'phases', {
            markup: '<div></div>',
            batchSize: 3,
            hostReady: () => { phases.push('host ready'); },
            beforeConnect: () => { phases.push('before connect'); },
            ready: element => { phases.push(`ready ${element.isConnected}`); },
            readyAll: elements => { phases.push(`ready all ${elements.length}`); },
            update: element => {
                element.dataset.updated = 'true';
                phases.push('update');
            },
            updateReady: element => { phases.push(`update ready ${element.dataset.updated}`); },
            updateAllReady: elements => {
                phases.push(`update all ${elements.every(element => element.dataset.updated === 'true')}`);
            },
            afterDisconnect: elements => {
                phases.push(`disconnected ${elements.every(element => !element.isConnected)}`);
            }
        });
        const context = await throughput.setup();

        try {
            await throughput.run(context);
            expect(phases).toEqual([
                'host ready',
                'before connect', 'before connect', 'before connect',
                'ready true', 'ready true', 'ready true',
                'ready all 3',
                'update', 'update', 'update',
                'update ready true', 'update ready true', 'update ready true',
                'update all true',
                'disconnected true'
            ]);
            expect(context.host.childElementCount).toBe(0);
        } finally {
            throughput.teardown(context);
        }

        expect(latency.metric).toBe('settled latency');
        expect(context.host.isConnected).toBeFalse();
    });

    it('can disable throughput for incomparable fixtures', () => {
        const scenarios = componentLifecycle('menu', 'popup', {
            markup: '<div></div>',
            throughput: false
        });

        expect(scenarios.length).toBe(1);
        expect(scenarios[0].metric).toBe('settled latency');
    });
});
