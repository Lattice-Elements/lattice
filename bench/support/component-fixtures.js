import './register-components.js';
import { treeReady } from './tree-fixtures.js';
import { renderFinished } from '@ui5/webcomponents-base/dist/Render.js';

function nextEvent(element, type) {
    return new Promise(resolve => { element.addEventListener(type, resolve, { once: true }); });
}

async function shoelaceReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
}

async function litReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
}

function litUpdate(property, value) {
    return {
        update: element => { element[property] = value; },
        updateReady: element => element.updateComplete
    };
}

function ui5Update(property, value) {
    return {
        update: element => { element[property] = value; },
        updateAllReady: renderFinished
    };
}

const ui5Ready = renderFinished;

function spectrumHost() {
    const host = document.createElement('sp-theme');
    host.setAttribute('system', 'spectrum');
    host.setAttribute('color', 'light');
    host.setAttribute('scale', 'medium');
    return host;
}

function ui5MenuHost() {
    const host = document.createElement('div');
    const opener = document.createElement('button');
    opener.id = 'benchmark-ui5-menu-opener';
    opener.textContent = 'Editing actions';
    host.append(opener);
    return host;
}

function shoelaceUpdate(property, value) {
    return {
        update: element => { element[property] = value; },
        updateReady: element => element.updateComplete
    };
}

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

function provisionNestedMenu(element) {
    document.adoptNode(element);
    customElements.upgrade(element);
    element.querySelector('ltc-menu').provision(NESTED_MENU_PROVISION);
}

export const fixtures = {
    tree: {
        lattice: {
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
    },
    'tree-item': {
        lattice: {
            markup: `<ltc-tree-item expanded>Documents
                <ltc-tree-item>Proposal.pdf</ltc-tree-item>
                <ltc-tree-item>Timeline.xlsx</ltc-tree-item>
            </ltc-tree-item>`,
            ready: treeReady,
            update: item => item.select(),
        },
    },
    alert: {
        lattice: {
            markup: `<ltc-alert open variant="primary">
                <strong>Changes saved</strong>
                Your project is up to date.
            </ltc-alert>`,
            update: element => { element.color = 'success'; }
        }
    },
    badge: {
        lattice: {
            markup: `<ltc-badge>Badge</ltc-badge>`,
            update: element => { element.pill = true; }
        },
        shoelace: {
            markup: `<sl-badge>Badge</sl-badge>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('pill', true)
        },
    },
    button: {
        lattice: {
            markup: `<ltc-button color="primary" variant="solid">
                <span data-slot="prefix">+</span>
                Save
                <span data-slot="suffix">Ctrl+S</span>
            </ltc-button>`,
            update: element => { element.disabled = true; }
        },
        shoelace: {
            markup: `<sl-button variant="primary">
                <span slot="prefix">+</span>
                Save
                <span slot="suffix">Ctrl+S</span>
            </sl-button>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('disabled', true)
        },
        'web-awesome': {
            markup: `<wa-button variant="brand" appearance="filled">
                <span slot="start">+</span>
                Save
                <span slot="end">Ctrl+S</span>
            </wa-button>`,
            ready: litReady,
            ...litUpdate('disabled', true)
        },
        lion: {
            markup: '<lion-button>Save</lion-button>',
            ready: litReady,
            ...litUpdate('disabled', true)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-button design="Emphasized">Save</ui5-button>',
            readyAll: ui5Ready,
            ...ui5Update('disabled', true)
        },
        spectrum: {
            markup: '<sp-button variant="accent">Save</sp-button>',
            createHost: spectrumHost,
            ready: litReady,
            hostReady: host => host.updateComplete,
            ...litUpdate('disabled', true)
        }
    },
    'button-group': {
        lattice: {
            markup: `<ltc-button-group label="Text alignment">
                <ltc-button>Left</ltc-button>
                <ltc-button>Center</ltc-button>
                <ltc-button>Right</ltc-button>
            </ltc-button-group>`,
            update: element => { element.label = 'Paragraph alignment'; }
        },
        shoelace: {
            markup: `<sl-button-group label="Text alignment">
                <sl-button>Left</sl-button>
                <sl-button>Center</sl-button>
                <sl-button>Right</sl-button>
            </sl-button-group>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('label', 'Paragraph alignment')
        },
        'web-awesome': {
            markup: `<wa-button-group label="Text alignment">
                <wa-button>Left</wa-button>
                <wa-button>Center</wa-button>
                <wa-button>Right</wa-button>
            </wa-button-group>`,
            ready: litReady,
            ...litUpdate('label', 'Paragraph alignment')
        },
        ui5: {
            iterations: 1,
            markup: `<ui5-segmented-button accessible-name="Text alignment">
                <ui5-segmented-button-item>Left</ui5-segmented-button-item>
                <ui5-segmented-button-item>Center</ui5-segmented-button-item>
                <ui5-segmented-button-item>Right</ui5-segmented-button-item>
            </ui5-segmented-button>`,
            readyAll: ui5Ready,
            ...ui5Update('accessibleName', 'Paragraph alignment')
        }
    },
    card: {
        lattice: {
            markup: `<ltc-card>
                <div data-slot="media">Preview</div>
                <strong data-slot="header">Project</strong>
                <p>Project summary and status.</p>
                <small data-slot="footer">Updated today</small>
            </ltc-card>`
        },
        shoelace: {
            markup: `<sl-card>
                <div slot="image">Preview</div>
                <strong slot="header">Project</strong>
                <p>Project summary and status.</p>
                <small slot="footer">Updated today</small>
            </sl-card>`,
            ready: shoelaceReady
        },
        'web-awesome': {
            markup: `<wa-card>
                <div slot="media">Preview</div>
                <strong slot="header">Project</strong>
                <p>Project summary and status.</p>
                <small slot="footer">Updated today</small>
            </wa-card>`,
            ready: litReady
        },
        ui5: {
            iterations: 1,
            markup: `<ui5-card>
                <ui5-card-header slot="header" title-text="Project" subtitle-text="Project summary and status."></ui5-card-header>
                <p>Project summary and status.</p>
            </ui5-card>`,
            readyAll: ui5Ready
        },
        spectrum: {
            markup: `<sp-card heading="Project" subheading="Project summary and status.">
                <div slot="preview">Preview</div>
                <small slot="footer">Updated today</small>
            </sp-card>`,
            createHost: spectrumHost,
            hostReady: host => host.updateComplete,
            ready: litReady
        }
    },
    checkbox: {
        lattice: {
            markup: `<ltc-checkbox name="notifications" value="enabled" required>
                Enable notifications
                <span data-slot="help-text">You can change this later</span>
            </ltc-checkbox>`,
            update: element => { element.checked = true; }
        },
        shoelace: {
            markup: `<sl-checkbox name="notifications" value="enabled" required>
                Enable notifications
                <span slot="help-text">You can change this later</span>
            </sl-checkbox>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('checked', true)
        },
        'web-awesome': {
            markup: `<wa-checkbox name="notifications" value="enabled" required>
                Enable notifications
                <span slot="hint">You can change this later</span>
            </wa-checkbox>`,
            ready: litReady,
            ...litUpdate('checked', true)
        },
        lion: {
            markup: '<lion-checkbox name="notifications" value="enabled">Enable notifications</lion-checkbox>',
            ready: litReady,
            ...litUpdate('checked', true)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-checkbox name="notifications" text="Enable notifications" required></ui5-checkbox>',
            readyAll: ui5Ready,
            ...ui5Update('checked', true)
        },
        spectrum: {
            markup: '<sp-checkbox name="notifications" value="enabled" required>Enable notifications</sp-checkbox>',
            createHost: spectrumHost,
            ready: litReady,
            hostReady: host => host.updateComplete,
            ...litUpdate('checked', true)
        }
    },
    details: {
        lattice: {
            markup: `<ltc-details open>
                <span data-slot="summary">More information</span>
                <p>Supplementary content.</p>
            </ltc-details>`,
            update: element => { element.disabled = true; }
        },
        shoelace: {
            markup: `<sl-details open>
                <span slot="summary">More information</span>
                <p>Supplementary content.</p>
            </sl-details>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('disabled', true)
        },
        'web-awesome': {
            markup: `<wa-details open>
                <span slot="summary">More information</span>
                <p>Supplementary content.</p>
            </wa-details>`,
            ready: litReady,
            ...litUpdate('disabled', true)
        },
        lion: {
            markup: `<lion-collapsible opened>
                <button slot="invoker">More information</button>
                <p slot="content">Supplementary content.</p>
            </lion-collapsible>`,
            ready: litReady,
            ...litUpdate('opened', false)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-panel header-text="More information"><p>Supplementary content.</p></ui5-panel>',
            readyAll: ui5Ready,
            ...ui5Update('collapsed', true)
        },
        spectrum: {
            markup: `<sp-accordion>
                <sp-accordion-item open label="More information"><p>Supplementary content.</p></sp-accordion-item>
            </sp-accordion>`,
            createHost: spectrumHost,
            hostReady: host => host.updateComplete,
            ready: litReady,
            update: element => { element.querySelector('sp-accordion-item').disabled = true; },
            updateReady: element => element.querySelector('sp-accordion-item').updateComplete
        }
    },
    dialog: {
        lattice: {
            markup: `<ltc-dialog label="Edit profile">
                <p>Update your account details.</p>
                <ltc-button data-slot="footer" color="primary">Save changes</ltc-button>
            </ltc-dialog>`,
            update: element => { element.label = 'Edit account profile'; }
        }
    },
    divider: {
        lattice: {
            markup: '<ltc-divider></ltc-divider>',
            update: element => { element.vertical = true; }
        },
        shoelace: {
            markup: '<sl-divider></sl-divider>',
            ready: shoelaceReady,
            ...shoelaceUpdate('vertical', true)
        },
        'web-awesome': {
            markup: '<wa-divider></wa-divider>',
            ready: litReady,
            ...litUpdate('orientation', 'vertical')
        },
        spectrum: {
            markup: '<sp-divider></sp-divider>',
            createHost: spectrumHost,
            ready: litReady,
            hostReady: host => host.updateComplete,
            ...litUpdate('vertical', true)
        }
    },
    icon: {
        lattice: {
            markup: '<ltc-icon library="core" name="check"></ltc-icon>',
            beforeConnect: element => nextEvent(element, 'ltc-load'),
            async update(element) {
                const loaded = nextEvent(element, 'ltc-load');
                element.name = 'circle';
                await loaded;
            }
        },
        shoelace: {
            markup: '<sl-icon library="benchmark" name="check"></sl-icon>',
            beforeConnect: element => nextEvent(element, 'sl-load'),
            async update(element) {
                const loaded = nextEvent(element, 'sl-load');
                element.name = 'circle';
                await loaded;
                await element.updateComplete;
            }
        },
        'web-awesome': {
            markup: '<wa-icon library="benchmark" name="check"></wa-icon>',
            beforeConnect: element => nextEvent(element, 'wa-load'),
            async update(element) {
                const loaded = nextEvent(element, 'wa-load');
                element.name = 'circle';
                await loaded;
                await element.updateComplete;
            }
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-icon name="accept"></ui5-icon>',
            readyAll: ui5Ready,
            ...ui5Update('name', 'circle-task')
        },
        spectrum: {
            markup: `<sp-icon label="Check"><svg viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor"></path></svg></sp-icon>`,
            createHost: spectrumHost,
            ready: litReady,
            hostReady: host => host.updateComplete,
            ...litUpdate('label', 'Circle')
        }
    },
    input: {
        lattice: {
            markup: `<ltc-input type="email" name="email" placeholder="name@example.com" value="first@example.com" required>
                Email address
                <span data-slot="prefix">@</span>
                <span data-slot="suffix">Required</span>
                <span data-slot="help-text">Used for account notices</span>
            </ltc-input>`,
            update: element => { element.value = 'next@example.com'; }
        },
        shoelace: {
            markup: `<sl-input type="email" name="email" placeholder="name@example.com" value="first@example.com" required>
                <span slot="label">Email address</span>
                <span slot="prefix">@</span>
                <span slot="suffix">Required</span>
                <span slot="help-text">Used for account notices</span>
            </sl-input>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('value', 'next@example.com')
        },
        'web-awesome': {
            markup: `<wa-input type="email" name="email" placeholder="name@example.com" value="first@example.com" required>
                <span slot="label">Email address</span>
                <span slot="start">@</span>
                <span slot="end">Required</span>
                <span slot="hint">Used for account notices</span>
            </wa-input>`,
            ready: litReady,
            ...litUpdate('value', 'next@example.com')
        },
        lion: {
            markup: '<lion-input name="email"><label slot="label">Email address</label></lion-input>',
            ready: litReady,
            ...litUpdate('modelValue', 'next@example.com')
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-input type="Email" name="email" placeholder="name@example.com" value="first@example.com" required></ui5-input>',
            readyAll: ui5Ready,
            ...ui5Update('value', 'next@example.com')
        },
        spectrum: {
            markup: '<sp-textfield type="email" name="email" placeholder="name@example.com" value="first@example.com" required></sp-textfield>',
            createHost: spectrumHost,
            ready: litReady,
            hostReady: host => host.updateComplete,
            ...litUpdate('value', 'next@example.com')
        }
    },
    menu: {
        lattice: {
            markup: `<ltc-menu>
                <ltc-menu-item value="cut">Cut</ltc-menu-item>
                <ltc-menu-item value="copy">Copy</ltc-menu-item>
                <ltc-menu-item type="checkbox" value="wrap" checked>Wrap text</ltc-menu-item>
            </ltc-menu>`
        },
        shoelace: {
            markup: `<sl-menu>
                <sl-menu-item value="cut">Cut</sl-menu-item>
                <sl-menu-item value="copy">Copy</sl-menu-item>
                <sl-menu-item type="checkbox" value="wrap" checked>Wrap text</sl-menu-item>
            </sl-menu>`,
            ready: shoelaceReady
        },
        'web-awesome': {
            markup: `<wa-dropdown>
                <button slot="trigger">Editing actions</button>
                <wa-dropdown-item value="cut">Cut</wa-dropdown-item>
                <wa-dropdown-item value="copy">Copy</wa-dropdown-item>
                <wa-dropdown-item type="checkbox" value="wrap" checked>Wrap text</wa-dropdown-item>
            </wa-dropdown>`,
            ready: litReady
        },
        ui5: {
            variant: 'popup-open',
            throughput: false,
            capacity: false,
            capacityReason: 'simultaneously open anchored popup menus are not comparable with inline menu capacity',
            markup: `<ui5-menu opener="benchmark-ui5-menu-opener" open>
                <ui5-menu-item-group check-mode="Multiple">
                    <ui5-menu-item text="Cut"></ui5-menu-item>
                    <ui5-menu-item text="Copy"></ui5-menu-item>
                    <ui5-menu-item text="Wrap text" checked></ui5-menu-item>
                </ui5-menu-item-group>
            </ui5-menu>`,
            createHost: ui5MenuHost,
            beforeConnect: element => nextEvent(element, 'open'),
            readyAll: ui5Ready
        },
        spectrum: {
            markup: `<sp-menu label="Editing actions" selects="multiple">
                <sp-menu-item value="cut">Cut</sp-menu-item>
                <sp-menu-item value="copy">Copy</sp-menu-item>
                <sp-menu-item value="wrap" selected>Wrap text</sp-menu-item>
            </sp-menu>`,
            createHost: spectrumHost,
            hostReady: host => host.updateComplete,
            ready: litReady
        }
    },
    'menu-item': {
        lattice: {
            markup: `<ltc-menu-item type="checkbox" value="notifications">
                <span data-slot="prefix">N</span>
                Notifications
                <span data-slot="suffix">On</span>
            </ltc-menu-item>`,
            update: element => { element.checked = true; }
        },
        shoelace: {
            markup: `<sl-menu-item type="checkbox" value="notifications">
                <span slot="prefix">N</span>
                Notifications
                <span slot="suffix">On</span>
            </sl-menu-item>`,
            ready: shoelaceReady,
            ...shoelaceUpdate('checked', true)
        },
        'web-awesome': {
            markup: `<wa-dropdown-item type="checkbox" value="notifications">
                <span slot="icon">N</span>
                Notifications
                <span slot="details">On</span>
            </wa-dropdown-item>`,
            ready: litReady,
            ...litUpdate('checked', true)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-menu-item text="Notifications" additional-text="On"></ui5-menu-item>',
            readyAll: ui5Ready,
            ...ui5Update('disabled', true)
        },
        spectrum: {
            markup: '<sp-menu-item value="notifications">Notifications</sp-menu-item>',
            createHost: spectrumHost,
            ready: litReady,
            hostReady: host => host.updateComplete,
            ...litUpdate('selected', true)
        }
    },
    popup: {
        lattice: {
            markup: `<ltc-popup placement="top" distance="8" arrow>
                <ltc-button data-slot="anchor">Project details</ltc-button>
                <div role="dialog">Updated today by the design team.</div>
            </ltc-popup>`,
            update: element => { element.placement = 'bottom'; }
        }
    },
    drawer: {
        lattice: {
            markup: `<ltc-drawer label="Project navigation">
                <nav><a href="#overview">Overview</a> <a href="#activity">Activity</a></nav>
                <ltc-button data-slot="footer">Close</ltc-button>
            </ltc-drawer>`,
            update: element => { element.placement = 'start'; }
        }
    },
    dropdown: {
        lattice: {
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
        'web-awesome': {
            variant: 'customized',
            markup: `<wa-dropdown size="small" placement="bottom-end" distance="8" skidding="4">
                <wa-button slot="trigger" variant="brand" appearance="filled" with-caret>Edit</wa-button>
                <wa-dropdown-item value="cut">
                    <wa-icon slot="icon" library="benchmark" name="check"></wa-icon>
                    Cut
                    <span slot="details">Ctrl+X</span>
                </wa-dropdown-item>
                <wa-dropdown-item type="checkbox" value="autosave" checked>Autosave</wa-dropdown-item>
                <wa-dropdown-item disabled value="paste">Paste</wa-dropdown-item>
                <wa-divider></wa-divider>
                <wa-dropdown-item value="export">
                    Export
                    <wa-dropdown-item slot="submenu" value="pdf">PDF</wa-dropdown-item>
                    <wa-dropdown-item slot="submenu" value="image">Image</wa-dropdown-item>
                </wa-dropdown-item>
                <wa-dropdown-item variant="danger" value="delete">Delete</wa-dropdown-item>
            </wa-dropdown>`,
            ready: litReady,
            update: element => {
                element.size = 'large';
                element.querySelector('[value="autosave"]').checked = false;
            },
            async updateReady(element) {
                await element.updateComplete;
                await litReady(element);
            }
        }
    },
    'nested-menu': {
        lattice: {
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
        }
    },
    'nested-menu-provisioned': {
        lattice: {
            markup: `<ltc-dropdown placement="bottom-start">
                <ltc-button data-slot="trigger" caret>Frame / Gold</ltc-button>
                <ltc-menu></ltc-menu>
            </ltc-dropdown>`,
            beforeConnect: provisionNestedMenu,
            update: element => { element.placement = 'bottom-end'; }
        }
    },
    option: {
        lattice: {
            markup: `<ltc-option value="priority">
                <span data-slot="prefix">!</span>
                High priority
                <span data-slot="suffix">P1</span>
            </ltc-option>`,
            update: element => { element.disabled = true; }
        }
    },
    range: {
        lattice: {
            markup: `<ltc-range label="Volume" min="0" max="100" value="35">
                <span data-slot="help-text">Output level</span>
            </ltc-range>`,
            update: element => { element.value = 70; }
        }
    },
    select: {
        lattice: {
            markup: `<ltc-select label="Project status" value="draft" clearable>
                <ltc-option value="draft">Draft</ltc-option>
                <ltc-option value="review">In review</ltc-option>
                <ltc-option value="published">Published</ltc-option>
            </ltc-select>`,
            update: element => { element.value = 'review'; }
        }
    },
    'multi-select': {
        lattice: {
            markup: `<ltc-select label="Review states" value="draft" multiple clearable>
                <ltc-option value="draft">Draft</ltc-option>
                <ltc-option value="review">In review</ltc-option>
                <ltc-option value="approved">Approved</ltc-option>
            </ltc-select>`,
            update: element => { element.value = ['review', 'approved']; }
        }
    },
    progress: {
        lattice: {
            markup: '<ltc-progress-bar value="35" label="Project completion"></ltc-progress-bar>',
            update: element => { element.value = 72; }
        }
    },
    radio: {
        lattice: {
            markup: '<ltc-radio value="daily">Daily summary</ltc-radio>',
            update: element => { element.disabled = true; }
        }
    },
    'radio-button': {
        lattice: {
            markup: '<ltc-radio variant="button" value="grid">Grid view</ltc-radio>',
            update: element => { element.pill = true; }
        }
    },
    'radio-group': {
        lattice: {
            markup: `<ltc-radio-group label="Notification frequency" name="frequency" value="daily">
                <ltc-radio value="daily">Daily</ltc-radio>
                <ltc-radio value="weekly">Weekly</ltc-radio>
                <ltc-radio value="never">Never</ltc-radio>
            </ltc-radio-group>`,
            update: element => { element.value = 'weekly'; }
        }
    },
    'split-panel': {
        lattice: {
            markup: `<ltc-split-panel position="40">
                <section data-slot="start">Project files</section>
                <section data-slot="end">File preview</section>
            </ltc-split-panel>`,
            update: element => { element.position = 60; }
        }
    },
    switch: {
        lattice: {
            markup: `<ltc-checkbox variant="switch">
                Email notifications
                <span data-slot="help-text">Receive account activity updates</span>
            </ltc-checkbox>`,
            update: element => { element.checked = true; }
        }
    },
    tab: {
        lattice: {
            markup: '<ltc-tab value="activity">Activity</ltc-tab>',
            update: element => { element.disabled = true; }
        }
    },
    'tab-group': {
        lattice: {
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
        }
    },
    'tab-panel': {
        lattice: {
            markup: '<ltc-view value="activity">Recent project changes.</ltc-view>',
            update: element => { element.active = true; }
        }
    },
    tag: {
        lattice: {
            markup: '<ltc-tag color="primary" removable>Design system</ltc-tag>',
            update: element => { element.size = 'large'; }
        }
    },
    textarea: {
        lattice: {
            markup: `<ltc-textarea label="Project notes" name="notes" rows="3"
                value="Initial project requirements."></ltc-textarea>`,
            update: element => { element.value = 'Requirements reviewed and approved.'; }
        }
    },
    tooltip: {
        lattice: {
            markup: `<ltc-tooltip content="View project details" placement="top">
                <ltc-button>Details</ltc-button>
            </ltc-tooltip>`,
            update: element => { element.content = 'View complete project details'; }
        }
    },
    'visually-hidden': {
        lattice: {
            markup: '<ltc-visually-hidden>Opens in a new window</ltc-visually-hidden>'
        }
    }
};
