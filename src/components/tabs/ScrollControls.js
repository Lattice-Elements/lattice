import Attribute from '../../mixins/factories/Attribute.js';
import togglesParts from '../../mixins/factories/togglesParts.js';
import { attributePresence } from '../../core/propertyValues.js';
import { ScrollEndPart, ScrollStartPart } from './ScrollButtonPart.js';

function showsScrollControls() {
    const wanted = this.state.scrollControlsWanted || Boolean(this.state.scrollStart);
    return wanted && !this.noScrollControls;
}

const ScrollControls = togglesParts(
    Attribute('noScrollControls', attributePresence, 'no-scroll-controls'),
    [ScrollStartPart, ScrollEndPart],
    showsScrollControls
);

const watchScrollControls = ScrollControls.init;

function wantScrollControls() {
    if (this.state.scrollControlsWanted) return;
    this.state.scrollControlsWanted = true;
    ScrollControls.afterBuild.call(this);
}

ScrollControls.init = function() {
    watchScrollControls.call(this);
    const want = wantScrollControls.bind(this);
    this.host.addEventListener('pointerenter', want, { once: true });
    this.host.addEventListener('focusin', want, { once: true });
};

ScrollControls.stopScrolling = function() {
    this.state.tabScroller?.stop();
};

export default ScrollControls;
