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

class LatticeCheckboxStates extends StateStrategy {
    static label = 'checkbox';
    static selector = 'ltc-checkbox:not([disabled]) > label';

    async states() {
        return [{ label: `${this.name} toggled`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.click();
    }
}

class TextareaStates extends StateStrategy {
    static label = 'textarea';
    static selector = 'ltc-textarea > textarea:not([disabled], [readonly])';

    async states() {
        this.original = await this.control.inputValue();
        const label = `${this.name} focused after typing a line`;
        return [{ label, apply: () => this.type() }];
    }

    async type() {
        await this.control.focus();
        await this.control.press('Control+End');
        await this.control.pressSequentially('\nA typed line');
    }

    async reset() {
        await this.control.fill(this.original);
        await this.control.blur();
    }
}

class CheckboxStates extends StateStrategy {
    static label = 'checkbox';
    static selector = [
        'input[type="checkbox"]:not(.ltc-checkbox *)',
        'input[type="radio"]:not(.ltc-radio *)',
    ].join(', ');

    async states() {
        return [{ label: `${this.name} toggled`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.click();
    }
}

class RadioStates extends StateStrategy {
    static label = 'radio';
    static selector = 'ltc-radio-group ltc-radio:not([disabled])';

    async states() {
        this.original = await this.control.evaluate(radio => {
            return radio.closest('ltc-radio-group').value;
        });
        return [{ label: `${this.name} checked`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.evaluate((radio, value) => {
            radio.closest('ltc-radio-group').value = value;
        }, this.original);
    }
}

class RangeStates extends StateStrategy {
    static label = 'range';
    static selector = 'input[type="range"]:not(:disabled)';

    async states() {
        this.original = await this.control.inputValue();
        const bounds = await this.control.evaluate(input => [
            input.min || '0', input.max || '100',
        ]);
        const keyboard = {
            label: `${this.name} nudged with the keyboard`,
            apply: () => this.control.press('ArrowRight'),
        };
        return [...bounds.map(value => ({
            label: `${this.name} = ${value}`,
            apply: () => this.control.fill(value),
        })), keyboard];
    }

    async reset() {
        await this.control.fill(this.original);
        await this.control.blur();
    }
}

class ButtonStates extends StateStrategy {
    static label = 'button';
    static selector = [
        'ltc-button:not([data-slot], dialog *)',
        'button:not([data-slot], ltc-button *, dialog *,'
            + ' .ltc-select-clear, .ltc-input-clear)',
    ].join(', ');

    async states() {
        return [{ label: `${this.name} clicked`, apply: () => this.control.click() }];
    }

    async reset() {
        if (await this.closeModals()) return;
        await this.control.click();
    }

    async closeModals() {
        return this.control.evaluate(async control => {
            const modals = [...control.ownerDocument.querySelectorAll('dialog')]
                .filter(dialog => dialog.matches(':modal'));
            for (const modal of modals) modal.close();
            await new Promise(resolve => {
                setTimeout(resolve, 300);
            });
            return modals.length > 0;
        });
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

const OPEN_POPOVER_BODY = '[popover]:popover-open > [data-slot="body"]';

class TriggerStates extends StateStrategy {
    static label = 'trigger';
    static selector = '[data-slot="trigger"]';

    get openBody() {
        return this.control.locator(`xpath=..`).locator(OPEN_POPOVER_BODY).first();
    }

    async states() {
        const open = { label: `${this.name} opened`, apply: () => this.open() };
        if (!await this.scrollsWhenOpen()) return [open];
        return [open, {
            label: `${this.name} opened and scrolled to the end`,
            apply: async () => {
                await this.open();
                await scrollTo(this.openBody, [1, 1]);
            },
        }];
    }

    async open() {
        if (await this.openBody.count()) return;
        await this.control.click();
    }

    async scrollsWhenOpen() {
        await this.open();
        const scrolls = await this.openBody.evaluate(isScrollContainer);
        await this.reset();
        return scrolls;
    }

    async reset() {
        await this.control.page().mouse.click(1, 1);
    }
}

class HoverStates extends StateStrategy {
    static label = 'hover target';
    static selector = 'ltc-tooltip:not([trigger]) > :first-child';

    async states() {
        return [{ label: `${this.name} hovered`, apply: () => this.control.hover() }];
    }

    async reset() {
        await this.control.page().mouse.move(1, 1);
    }
}

class VisuallyHiddenFocusStates extends StateStrategy {
    static label = 'visually hidden focus target';
    static selector = 'ltc-visually-hidden :is(a[href], button)';

    async states() {
        return [{ label: `${this.name} focused`, apply: () => this.control.focus() }];
    }

    async reset() {
        await this.control.blur();
    }
}

class SelectListStates extends StateStrategy {
    static label = 'select list';
    static selector = 'ltc-select:not([disabled]) > .ltc-select-combobox';

    async states() {
        return [{ label: `${this.name} opened`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.page().mouse.click(1, 1);
    }
}

class SubmenuStates extends StateStrategy {
    static label = 'submenu';
    static selector = 'ltc-menu-item[aria-haspopup="menu"]';

    async states() {
        return [{ label: `${this.name} opened`, apply: () => this.open() }];
    }

    async open() {
        await this.control.evaluate(item => {
            const items = [];
            for (let element = item; element; element = element.parentElement)
                if (element.hasSubmenu) items.unshift(element);
            item.closest('ltc-dropdown, ltc-select')?.show();
            for (const owner of items) owner.showSubmenu();
        });
    }

    async reset() {
        await this.control.evaluate(item => {
            item.closest('ltc-dropdown, ltc-select')?.hide();
            let outermost = item;
            for (let element = item; element; element = element.parentElement)
                if (element.hasSubmenu) outermost = element;
            outermost.hideSubmenu();
        });
    }
}

class TabStates extends StateStrategy {
    static label = 'tab';
    static selector = 'ltc-tab:not([active], [disabled])';

    async states() {
        this.original = await this.control.evaluate(tab => tab.parentElement.value);
        return [{ label: `${this.name} chosen`, apply: () => this.control.click() }];
    }

    async reset() {
        await this.control.evaluate((tab, value) => {
            tab.parentElement.value = value;
        }, this.original);
    }
}

class PublishedTreeItemStates extends StateStrategy {
    static label = 'tree item';
    static selector = 'ltc-tree[publish] ltc-tree-item[value]';

    async states() {
        return [{ label: `${this.name} selected`, apply: () => this.control.click() }];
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
    LatticeCheckboxStates,
    CheckboxStates,
    TextareaStates,
    RadioStates,
    RangeStates,
    ButtonStates,
    TriggerStates,
    SelectListStates,
    SubmenuStates,
    TabStates,
    PublishedTreeItemStates,
    HoverStates,
    VisuallyHiddenFocusStates,
    ScrollStates,
];
