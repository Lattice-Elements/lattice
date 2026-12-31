import StateStrategy from './StateStrategy.js';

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

export {
    CheckboxStates, LatticeCheckboxStates, RadioStates, RangeStates, SelectStates,
    TextareaStates,
};
