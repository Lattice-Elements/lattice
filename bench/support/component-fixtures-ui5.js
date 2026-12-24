import { fixtures as centralFixtures } from './component-fixtures.js';
import { renderFinished } from '@ui5/webcomponents-base/dist/Render.js';
import '@ui5/webcomponents/dist/Dialog.js';
import '@ui5/webcomponents/dist/MessageStrip.js';
import '@ui5/webcomponents/dist/MultiComboBox.js';
import '@ui5/webcomponents/dist/MultiComboBoxItem.js';
import '@ui5/webcomponents/dist/Option.js';
import '@ui5/webcomponents/dist/Popover.js';
import '@ui5/webcomponents/dist/ProgressIndicator.js';
import '@ui5/webcomponents/dist/RadioButton.js';
import '@ui5/webcomponents/dist/Select.js';
import '@ui5/webcomponents/dist/Slider.js';
import '@ui5/webcomponents/dist/Switch.js';
import '@ui5/webcomponents/dist/Tab.js';
import '@ui5/webcomponents/dist/TabContainer.js';
import '@ui5/webcomponents/dist/Tag.js';
import '@ui5/webcomponents/dist/TextArea.js';
import '@ui5/webcomponents/dist/Toolbar.js';
import '@ui5/webcomponents/dist/ToolbarSeparator.js';
import '@ui5/webcomponents/dist/Tree.js';
import '@ui5/webcomponents/dist/TreeItem.js';

function nextEvent(element, type) {
    return new Promise(resolve => { element.addEventListener(type, resolve, { once: true }); });
}

function ui5Update(property, value) {
    return {
        update: element => { element[property] = value; },
        updateAllReady: renderFinished
    };
}

function toolbarHost() {
    return document.createElement('ui5-toolbar');
}

function openerHost(id, text) {
    const host = document.createElement('div');
    const opener = document.createElement('button');
    opener.id = id;
    opener.textContent = text;
    host.append(opener);
    return host;
}

export const fixtures = {
    alert: {
        ui5: {
            iterations: 1,
            markup: '<ui5-message-strip design="Information" hide-close-button>Account settings were updated.</ui5-message-strip>',
            readyAll: renderFinished,
            ...ui5Update('design', 'Positive')
        }
    },
    badge: {
        ui5: {
            iterations: 1,
            markup: '<ui5-tag design="Information" hide-state-icon>Badge</ui5-tag>',
            readyAll: renderFinished,
            ...ui5Update('design', 'Positive')
        }
    },
    divider: {
        ui5: {
            iterations: 1,
            markup: '<ui5-toolbar-separator></ui5-toolbar-separator>',
            createHost: toolbarHost,
            hostReady: renderFinished,
            readyAll: renderFinished,
            ...ui5Update('overflowPriority', 'NeverOverflow')
        }
    },
    dialog: {
        ui5: {
            variant: 'modal-open',
            iterations: 1,
            throughput: false,
            capacity: false,
            capacityReason: 'simultaneously open modal dialogs are not suitable for capacity comparison',
            markup: `<ui5-dialog open header-text="Edit profile">
                <p>Update your account details.</p>
                <ui5-button slot="footer" design="Emphasized">Save changes</ui5-button>
            </ui5-dialog>`,
            beforeConnect: element => nextEvent(element, 'open'),
            readyAll: renderFinished,
            ...ui5Update('headerText', 'Edit account profile')
        }
    },
    dropdown: {
        ui5: {
            variant: 'popup-open',
            iterations: 1,
            throughput: false,
            capacity: false,
            capacityReason: 'simultaneously open anchored dropdown menus are not suitable for capacity comparison',
            markup: `<ui5-menu opener="benchmark-ui5-dropdown-opener" placement="Bottom" open>
                <ui5-menu-item text="Cut"></ui5-menu-item>
                <ui5-menu-item text="Copy"></ui5-menu-item>
                <ui5-menu-item text="Autosave"></ui5-menu-item>
            </ui5-menu>`,
            createHost: () => openerHost('benchmark-ui5-dropdown-opener', 'Edit'),
            beforeConnect: element => nextEvent(element, 'open'),
            readyAll: renderFinished,
            ...ui5Update('placement', 'Top')
        }
    },
    'multi-select': {
        ui5: {
            iterations: 1,
            markup: `<ui5-multi-combobox accessible-name="Review states" selected-values='["draft"]'>
                <ui5-mcb-item value="draft" text="Draft"></ui5-mcb-item>
                <ui5-mcb-item value="review" text="In review"></ui5-mcb-item>
                <ui5-mcb-item value="approved" text="Approved"></ui5-mcb-item>
            </ui5-multi-combobox>`,
            readyAll: renderFinished,
            ...ui5Update('selectedValues', ['review', 'approved'])
        }
    },
    option: {
        ui5: {
            iterations: 1,
            markup: '<ui5-option value="priority" additional-text="P1">High priority</ui5-option>',
            readyAll: renderFinished,
            ...ui5Update('disabled', true)
        }
    },
    popup: {
        ui5: {
            variant: 'popup-open',
            iterations: 1,
            throughput: false,
            capacity: false,
            capacityReason: 'simultaneously open anchored popovers are not suitable for capacity comparison',
            markup: `<ui5-popover opener="benchmark-ui5-popup-opener" placement="Top" open>
                <p>Updated today by the design team.</p>
            </ui5-popover>`,
            createHost: () => openerHost('benchmark-ui5-popup-opener', 'Project details'),
            beforeConnect: element => nextEvent(element, 'open'),
            readyAll: renderFinished,
            ...ui5Update('placement', 'Bottom')
        }
    },
    progress: {
        ui5: {
            iterations: 1,
            markup: '<ui5-progress-indicator value="35" accessible-name="Project completion"></ui5-progress-indicator>',
            readyAll: renderFinished,
            ...ui5Update('value', 72)
        }
    },
    radio: {
        ui5: {
            iterations: 1,
            markup: '<ui5-radio-button name="frequency" value="daily" text="Daily summary"></ui5-radio-button>',
            readyAll: renderFinished,
            ...ui5Update('checked', true)
        }
    },
    range: {
        ui5: {
            iterations: 1,
            markup: '<ui5-slider accessible-name="Volume" min="0" max="100" value="35" show-tooltip></ui5-slider>',
            readyAll: renderFinished,
            ...ui5Update('value', 70)
        }
    },
    select: {
        ui5: {
            iterations: 1,
            markup: `<ui5-select accessible-name="Project status" value="draft">
                <ui5-option value="draft">Draft</ui5-option>
                <ui5-option value="review">In review</ui5-option>
                <ui5-option value="published">Published</ui5-option>
            </ui5-select>`,
            readyAll: renderFinished,
            ...ui5Update('value', 'review')
        }
    },
    switch: {
        ui5: {
            iterations: 1,
            markup: '<ui5-switch accessible-name="Email notifications" name="notifications" value="enabled"></ui5-switch>',
            readyAll: renderFinished,
            ...ui5Update('checked', true)
        }
    },
    tab: {
        ui5: {
            iterations: 1,
            markup: '<ui5-tab text="Activity">Recent project changes.</ui5-tab>',
            readyAll: renderFinished,
            ...ui5Update('disabled', true)
        }
    },
    'tab-group': {
        ui5: {
            iterations: 1,
            markup: `<ui5-tabcontainer tab-layout="Standard">
                <ui5-tab text="Overview" selected>Project summary and status.</ui5-tab>
                <ui5-tab text="Activity">Recent project changes.</ui5-tab>
            </ui5-tabcontainer>`,
            readyAll: renderFinished,
            ...ui5Update('tabLayout', 'Inline')
        }
    },
    tag: {
        ui5: {
            iterations: 1,
            markup: '<ui5-tag design="Neutral" size="S">Design system</ui5-tag>',
            readyAll: renderFinished,
            ...ui5Update('size', 'L')
        }
    },
    textarea: {
        ui5: {
            iterations: 1,
            markup: '<ui5-textarea accessible-name="Project notes" name="notes" rows="4" value="Initial project requirements."></ui5-textarea>',
            readyAll: renderFinished,
            ...ui5Update('value', 'Requirements reviewed and approved.')
        }
    },
    tree: {
        ui5: {
            iterations: 1,
            markup: `<ui5-tree accessible-name="Project files" selection-mode="Single">
                <ui5-tree-item text="Documents" expanded>
                    <ui5-tree-item text="Proposal.pdf"></ui5-tree-item>
                    <ui5-tree-item text="Timeline.xlsx"></ui5-tree-item>
                </ui5-tree-item>
                <ui5-tree-item text="Images"></ui5-tree-item>
            </ui5-tree>`,
            readyAll: renderFinished,
            ...ui5Update('selectionMode', 'Multiple')
        }
    },
    'tree-item': {
        ui5: {
            iterations: 1,
            markup: `<ui5-tree-item text="Documents" expanded>
                <ui5-tree-item text="Proposal.pdf"></ui5-tree-item>
                <ui5-tree-item text="Timeline.xlsx"></ui5-tree-item>
            </ui5-tree-item>`,
            readyAll: renderFinished,
            ...ui5Update('expanded', false)
        }
    }
};

export function installUi5Fixtures() {
    for (const [component, implementations] of Object.entries(fixtures)) {
        centralFixtures[component] ??= {};
        centralFixtures[component].ui5 = implementations.ui5;
    }
}
