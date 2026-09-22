const Loading = {
    id: 'Loading',
    props: ['loading'],

    init() {
        return { loading: false };
    },

    get loading() { return this.state.loading; },

    set loading(value) {
        value = Boolean(value) || value === '';
        if (value === this.state.loading) return;
        this.state.loading = value;
        this.changed('loading');
        this.sync('Loading');
    },

    sync() {
        if (!this.state.built) return;
        const loading = this.state.loading;
        this.root.toggleAttribute('loading', loading);
        if (loading) this.root.setAttribute('aria-busy', 'true');
        if (!loading) this.root.removeAttribute('aria-busy');
    },
};

export default Loading;
