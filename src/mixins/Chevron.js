const Chevron = {
    id: 'Chevron',

    createChevron() {
        const chevron = this.host.ownerDocument.createElement('ltc-icon');
        chevron.className = 'ltc-chevron';
        chevron.setAttribute('library', 'core');
        chevron.setAttribute('name', 'chevron-right');
        return chevron;
    },

    attachChevron() {
        this.state.chevron ||= this.createChevron();
        this.host.append(this.state.chevron);
    }
};

export default Chevron;
