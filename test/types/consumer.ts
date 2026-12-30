import '@lattice-elements/lattice/all';
import * as components from '@lattice-elements/lattice/components';
import LatticeDividerModule from '@lattice-elements/lattice/components/divider/LatticeDivider.js';
import ButtonPresenterModule from '@lattice-elements/lattice/components/button/ButtonPresenter.js';
import LatticeComponent from '@lattice-elements/lattice/core/LatticeComponent.js';
import ComponentPresenter from '@lattice-elements/lattice/core/ComponentPresenter.js';
import Part from '@lattice-elements/lattice/core/Part.js';
import { DividerPresenter } from '@lattice-elements/lattice/presenters';
import {
    IconLibrary,
    LatticeAlert,
    LatticeButton,
    LatticeDivider,
    LatticeMenuItem,
    LatticeSelect,
    LatticeTreeItem,
    UrlIconLibrary,
    register,
    registerIconLibrary,
    registerTranslation,
} from '@lattice-elements/lattice';
import type {
    AlertToastOptions, DataTableColumn, DataTableSortEntry, DataTreeProvision, DataTreegridColumn,
    DataTreegridProvision, Provision, SnapFunction,
} from '@lattice-elements/lattice';

type Equal<A, B> =
    (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

function assertType<T extends true>(): T | void {}

register(LatticeButton, LatticeSelect);
register(...Object.values(components));
LatticeButton.register('my-button');
assertType<Equal<typeof LatticeDividerModule, typeof LatticeDivider>>();

class StarLibrary extends IconLibrary {
    resolveIconSVG(iconName: string) {
        return iconName === 'star' ? '<svg></svg>' : null;
    }
}
registerIconLibrary('star', StarLibrary);
registerIconLibrary('default', new UrlIconLibrary(name => `/icons/${name}.svg`), true);
// @ts-expect-error A library must extend IconLibrary.
registerIconLibrary('invalid', {});
registerTranslation({ $code: 'de', close: 'Schließen' });

const button = document.createElement('ltc-button');
assertType<Equal<typeof button, LatticeButton>>();
button.text = 'Save';
button.variant = 'outline';
assertType<Equal<typeof button.control, HTMLButtonElement | HTMLAnchorElement>>();
button.focus({ preventScroll: true });
// @ts-expect-error Unknown variants are rejected.
button.variant = 'primary';
// @ts-expect-error The native control is read-only.
button.control = document.createElement('button');

const toastOptions: AlertToastOptions = { color: 'success', icon: 'check', duration: 3000 };
const toast = LatticeAlert.toast('Saved', toastOptions);
assertType<Equal<typeof toast, LatticeAlert>>();
const toasted: Promise<void> = toast.toast();
// @ts-expect-error Unknown toast colors are rejected.
LatticeAlert.toast('Saved', { color: 'info' });

const item = document.querySelector('ltc-tree-item')!;
assertType<Equal<typeof item.parentTreeItem, LatticeTreeItem | null>>();
for (const child of item.childTreeItems) child.expanded = !child.isLeaf;

const icon = document.createElement('ltc-icon');
icon.src = '/logo.svg';
icon.addEventListener('ltc-error', event => console.error(event.detail.error));

document.addEventListener('ltc-selection-change', ({ detail }) => {
    assertType<Equal<typeof detail.selection, unknown[]>>();
    assertType<Equal<typeof detail.source, 'pointer' | 'keyboard' | 'api'>>();
});
button.addEventListener('ltc-select', ({ detail }) => detail.item.getTextLabel());

interface Choice {
    id: string;
    name: string;
    items?: Choice[];
}
const choices: Choice[] = [{ id: 'a', name: 'A', items: [{ id: 'b', name: 'B' }] }];

const select = document.createElement('ltc-select');
select.display = 'prefix';
select.renderDisplay = (selected, host) => {
    assertType<Equal<typeof host, typeof select>>();
    return `${selected.length} chosen`;
};
select.renderDisplay = null;
select.provision({
    items: choices,
    render(element, choice) {
        assertType<Equal<typeof choice, Choice>>();
        element.value = choice.id;
        element.text = choice.name;
        if (element instanceof LatticeMenuItem) element.type = 'radio';
    },
    isDivider: choice => choice.id === 'divider',
});
const treeProvision: Provision<LatticeTreeItem, Choice> = {
    items: () => choices,
    render: (element, choice) => element.append(choice.name),
};
document.createElement('ltc-tree').provision(treeProvision);

const table = document.createElement('ltc-data-table');
const choiceColumns: DataTableColumn<Choice>[] = [
    { label: 'Name', data: choice => choice.name, compare: (a, b) => a.item.id.localeCompare(b.item.id) },
];
table.columns = choiceColumns;
table.sort = [{ column: 'name', direction: 'descending' }];
table.selectionMode = 'multiple';
table.virtualize({
    items: choices,
    key: choice => choice.id,
    itemSize: 24,
    render(row, choice) {
        assertType<Equal<typeof row, HTMLTableRowElement>>();
        row.dataset.id = choice.id;
    },
});
table.select(choices, { active: choices[0], source: 'keyboard' });
table.moveActive(1, { extend: true });
table.scrollToItem(choices[0], { align: 'center' });
table.addEventListener('ltc-sort-change', ({ detail }) => {
    assertType<Equal<typeof detail.sort, DataTableSortEntry[]>>();
});
table.addEventListener('ltc-column-resize', ({ detail }) => detail.width.toFixed());

interface Folder {
    path: string;
    folders: Folder[];
}
const folders: Folder[] = [{ path: 'src', folders: [{ path: 'src/core', folders: [] }] }];
const dataTree = document.createElement('ltc-data-tree');
const folderProvision: DataTreeProvision<Folder> = {
    items: folders,
    key: folder => folder.path,
    children: folder => folder.folders,
    hasChildren: folder => folder.folders.length > 0,
    label: folder => folder.path,
    expanded: () => true,
    renderLabel(label, folder) {
        label.textContent = folder.path;
    },
};
dataTree.selectionMode = 'leaf';
dataTree.virtualize(folderProvision);
dataTree.expand(folders[0]);
dataTree.collapseAll();
const folderExpanded: boolean = dataTree.isExpanded(folders[0]);
dataTree.scrollToItem(folders[0], { align: 'start' });
dataTree.addEventListener('ltc-expand', ({ detail }) => detail?.items.length);

const dataTreegrid = document.createElement('ltc-data-treegrid');
const folderColumns: DataTreegridColumn<Folder>[] = [{
    label: 'Path',
    data: folder => folder.path,
    sortedBySource: true,
    renderCell(content, folder) {
        assertType<Equal<typeof content, HTMLElement>>();
        content.textContent = folder.path;
    },
}];
const folderGridProvision: DataTreegridProvision<Folder> = {
    items: folders,
    key: folder => folder.path,
    children: folder => folder.folders,
    hasChildren: folder => folder.folders.length > 0,
    expanded: () => false,
    render(row, folder) {
        assertType<Equal<typeof row, HTMLTableRowElement>>();
        row.title = folder.path;
    },
};
dataTreegrid.columns = folderColumns;
dataTreegrid.sort = [{ column: 'path', direction: 'descending' }];
dataTreegrid.virtualize(folderGridProvision);
dataTreegrid.select(folders, { active: folders[0] });
const folderGridExpanded: boolean = dataTreegrid.isExpanded(folders[0]);
dataTreegrid.expandAll();
dataTreegrid.addEventListener('ltc-collapse', ({ detail }) => detail?.items.length);
dataTreegrid.addEventListener('ltc-sort-change', ({ detail }) => detail.sort.length);

const snap: SnapFunction = ({ pos, size }) => pos > size / 2 ? size : null;
document.createElement('ltc-split-panel').snap = snap;
document.createElement('ltc-tooltip').trigger = 'hover focus';
document.createElement('ltc-popup').anchor = {
    getBoundingClientRect: () => new DOMRect(0, 0, 1, 1),
};
const opened: Promise<void> = document.createElement('ltc-dialog').show();

class NoteBadgePart extends Part {
    static key = 'badge';
    static selector = ':scope > .my-note-badge';

    static create(presenter: ComponentPresenter): Element {
        const badge = presenter.host.ownerDocument.createElement('span');
        badge.className = 'my-note-badge';
        return badge;
    }
}

class NotePresenter extends ComponentPresenter.with({
    id: 'Note',
    props: ['note'],
    parts: { badge: NoteBadgePart },
}) {
    static styles = '.my-note { display: block; }';
    static controlSelector = 'textarea';

    build() {
        if (this.state.built) return;
        super.build();
        this.placePart('badge');
        const badge: Element = this.part('badge');
        this.emit('note-ready', { host: this.host, badge });
    }
}

class Note extends LatticeComponent.present(NotePresenter) {
    static defaultTagName = 'my-note';
    static dependencies = [LatticeButton];
}
register(Note);
class PlainDivider extends LatticeComponent.present(DividerPresenter) {}
class PlainButton extends LatticeComponent.present(ButtonPresenterModule) {}

import {
    escapeHtml,
    render,
    supportedSsrTags,
    type SsrRenderOptions,
} from '@lattice-elements/lattice/ssr';

const ssrOptions: SsrRenderOptions = {
    attrs: { id: 'email', required: true, tabindex: 0 },
    text: 'Email',
    slots: { prefix: '<span>@</span>' },
};
const ssrHtml: string = render('ltc-input', ssrOptions);
const ssrLink: string = render('ltc-button', {
    text: 'Export',
    control: { href: '/report.csv', download: true },
});
const ssrEscaped: string = escapeHtml('<tag>');
const ssrTags: readonly string[] = supportedSsrTags;

export {
    PlainButton,
    PlainDivider,
    folderExpanded,
    folderGridExpanded,
    opened,
    ssrEscaped,
    ssrHtml,
    ssrLink,
    ssrTags,
};
