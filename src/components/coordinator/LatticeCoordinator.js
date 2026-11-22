import { connectCoordinationStrategy } from '../../core/coordinationStrategies.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/**
 * @name Coordinator
 * @tag ltc-coordinator
 * @description Coordinators provide a way to connect lattice components through
 * predefined coordination strategies.
 *
 * @prop {string} type - The coordination strategy type to use.
 * @values type: selection
 */
class LatticeCoordinator extends LatticeComponent {
    static defaultTagName = 'ltc-coordinator';

    connectedCallback() {
        connectCoordinationStrategy(this);
    }
}

export default LatticeCoordinator;
