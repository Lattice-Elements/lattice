import '@lion/ui/define/lion-button.js';
import '@lion/ui/define/lion-checkbox.js';
import '@lion/ui/define/lion-collapsible.js';
import '@lion/ui/define/lion-dialog.js';
import '@lion/ui/define/lion-drawer.js';
import '@lion/ui/define/lion-icon.js';
import '@lion/ui/define/lion-input-range.js';
import '@lion/ui/define/lion-input.js';
import '@lion/ui/define/lion-option.js';
import '@lion/ui/define/lion-radio-group.js';
import '@lion/ui/define/lion-radio.js';
import '@lion/ui/define/lion-select-rich.js';
import '@lion/ui/define/lion-select.js';
import '@lion/ui/define/lion-switch.js';
import '@lion/ui/define/lion-tabs.js';
import '@lion/ui/define/lion-textarea.js';
import '@lion/ui/define/lion-tooltip.js';

import { icons } from '@lion/ui/icon.js';
import { litReady, litUpdate } from './fixture-helpers.js';

const iconTemplates = {
    check: tag => tag`<svg viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor"></path></svg>`,
    circle: tag => tag`<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor"></circle></svg>`
};

icons.addIconResolver('benchmark-lion', (iconset, name) => {
    if (iconset !== 'core' || !iconTemplates[name])
        throw new Error(`Unknown benchmark Lion icon: ${iconset}:${name}`);

    return iconTemplates[name];
});

async function lionReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    for (let pass = 0; pass < 2; pass++) {
        await Promise.all(elements.flatMap(child => [
            child.updateComplete,
            child.registrationComplete,
            child.initComplete
        ]).filter(Boolean));
    }
}

async function drawerReady(element) {
    await lionReady(element);
    await new Promise(resolve => { setTimeout(resolve); });
}

function fixture(markup, property, value) {
    return {
        markup,
        ready: lionReady,
        update: element => { element[property] = value; },
        updateReady: lionReady
    };
}

function initializeChoices(element) {
    const choices = element.matches('[data-choice-value]')
        ? [element]
        : element.querySelectorAll('[data-choice-value]');
    for (const choice of choices) choice.choiceValue = choice.dataset.choiceValue;
}

export const fixtures = {
    button: {
        markup: '<lion-button>Save</lion-button>',
        ready: litReady,
        ...litUpdate('disabled', true)
    },
    checkbox: {
        markup: '<lion-checkbox name="notifications" value="enabled">Enable notifications</lion-checkbox>',
        ready: litReady,
        ...litUpdate('checked', true)
    },
    details: {
        markup: `<lion-collapsible opened>
            <button slot="invoker">More information</button>
            <p slot="content">Supplementary content.</p>
        </lion-collapsible>`,
        ready: litReady,
        ...litUpdate('opened', false)
    },
    dialog: {
        markup: `<lion-dialog>
            <button slot="invoker">Edit profile</button>
            <section slot="content" aria-label="Edit profile">
                <p>Update your account details.</p>
                <button>Save changes</button>
            </section>
        </lion-dialog>`,
        ready: lionReady,
        update: element => element.open(),
        updateReady: lionReady,
        variant: 'popup-open',
        throughput: false,
        capacity: false,
        capacityReason: 'Modal dialogs cannot be meaningfully opened in bulk.'
    },
    drawer: {
        markup: `<lion-drawer position="right">
            <button slot="invoker">Project navigation</button>
            <strong slot="headline">Project navigation</strong>
            <nav slot="content"><a href="#overview">Overview</a> <a href="#activity">Activity</a></nav>
        </lion-drawer>`,
        ready: drawerReady,
        update: element => { element.position = 'left'; },
        updateReady: drawerReady
    },
    icon: {
        markup: '<lion-icon icon-id="benchmark-lion:core:check"></lion-icon>',
        ready: lionReady,
        update: element => { element.iconId = 'benchmark-lion:core:circle'; },
        updateReady: lionReady
    },
    input: {
        markup: '<lion-input name="email"><label slot="label">Email address</label></lion-input>',
        ready: litReady,
        ...litUpdate('modelValue', 'next@example.com')
    },
    'multi-select': {
        ...fixture(
            `<lion-select-rich name="states" label="Review states" multiple-choice>
                <lion-option data-choice-value="draft" checked>Draft</lion-option>
                <lion-option data-choice-value="review">In review</lion-option>
                <lion-option data-choice-value="approved">Approved</lion-option>
            </lion-select-rich>`,
            'modelValue',
            ['review', 'approved']
        ),
        beforeConnect: initializeChoices
    },
    option: {
        ...fixture('<lion-option data-choice-value="priority">High priority</lion-option>', 'disabled', true),
        beforeConnect: initializeChoices
    },
    radio: {
        ...fixture('<lion-radio data-choice-value="daily" label="Daily summary"></lion-radio>', 'checked', true),
        beforeConnect: initializeChoices
    },
    'radio-group': {
        ...fixture(
            `<lion-radio-group name="frequency" label="Notification frequency">
                <lion-radio data-choice-value="daily" label="Daily" checked></lion-radio>
                <lion-radio data-choice-value="weekly" label="Weekly"></lion-radio>
                <lion-radio data-choice-value="never" label="Never"></lion-radio>
            </lion-radio-group>`,
            'modelValue',
            'weekly'
        ),
        beforeConnect: initializeChoices
    },
    range: {
        ...fixture(
            '<lion-input-range name="volume" label="Volume" help-text="Output level" min="0" max="100"></lion-input-range>',
            'modelValue',
            70
        ),
        beforeConnect: element => { element.modelValue = 35; }
    },
    select: fixture(
        `<lion-select name="status" label="Project status">
            <select slot="input">
                <option value="draft" selected>Draft</option>
                <option value="review">In review</option>
                <option value="published">Published</option>
            </select>
        </lion-select>`,
        'modelValue',
        'review'
    ),
    switch: fixture(
        '<lion-switch name="notifications" label="Email notifications" help-text="Receive account activity updates"></lion-switch>',
        'checked',
        true
    ),
    tabs: fixture(
        `<lion-tabs selected-index="0">
            <button slot="tab">Overview</button>
            <section slot="panel">Project summary and status.</section>
            <button slot="tab">Activity</button>
            <section slot="panel">Recent project changes.</section>
        </lion-tabs>`,
        'selectedIndex',
        1
    ),
    textarea: {
        ...fixture(
            '<lion-textarea name="notes" label="Project notes" rows="4" max-rows="6"></lion-textarea>',
            'modelValue',
            'Requirements reviewed and approved.'
        ),
        beforeConnect: element => { element.modelValue = 'Initial project requirements.'; }
    },
    tooltip: fixture(
        `<lion-tooltip has-arrow>
            <button slot="invoker">Details</button>
            <div slot="content">View project details</div>
        </lion-tooltip>`,
        'hasArrow',
        false
    )
};
