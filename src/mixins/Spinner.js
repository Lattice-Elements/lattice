const Spinner = {
    id: 'Spinner',

    init() {
        this.watch('loading', () => {
            const { spinner } = this.state;
            if (this.loading && !spinner?.isConnected)
                this.attachSpinner();
            if (!this.loading && spinner?.isConnected)
                spinner.remove();
        });
        return {};
    },

    createSpinner() {
        const spinner = this.root.ownerDocument.createElement('ltc-icon');
        spinner.className = 'ltc-loading-spinner';
        spinner.setAttribute('library', 'core');
        spinner.setAttribute('name', 'spinner');
        return spinner;
    },

    attachSpinner() {
        this.state.spinner ||= this.createSpinner();
        if (!this.state.spinner.isConnected)
            this.control.append(this.state.spinner);
    },
};

export default Spinner;
