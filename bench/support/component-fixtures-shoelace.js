import '@shoelace-style/shoelace/dist/components/alert/alert.js';
import '@shoelace-style/shoelace/dist/components/badge/badge.js';
import '@shoelace-style/shoelace/dist/components/button-group/button-group.js';
import '@shoelace-style/shoelace/dist/components/button/button.js';
import '@shoelace-style/shoelace/dist/components/card/card.js';
import '@shoelace-style/shoelace/dist/components/checkbox/checkbox.js';
import '@shoelace-style/shoelace/dist/components/details/details.js';
import '@shoelace-style/shoelace/dist/components/dialog/dialog.js';
import '@shoelace-style/shoelace/dist/components/divider/divider.js';
import '@shoelace-style/shoelace/dist/components/drawer/drawer.js';
import '@shoelace-style/shoelace/dist/components/dropdown/dropdown.js';
import '@shoelace-style/shoelace/dist/components/icon/icon.js';
import '@shoelace-style/shoelace/dist/components/input/input.js';
import '@shoelace-style/shoelace/dist/components/menu-item/menu-item.js';
import '@shoelace-style/shoelace/dist/components/menu/menu.js';
import '@shoelace-style/shoelace/dist/components/option/option.js';
import '@shoelace-style/shoelace/dist/components/popup/popup.js';
import '@shoelace-style/shoelace/dist/components/progress-bar/progress-bar.js';
import '@shoelace-style/shoelace/dist/components/radio-button/radio-button.js';
import '@shoelace-style/shoelace/dist/components/radio-group/radio-group.js';
import '@shoelace-style/shoelace/dist/components/radio/radio.js';
import '@shoelace-style/shoelace/dist/components/range/range.js';
import '@shoelace-style/shoelace/dist/components/select/select.js';
import '@shoelace-style/shoelace/dist/components/skeleton/skeleton.js';
import '@shoelace-style/shoelace/dist/components/split-panel/split-panel.js';
import '@shoelace-style/shoelace/dist/components/switch/switch.js';
import '@shoelace-style/shoelace/dist/components/tab-group/tab-group.js';
import '@shoelace-style/shoelace/dist/components/tab-panel/tab-panel.js';
import '@shoelace-style/shoelace/dist/components/tab/tab.js';
import '@shoelace-style/shoelace/dist/components/tag/tag.js';
import '@shoelace-style/shoelace/dist/components/textarea/textarea.js';
import '@shoelace-style/shoelace/dist/components/tooltip/tooltip.js';
import '@shoelace-style/shoelace/dist/components/tree-item/tree-item.js';
import '@shoelace-style/shoelace/dist/components/tree/tree.js';
import '@shoelace-style/shoelace/dist/components/visually-hidden/visually-hidden.js';

import { registerIconLibrary } from '@shoelace-style/shoelace/dist/utilities/icon-library.js';
import { benchmarkIconUrl } from './benchmark-icons.js';
import { litReady, litUpdate, nextEvent } from './fixture-helpers.js';

registerIconLibrary('benchmark', { resolver: benchmarkIconUrl });

function litTreeUpdate(property, value) {
    return {
        update: element => { element[property] = value; },
        updateReady: litReady
    };
}

export const fixtures = {
    alert: {
        markup: `<sl-alert open variant="primary">
            <strong>Changes saved</strong>
            Your project is up to date.
        </sl-alert>`,
        ready: litReady,
        ...litTreeUpdate('variant', 'success')
    },
    badge: {
        markup: `<sl-badge>Badge</sl-badge>`,
        ready: litReady,
        ...litUpdate('pill', true)
    },
    button: {
        markup: `<sl-button variant="primary">
            <span slot="prefix">+</span>
            Save
            <span slot="suffix">Ctrl+S</span>
        </sl-button>`,
        ready: litReady,
        ...litUpdate('disabled', true)
    },
    'button-group': {
        markup: `<sl-button-group label="Text alignment">
            <sl-button>Left</sl-button>
            <sl-button>Center</sl-button>
            <sl-button>Right</sl-button>
        </sl-button-group>`,
        ready: litReady,
        ...litUpdate('label', 'Paragraph alignment')
    },
    card: {
        markup: `<sl-card>
            <div slot="image">Preview</div>
            <strong slot="header">Project</strong>
            <p>Project summary and status.</p>
            <small slot="footer">Updated today</small>
        </sl-card>`,
        ready: litReady
    },
    checkbox: {
        markup: `<sl-checkbox name="notifications" value="enabled" required>
            Enable notifications
            <span slot="help-text">You can change this later</span>
        </sl-checkbox>`,
        ready: litReady,
        ...litUpdate('checked', true)
    },
    details: {
        markup: `<sl-details open>
            <span slot="summary">More information</span>
            <p>Supplementary content.</p>
        </sl-details>`,
        ready: litReady,
        ...litUpdate('disabled', true)
    },
    dialog: {
        markup: `<sl-dialog label="Edit profile">
            <p>Update your account details.</p>
            <sl-button slot="footer" variant="primary">Save changes</sl-button>
        </sl-dialog>`,
        ready: litReady,
        ...litTreeUpdate('label', 'Edit account profile')
    },
    divider: {
        markup: '<sl-divider></sl-divider>',
        ready: litReady,
        ...litUpdate('vertical', true)
    },
    drawer: {
        markup: `<sl-drawer label="Project navigation">
            <nav><a href="#overview">Overview</a> <a href="#activity">Activity</a></nav>
            <sl-button slot="footer">Close</sl-button>
        </sl-drawer>`,
        ready: litReady,
        ...litTreeUpdate('placement', 'start')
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
        ready: litReady,
        ...litTreeUpdate('placement', 'bottom-end')
    },
    icon: {
        markup: '<sl-icon library="benchmark" name="check"></sl-icon>',
        beforeConnect: element => nextEvent(element, 'sl-load'),
        async update(element) {
            const loaded = nextEvent(element, 'sl-load');
            element.name = 'circle';
            await loaded;
            await element.updateComplete;
        }
    },
    input: {
        markup: `<sl-input type="email" name="email" placeholder="name@example.com" value="first@example.com" required>
            <span slot="label">Email address</span>
            <span slot="prefix">@</span>
            <span slot="suffix">Required</span>
            <span slot="help-text">Used for account notices</span>
        </sl-input>`,
        ready: litReady,
        ...litUpdate('value', 'next@example.com')
    },
    menu: {
        markup: `<sl-menu>
            <sl-menu-item value="cut">Cut</sl-menu-item>
            <sl-menu-item value="copy">Copy</sl-menu-item>
            <sl-menu-item type="checkbox" value="wrap" checked>Wrap text</sl-menu-item>
        </sl-menu>`,
        ready: litReady
    },
    'menu-item': {
        markup: `<sl-menu-item type="checkbox" value="notifications">
            <span slot="prefix">N</span>
            Notifications
            <span slot="suffix">On</span>
        </sl-menu-item>`,
        ready: litReady,
        ...litUpdate('checked', true)
    },
    'multi-select': {
        markup: `<sl-select label="Review states" value="draft" multiple clearable>
            <sl-option value="draft">Draft</sl-option>
            <sl-option value="review">In review</sl-option>
            <sl-option value="approved">Approved</sl-option>
        </sl-select>`,
        ready: litReady,
        ...litTreeUpdate('value', ['review', 'approved'])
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
        ready: litReady,
        ...litTreeUpdate('placement', 'bottom-end')
    },
    option: {
        markup: `<sl-option value="priority">
            <span slot="prefix">!</span>
            High priority
            <span slot="suffix">P1</span>
        </sl-option>`,
        ready: litReady,
        ...litTreeUpdate('disabled', true)
    },
    popup: {
        markup: `<sl-popup placement="top" distance="8" arrow>
            <sl-button slot="anchor">Project details</sl-button>
            <div role="dialog">Updated today by the design team.</div>
        </sl-popup>`,
        ready: litReady,
        ...litTreeUpdate('placement', 'bottom')
    },
    'progress-bar': {
        markup: '<sl-progress-bar value="35" label="Project completion"></sl-progress-bar>',
        ready: litReady,
        ...litTreeUpdate('value', 72)
    },
    radio: {
        markup: '<sl-radio value="daily">Daily summary</sl-radio>',
        ready: litReady,
        ...litTreeUpdate('disabled', true)
    },
    'radio-button': {
        markup: '<sl-radio-button value="grid">Grid view</sl-radio-button>',
        ready: litReady,
        ...litTreeUpdate('pill', true)
    },
    'radio-group': {
        markup: `<sl-radio-group label="Notification frequency" name="frequency" value="daily">
            <sl-radio value="daily">Daily</sl-radio>
            <sl-radio value="weekly">Weekly</sl-radio>
            <sl-radio value="never">Never</sl-radio>
        </sl-radio-group>`,
        ready: litReady,
        ...litTreeUpdate('value', 'weekly')
    },
    range: {
        markup: '<sl-range label="Volume" min="0" max="100" value="35" help-text="Output level"></sl-range>',
        ready: litReady,
        ...litTreeUpdate('value', 70)
    },
    select: {
        markup: `<sl-select label="Project status" value="draft" clearable>
            <sl-option value="draft">Draft</sl-option>
            <sl-option value="review">In review</sl-option>
            <sl-option value="published">Published</sl-option>
        </sl-select>`,
        ready: litReady,
        ...litTreeUpdate('value', 'review')
    },
    skeleton: {
        markup: '<sl-skeleton style="width: 12rem;"></sl-skeleton>',
        ready: litReady,
        ...litUpdate('effect', 'pulse')
    },
    'split-panel': {
        markup: `<sl-split-panel position="40">
            <section slot="start">Project files</section>
            <section slot="end">File preview</section>
        </sl-split-panel>`,
        ready: litReady,
        ...litTreeUpdate('position', 60)
    },
    switch: {
        markup: '<sl-switch help-text="Receive account activity updates">Email notifications</sl-switch>',
        ready: litReady,
        ...litTreeUpdate('checked', true)
    },
    tab: {
        markup: '<sl-tab slot="nav" panel="activity">Activity</sl-tab>',
        ready: litReady,
        ...litTreeUpdate('disabled', true)
    },
    'tab-panel': {
        markup: '<sl-tab-panel name="activity">Recent project changes.</sl-tab-panel>',
        ready: litReady,
        ...litTreeUpdate('active', true)
    },
    tabs: {
        markup: `<sl-tab-group>
            <sl-tab slot="nav" panel="overview" active>Overview</sl-tab>
            <sl-tab slot="nav" panel="activity">Activity</sl-tab>
            <sl-tab-panel name="overview" active>Project summary and status.</sl-tab-panel>
            <sl-tab-panel name="activity">Recent project changes.</sl-tab-panel>
        </sl-tab-group>`,
        ready: litReady,
        ...litTreeUpdate('placement', 'start')
    },
    tag: {
        markup: '<sl-tag variant="primary" removable>Design system</sl-tag>',
        ready: litReady,
        ...litTreeUpdate('size', 'large')
    },
    textarea: {
        markup: `<sl-textarea label="Project notes" name="notes" rows="3"
            value="Initial project requirements."></sl-textarea>`,
        ready: litReady,
        ...litTreeUpdate('value', 'Requirements reviewed and approved.')
    },
    tooltip: {
        markup: `<sl-tooltip content="View project details" placement="top">
            <sl-button>Details</sl-button>
        </sl-tooltip>`,
        ready: litReady,
        ...litTreeUpdate('content', 'View complete project details')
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
        ready: litReady,
        ...litTreeUpdate('selection', 'multiple')
    },
    'tree-item': {
        markup: `<sl-tree-item>
            Documents
            <sl-tree-item>Proposal.pdf</sl-tree-item>
            <sl-tree-item>Timeline.xlsx</sl-tree-item>
        </sl-tree-item>`,
        ready: litReady,
        ...litTreeUpdate('selected', true)
    },
    'visually-hidden': {
        markup: '<sl-visually-hidden>Opens in a new window</sl-visually-hidden>',
        ready: litReady
    }
};
