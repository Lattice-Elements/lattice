import '@awesome.me/webawesome/dist/components/badge/badge.js';
import '@awesome.me/webawesome/dist/components/callout/callout.js';
import '@awesome.me/webawesome/dist/components/dialog/dialog.js';
import '@awesome.me/webawesome/dist/components/drawer/drawer.js';
import '@awesome.me/webawesome/dist/components/option/option.js';
import '@awesome.me/webawesome/dist/components/popup/popup.js';
import '@awesome.me/webawesome/dist/components/progress-bar/progress-bar.js';
import '@awesome.me/webawesome/dist/components/radio/radio.js';
import '@awesome.me/webawesome/dist/components/radio-group/radio-group.js';
import '@awesome.me/webawesome/dist/components/select/select.js';
import '@awesome.me/webawesome/dist/components/slider/slider.js';
import '@awesome.me/webawesome/dist/components/split-panel/split-panel.js';
import '@awesome.me/webawesome/dist/components/switch/switch.js';
import '@awesome.me/webawesome/dist/components/tab/tab.js';
import '@awesome.me/webawesome/dist/components/tab-group/tab-group.js';
import '@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js';
import '@awesome.me/webawesome/dist/components/tag/tag.js';
import '@awesome.me/webawesome/dist/components/textarea/textarea.js';
import '@awesome.me/webawesome/dist/components/tooltip/tooltip.js';
import '@awesome.me/webawesome/dist/components/tree/tree.js';
import '@awesome.me/webawesome/dist/components/tree-item/tree-item.js';

async function litReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
}

function fixture(markup, property, value) {
    return {
        markup,
        ready: litReady,
        update: element => { element[property] = value; },
        updateReady: litReady
    };
}

function tooltipHost() {
    const host = document.createElement('div');
    const target = document.createElement('button');
    target.id = 'benchmark-web-awesome-tooltip-target';
    target.textContent = 'Save';
    host.append(target);
    return host;
}

export const webAwesomeFixtures = {
    alert: fixture(
        `<wa-callout variant="brand" appearance="accent">
            <strong>Project saved.</strong> Your changes are now available.
        </wa-callout>`,
        'variant',
        'success'
    ),
    badge: fixture(
        '<wa-badge variant="brand" appearance="filled">Badge</wa-badge>',
        'pill',
        true
    ),
    dialog: fixture(
        `<wa-dialog label="Edit profile" with-footer>
            <p>Update the details for this account.</p>
            <wa-button slot="footer" variant="brand">Save</wa-button>
        </wa-dialog>`,
        'label',
        'Edit account profile'
    ),
    drawer: fixture(
        `<wa-drawer label="Filters" placement="end" with-footer>
            <p>Choose the filters to apply.</p>
            <wa-button slot="footer" variant="brand">Apply</wa-button>
        </wa-drawer>`,
        'placement',
        'start'
    ),
    'multi-select': {
        ...fixture(
            `<wa-select label="Notification channels" name="channels" multiple>
                <wa-option value="email">Email</wa-option>
                <wa-option value="sms">SMS</wa-option>
                <wa-option value="push">Push notification</wa-option>
            </wa-select>`,
            'value',
            ['email', 'push']
        ),
        beforeConnect: element => { element.value = ['email', 'sms']; }
    },
    option: fixture(
        `<wa-option value="project">
            <span slot="start">P</span>
            Project
            <span slot="end">Active</span>
        </wa-option>`,
        'disabled',
        true
    ),
    popup: fixture(
        `<wa-popup placement="bottom-start" distance="4" arrow>
            <button slot="anchor">Project actions</button>
            <div>Rename or archive this project.</div>
        </wa-popup>`,
        'placement',
        'top-start'
    ),
    progress: fixture(
        '<wa-progress-bar value="35" label="Upload progress">35%</wa-progress-bar>',
        'value',
        70
    ),
    radio: fixture(
        '<wa-radio value="email">Email notifications</wa-radio>',
        'disabled',
        true
    ),
    'radio-button': fixture(
        '<wa-radio appearance="button" value="week">Week</wa-radio>',
        'size',
        'large'
    ),
    'radio-group': fixture(
        `<wa-radio-group label="Notification frequency" name="frequency" value="daily">
            <wa-radio value="daily">Daily</wa-radio>
            <wa-radio value="weekly">Weekly</wa-radio>
            <wa-radio value="never">Never</wa-radio>
        </wa-radio-group>`,
        'value',
        'weekly'
    ),
    range: fixture(
        '<wa-slider label="Volume" name="volume" min="0" max="100" step="5" value="35"></wa-slider>',
        'value',
        70
    ),
    select: fixture(
        `<wa-select label="Project status" name="status" value="active">
            <wa-option value="draft">Draft</wa-option>
            <wa-option value="active">Active</wa-option>
            <wa-option value="archived">Archived</wa-option>
        </wa-select>`,
        'value',
        'archived'
    ),
    'split-panel': fixture(
        `<wa-split-panel position="35">
            <div slot="start">Navigation</div>
            <div slot="end">Document content</div>
        </wa-split-panel>`,
        'position',
        60
    ),
    switch: fixture(
        `<wa-switch name="notifications" value="enabled">
            Enable notifications
            <span slot="hint">Receive important account updates</span>
        </wa-switch>`,
        'checked',
        true
    ),
    tab: fixture(
        '<wa-tab panel="overview">Overview</wa-tab>',
        'active',
        true
    ),
    'tab-group': fixture(
        `<wa-tab-group active="overview">
            <wa-tab panel="overview">Overview</wa-tab>
            <wa-tab panel="activity">Activity</wa-tab>
            <wa-tab-panel name="overview">Project overview</wa-tab-panel>
            <wa-tab-panel name="activity">Recent project activity</wa-tab-panel>
        </wa-tab-group>`,
        'active',
        'activity'
    ),
    'tab-panel': fixture(
        '<wa-tab-panel name="overview" active>Project overview</wa-tab-panel>',
        'active',
        false
    ),
    tag: fixture(
        '<wa-tag variant="neutral" appearance="outlined" with-remove>Design</wa-tag>',
        'variant',
        'brand'
    ),
    textarea: fixture(
        `<wa-textarea label="Project notes" name="notes" rows="3"
            value="Initial project notes."></wa-textarea>`,
        'value',
        'Updated project notes for the next review.'
    ),
    tooltip: {
        ...fixture(
            '<wa-tooltip placement="top" for="benchmark-web-awesome-tooltip-target">Save changes</wa-tooltip>',
            'placement',
            'bottom'
        ),
        createHost: tooltipHost
    },
    tree: fixture(
        `<wa-tree selection="single">
            <wa-tree-item expanded>
                Documents
                <wa-tree-item>Reports</wa-tree-item>
                <wa-tree-item>Invoices</wa-tree-item>
            </wa-tree-item>
            <wa-tree-item>Images</wa-tree-item>
        </wa-tree>`,
        'selection',
        'multiple'
    ),
    'tree-item': fixture(
        `<wa-tree-item expanded>
            Documents
            <wa-tree-item>Reports</wa-tree-item>
            <wa-tree-item>Invoices</wa-tree-item>
        </wa-tree-item>`,
        'selected',
        true
    )
};
