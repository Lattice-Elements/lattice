import ComponentPresenter from '../../core/ComponentPresenter.js';
import { uniqueId, writeAttribute } from '../../core/shared.js';
import Localized from '../../mixins/Localized.js';
import {
    Disabled, SnapThreshold, SplitPanelPosition, SplitPanelPrimary, Vertical,
} from '../../mixins/properties.js';
import DividerDrag from './DividerDrag.js';
import PositionInPixels from './PositionInPixels.js';
import SplitPanelSnap from './SplitPanelSnap.js';
import { snapperFor } from './snappers.js';
import styles from './split-panel.css';

const LARGE_STEP = 10;
const MIN_TRACK_DIFFERENCE = 0.5;
const KEY_DIRECTIONS = {
    horizontal: { ArrowLeft: -1, ArrowRight: 1 },
    vertical: { ArrowUp: -1, ArrowDown: 1 },
};
const KEY_ACTIONS = {
    Home: presenter => presenter.reposition(0, 'keyboard'),
    End: presenter => presenter.reposition(100, 'keyboard'),
    Enter: presenter => presenter.toggleCollapse(),
};

function roundPercent(value) {
    return Math.round(value * 100) / 100;
}

export default class SplitPanelPresenter extends ComponentPresenter.with(
    Disabled,
    Localized,
    SnapThreshold,
    SplitPanelPosition,
    SplitPanelPrimary,
    SplitPanelSnap,
    Vertical,
    PositionInPixels,
) {
    static marker = 'ltc-split-panel';
    static styles = styles;

    constructor(host) {
        super(host);
        this.state.divider = this.createDivider();
        this.watch('position', () => this.updatePosition());
        this.watch('position', () => this.announcePosition());
        this.watch('primary', () => this.updatePrimary());
        this.watch('vertical', () => this.updateOrientation());
        this.watch('disabled', () => this.updateDisabled());
        this.watch('snap', () => { this.state.snapper = null; });
    }

    get divider() {
        return this.state.divider;
    }

    get primaryPanel() {
        const slot = this.primary === 'end' ? 'end' : 'start';
        return this.host.querySelector(`:scope > [data-slot="${slot}"]`);
    }

    get axis() {
        return this.vertical ? 'vertical' : 'horizontal';
    }

    get size() {
        return this.vertical ? this.host.clientHeight : this.host.clientWidth;
    }

    get isRtl() {
        return this.host.matches(':dir(rtl)');
    }

    get reversed() {
        const rtl = !this.vertical && this.isRtl;
        return rtl !== (this.primary === 'end');
    }

    get visualPosition() {
        return this.reversed ? 100 - this.position : this.position;
    }

    get snapper() {
        this.state.snapper ??= snapperFor(this.snap);
        return this.state.snapper;
    }

    get slots() {
        return {
            start: null,
            divider: null,
            end: null,
        };
    }

    get managedChildNodes() {
        return [this.divider];
    }

    attach(key, ...nodes) {
        this.attach[key].call(this, nodes);
    }

    static {
        Object.assign(this.prototype.attach, {
            start(nodes) { this.appendToHost(...nodes); },
            divider(nodes) {
                this.divider.append(...nodes);
                this.appendToHost(this.divider);
            },
            end(nodes) { this.appendToHost(...nodes); },
        });
    }

    bindDivider(divider) {
        divider.addEventListener('keydown', event => this.handleKeyDown(event));
        this.state.drag = new DividerDrag(this, divider);
        return divider;
    }

    createDivider() {
        const divider = this.host.ownerDocument.createElement('div');
        divider.setAttribute('role', 'separator');
        divider.setAttribute('aria-valuemin', '0');
        divider.setAttribute('aria-valuemax', '100');
        return this.bindDivider(divider);
    }

    adopt() {
        const divider = this.host.querySelector(':scope > [role="separator"]');
        if (!divider) return false;
        this.state.divider = this.bindDivider(divider);
        return true;
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.localize(this.divider, 'resize');
        this.updatePosition();
        this.updatePrimary();
        this.updateOrientation();
        this.updateDisabled();
    }

    connected() {
        this.applyPendingPixels();
        this.updateObservation();
    }

    disconnected() {
        this.state.resizeObserver?.disconnect();
    }

    updatePosition() {
        if (!this.state.built) return;
        this.host.style.setProperty('--ltc-split-panel-position', `${this.position}%`);
        this.divider.setAttribute('aria-valuenow', String(this.position));
        this.rememberPixels();
    }

    announcePosition() {
        if (!this.state.built || this.state.changingPosition) return;
        this.emit('ltc-reposition', { source: 'api' });
    }

    changePosition(source, change) {
        const before = this.position;
        this.state.changingPosition = true;
        change();
        this.state.changingPosition = false;
        if (!source || this.position === before) return;
        this.emit('ltc-reposition', { source });
    }

    updatePrimary() {
        if (!this.state.built) return;
        this.linkPrimaryPanel();
        this.rememberPixels();
        this.updateObservation();
    }

    linkPrimaryPanel() {
        const panel = this.primaryPanel;
        if (!panel) return this.divider.removeAttribute('aria-controls');
        panel.id ||= uniqueId(this.host.ownerDocument, 'ltc-split-panel-primary');
        this.divider.setAttribute('aria-controls', panel.id);
    }

    updateOrientation() {
        if (!this.state.built) return;
        const orientation = this.vertical ? 'horizontal' : 'vertical';
        this.divider.setAttribute('aria-orientation', orientation);
        this.rememberPixels();
    }

    updateDisabled() {
        if (!this.state.built) return;
        writeAttribute(this.divider, 'tabindex', this.disabled ? null : '0');
    }

    rememberPixels() {
        if (!this.primary) return;
        const size = this.size;
        if (!size) return;
        this.state.primaryPixels = this.position * size / 100;
    }

    updateObservation() {
        const needed = this.primary || this.state.pendingPixels != null;
        if (!needed || !this.host.isConnected) {
            this.state.resizeObserver?.disconnect();
            return;
        }
        this.state.resizeObserver ??= new ResizeObserver(() => this.handleResize());
        this.state.resizeObserver.observe(this.host);
    }

    handleResize() {
        if (this.state.pendingPixels != null) return this.applyPendingPixels();
        this.keepPrimaryPixels(this.size);
    }

    applyPendingPixels() {
        const pixels = this.state.pendingPixels;
        if (pixels == null) return;
        this.changePosition(this.state.pendingSource, () => this.applyPixels(pixels));
        this.updateObservation();
    }

    keepPrimaryPixels(size) {
        const pixels = this.state.primaryPixels;
        if (!this.primary || !size || pixels == null) return;
        this.changePosition('resize', () => { this.position = pixels / size * 100; });
        this.state.primaryPixels = pixels;
    }

    applyPixels(pixels) {
        const size = this.host.isConnected ? this.size : 0;
        if (!size) {
            this.state.pendingPixels = pixels;
            this.state.pendingSource = this.state.built ? 'api' : null;
            this.updateObservation();
            return;
        }
        this.state.pendingPixels = null;
        this.position = pixels / size * 100;
    }

    dragTo(clientX, clientY) {
        const size = this.size;
        if (!size) return;
        const offset = this.offsetOf(clientX, clientY);
        const pos = this.reversed ? size - offset : offset;
        const snapped = this.snapper.snap({
            pos,
            size,
            snapThreshold: this.snapThreshold,
            isRtl: this.isRtl,
            vertical: this.vertical,
        });
        this.reposition(snapped / size * 100, 'pointer');
    }

    offsetOf(clientX, clientY) {
        const rect = this.host.getBoundingClientRect();
        if (this.vertical) return clientY - rect.top - this.host.clientTop;
        return clientX - rect.left - this.host.clientLeft;
    }

    handleKeyDown(event) {
        if (this.disabled) return;
        const direction = KEY_DIRECTIONS[this.axis][event.key];
        if (direction) return this.moveDivider(event, direction);
        const action = KEY_ACTIONS[event.key];
        if (!action) return;
        event.preventDefault();
        action(this);
    }

    moveDivider(event, direction) {
        event.preventDefault();
        const step = event.shiftKey ? LARGE_STEP : 1;
        const visual = this.visualPosition + direction * step;
        this.reposition(this.reversed ? 100 - visual : visual, 'keyboard');
    }

    toggleCollapse() {
        const restore = this.state.collapsedFrom;
        if (restore != null) return this.reposition(restore, 'keyboard');
        const from = this.position;
        this.reposition(0, 'keyboard');
        this.state.collapsedFrom = from;
    }

    reposition(position, source) {
        this.state.collapsedFrom = null;
        this.changePosition(source, () => {
            this.position = roundPercent(position);
            this.fitToLayout();
        });
    }

    fitToLayout() {
        const size = this.size;
        const tracks = this.renderedTracks();
        if (!size || tracks.length !== 3) return;
        const primary = this.primary === 'end' ? tracks[2] : tracks[0];
        const divider = tracks[1];
        const expected = this.position * size / 100 - divider / 2;
        const unclamped = Math.min(Math.max(expected, 0), size - divider);
        if (Math.abs(primary - unclamped) < MIN_TRACK_DIFFERENCE) return;
        this.position = roundPercent((primary + divider / 2) / size * 100);
    }

    renderedTracks() {
        const style = getComputedStyle(this.host);
        const tracks = this.vertical ? style.gridTemplateRows : style.gridTemplateColumns;
        return tracks.split(' ').map(Number.parseFloat);
    }
};
