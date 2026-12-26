import ComponentPresenter from '../../core/ComponentPresenter.js';
import { publishedSelection } from '../../core/selectionPublishing.js';
import { writeAttribute } from '../../core/shared.js';
import { Transition, Value } from '../../mixins/properties.js';
import { viewsOf, viewValue } from './routerViews.js';
import styles from './router.css';

class RouterPresenter extends ComponentPresenter.with(
    Transition,
    Value,
) {
    static marker = 'ltc-router';
    static styles = styles;

    static get methods() {
        return ['onSelectionChange', 'onRemoval'];
    }

    constructor(host) {
        super(host);
        this.watch('value', () => this.updateView());
    }

    get views() {
        return viewsOf(this.host);
    }

    get activeView() {
        return this.views.find(view => view.hasAttribute('active'));
    }

    get initialValue() {
        return publishedSelection(this.host).at(-1)
            ?? this.value
            ?? viewValue(this.activeView ?? this.views[0]);
    }

    onSelectionChange(selection) {
        if (!selection.length) return;
        this.value = selection.at(-1);
    }

    onRemoval(values) {
        for (const view of this.views)
            if (values.includes(viewValue(view))) view.remove();
    }

    viewFor(value) {
        return this.views.find(view => viewValue(view) === value);
    }

    build() {
        if (this.state.built) return;
        super.build();
        const value = this.initialValue;
        this.showView(this.viewFor(value));
        this.value = value;
    }

    showView(next, states = new Map()) {
        for (const view of this.views) {
            writeAttribute(view, 'data-router-state', states.get(view));
            writeAttribute(view, 'active', view === next ? '' : null);
        }
    }

    directionBetween(previous, next) {
        const views = this.views;
        return views.indexOf(next) < views.indexOf(previous) ? 'backward' : 'forward';
    }

    updateView() {
        if (!this.state.built) return;
        const previous = this.activeView;
        const next = this.viewFor(this.value);
        if (previous === next) return;
        this.host.dataset.direction = this.directionBetween(previous, next);
        this.showView(next, new Map([[previous, 'leaving'], [next, 'entering']]));
    }
}

export default RouterPresenter;
