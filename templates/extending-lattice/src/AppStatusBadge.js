import { Attribute, BadgePresenter, LatticeComponent } from '@lattice-elements/lattice';
import { fallback } from '@lattice-elements/lattice/core/propertyValues.js';
import customStyles from './status-badge.css?inline';

const STATUS_TO_COLOR = {
    online: 'success',
    degraded: 'warning',
    offline: 'danger',
};

const STATUS_LABELS = {
    online: 'API Online',
    degraded: 'Degraded',
    offline: 'Offline',
};

const STATUS_ORDER = ['online', 'degraded', 'offline'];
const StatusProperty = Attribute('status', fallback('online'));

export class StatusBadgePresenter extends BadgePresenter.with(StatusProperty) {
    static styles = `${BadgePresenter.styles}\n${customStyles}`;

    static get methods() {
        return ['cycle'];
    }

    get managedChildNodes() {
        return [this.state.dot].filter(Boolean);
    }

    constructor(host) {
        super(host);
        this.watch('status', () => this.syncStatus());
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.state.dot = document.createElement('span');
        this.state.dot.className = 'status-dot';
        this.state.dot.setAttribute('aria-hidden', 'true');
        this.host.prepend(this.state.dot);
        this.syncStatus();
    }

    syncStatus() {
        const status = this.status;
        this.color = STATUS_TO_COLOR[status] ?? 'neutral';
        this.text = STATUS_LABELS[status] ?? status;
    }

    cycle() {
        const index = STATUS_ORDER.indexOf(this.status);
        const next = STATUS_ORDER[(index + 1) % STATUS_ORDER.length];
        this.status = next;
        this.emit('app-status-change', { status: next });
        return next;
    }
}

export default class AppStatusBadge extends LatticeComponent.present(StatusBadgePresenter) {
    static defaultTagName = 'app-status-badge';
}
