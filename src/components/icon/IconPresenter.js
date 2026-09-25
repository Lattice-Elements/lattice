import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveLibrary } from '../../core/iconLibraryRegistry.js';
import Library from '../../mixins/Library.js';
import Name from '../../mixins/Name.js';

export default class IconPresenter extends ComponentPresenter.with(
    Library,
    Name,
) {
    async loadIcon() {
        if (!this.state.name) return;
        try {
            const library = resolveLibrary(this.state.library || 'default');
            const svg = await library.resolveIconSVG(this.name);
            if (svg == null)
                throw new Error(`Icon ${this.name} does not exist`);
            this.root.innerHTML = svg;
            this.emit('ltc-load');
        } catch (error) {
            this.emit('ltc-error', { error });
        }
    }

    build() {
        if (this.state.built) return;
        this.watch(['library', 'name'], () => this.loadIcon());
        this.loadIcon().catch(console.error);
        super.build();
    }
}
