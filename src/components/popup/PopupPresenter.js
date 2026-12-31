import { autoUpdate, computePosition } from '@floating-ui/dom';
import ComponentPresenter from '../../core/ComponentPresenter.js';
import { writeAttribute } from '../../core/shared.js';
import Arrow from '../../mixins/Arrow.js';
import {
    Active, ArrowPadding, ArrowPlacement, AutoSize, AutoSizePadding, Boundary, Distance,
    Flip, FlipFallbackPlacements, FlipFallbackStrategy, FlipPadding, HoverBridge,
    PopupAnchor, PopupPlacement, Shift, ShiftPadding, Skidding, Sync,
} from '../../mixins/properties.js';
import { resolveAnchor } from './anchorResolvers.js';
import { clipToBoundary } from './boundaries.js';
import { positionArrow } from './arrowPlacements.js';
import { updateHoverBridge } from './hoverBridge.js';
import {
    createMiddleware, resetAvailableSize, resetSyncedSize,
} from './popupMiddleware.js';
import PopupScroller from './PopupScroller.js';
import styles from './popup.css';

const POSITION_KEYS = [
    'arrow', 'arrowPadding', 'arrowPlacement', 'autoSize', 'autoSizePadding', 'boundary',
    'distance', 'flip', 'flipFallbackPlacements', 'flipFallbackStrategy', 'flipPadding',
    'hoverBridge', 'placement', 'shift', 'shiftPadding', 'skidding', 'sync',
];

export default class PopupPresenter extends ComponentPresenter.with(
    Active,
    Arrow,
    ArrowPadding,
    ArrowPlacement,
    AutoSize,
    AutoSizePadding,
    Boundary,
    Distance,
    Flip,
    FlipFallbackPlacements,
    FlipFallbackStrategy,
    FlipPadding,
    HoverBridge,
    PopupAnchor,
    PopupPlacement,
    Shift,
    ShiftPadding,
    Skidding,
    Sync,
) {
    static marker = 'ltc-popup';
    static styles = styles;

    static get methods() {
        return ['reposition'];
    }

    constructor(host) {
        super(host);
        this.state.popup = host.ownerDocument.createElement('div');
        this.state.popup.setAttribute('popover', 'manual');
        this.watch('active', () => this.updateActive());
        this.watch('anchor', () => this.restart());
        this.watch('sync', () => this.resetSize(resetSyncedSize));
        this.watch('autoSize', () => this.resetSize(resetAvailableSize));
        this.watch(POSITION_KEYS, () => this.reposition());
    }

    get slots() {
        return {
            anchor: null,
            body: () => this.createBodySlot(),
        };
    }

    get managedChildNodes() {
        return [this.state.popup];
    }

    get root() {
        return this.host.getRootNode();
    }

    get slottedAnchor() {
        return this.host.querySelector(':scope > [data-slot="anchor"]');
    }

    get started() {
        return Boolean(this.state.anchorElement);
    }

    get canStart() {
        return this.active && this.state.popup.isConnected && !this.started;
    }

    static {
        Object.assign(this.prototype.attach, {
            anchor() {},
            body(nodes) { this.state.popup.append(...nodes); },
        });
    }

    attach(key, ...nodes) {
        this.attach[key].call(this, nodes);
    }

    build() {
        if (this.state.built) return;
        super.build();
        this.appendToHost(this.state.popup);
        this.start();
    }

    connected() {
        this.start();
    }

    disconnected() {
        this.stop();
    }

    updateActive() {
        if (!this.active) return this.stop();
        this.start();
    }

    restart() {
        this.stop();
        this.start();
    }

    start() {
        if (!this.canStart) return;
        const anchor = resolveAnchor(this);
        if (!anchor) return;
        this.state.anchorElement = anchor;
        this.state.popup.showPopover();
        const update = () => this.reposition();
        this.state.cleanup = autoUpdate(anchor, this.state.popup, update);
    }

    stop() {
        if (!this.started) return;
        this.state.cleanup();
        this.state.cleanup = null;
        this.state.anchorElement = null;
        this.state.scroller?.stop();
        this.state.popup.hidePopover();
        writeAttribute(this.host, 'data-current-placement', null);
        this.host.removeAttribute('data-anchor-hidden');
    }

    resetSize(reset) {
        if (!this.state.built) return;
        reset(this.state.popup);
    }

    reposition() {
        if (!this.started) return;
        const { anchorElement, popup } = this.state;
        computePosition(anchorElement, popup, {
            placement: this.placement,
            strategy: 'fixed',
            middleware: createMiddleware(this),
        }).then(position => this.applyPosition(position));
    }

    applyPosition({ x, y, placement, middlewareData }) {
        if (!this.started) return;
        this.updateScrolling();
        Object.assign(this.state.popup.style, { left: `${x}px`, top: `${y}px` });
        writeAttribute(this.host, 'data-current-placement', placement);
        const { referenceHidden } = middlewareData.hide;
        this.host.toggleAttribute('data-anchor-hidden', referenceHidden);
        clipToBoundary(this);
        positionArrow(this, placement, middlewareData.arrow);
        updateHoverBridge(this, placement);
        this.emit('ltc-reposition');
    }

    updateScrolling() {
        if (!this.state.scroller && !PopupScroller.overflows(this.body)) return;
        this.state.scroller ??= new PopupScroller(this.body, this.state.popup);
        this.state.scroller.update();
    }
}
