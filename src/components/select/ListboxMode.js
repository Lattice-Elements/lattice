import { provisionNodes } from '../../core/provision.js';
import { uniqueId } from '../../core/shared.js';
import Typeahead from '../../core/Typeahead.js';
import SelectMode from './SelectMode.js';

const CLOSED_KEYS = {
    'ArrowDown': mode => mode.openAt(mode.initialIndex),
    'ArrowUp': mode => mode.openAt(mode.initialIndex),
    'Enter': mode => mode.openAt(mode.initialIndex),
    ' ': mode => mode.openAt(mode.initialIndex),
    'Home': mode => mode.openAt(0),
    'End': mode => mode.openAt(-1),
};

const OPEN_KEYS = {
    'ArrowDown': mode => mode.moveCurrent(1),
    'ArrowUp': mode => mode.moveCurrent(-1),
    'Home': mode => mode.setCurrentAt(0),
    'End': mode => mode.setCurrentAt(-1),
    'Enter': mode => mode.chooseCurrent(),
    ' ': mode => mode.chooseCurrent(),
};

function isOption(element) {
    return Boolean(element.constructor.isOption);
}

export default class ListboxMode extends SelectMode {
    #typeahead = new Typeahead();

    get popupKind() {
        return 'listbox';
    }

    get triggerRole() {
        return 'combobox';
    }

    get choices() {
        const choices = [];
        let child = this.list.firstElementChild;
        for (; child; child = child.nextElementSibling)
            if (isOption(child)) choices.push(child);
        return choices;
    }

    get enabledChoices() {
        return this.choices.filter(option => !option.disabled);
    }

    get current() {
        return this.state.current ?? null;
    }

    get state() {
        return this.select.state;
    }

    get initialIndex() {
        const enabled = this.enabledChoices;
        const [selected] = this.selectedChoices;
        return Math.max(0, enabled.indexOf(selected));
    }

    createList() {
        const document = this.select.host.ownerDocument;
        const list = document.createElement('div');
        list.className = 'ltc-select-listbox';
        list.setAttribute('role', 'listbox');
        list.id = uniqueId(document, 'ltc-select-listbox');
        list.addEventListener('pointerdown', event => event.preventDefault());
        list.addEventListener('mouseover', event => this.handleMouseOver(event));
        return list;
    }

    prepareTrigger() {
        super.prepareTrigger();
        this.trigger.setAttribute('aria-controls', this.list.id);
        this.list.setAttribute('aria-labelledby', this.select.state.label.id);
        this.updateMultiselectable();
    }

    updateMultiselectable() {
        this.list.setAttribute('aria-multiselectable', String(this.select.multiple));
    }

    provision(provision) {
        const document = this.select.host.ownerDocument;
        this.list.replaceChildren(...provisionNodes(document, provision, 'ltc-option'));
    }

    applySelection(values) {
        const choices = this.choices;
        const selected = choices.filter(option => values.includes(option.value ?? ''));
        for (const option of choices) option.selected = selected.includes(option);
        return selected;
    }

    opened() {
        this.setCurrentAt(this.initialIndex);
    }

    closed() {
        this.setCurrent(null);
    }

    openAt(index) {
        this.select.show();
        this.setCurrentAt(index);
    }

    setCurrentAt(index) {
        const enabled = this.enabledChoices;
        if (!enabled.length) return;
        this.setCurrent(enabled.at(index));
    }

    moveCurrent(step) {
        const enabled = this.enabledChoices;
        const index = enabled.indexOf(this.current) + step;
        this.setCurrent(enabled[Math.min(Math.max(index, 0), enabled.length - 1)]);
    }

    setCurrent(option) {
        if (this.current) this.current.current = false;
        this.state.current = option;
        if (!option) return this.trigger.removeAttribute('aria-activedescendant');
        option.current = true;
        option.id ||= uniqueId(option.ownerDocument, 'ltc-option');
        this.trigger.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
    }

    chooseCurrent() {
        if (this.current) this.select.choose(this.current);
    }

    typeahead(key) {
        const match = this.#typeahead.match(key, this.enabledChoices, this.current);
        if (!match) return;
        this.select.show();
        this.setCurrent(match);
    }

    keyAction(event) {
        const keys = this.select.open ? OPEN_KEYS : CLOSED_KEYS;
        if (Object.hasOwn(keys, event.key)) return keys[event.key];
        if (!Typeahead.accepts(event)) return null;
        return mode => mode.typeahead(event.key);
    }

    handleTriggerKey(event) {
        const action = this.keyAction(event);
        if (!action) return;
        event.preventDefault();
        action(this);
    }

    handleMouseOver(event) {
        const option = event.target.closest?.('[role="option"]');
        if (!option || !this.enabledChoices.includes(option)) return;
        this.setCurrent(option);
    }
}
