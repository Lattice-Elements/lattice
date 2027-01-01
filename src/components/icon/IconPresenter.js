import ComponentPresenter from '../../core/ComponentPresenter.js';
import {
    awaitLibrary,
    hasLibrary,
    resolveLibrary,
} from '../../core/iconLibraryRegistry.js';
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
        if (this.name) return this.resolveLibrarySVG();
        return urlIcons.resolveIconSVG(this.src);
    }

    resolveLibrarySVG() {
        const { library } = this;
        if (!hasLibrary(library)) awaitLibrary(library, this);
        return resolveLibrary(library).resolveIconSVG(this.name);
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

    adopt() {
        if (!this.host.querySelector(':scope > svg')) return false;
        this.state.rendered = true;
        return true;
    }

    build() {
        if (this.state.built) return;
        this.watch(['library', 'name', 'src'], () => this.loadIcon());
        const adopted = this.shouldAdopt() && this.adopt();
        super.build();
        if (!adopted) this.loadIcon().catch(console.error);
    }
}
