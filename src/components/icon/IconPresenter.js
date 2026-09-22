import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveLibrary } from '../../core/iconLibraryRegistry.js';
import Library from '../../mixins/Library.js';
import Name from '../../mixins/Name.js';

export default class IconPresenter extends ComponentPresenter.with(
    Library,
    Name,
) {
    async loadIcon() {
        if (!this.name) return;
        const library = resolveLibrary(this.library || 'default');
        try {
            this.root.innerHTML = await library.resolveIconSVG(this.name);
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
