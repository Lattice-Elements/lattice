const Chevron = {
    id: 'Chevron',

    createChevron() {
        const chevron = this.host.ownerDocument.createElement('ltc-icon');
        chevron.className = 'ltc-chevron';
        chevron.setAttribute('library', 'core');
        chevron.setAttribute('name', 'chevron-right');
        return chevron;
    },

    adoptChevron(container = this.host) {
        const existing = container.querySelector(':scope > [name="chevron-right"]');
        if (!existing) return null;
        this.state.chevron = existing;
        return existing;
    },

    attachChevron() {
        this.state.chevron ||= (this.shouldAdopt() && this.adoptChevron())
            || this.createChevron();
        if (this.state.chevron.parentNode !== this.host)
            this.host.append(this.state.chevron);
    }
};

export default Chevron;
