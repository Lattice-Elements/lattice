import '../../src/all.js';
import { nextEvent } from './fixture-helpers.js';
import { treeReady } from './tree-fixtures.js';

const NESTED_MENU_GROUPS = [
    ['Frame', ['Gold', 'Silver', 'Bronze', 'Iron'], 'Gold'],
    ['Border', ['Thin', 'Thick', 'Ornate', 'None'], 'Ornate'],
    ['Background', ['Parchment', 'Stone', 'Wood', 'Plain'], 'Stone'],
];

const NESTED_MENU_PROVISION = {
    items: NESTED_MENU_GROUPS.map(([name, options, checked]) => ({
        name,
        items: options.map(option => ({ name: option, checked: option === checked })),
    })),
    render(element, item) {
        element.textContent = item.name;
        if (item.items) return;
        element.type = 'checkbox';
        element.value = item.name.toLowerCase();
        element.checked = item.checked;
    },
};

const DATA_TABLE_COLUMNS = [
    { id: 'name', label: 'Name' },
    { id: 'type', label: 'Type', width: '120px' },
    { id: 'cost', label: 'Cost', width: '60px' },
];

const DATA_TABLE_ITEMS = Array.from({ length: 1000 }, (_, index) => ({
    name: `Card ${index + 1}`,
    type: ['Creature', 'Instant', 'Sorcery', 'Land'][index % 4],
    cost: index % 8,
}));

function virtualizeDataTable(element) {
    document.adoptNode(element);
    customElements.upgrade(element);
    element.columns = DATA_TABLE_COLUMNS;
    element.virtualize({ items: DATA_TABLE_ITEMS });
}

const DATA_TREE_ITEMS = Array.from({ length: 50 }, (_, folder) => ({
    label: `Folder ${folder + 1}`,
    items: Array.from({ length: 20 }, (__, file) => ({ label: `File ${file + 1}` })),
}));

function virtualizeDataTree(element) {
    document.adoptNode(element);
    customElements.upgrade(element);
    element.virtualize({ items: DATA_TREE_ITEMS });
}

const DATA_TREEGRID_ITEMS = Array.from({ length: 50 }, (_, folder) => ({
    name: `Folder ${folder + 1}`,
    size: folder,
    items: Array.from({ length: 20 }, (__, file) => ({ name: `File ${file + 1}`, size: file })),
}));

function virtualizeDataTreegrid(element) {
    document.adoptNode(element);
    customElements.upgrade(element);
    element.columns = [{ id: 'name', label: 'Name' }, { id: 'size', label: 'Size' }];
    element.virtualize({ items: DATA_TREEGRID_ITEMS });
}

function provisionNestedMenu(element) {
    document.adoptNode(element);
    customElements.upgrade(element);
    element.querySelector('ltc-menu').provision(NESTED_MENU_PROVISION);
}

export const fixtures = {
    alert: {
        markup: `<ltc-alert open color="primary">
            <strong>Changes saved</strong>
            Your project is up to date.
        </ltc-alert>`,
        update: element => { element.color = 'success'; }
    },
    badge: {
        markup: `<ltc-badge>Badge</ltc-badge>`,
        update: element => { element.pill = true; }
    },
    button: {
        markup: `<ltc-button color="primary" variant="solid">
            <span data-slot="prefix">+</span>
            Save
            <span data-slot="suffix">Ctrl+S</span>
        </ltc-button>`,
        update: element => { element.disabled = true; }
    },
    'button-group': {
        markup: `<ltc-button-group label="Text alignment">
            <ltc-button>Left</ltc-button>
            <ltc-button>Center</ltc-button>
            <ltc-button>Right</ltc-button>
        </ltc-button-group>`,
        update: element => { element.label = 'Paragraph alignment'; }
    },
    card: {
        markup: `<ltc-card>
            <div data-slot="media">Preview</div>
            <strong data-slot="header">Project</strong>
            <p>Project summary and status.</p>
            <small data-slot="footer">Updated today</small>
        </ltc-card>`
    },
    checkbox: {
        markup: `<ltc-checkbox name="notifications" value="enabled" required>
            Enable notifications
            <span data-slot="help-text">You can change this later</span>
        </ltc-checkbox>`,
        update: element => { element.checked = true; }
    },
    'context-menu': {
        markup: `<ltc-context-menu>
            <ltc-menu>
                <ltc-menu-item value="rename">Rename</ltc-menu-item>
                <ltc-menu-item value="duplicate">Duplicate</ltc-menu-item>
                <ltc-menu-item value="delete">Delete</ltc-menu-item>
            </ltc-menu>
        </ltc-context-menu>`
    },
    'data-table': {
        markup: '<ltc-data-table aria-label="Cards" style="height: 240px"></ltc-data-table>',
        beforeConnect: virtualizeDataTable,
        update: element => { element.sort = [{ column: 'cost', direction: 'ascending' }]; },
    },
    'data-tree': {
        markup: '<ltc-data-tree aria-label="Files" style="height: 240px"></ltc-data-tree>',
        beforeConnect: virtualizeDataTree,
        update: element => element.expandAll(),
    },
    'data-treegrid': {
        markup: '<ltc-data-treegrid aria-label="Files" style="height: 240px"></ltc-data-treegrid>',
        beforeConnect: virtualizeDataTreegrid,
        update: element => element.expandAll(),
    },
    details: {
        markup: `<ltc-details open>
            <span data-slot="summary">More information</span>
            <p>Supplementary content.</p>
        </ltc-details>`,
        update: element => { element.disabled = true; }
    },
    dialog: {
        markup: `<ltc-dialog label="Edit profile">
            <p>Update your account details.</p>
            <ltc-button data-slot="footer" color="primary">Save changes</ltc-button>
        </ltc-dialog>`,
        update: element => { element.label = 'Edit account profile'; }
    },
    divider: {
        markup: '<ltc-divider></ltc-divider>',
        update: element => { element.vertical = true; }
    },
    drawer: {
        markup: `<ltc-drawer label="Project navigation">
            <nav><a href="#overview">Overview</a> <a href="#activity">Activity</a></nav>
            <ltc-button data-slot="footer">Close</ltc-button>
        </ltc-drawer>`,
        update: element => { element.placement = 'start'; }
    },
    dropdown: {
        markup: `<ltc-dropdown placement="bottom-start">
            <ltc-button data-slot="trigger" caret>Edit</ltc-button>
            <ltc-menu>
                <ltc-menu-item value="cut">Cut</ltc-menu-item>
                <ltc-menu-item value="copy">Copy</ltc-menu-item>
                <ltc-menu-item type="checkbox" value="autosave" checked>Autosave</ltc-menu-item>
            </ltc-menu>
        </ltc-dropdown>`,
        update: element => { element.placement = 'bottom-end'; }
    },
    icon: {
        markup: '<ltc-icon library="core" name="check"></ltc-icon>',
        beforeConnect: element => nextEvent(element, 'ltc-load'),
        async update(element) {
            const loaded = nextEvent(element, 'ltc-load');
            element.name = 'circle';
            await loaded;
        }
    },
    input: {
        markup: `<ltc-input type="email" name="email" placeholder="name@example.com" value="first@example.com" required>
            Email address
            <span data-slot="prefix">@</span>
            <span data-slot="suffix">Required</span>
            <span data-slot="help-text">Used for account notices</span>
        </ltc-input>`,
        update: element => { element.value = 'next@example.com'; }
    },
    menu: {
        markup: `<ltc-menu>
            <ltc-menu-item value="cut">Cut</ltc-menu-item>
            <ltc-menu-item value="copy">Copy</ltc-menu-item>
            <ltc-menu-item type="checkbox" value="wrap" checked>Wrap text</ltc-menu-item>
        </ltc-menu>`
    },
    'menu-bar': {
        markup: `<ltc-menu-bar label="Main">
            <ltc-dropdown>
                <ltc-button data-slot="trigger">File</ltc-button>
                <ltc-menu>
                    <ltc-menu-item value="new">New</ltc-menu-item>
                    <ltc-menu-item value="save">Save</ltc-menu-item>
                </ltc-menu>
            </ltc-dropdown>
            <ltc-dropdown>
                <ltc-button data-slot="trigger">Edit</ltc-button>
                <ltc-menu>
                    <ltc-menu-item value="undo">Undo</ltc-menu-item>
                    <ltc-menu-item value="redo">Redo</ltc-menu-item>
                </ltc-menu>
            </ltc-dropdown>
            <ltc-button>Help</ltc-button>
        </ltc-menu-bar>`,
        update: element => { element.label = 'Application'; }
    },
    'menu-item': {
        markup: `<ltc-menu-item type="checkbox" value="notifications">
            <span data-slot="prefix">N</span>
            Notifications
            <span data-slot="suffix">On</span>
        </ltc-menu-item>`,
        update: element => { element.checked = true; }
    },
    'multi-select': {
        markup: `<ltc-select label="Review states" value="draft" multiple clearable>
            <ltc-option value="draft">Draft</ltc-option>
            <ltc-option value="review">In review</ltc-option>
            <ltc-option value="approved">Approved</ltc-option>
        </ltc-select>`,
        update: element => { element.value = ['review', 'approved']; }
    },
    'nested-menu': {
        markup: `<ltc-dropdown placement="bottom-start">
            <ltc-button data-slot="trigger" caret>Frame / Gold</ltc-button>
            <ltc-menu>
                <ltc-menu-item>
                    Frame
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="gold" checked>Gold</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="silver">Silver</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="bronze">Bronze</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="iron">Iron</ltc-menu-item>
                </ltc-menu-item>
                <ltc-menu-item>
                    Border
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="thin">Thin</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="thick">Thick</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="ornate" checked>Ornate</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="none">None</ltc-menu-item>
                </ltc-menu-item>
                <ltc-menu-item>
                    Background
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="parchment">Parchment</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="stone" checked>Stone</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="wood">Wood</ltc-menu-item>
                    <ltc-menu-item data-slot="submenu" type="checkbox" value="plain">Plain</ltc-menu-item>
                </ltc-menu-item>
            </ltc-menu>
        </ltc-dropdown>`,
        update: element => { element.placement = 'bottom-end'; }
    },
    'nested-menu-provisioned': {
        markup: `<ltc-dropdown placement="bottom-start">
            <ltc-button data-slot="trigger" caret>Frame / Gold</ltc-button>
            <ltc-menu></ltc-menu>
        </ltc-dropdown>`,
        beforeConnect: provisionNestedMenu,
        update: element => { element.placement = 'bottom-end'; }
    },
    option: {
        markup: `<ltc-option value="priority">
            <span data-slot="prefix">!</span>
            High priority
            <span data-slot="suffix">P1</span>
        </ltc-option>`,
        update: element => { element.disabled = true; }
    },
    popup: {
        markup: `<ltc-popup placement="top" distance="8" arrow>
            <ltc-button data-slot="anchor">Project details</ltc-button>
            <div role="dialog">Updated today by the design team.</div>
        </ltc-popup>`,
        update: element => { element.placement = 'bottom'; }
    },
    'progress-bar': {
        markup: '<ltc-progress-bar value="35" label="Project completion"></ltc-progress-bar>',
        update: element => { element.value = 72; }
    },
    radio: {
        markup: '<ltc-radio value="daily">Daily summary</ltc-radio>',
        update: element => { element.disabled = true; }
    },
    'radio-button': {
        markup: '<ltc-radio variant="button" value="grid">Grid view</ltc-radio>',
        update: element => { element.pill = true; }
    },
    'radio-group': {
        markup: `<ltc-radio-group label="Notification frequency" name="frequency" value="daily">
            <ltc-radio value="daily">Daily</ltc-radio>
            <ltc-radio value="weekly">Weekly</ltc-radio>
            <ltc-radio value="never">Never</ltc-radio>
        </ltc-radio-group>`,
        update: element => { element.value = 'weekly'; }
    },
    range: {
        markup: `<ltc-range label="Volume" min="0" max="100" value="35">
            <span data-slot="help-text">Output level</span>
        </ltc-range>`,
        update: element => { element.value = 70; }
    },
    router: {
        markup: `<ltc-router>
            <ltc-view value="overview">Project summary and status.</ltc-view>
            <ltc-view value="activity">Recent project changes.</ltc-view>
        </ltc-router>`,
        update: element => { element.value = 'activity'; }
    },
    select: {
        markup: `<ltc-select label="Project status" value="draft" clearable>
            <ltc-option value="draft">Draft</ltc-option>
            <ltc-option value="review">In review</ltc-option>
            <ltc-option value="published">Published</ltc-option>
        </ltc-select>`,
        update: element => { element.value = 'review'; }
    },
    shadow: {
        markup: `<ltc-shadow>
            <template><ltc-button>Details</ltc-button></template>
        </ltc-shadow>`
    },
    skeleton: {
        markup: '<ltc-skeleton style="width: 12rem;"></ltc-skeleton>',
        update: element => { element.effect = 'pulse'; }
    },
    'split-panel': {
        markup: `<ltc-split-panel position="40">
            <section data-slot="start">Project files</section>
            <section data-slot="end">File preview</section>
        </ltc-split-panel>`,
        update: element => { element.position = 60; }
    },
    switch: {
        markup: `<ltc-checkbox variant="switch">
            Email notifications
            <span data-slot="help-text">Receive account activity updates</span>
        </ltc-checkbox>`,
        update: element => { element.checked = true; }
    },
    tab: {
        markup: '<ltc-tab value="activity">Activity</ltc-tab>',
        update: element => { element.disabled = true; }
    },
    'tab-panel': {
        markup: '<ltc-view value="activity">Recent project changes.</ltc-view>',
        update: element => { element.active = true; }
    },
    tabs: {
        markup: `<div ltc-scope>
            <ltc-tabs publish="project">
                <ltc-tab value="overview">Overview</ltc-tab>
                <ltc-tab value="activity">Activity</ltc-tab>
            </ltc-tabs>
            <ltc-router subscribe="project">
                <ltc-view value="overview">Project summary and status.</ltc-view>
                <ltc-view value="activity">Recent project changes.</ltc-view>
            </ltc-router>
        </div>`,
        update: element => { element.querySelector('ltc-tabs').placement = 'start'; }
    },
    tag: {
        markup: '<ltc-tag color="primary" removable>Design system</ltc-tag>',
        update: element => { element.size = 'large'; }
    },
    textarea: {
        markup: `<ltc-textarea label="Project notes" name="notes" rows="3"
            value="Initial project requirements."></ltc-textarea>`,
        update: element => { element.value = 'Requirements reviewed and approved.'; }
    },
    tooltip: {
        markup: `<ltc-tooltip content="View project details" placement="top">
            <ltc-button>Details</ltc-button>
        </ltc-tooltip>`,
        update: element => { element.content = 'View complete project details'; }
    },
    tree: {
        markup: `<ltc-tree selection-mode="single">
            <ltc-tree-item expanded>Documents
                <ltc-tree-item>Proposal.pdf</ltc-tree-item>
                <ltc-tree-item>Timeline.xlsx</ltc-tree-item>
            </ltc-tree-item>
            <ltc-tree-item>Images</ltc-tree-item>
        </ltc-tree>`,
        ready: treeReady,
        update: tree => tree.querySelector('ltc-tree-item').select(),
    },
    'tree-item': {
        markup: `<ltc-tree-item expanded>Documents
            <ltc-tree-item>Proposal.pdf</ltc-tree-item>
            <ltc-tree-item>Timeline.xlsx</ltc-tree-item>
        </ltc-tree-item>`,
        ready: treeReady,
        update: item => item.select(),
    },
    view: {
        markup: `<ltc-view value="activity">
            <template><p>Recent project changes.</p></template>
        </ltc-view>`,
        update: element => { element.active = true; }
    },
    'visually-hidden': {
        markup: '<ltc-visually-hidden>Opens in a new window</ltc-visually-hidden>'
    }
};
