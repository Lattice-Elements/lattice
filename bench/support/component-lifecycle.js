function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function customElementTags(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup;
    const names = [...template.content.querySelectorAll('*')].map(element => element.localName);
    return [...new Set(names.filter(name => name.includes('-')))];
}

export function componentLifecycle(component, implementation, fixture) {
    const id = `${component}/${implementation}`;
    const label = fixture.variant ? `${id} ${fixture.variant}` : id;
    const batchSize = fixture.batchSize ?? 50;
    const requires = customElementTags(fixture.markup);

    async function setup() {
        const host = fixture.createHost?.() ?? document.createElement('div');
        const template = document.createElement('template');
        template.innerHTML = fixture.markup.trim();
        assert(template.content.childElementCount === 1, `${id} fixture must have one root element`);
        try {
            document.body.append(host);
            await fixture.hostReady?.(host);
            return { host, template, initialChildren: host.childElementCount, current: [] };
        } catch (error) {
            host.remove();
            throw error;
        }
    }

    function run(size) {
        return async context => {
            const elements = Array.from({ length: size }, () =>
                context.template.content.firstElementChild.cloneNode(true));
            context.current = elements;
            try {
                const connected = elements.map(element => fixture.beforeConnect?.(element));
                context.host.append(...elements);
                await Promise.all(connected);
                await Promise.all(elements.map(element => fixture.ready?.(element)));
                await fixture.readyAll?.(elements);

                const updated = elements.map(element => fixture.update?.(element));
                await Promise.all(updated);
                await Promise.all(elements.map(element => fixture.updateReady?.(element)));
                await fixture.updateAllReady?.(elements);
            } finally {
                for (const element of elements) element.remove();
                await fixture.afterDisconnect?.(elements);
                context.current = [];
            }
        };
    }

    function teardown(context) {
        if (!context) return;
        try {
            for (const element of context.current) element.remove();
            assert(context.host.childElementCount === context.initialChildren, `${id} leaked benchmark DOM`);
        } finally {
            context.host.remove();
        }
    }

    const scenarios = [{
        name: `components/${label} settled latency`,
        metric: 'settled latency',
        operationsPerRun: 1,
        iterations: fixture.latencyIterations ?? fixture.iterations ?? 1,
        requires,
        setup,
        run: run(1),
        teardown
    }];
    if (fixture.throughput !== false) {
        scenarios.push({
            name: `components/${label} batched throughput`,
            metric: 'batched throughput',
            batchSize,
            operationsPerRun: batchSize,
            iterations: fixture.throughputIterations ?? 1,
            requires,
            setup,
            run: run(batchSize),
            teardown
        });
    }

    return scenarios;
}
