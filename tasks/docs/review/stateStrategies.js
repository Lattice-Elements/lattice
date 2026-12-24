class StateStrategy {
    static selector = '';

    static async controls(stage) {
        return stage.locator(this.selector).all();
    }

    constructor(control, index) {
        this.control = control;
        this.index = index;
    }

    get name() {
        return `${this.constructor.label} ${this.index + 1}`;
    }

    async states() {
        return [];
    }

    async reset() {}
}

class SelectStates extends StateStrategy {
    static label = 'select';
    static selector = 'select';

    async states() {
        this.original = await this.control.inputValue();
        const values = await this.control.locator('option')
            .evaluateAll(options => options.map(option => option.value));
        return values.map(value => ({
            label: `${this.name} = ${value || '(empty)'}`,
            apply: () => this.control.selectOption(value),
        }));
    }

    async reset() {
        await this.control.selectOption(this.original);
    }
}

class CheckboxStates extends StateStrategy {
    static label = 'checkbox';
    static selector = 'input[type="checkbox"], input[type="radio"]';

    async states() {
        return [{ label: `${this.name} toggled`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.click();
    }
}

class RangeStates extends StateStrategy {
    static label = 'range';
    static selector = 'input[type="range"]';

    async states() {
        this.original = await this.control.inputValue();
        const bounds = await this.control.evaluate(input => [input.min, input.max]);
        return bounds.map(value => ({
            label: `${this.name} = ${value}`,
            apply: () => this.control.fill(value),
        }));
    }

    async reset() {
        await this.control.fill(this.original);
    }
}

class ButtonStates extends StateStrategy {
    static label = 'button';
    static selector = [
        'ltc-button:not([data-slot])',
        'button:not([data-slot], ltc-button *)',
    ].join(', ');

    async states() {
        return [{ label: `${this.name} clicked`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.click();
    }
}

function scrollTo(container, position) {
    return container.evaluate((element, [x, y]) => {
        element.scrollTo(
            (element.scrollWidth - element.clientWidth) * x,
            (element.scrollHeight - element.clientHeight) * y
        );
    }, position);
}

class ScrollStates extends StateStrategy {
    static label = 'scroll';

    static async controls(stage) {
        const all = await stage.locator('*').all();
        const scrollable = [];
        for (const element of all)
            if (await element.evaluate(isScrollContainer)) scrollable.push(element);
        return scrollable;
    }

    async states() {
        const positions = [['middle', [0.5, 0.5]], ['end', [1, 1]]];
        return positions.map(([label, position]) => ({
            label: `${this.name} at ${label}`,
            apply: () => scrollTo(this.control, position),
        }));
    }

    async reset() {
        await scrollTo(this.control, [0, 0]);
    }
}

function isScrollContainer(element) {
    const style = getComputedStyle(element);
    const scrolls = value => value === 'auto' || value === 'scroll';
    const { scrollHeight, clientHeight, scrollWidth, clientWidth } = element;
    const vertical = scrolls(style.overflowY) && scrollHeight > clientHeight;
    const horizontal = scrolls(style.overflowX) && scrollWidth > clientWidth;
    return vertical || horizontal;
}

export const stateStrategies = [
    SelectStates,
    CheckboxStates,
    RangeStates,
    ButtonStates,
    ScrollStates,
];
