export default class SelectMode {
    static matches() {
        return true;
    }

    static matchesItems() {
        return true;
    }

    constructor(select) {
        this.select = select;
        this.list = this.createList();
    }

    get trigger() {
        return this.select.trigger;
    }

    get selectedChoices() {
        const values = this.select.state.values;
        return this.choices.filter(choice => values.includes(choice.value ?? ''));
    }

    isChoice(node) {
        return this.choices.includes(node);
    }

    labelOf(choice) {
        return choice.getTextLabel();
    }

    prefixesOf(choice) {
        return [...choice.querySelectorAll(':scope > [data-slot="prefix"]')];
    }

    prepareTrigger() {
        this.trigger.setAttribute('role', this.triggerRole);
        this.trigger.removeAttribute('aria-controls');
        this.trigger.removeAttribute('aria-activedescendant');
    }

    opened() {}

    closed() {}

    openFromKeyboard() {
        this.select.show();
    }
}
