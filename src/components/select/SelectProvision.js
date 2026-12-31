import { resolveItems } from '../../core/provision.js';
import { selectModeForItems } from './selectModes.js';

const SelectProvision = {
    id: 'SelectProvision',

    provision(provision) {
        this.state.provision = provision;
        if (this.built) this.applyProvision();
    },

    applyProvision() {
        const items = resolveItems(this.state.provision.items);
        const Mode = selectModeForItems(items);
        this.replaceMode(new Mode(this));
        this.mode.provision({ ...this.state.provision, items });
        this.adoptInitialValues();
        this.applyValue();
    },

    replaceMode(mode) {
        this.hide();
        mode.list.hidden = !this.state.popup;
        this.mode.list.replaceWith(mode.list);
        this.state.mode = mode;
        this.prepareTrigger();
        mode.prepareTrigger();
        this.linkLabels();
    },
};

export default SelectProvision;
