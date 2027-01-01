import type LatticeMenuItem from './components/menu-item/LatticeMenuItem.js';
import type LatticeOption from './components/option/LatticeOption.js';
import type LatticeSelect from './components/select/LatticeSelect.js';

export type Items<Item> = readonly Item[] | (() => readonly Item[]) | null | undefined;

export interface Provision<ItemElement extends HTMLElement, Item> {
    items: Items<Item>;
    render(element: ItemElement, item: Item): void;
    isDivider?(item: Item): boolean;
}

export interface DataTableRecord<Item = any> {
    item: Item;
    value: any;
}

export interface DataTableColumn<Item = any> {
    id?: string;
    label: string;
    title?: string;
    width?: string;
    data?(item: Item): unknown;
    format?(value: any): string;
    compare?(a: DataTableRecord<Item>, b: DataTableRecord<Item>): number;
    sortedBySource?: boolean;
    typeahead?: boolean;
    renderCell?(cell: HTMLTableCellElement, item: Item): void;
    renderHeader?(label: HTMLElement): void;
}

export interface DataTableSortEntry {
    column: string;
    direction: 'ascending' | 'descending';
}

export interface DataTableProvision<Item> {
    items: Items<Item>;
    key?(item: Item): unknown;
    render?(row: HTMLTableRowElement, item: Item): void;
    itemSize?: number;
    overscan?: number;
}

export interface DataTreegridColumn<Item = any> extends Omit<DataTableColumn<Item>, 'renderCell'> {
    renderCell?(cell: HTMLElement, item: Item): void;
}

export interface DataTreegridProvision<Item> extends DataTableProvision<Item> {
    children?(item: Item): TreeChildren<Item> | PromiseLike<TreeChildren<Item>>;
    hasChildren?(item: Item): boolean;
    expanded?(item: Item): boolean;
}

export type TreeChildren<Item> = Iterable<Item> | null | undefined;

export interface DataTreeProvision<Item> {
    items: Items<Item>;
    key?(item: Item): unknown;
    children?(item: Item): TreeChildren<Item> | PromiseLike<TreeChildren<Item>>;
    hasChildren?(item: Item): boolean;
    label?(item: Item): string;
    expanded?(item: Item): boolean;
    renderLabel?(label: HTMLElement, item: Item): void;
    render?(row: HTMLElement, item: Item): void;
    itemSize?: number;
    overscan?: number;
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

export type SelectDisplayContent = Node | string | Iterable<Node | string> | null | undefined;

export type SelectDisplayRenderer = (
    choices: (LatticeOption | LatticeMenuItem)[],
    select: LatticeSelect,
) => SelectDisplayContent;

export interface AlertToastOptions {
    color?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
    icon?: string;
    duration?: number;
    closable?: boolean;
}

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

export type LatticeColumnResizeEvent = CustomEvent<{ column: string; width: number }>;

export type LatticeErrorEvent = CustomEvent<{ error: unknown }>;

export type LatticeRepositionEvent = CustomEvent<{
    source: 'pointer' | 'keyboard' | 'resize' | 'api';
} | null>;

export type LatticeRequestCloseEvent = CustomEvent<{
    source: 'close-button' | 'keyboard' | 'overlay';
}>;

export type LatticeSelectEvent = CustomEvent<{ item: LatticeMenuItem | LatticeOption }>;

export type LatticeSelectionChangeEvent = CustomEvent<{
    selection: unknown[];
    active?: unknown;
    source: SelectionSource;
}>;

export type LatticeExpansionEvent = CustomEvent<{
    items: unknown[];
    source: SelectionSource;
} | null>;

export type LatticeLoadErrorEvent = CustomEvent<{
    item: unknown;
    error: unknown;
}>;

export type LatticeSortChangeEvent = CustomEvent<{
    sort: DataTableSortEntry[];
    source: SelectionSource;
}>;

export interface LatticeEventMap {
    'ltc-after-hide': CustomEvent<null>;
    'ltc-after-show': CustomEvent<null>;
    'ltc-clear': CustomEvent<null>;
    'ltc-close': LatticeCloseEvent;
    'ltc-collapse': LatticeExpansionEvent;
    'ltc-column-resize': LatticeColumnResizeEvent;
    'ltc-error': LatticeErrorEvent;
    'ltc-expand': LatticeExpansionEvent;
    'ltc-hide': CustomEvent<null>;
    'ltc-load': CustomEvent<null>;
    'ltc-load-error': LatticeLoadErrorEvent;
    'ltc-remove': CustomEvent<null>;
    'ltc-reposition': LatticeRepositionEvent;
    'ltc-request-close': LatticeRequestCloseEvent;
    'ltc-select': LatticeSelectEvent;
    'ltc-selection-change': LatticeSelectionChangeEvent;
    'ltc-show': CustomEvent<null>;
    'ltc-sort-change': LatticeSortChangeEvent;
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
    role?: string | null;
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
