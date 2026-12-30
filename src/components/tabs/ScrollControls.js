import Attribute from '../../mixins/factories/Attribute.js';
import togglesParts from '../../mixins/factories/togglesParts.js';
import { attributePresence } from '../../core/propertyValues.js';
import { ScrollEndPart, ScrollStartPart } from './ScrollButtonPart.js';

function showsScrollControls() {
    return !this.noScrollControls;
}

const ScrollControls = togglesParts(
    Attribute('noScrollControls', attributePresence, 'no-scroll-controls'),
    [ScrollStartPart, ScrollEndPart],
    showsScrollControls
);

ScrollControls.stopScrolling = function() {
    this.state.tabScroller?.stop();
};

export default ScrollControls;
