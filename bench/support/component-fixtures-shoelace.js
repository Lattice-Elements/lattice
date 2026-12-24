import { fixtures as centralFixtures } from './component-fixtures.js';

import '@shoelace-style/shoelace/dist/components/alert/alert.js';
import '@shoelace-style/shoelace/dist/components/dialog/dialog.js';
import '@shoelace-style/shoelace/dist/components/drawer/drawer.js';
import '@shoelace-style/shoelace/dist/components/dropdown/dropdown.js';
import '@shoelace-style/shoelace/dist/components/option/option.js';
import '@shoelace-style/shoelace/dist/components/popup/popup.js';
import '@shoelace-style/shoelace/dist/components/progress-bar/progress-bar.js';
import '@shoelace-style/shoelace/dist/components/radio/radio.js';
import '@shoelace-style/shoelace/dist/components/radio-button/radio-button.js';
import '@shoelace-style/shoelace/dist/components/radio-group/radio-group.js';
import '@shoelace-style/shoelace/dist/components/range/range.js';
import '@shoelace-style/shoelace/dist/components/select/select.js';
import '@shoelace-style/shoelace/dist/components/split-panel/split-panel.js';
import '@shoelace-style/shoelace/dist/components/switch/switch.js';
import '@shoelace-style/shoelace/dist/components/tab/tab.js';
import '@shoelace-style/shoelace/dist/components/tab-group/tab-group.js';
import '@shoelace-style/shoelace/dist/components/tab-panel/tab-panel.js';
import '@shoelace-style/shoelace/dist/components/tag/tag.js';
import '@shoelace-style/shoelace/dist/components/textarea/textarea.js';
import '@shoelace-style/shoelace/dist/components/tooltip/tooltip.js';
import '@shoelace-style/shoelace/dist/components/tree/tree.js';
import '@shoelace-style/shoelace/dist/components/tree-item/tree-item.js';
import '@shoelace-style/shoelace/dist/components/visually-hidden/visually-hidden.js';

async function shoelaceReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
}

function shoelaceUpdate(property, value) {
    return {
        update: element => { element[property] = value; },
        updateReady: shoelaceReady
    };
}

export const fixtures = {
    alert: {
        markup: `<sl-alert open variant="primary">
            <strong>Changes saved</strong>
            Your project is up to date.
        </sl-alert>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('variant', 'success')
    },
    dialog: {
        markup: `<sl-dialog label="Edit profile">
            <p>Update your account details.</p>
            <sl-button slot="footer" variant="primary">Save changes</sl-button>
        </sl-dialog>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('label', 'Edit account profile')
    },
    drawer: {
        markup: `<sl-drawer label="Project navigation">
            <nav><a href="#overview">Overview</a> <a href="#activity">Activity</a></nav>
            <sl-button slot="footer">Close</sl-button>
        </sl-drawer>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('placement', 'start')
    },
    dropdown: {
        markup: `<sl-dropdown placement="bottom-start">
            <sl-button slot="trigger" caret>Edit</sl-button>
            <sl-menu>
                <sl-menu-item value="cut">Cut</sl-menu-item>
                <sl-menu-item value="copy">Copy</sl-menu-item>
                <sl-menu-item type="checkbox" value="autosave" checked>Autosave</sl-menu-item>
            </sl-menu>
        </sl-dropdown>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('placement', 'bottom-end')
    },
    'multi-select': {
        markup: `<sl-select label="Review states" value="draft" multiple clearable>
            <sl-option value="draft">Draft</sl-option>
            <sl-option value="review">In review</sl-option>
            <sl-option value="approved">Approved</sl-option>
        </sl-select>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('value', ['review', 'approved'])
    },
    'nested-menu': {
        markup: `<sl-dropdown placement="bottom-start">
            <sl-button slot="trigger" caret>Frame / Gold</sl-button>
            <sl-menu>
                <sl-menu-item>
                    Frame
                    <sl-menu slot="submenu">
                        <sl-menu-item type="checkbox" value="gold" checked>Gold</sl-menu-item>
                        <sl-menu-item type="checkbox" value="silver">Silver</sl-menu-item>
                        <sl-menu-item type="checkbox" value="bronze">Bronze</sl-menu-item>
                        <sl-menu-item type="checkbox" value="iron">Iron</sl-menu-item>
                    </sl-menu>
                </sl-menu-item>
                <sl-menu-item>
                    Border
                    <sl-menu slot="submenu">
                        <sl-menu-item type="checkbox" value="thin">Thin</sl-menu-item>
                        <sl-menu-item type="checkbox" value="thick">Thick</sl-menu-item>
                        <sl-menu-item type="checkbox" value="ornate" checked>Ornate</sl-menu-item>
                        <sl-menu-item type="checkbox" value="none">None</sl-menu-item>
                    </sl-menu>
                </sl-menu-item>
                <sl-menu-item>
                    Background
                    <sl-menu slot="submenu">
                        <sl-menu-item type="checkbox" value="parchment">Parchment</sl-menu-item>
                        <sl-menu-item type="checkbox" value="stone" checked>Stone</sl-menu-item>
                        <sl-menu-item type="checkbox" value="wood">Wood</sl-menu-item>
                        <sl-menu-item type="checkbox" value="plain">Plain</sl-menu-item>
                    </sl-menu>
                </sl-menu-item>
            </sl-menu>
        </sl-dropdown>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('placement', 'bottom-end')
    },
    option: {
        markup: `<sl-option value="priority">
            <span slot="prefix">!</span>
            High priority
            <span slot="suffix">P1</span>
        </sl-option>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('disabled', true)
    },
    popup: {
        markup: `<sl-popup placement="top" distance="8" arrow>
            <sl-button slot="anchor">Project details</sl-button>
            <div role="dialog">Updated today by the design team.</div>
        </sl-popup>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('placement', 'bottom')
    },
    progress: {
        markup: '<sl-progress-bar value="35" label="Project completion"></sl-progress-bar>',
        ready: shoelaceReady,
        ...shoelaceUpdate('value', 72)
    },
    radio: {
        markup: '<sl-radio value="daily">Daily summary</sl-radio>',
        ready: shoelaceReady,
        ...shoelaceUpdate('disabled', true)
    },
    'radio-button': {
        markup: '<sl-radio-button value="grid">Grid view</sl-radio-button>',
        ready: shoelaceReady,
        ...shoelaceUpdate('pill', true)
    },
    'radio-group': {
        markup: `<sl-radio-group label="Notification frequency" name="frequency" value="daily">
            <sl-radio value="daily">Daily</sl-radio>
            <sl-radio value="weekly">Weekly</sl-radio>
            <sl-radio value="never">Never</sl-radio>
        </sl-radio-group>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('value', 'weekly')
    },
    range: {
        markup: '<sl-range label="Volume" min="0" max="100" value="35" help-text="Output level"></sl-range>',
        ready: shoelaceReady,
        ...shoelaceUpdate('value', 70)
    },
    select: {
        markup: `<sl-select label="Project status" value="draft" clearable>
            <sl-option value="draft">Draft</sl-option>
            <sl-option value="review">In review</sl-option>
            <sl-option value="published">Published</sl-option>
        </sl-select>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('value', 'review')
    },
    'split-panel': {
        markup: `<sl-split-panel position="40">
            <section slot="start">Project files</section>
            <section slot="end">File preview</section>
        </sl-split-panel>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('position', 60)
    },
    switch: {
        markup: '<sl-switch help-text="Receive account activity updates">Email notifications</sl-switch>',
        ready: shoelaceReady,
        ...shoelaceUpdate('checked', true)
    },
    tab: {
        markup: '<sl-tab slot="nav" panel="activity">Activity</sl-tab>',
        ready: shoelaceReady,
        ...shoelaceUpdate('disabled', true)
    },
    'tab-group': {
        markup: `<sl-tab-group>
            <sl-tab slot="nav" panel="overview" active>Overview</sl-tab>
            <sl-tab slot="nav" panel="activity">Activity</sl-tab>
            <sl-tab-panel name="overview" active>Project summary and status.</sl-tab-panel>
            <sl-tab-panel name="activity">Recent project changes.</sl-tab-panel>
        </sl-tab-group>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('placement', 'start')
    },
    'tab-panel': {
        markup: '<sl-tab-panel name="activity">Recent project changes.</sl-tab-panel>',
        ready: shoelaceReady,
        ...shoelaceUpdate('active', true)
    },
    tag: {
        markup: '<sl-tag variant="primary" removable>Design system</sl-tag>',
        ready: shoelaceReady,
        ...shoelaceUpdate('size', 'large')
    },
    textarea: {
        markup: `<sl-textarea label="Project notes" name="notes" rows="3"
            value="Initial project requirements."></sl-textarea>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('value', 'Requirements reviewed and approved.')
    },
    tooltip: {
        markup: `<sl-tooltip content="View project details" placement="top">
            <sl-button>Details</sl-button>
        </sl-tooltip>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('content', 'View complete project details')
    },
    tree: {
        markup: `<sl-tree selection="single">
            <sl-tree-item expanded>
                Documents
                <sl-tree-item>Proposal.pdf</sl-tree-item>
                <sl-tree-item>Timeline.xlsx</sl-tree-item>
            </sl-tree-item>
            <sl-tree-item>Images</sl-tree-item>
        </sl-tree>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('selection', 'multiple')
    },
    'tree-item': {
        markup: `<sl-tree-item>
            Documents
            <sl-tree-item>Proposal.pdf</sl-tree-item>
            <sl-tree-item>Timeline.xlsx</sl-tree-item>
        </sl-tree-item>`,
        ready: shoelaceReady,
        ...shoelaceUpdate('selected', true)
    },
    'visually-hidden': {
        markup: '<sl-visually-hidden>Opens in a new window</sl-visually-hidden>',
        ready: shoelaceReady
    }
};

export function installShoelaceFixtures() {
    for (const [component, fixture] of Object.entries(fixtures)) {
        centralFixtures[component] ??= {};
        centralFixtures[component].shoelace = fixture;
    }
}
