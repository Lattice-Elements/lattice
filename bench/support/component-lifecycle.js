function assert(condition, message) {
    if (!condition) throw new Error(message);
}

export function componentLifecycle(component, implementation, fixture) {
    const id = `${component}/${implementation}`;

    return {
        name: `components/${id} lifecycle`,
        iterations: fixture.iterations ?? 100,
        setup() {
            const host = fixture.createHost?.() ?? document.createElement('div');
            const template = document.createElement('template');
            template.innerHTML = fixture.markup.trim();
            assert(template.content.childElementCount === 1, `${id} fixture must have one root element`);
            document.body.append(host);
            return { host, template, initialChildren: host.childElementCount, current: null };
        },
        async run(context) {
            const element = context.template.content.firstElementChild.cloneNode(true);
            context.current = element;
            try {
                const connected = fixture.beforeConnect?.(element);
                context.host.append(element);
                await connected;
                await fixture.ready?.(element);
                await fixture.update?.(element);
            } finally {
                element.remove();
                context.current = null;
            }
        },
        teardown(context) {
            if (!context) return;
            try {
                context.current?.remove();
                assert(context.host.childElementCount === context.initialChildren, `${id} leaked benchmark DOM`);
            } finally {
                context.host.remove();
            }
        }
    };
}
