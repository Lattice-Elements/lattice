import Attribute from '../../mixins/factories/Attribute.js';
import { attributePresence } from '../../core/propertyValues.js';

const BUTTONS_HTML = ['start', 'end'].map(edge => (
    `<button type="button" tabindex="-1" aria-hidden="true" data-slot="scroll-${edge}">`
    + '</button>'
)).join('');

const SCROLL_STEPS = new Map([['scroll-start', -1], ['scroll-end', 1]]);

let buttonsTemplate = null;

function scrollButtonsTemplate() {
    buttonsTemplate ??= document.createElement('template');
    buttonsTemplate.innerHTML ||= BUTTONS_HTML;
    return buttonsTemplate;
}

const ScrollControls = Attribute(
    'noScrollControls',
    attributePresence,
    'no-scroll-controls'
);

ScrollControls.init = function() {
    this.watch('noScrollControls', () => ScrollControls.afterBuild.call(this));
    this.host.addEventListener('pointerenter', () => {
        this.state.scrollControlsWanted = true;
        ScrollControls.afterBuild.call(this);
    }, { once: true });
};

ScrollControls.createScrollButtons = function() {
    const { content } = scrollButtonsTemplate();
    return [...this.host.ownerDocument.importNode(content, true).children];
};

ScrollControls.attachScrollButtons = function() {
    this.state.scrollButtons ||= this.createScrollButtons();
    const [start, end] = this.state.scrollButtons;
    this.host.prepend(start);
    this.host.append(end);
};

ScrollControls.scrollFromButton = function(target) {
    const step = SCROLL_STEPS.get(target.dataset?.slot);
    if (!step || target.parentNode !== this.host) return;
    const direction = this.host.matches(':dir(rtl)') ? -1 : 1;
    this.host.scrollBy({ left: step * direction * this.host.clientWidth });
};

ScrollControls.afterBuild = function() {
    if (!this.state.built || !this.state.scrollControlsWanted) return;
    const attached = this.state.scrollButtons?.[0].parentNode === this.host;
    if (!this.noScrollControls && !attached) this.attachScrollButtons();
    if (this.noScrollControls && attached)
        for (const button of this.state.scrollButtons) button.remove();
};

export default ScrollControls;
