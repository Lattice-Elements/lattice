const Chevron = {
    id: 'Chevron',

    createChevron() {
        const chevron = this.host.ownerDocument.createElement('ltc-icon');
        chevron.className = 'ltc-chevron';
        chevron.setAttribute('library', 'core');
        chevron.setAttribute('name', 'chevron-right');
        return chevron;
    },
};

export default Chevron;
