function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function nextFrame() {
    return new Promise(resolve => { requestAnimationFrame(resolve); });
}

function assertRegisteredCustomElements(id, fragment) {
    const tags = new Set(
        [...fragment.querySelectorAll('*')]
            .map(element => element.localName)
            .filter(tag => tag.includes('-'))
    );
    const missing = [...tags].filter(tag => !customElements.get(tag));
    assert(
        !missing.length,
        `${id} fixture uses unregistered custom elements: ${missing.join(', ')}`
    );
}

export function componentCapacity(component, implementation, fixture) {
    const id = `${component}/${implementation}`;
    const template = document.createElement('template');
    template.innerHTML = fixture.markup.trim();
    assert(template.content.childElementCount === 1, `${id} fixture must have one root element`);
    if (fixture.capacity !== false)
        assertRegisteredCustomElements(id, template.content);

    async function measure(count) {
        assert(Number.isSafeInteger(count) && count > 0, 'Capacity count must be a positive safe integer');
        const host = fixture.createHost?.() ?? document.createElement('div');
        let elements = [];
        let initialChildren;
        document.body.append(host);
        try {
            await fixture.hostReady?.(host);
            initialChildren = host.childElementCount;
            const start = performance.now();
            elements = Array.from({ length: count }, () =>
                template.content.firstElementChild.cloneNode(true));
            const connected = elements.map(element => fixture.beforeConnect?.(element));
            const fragment = document.createDocumentFragment();
            fragment.append(...elements);
            const constructed = performance.now();

            host.append(fragment);
            const appended = performance.now();
            await Promise.all(connected);
            await Promise.all(elements.map(element => fixture.ready?.(element)));
            await fixture.readyAll?.(elements);
            const settled = performance.now();

            host.getBoundingClientRect();
            await nextFrame();
            await nextFrame();
            const presented = performance.now();
            const descendants = host.querySelectorAll('*');

            return {
                count,
                totalMs: presented - start,
                phases: {
                    constructMs: constructed - start,
                    connectMs: appended - constructed,
                    settleMs: settled - appended,
                    layoutAndFramesMs: presented - settled
                },
                counts: {
                    fixtureRoots: elements.length,
                    customElements: [...descendants].filter(element => element.localName.includes('-')).length,
                    domElements: descendants.length
                }
            };
        } finally {
            await cleanUp(host, elements, initialChildren);
        }
    }

    async function cleanUp(host, elements, initialChildren) {
        try {
            for (const element of elements) element.remove();
            await fixture.afterDisconnect?.(elements);
            if (initialChildren !== undefined)
                assert(host.childElementCount === initialChildren, `${id} leaked benchmark DOM`);
        } finally {
            host.remove();
        }
    }

    return {
        id,
        supported: fixture.capacity !== false,
        reason: fixture.capacityReason,
        async prime() {
            await measure(1);
        },
        measure
    };
}
