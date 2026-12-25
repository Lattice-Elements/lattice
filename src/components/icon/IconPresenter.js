import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveLibrary } from '../../core/iconLibraryRegistry.js';
import { IconName, Library } from '../../mixins/properties.js';
import { iconContent } from './iconTemplates.js';
import styles from './icon.css';

export default class IconPresenter extends ComponentPresenter.with(
    Library,
    IconName,
) {
    static styles = styles;

    async loadIcon() {
        if (!this.name) return;
        try {
            const library = resolveLibrary(this.library);
            const svg = await library.resolveIconSVG(this.name);
            if (svg == null)
                throw new Error(`Icon ${this.name} does not exist`);
            this.host.replaceChildren(iconContent(svg));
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
