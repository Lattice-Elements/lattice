import Attribute from '../../mixins/factories/Attribute.js';
import HoverScroller from '../../core/HoverScroller.js';
import { attributePresence } from '../../core/propertyValues.js';

const BUTTONS_HTML = ['start', 'end'].map(edge => (
    `<div aria-hidden="true" data-slot="scroll-${edge}"></div>`
)).join('');

let buttonsTemplate = null;

function scrollButtonsTemplate() {
    buttonsTemplate ??= document.createElement('template');
    buttonsTemplate.innerHTML ||= BUTTONS_HTML;
    return buttonsTemplate;
}

function hasTabsBefore(host) {
    return Math.abs(host.scrollLeft) > 0;
}

function hasTabsAfter(host) {
    return host.scrollWidth - host.clientWidth - Math.abs(host.scrollLeft) > 1;
}

const ScrollControls = Attribute(
    'noScrollControls',
    attributePresence,
    'no-scroll-controls'
);

ScrollControls.init = function() {
    this.watch('noScrollControls', () => ScrollControls.afterBuild.call(this));
};

ScrollControls.bindScrollButtons = function(buttons) {
    const { host } = this;
    const [start, end] = buttons;
    const forward = () => host.matches(':dir(rtl)') ? -1 : 1;
    const scroller = new HoverScroller(host, 'left');
    this.state.tabScroller = scroller;
    scroller.bind(start, () => -forward(), () => hasTabsBefore(host));
    scroller.bind(end, forward, () => hasTabsAfter(host));
    return buttons;
};

ScrollControls.adoptScrollButtons = function() {
    const start = this.host.querySelector(':scope > [data-slot="scroll-start"]');
    const end = this.host.querySelector(':scope > [data-slot="scroll-end"]');
    if (!start || !end) return null;
    this.state.scrollButtons = this.bindScrollButtons([start, end]);
    return this.state.scrollButtons;
};

ScrollControls.createScrollButtons = function() {
    const { host } = this;
    const { content } = scrollButtonsTemplate();
    const buttons = [...host.ownerDocument.importNode(content, true).children];
    return this.bindScrollButtons(buttons);
};

ScrollControls.attachScrollButtons = function() {
    this.state.scrollButtons ||= (this.shouldAdopt() && this.adoptScrollButtons())
        || this.createScrollButtons();
    if (this.state.scrollButtons[0].parentNode !== this.host)
        this.host.append(...this.state.scrollButtons);
};

ScrollControls.stopScrolling = function() {
    this.state.tabScroller?.stop();
};

ScrollControls.afterBuild = function() {
    if (!this.state.built) return;
    const attached = this.state.scrollButtons?.[0].parentNode === this.host;
    if (!this.noScrollControls && !attached) this.attachScrollButtons();
    if (this.noScrollControls && attached)
        for (const button of this.state.scrollButtons) button.remove();
};

export default ScrollControls;
