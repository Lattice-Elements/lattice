import ComponentPresenter from '../../core/ComponentPresenter.js';
import { resolveLibrary } from '../../core/iconLibraryRegistry.js';
import UrlIconLibrary from '../../core/UrlIconLibrary.js';
import { IconName, Library, Src } from '../../mixins/properties.js';
import { iconContent } from './iconTemplates.js';
import styles from './icon.css';

const urlIcons = new UrlIconLibrary(url => url);

export default class IconPresenter extends ComponentPresenter.with(
    Library,
    IconName,
    Src,
) {
    static marker = 'ltc-icon';
    static styles = styles;

    get source() {
        return this.name || this.src;
    }

    resolveSVG() {
        if (this.name) return resolveLibrary(this.library).resolveIconSVG(this.name);
        return urlIcons.resolveIconSVG(this.src);
    }

    async loadIcon() {
        const { source } = this;
        const request = this.state.request = (this.state.request ?? 0) + 1;
        if (!source) return this.clearIcon();
        try {
            const svg = await this.resolveSVG();
            if (request !== this.state.request) return;
            if (svg == null)
                throw new Error(`Icon ${source} does not exist`);
            this.host.replaceChildren(iconContent(svg));
            this.state.rendered = true;
            this.emit('ltc-load');
        } catch (error) {
            if (request !== this.state.request) return;
            this.clearIcon();
            this.emit('ltc-error', { error });
        }
    }

    clearIcon() {
        if (!this.state.rendered) return;
        this.host.replaceChildren();
        this.state.rendered = false;
    }

    build() {
        if (this.state.built) return;
        this.watch(['library', 'name', 'src'], () => this.loadIcon());
        this.loadIcon().catch(console.error);
        super.build();
    }
}
