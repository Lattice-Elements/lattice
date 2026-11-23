import ComponentPresenter from '../../core/ComponentPresenter.js';
import { Transition, Value } from '../../mixins/properties.js';
import styles from './router.css';

class RouterPresenter extends ComponentPresenter.with(
    Transition,
    Value,
) {
    static styles = styles;

    constructor(host) {
        super(host);
        this.watch('value', () => this.updateView());
        if (!this.activeView)
            this.activateFirstView();
    }

    get views() {
        return Array.from(this.host.children).filter(node => {
            return node.classList.contains('ltc-view');
        });
    }

    get activeView() {
        return this.views.find(view => view.active);
    }

    updateView() {
        const views = this.views;
        const previous = this.activeView;
        const next = views.find(view => view.value === this.value);
        if (previous === next) return;

        this.host.dataset.direction = views.indexOf(next) < views.indexOf(previous)
            ? 'backward'
            : 'forward';

        for (const view of views) {
            if (view === previous) view.dataset.routerState = 'leaving';
            else if (view === next) view.dataset.routerState = 'entering';
            else delete view.dataset.routerState;
        }

        for (const view of views)
            view.active = view === next;
    }

    activateFirstView() {
        const [firstView] = this.views;
        if (!firstView) return;
        this.value = firstView.value;
    }
}

export default RouterPresenter;
