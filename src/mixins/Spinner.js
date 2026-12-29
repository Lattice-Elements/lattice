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
    },

    createSpinner() {
        const spinner = this.host.ownerDocument.createElement('ltc-icon');
        spinner.className = 'ltc-loading-spinner';
        spinner.setAttribute('library', 'core');
        spinner.setAttribute('name', 'spinner');
        return spinner;
    },

    adoptSpinner(container = this.host) {
        const existing = container.querySelector(':scope > .ltc-loading-spinner');
        if (!existing) return null;
        this.state.spinner = existing;
        return existing;
    },

    attachSpinner() {
        this.state.spinner ||= (this.shouldAdopt() && this.adoptSpinner())
            || this.createSpinner();
        if (this.state.spinner.parentNode !== this.host)
            this.host.prepend(this.state.spinner);
    },
};

export default Spinner;
