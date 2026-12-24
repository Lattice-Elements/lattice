const coordinationStrategies = {
    selection() {
        this.on('ltc-selection-change', event => {
            if (event.target.getAttribute?.('publish') !== 'selection')
                return;
            event.stopPropagation();
            const subscribers = this.querySelectorAll('[subscribe~="selection"]');
            for (const subscriber of subscribers)
                subscriber.onSelectionChange?.(event.detail.selection);
        });
    }
};

export function getCoordinationStrategy(type) {
    if (!Object.hasOwn(coordinationStrategies, type))
        throw new Error(`Unknown coordination strategy ${type}`);
    return coordinationStrategies[type];
}

export function connectCoordinationStrategy(component) {
    const type = component.getAttribute('type');
    if (!type)
        throw new Error('Coordination strategy type must be provided.');
    const strategy = getCoordinationStrategy(type);
    strategy.call(component);
}
