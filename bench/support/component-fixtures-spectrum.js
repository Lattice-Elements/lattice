import '@spectrum-web-components/badge/sp-badge.js';
import '@spectrum-web-components/button-group/sp-button-group.js';
import '@spectrum-web-components/button/sp-button.js';
import '@spectrum-web-components/dialog/sp-dialog.js';
import '@spectrum-web-components/menu/sp-menu.js';
import '@spectrum-web-components/menu/sp-menu-item.js';
import '@spectrum-web-components/overlay/sync/overlay-trigger.js';
import '@spectrum-web-components/picker/sync/sp-picker.js';
import '@spectrum-web-components/popover/sp-popover.js';
import '@spectrum-web-components/progress-bar/sp-progress-bar.js';
import '@spectrum-web-components/radio/sp-radio.js';
import '@spectrum-web-components/radio/sp-radio-group.js';
import '@spectrum-web-components/slider/sp-slider.js';
import '@spectrum-web-components/switch/sp-switch.js';
import '@spectrum-web-components/tabs/sp-tab.js';
import '@spectrum-web-components/tabs/sp-tab-panel.js';
import '@spectrum-web-components/tabs/sp-tabs.js';
import '@spectrum-web-components/tags/sp-tag.js';
import '@spectrum-web-components/textfield/sp-textfield.js';
import '@spectrum-web-components/theme/sp-theme.js';
import '@spectrum-web-components/theme/scale-medium.js';
import '@spectrum-web-components/theme/theme-light.js';
import '@spectrum-web-components/toast/sp-toast.js';
import '@spectrum-web-components/tooltip/sp-tooltip.js';
import { fixtures as centralFixtures } from './component-fixtures.js';

async function litReady(element) {
    // A parent update can schedule work in its slotted Lit children, so settle both waves.
    for (let pass = 0; pass < 2; pass++) {
        const elements = [element, ...element.querySelectorAll('*')];
        await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
    }
}

function spectrumHost() {
    const host = document.createElement('sp-theme');
    host.setAttribute('system', 'spectrum');
    host.setAttribute('color', 'light');
    host.setAttribute('scale', 'medium');
    return host;
}

function fixture(markup, property, value) {
    return {
        markup,
        createHost: spectrumHost,
        hostReady: litReady,
        ready: litReady,
        update: element => { element[property] = value; },
        updateReady: litReady
    };
}

export const spectrumFixtures = {
    alert: fixture(
        '<sp-toast open variant="info">Account settings were updated.</sp-toast>',
        'variant',
        'positive'
    ),
    badge: fixture(
        '<sp-badge variant="informative">Badge</sp-badge>',
        'variant',
        'positive'
    ),
    'button-group': fixture(
        `<sp-button-group>
            <sp-button variant="secondary">Left</sp-button>
            <sp-button variant="secondary">Center</sp-button>
            <sp-button variant="secondary">Right</sp-button>
        </sp-button-group>`,
        'vertical',
        true
    ),
    dialog: fixture(
        `<sp-dialog size="s" dismissable>
            <h2 slot="heading">Edit profile</h2>
            <p>Update the details for this account.</p>
            <sp-button slot="button" variant="accent">Save</sp-button>
        </sp-dialog>`,
        'size',
        'm'
    ),
    dropdown: fixture(
        `<overlay-trigger triggered-by="click" placement="bottom-start">
            <sp-button slot="trigger" variant="accent">Edit</sp-button>
            <sp-popover slot="click-content">
                <sp-menu label="Editing actions">
                    <sp-menu-item value="cut">Cut</sp-menu-item>
                    <sp-menu-item value="copy">Copy</sp-menu-item>
                    <sp-menu-item value="autosave">Autosave</sp-menu-item>
                </sp-menu>
            </sp-popover>
        </overlay-trigger>`,
        'placement',
        'top-start'
    ),
    option: fixture(
        '<sp-menu-item value="project">Project</sp-menu-item>',
        'disabled',
        true
    ),
    popup: fixture(
        `<sp-popover open tip placement="bottom">
            <sp-dialog size="s">
                <h3 slot="heading">Project details</h3>
                <p>Updated today by the design team.</p>
            </sp-dialog>
        </sp-popover>`,
        'placement',
        'top'
    ),
    progress: fixture(
        '<sp-progress-bar label="Project completion" progress="35"></sp-progress-bar>',
        'progress',
        70
    ),
    radio: fixture(
        '<sp-radio name="frequency" value="daily">Daily summary</sp-radio>',
        'checked',
        true
    ),
    'radio-group': fixture(
        `<sp-radio-group label="Notification frequency" name="frequency" selected="daily">
            <sp-radio value="daily">Daily</sp-radio>
            <sp-radio value="weekly">Weekly</sp-radio>
            <sp-radio value="never">Never</sp-radio>
        </sp-radio-group>`,
        'selected',
        'weekly'
    ),
    range: fixture(
        '<sp-slider label="Volume" name="volume" min="0" max="100" step="5" value="35"></sp-slider>',
        'value',
        70
    ),
    select: fixture(
        `<sp-picker label="Project status" value="active">
            <sp-menu-item value="draft">Draft</sp-menu-item>
            <sp-menu-item value="active">Active</sp-menu-item>
            <sp-menu-item value="archived">Archived</sp-menu-item>
        </sp-picker>`,
        'value',
        'archived'
    ),
    switch: fixture(
        '<sp-switch name="notifications" value="enabled">Enable notifications</sp-switch>',
        'checked',
        true
    ),
    tab: fixture(
        '<sp-tab label="Overview" value="overview"></sp-tab>',
        'selected',
        true
    ),
    'tab-group': fixture(
        `<sp-tabs selected="overview" label="Project sections">
            <sp-tab label="Overview" value="overview"></sp-tab>
            <sp-tab label="Activity" value="activity"></sp-tab>
            <sp-tab-panel value="overview">Project overview</sp-tab-panel>
            <sp-tab-panel value="activity">Recent project activity</sp-tab-panel>
        </sp-tabs>`,
        'selected',
        'activity'
    ),
    'tab-panel': fixture(
        '<sp-tab-panel value="overview" selected>Project overview</sp-tab-panel>',
        'selected',
        false
    ),
    tag: fixture(
        '<sp-tag deletable>Design</sp-tag>',
        'disabled',
        true
    ),
    textarea: fixture(
        '<sp-textfield multiline label="Project notes" name="notes" rows="3" value="Initial project notes."></sp-textfield>',
        'value',
        'Updated project notes for the next review.'
    ),
    tooltip: fixture(
        '<sp-tooltip open placement="top">Save changes</sp-tooltip>',
        'placement',
        'bottom'
    )
};

export function installSpectrumFixtures() {
    for (const [component, fixtureObject] of Object.entries(spectrumFixtures)) {
        centralFixtures[component] ??= {};
        centralFixtures[component].spectrum = fixtureObject;
    }
}

installSpectrumFixtures();
