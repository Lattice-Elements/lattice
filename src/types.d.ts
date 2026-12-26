import type LatticeMenuItem from './components/menu-item/LatticeMenuItem.js';
import type LatticeOption from './components/option/LatticeOption.js';

export type Items<Item> = readonly Item[] | (() => readonly Item[]) | null | undefined;

export interface Provision<ItemElement extends HTMLElement, Item> {
    items: Items<Item>;
    render(element: ItemElement, item: Item): void;
    isDivider?(item: Item): boolean;
}

export interface VirtualElement {
    getBoundingClientRect(): DOMRect | {
        x: number;
        y: number;
        width: number;
        height: number;
        top: number;
        right: number;
        bottom: number;
        left: number;
    };
    contextElement?: Element;
}

export interface SnapRequest {
    pos: number;
    size: number;
    snapThreshold: number;
    isRtl: boolean;
    vertical: boolean;
}

export type SnapFunction = (request: SnapRequest) => number | null | undefined;

export type TooltipTrigger = 'hover' | 'focus' | 'click';

export type TooltipTriggers =
    | 'manual'
    | TooltipTrigger
    | `${TooltipTrigger} ${TooltipTrigger}`
    | `${TooltipTrigger} ${TooltipTrigger} ${TooltipTrigger}`;

export interface Translation {
    $code: string;
    $name?: string;
    $dir?: 'ltr' | 'rtl';
    [term: string]: string | ((...args: any[]) => string) | undefined;
}

export type SelectionSource = 'pointer' | 'keyboard' | 'api';

export type LatticeCloseEvent = CustomEvent<{ source: 'pointer' | 'keyboard' }>;

export type LatticeErrorEvent = CustomEvent<{ error: unknown }>;

export type LatticeRepositionEvent = CustomEvent<{
    source: 'pointer' | 'keyboard' | 'resize' | 'api';
} | null>;

export type LatticeRequestCloseEvent = CustomEvent<{
    source: 'close-button' | 'keyboard' | 'overlay';
}>;

export type LatticeSelectEvent = CustomEvent<{ item: LatticeMenuItem | LatticeOption }>;

export type LatticeSelectionChangeEvent = CustomEvent<{
    selection: string[];
    source: SelectionSource;
}>;

export interface LatticeEventMap {
    'ltc-after-hide': CustomEvent<null>;
    'ltc-after-show': CustomEvent<null>;
    'ltc-clear': CustomEvent<null>;
    'ltc-close': LatticeCloseEvent;
    'ltc-collapse': CustomEvent<null>;
    'ltc-error': LatticeErrorEvent;
    'ltc-expand': CustomEvent<null>;
    'ltc-hide': CustomEvent<null>;
    'ltc-load': CustomEvent<null>;
    'ltc-remove': CustomEvent<null>;
    'ltc-reposition': LatticeRepositionEvent;
    'ltc-request-close': LatticeRequestCloseEvent;
    'ltc-select': LatticeSelectEvent;
    'ltc-selection-change': LatticeSelectionChangeEvent;
    'ltc-show': CustomEvent<null>;
}

export interface LatticeJSXAttributes<Element extends HTMLElement = HTMLElement> {
    children?: unknown;
    class?: string;
    className?: string;
    'data-slot'?: string;
    dir?: string;
    hidden?: boolean;
    id?: string;
    key?: string | number | null;
    lang?: string;
    ref?: ((instance: Element | null) => void) | { current: Element | null } | null;
    role?: string;
    slot?: string;
    style?: string | Record<string, string | number | undefined>;
    tabIndex?: number;
    tabindex?: number | string;
    title?: string;
    [attribute: `aria-${string}`]: string | number | boolean | null | undefined;
    [attribute: `data-${string}`]: string | number | boolean | null | undefined;
    [attribute: `on${string}`]: ((event: any) => void) | undefined;
}

declare global {
    interface GlobalEventHandlersEventMap extends LatticeEventMap {}
}
