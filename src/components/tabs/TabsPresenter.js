import ComponentPresenter from '../../core/ComponentPresenter.js';
import { publishSelection, subscribersOf } from '../../core/selectionPublishing.js';
import { writeAttribute } from '../../core/shared.js';
import RovingFocus from '../../mixins/RovingFocus.js';
import { Activation, TabsPlacement, Value } from '../../mixins/properties.js';
import { closestTab, isEnabledTab, tabsOf, tabValue } from './tabItems.js';
import { linkTabPanels } from './tabPanels.js';
import { tabKeyAction } from './tabsKeyboard.js';
import styles from './tabs.css';

const ORIENTATIONS = {
    top: 'horizontal',
    bottom: 'horizontal',
    start: 'vertical',
    end: 'vertical',
};

export default class TabsPresenter extends ComponentPresenter.with(
    Activation,
    RovingFocus,
    TabsPlacement,
    Value,
) {
    static styles = styles;

    static get getters() {
        return ['selection'];
    }

    constructor(host) {
        super(host);
        this.state.valueSource = 'api';
        this.watch('value', () => this.updateValue());
        this.watch('placement', () => this.updateOrientation());
        host.addEventListener('click', event => this.handleClick(event));
        host.addEventListener('keydown', event => this.handleKeyDown(event));
    }

    get tabs() {
        return tabsOf(this.host);
    }

    get rovingItems() {
        return this.tabs;
    }

    canFocusItem(tab) {
        return isEnabledTab(tab);
    }

    get selection() {
        return this.value == null ? [] : [this.value];
    }

    get orientation() {
        return ORIENTATIONS[this.placement] ?? 'horizontal';
    }

    get flipsArrows() {
        return this.orientation === 'horizontal' && this.host.matches(':dir(rtl)');
    }

    get initialValue() {
        const active = this.tabs.find(tab => tab.hasAttribute('active'));
        return this.value ?? tabValue(active ?? this.focusableItems[0]);
    }

    tabFor(value) {
        return this.tabs.find(tab => tabValue(tab) === value);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.host.setAttribute('role', 'tablist');
        this.updateOrientation();
        this.adoptInitialValue();
    }

    adoptInitialValue() {
        const value = this.initialValue;
        if (value === this.value) return this.applyValue();
        this.changeValue(value, null);
    }

    changeValue(value, source) {
        this.state.valueSource = source;
        this.value = value;
        this.state.valueSource = 'api';
    }

    updateValue() {
        if (!this.state.built) return;
        this.applyValue();
        this.announceValue();
    }

    applyValue() {
        this.syncTabs();
        this.publish();
    }

    announceValue() {
        const source = this.state.valueSource;
        if (!source) return;
        this.emit('ltc-selection-change', { selection: this.selection, source });
    }

    syncTabs() {
        const active = this.tabFor(this.value);
        for (const tab of this.tabs)
            writeAttribute(tab, 'active', tab === active ? '' : null);
        this.setCurrentItem(active ?? this.focusableItems[0]);
    }

    publish() {
        const subscribers = subscribersOf(this.host);
        const tabsByValue = new Map(this.tabs.map(tab => [tabValue(tab), tab]));
        for (const subscriber of subscribers)
            linkTabPanels(tabsByValue, subscriber);
        publishSelection(this.host, this.selection, subscribers);
    }

    updateOrientation() {
        this.host.setAttribute('aria-orientation', this.orientation);
    }

    chooseTab(tab, source) {
        if (!tab || !isEnabledTab(tab)) return;
        this.changeValue(tabValue(tab), source);
    }

    focusItem(tab) {
        super.focusItem(tab);
        if (tab && this.activation === 'auto') this.chooseTab(tab, 'keyboard');
    }

    handleClick(event) {
        this.chooseTab(closestTab(this.host, event.target), 'pointer');
    }

    handleKeyDown(event) {
        const tab = closestTab(this.host, event.target);
        if (!tab) return;
        const action = tabKeyAction(event.key, this.orientation, this.flipsArrows);
        if (!action) return;
        event.preventDefault();
        action(this, tab);
    }
}
