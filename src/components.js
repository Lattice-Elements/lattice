import LatticeButton from './components/button/LatticeButton.js';
import LatticeButtonGroup from './components/button-group/LatticeButtonGroup.js';
import LatticeCard from './components/card/LatticeCard.js';
import LatticeCheckbox from './components/checkbox/LatticeCheckbox.js';
import LatticeDetails from './components/details/LatticeDetails.js';
import LatticeDivider from './components/divider/LatticeDivider.js';
import LatticeIcon from './components/icon/LatticeIcon.js';
import LatticeInput from './components/input/LatticeInput.js';
import LatticeMenu from './components/menu/LatticeMenu.js';
import LatticeMenuItem from './components/menu-item/LatticeMenuItem.js';
import LatticeShadow from './components/shadow/LatticeShadow.js';

customElements.define('ltc-button', LatticeButton);
customElements.define('ltc-button-group', LatticeButtonGroup);
customElements.define('ltc-card', LatticeCard);
customElements.define('ltc-checkbox', LatticeCheckbox);
customElements.define('ltc-details', LatticeDetails);
customElements.define('ltc-divider', LatticeDivider);
customElements.define('ltc-icon', LatticeIcon);
customElements.define('ltc-input', LatticeInput);
customElements.define('ltc-menu', LatticeMenu);
customElements.define('ltc-menu-item', LatticeMenuItem);
customElements.define('ltc-shadow', LatticeShadow);

export default [
    LatticeButton,
    LatticeButtonGroup,
    LatticeCard,
    LatticeCheckbox,
    LatticeDetails,
    LatticeDivider,
    LatticeIcon,
    LatticeInput,
    LatticeMenu,
    LatticeMenuItem,
    LatticeShadow,
];
