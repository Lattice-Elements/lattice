const Chevron = {
    id: 'Chevron',

    createChevron() {
        const chevron = this.root.ownerDocument.createElement('ltc-icon');
        chevron.setAttribute('library', 'core');
        chevron.setAttribute('name', 'chevron-right');
        return chevron;
    },

    attachChevron() {
        this.state.chevron ||= this.createChevron();
        this.root.append(this.state.chevron);
    }
};

export default Chevron;
