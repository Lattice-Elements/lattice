export default class SelectMode {
    static matches() {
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

    prepareTrigger() {
        this.trigger.setAttribute('role', this.triggerRole);
    }

    opened() {}

    closed() {}

    openFromKeyboard() {
        this.select.show();
    }
}
