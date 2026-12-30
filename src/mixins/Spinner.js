import SpinnerPart from '../parts/SpinnerPart.js';

const Spinner = {
    id: 'Spinner',
    parts: { spinner: SpinnerPart },

    init() {
        this.watch('loading', () => Spinner.afterBuild.call(this));
    },

    afterBuild() {
        this.togglePart('spinner', this.loading);
    },
};

export default Spinner;
