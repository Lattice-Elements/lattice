import './register-components.js';
import { renderDeferred } from '@ui5/webcomponents-base/dist/Render.js';

function nextEvent(element, type) {
    return new Promise(resolve => element.addEventListener(type, resolve, { once: true }));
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
    return async element => {
        element[property] = value;
        await element.updateComplete;
    };
}

function ui5Update(property, value) {
    return async element => {
        element[property] = value;
        await renderDeferred(element);
    };
}

function ui5Ready(element) {
    return renderDeferred(element);
}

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
    return async element => {
        element[property] = value;
        await element.updateComplete;
    };
}

export const fixtures = {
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
            update: shoelaceUpdate('disabled', true)
        },
        'web-awesome': {
            markup: `<wa-button variant="brand" appearance="filled">
                <span slot="start">+</span>
                Save
                <span slot="end">Ctrl+S</span>
            </wa-button>`,
            ready: litReady,
            update: litUpdate('disabled', true)
        },
        lion: {
            markup: '<lion-button>Save</lion-button>',
            ready: litReady,
            update: litUpdate('disabled', true)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-button design="Emphasized">Save</ui5-button>',
            ready: ui5Ready,
            update: ui5Update('disabled', true)
        },
        spectrum: {
            markup: '<sp-button variant="accent">Save</sp-button>',
            createHost: spectrumHost,
            ready: litReady,
            update: litUpdate('disabled', true)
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
            update: shoelaceUpdate('label', 'Paragraph alignment')
        },
        'web-awesome': {
            markup: `<wa-button-group label="Text alignment">
                <wa-button>Left</wa-button>
                <wa-button>Center</wa-button>
                <wa-button>Right</wa-button>
            </wa-button-group>`,
            ready: litReady,
            update: litUpdate('label', 'Paragraph alignment')
        },
        ui5: {
            iterations: 1,
            markup: `<ui5-segmented-button accessible-name="Text alignment">
                <ui5-segmented-button-item>Left</ui5-segmented-button-item>
                <ui5-segmented-button-item>Center</ui5-segmented-button-item>
                <ui5-segmented-button-item>Right</ui5-segmented-button-item>
            </ui5-segmented-button>`,
            ready: ui5Ready,
            update: ui5Update('accessibleName', 'Paragraph alignment')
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
            ready: ui5Ready
        },
        spectrum: {
            markup: `<sp-card heading="Project" subheading="Project summary and status.">
                <div slot="preview">Preview</div>
                <small slot="footer">Updated today</small>
            </sp-card>`,
            createHost: spectrumHost,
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
            update: shoelaceUpdate('checked', true)
        },
        'web-awesome': {
            markup: `<wa-checkbox name="notifications" value="enabled" required>
                Enable notifications
                <span slot="hint">You can change this later</span>
            </wa-checkbox>`,
            ready: litReady,
            update: litUpdate('checked', true)
        },
        lion: {
            markup: '<lion-checkbox name="notifications" value="enabled">Enable notifications</lion-checkbox>',
            ready: litReady,
            update: litUpdate('checked', true)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-checkbox name="notifications" text="Enable notifications" required></ui5-checkbox>',
            ready: ui5Ready,
            update: ui5Update('checked', true)
        },
        spectrum: {
            markup: '<sp-checkbox name="notifications" value="enabled" required>Enable notifications</sp-checkbox>',
            createHost: spectrumHost,
            ready: litReady,
            update: litUpdate('checked', true)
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
            update: shoelaceUpdate('disabled', true)
        },
        'web-awesome': {
            markup: `<wa-details open>
                <span slot="summary">More information</span>
                <p>Supplementary content.</p>
            </wa-details>`,
            ready: litReady,
            update: litUpdate('disabled', true)
        },
        lion: {
            markup: `<lion-collapsible opened>
                <button slot="invoker">More information</button>
                <p slot="content">Supplementary content.</p>
            </lion-collapsible>`,
            ready: litReady,
            update: litUpdate('opened', false)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-panel header-text="More information"><p>Supplementary content.</p></ui5-panel>',
            ready: ui5Ready,
            update: ui5Update('collapsed', true)
        },
        spectrum: {
            markup: `<sp-accordion>
                <sp-accordion-item open label="More information"><p>Supplementary content.</p></sp-accordion-item>
            </sp-accordion>`,
            createHost: spectrumHost,
            ready: litReady,
            async update(element) {
                const item = element.querySelector('sp-accordion-item');
                item.disabled = true;
                await item.updateComplete;
            }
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
            update: shoelaceUpdate('vertical', true)
        },
        'web-awesome': {
            markup: '<wa-divider></wa-divider>',
            ready: litReady,
            update: litUpdate('orientation', 'vertical')
        },
        spectrum: {
            markup: '<sp-divider></sp-divider>',
            createHost: spectrumHost,
            ready: litReady,
            update: litUpdate('vertical', true)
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
            ready: ui5Ready,
            update: ui5Update('name', 'circle-task')
        },
        spectrum: {
            markup: `<sp-icon label="Check"><svg viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor"></path></svg></sp-icon>`,
            createHost: spectrumHost,
            ready: litReady,
            update: litUpdate('label', 'Circle')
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
            update: shoelaceUpdate('value', 'next@example.com')
        },
        'web-awesome': {
            markup: `<wa-input type="email" name="email" placeholder="name@example.com" value="first@example.com" required>
                <span slot="label">Email address</span>
                <span slot="start">@</span>
                <span slot="end">Required</span>
                <span slot="hint">Used for account notices</span>
            </wa-input>`,
            ready: litReady,
            update: litUpdate('value', 'next@example.com')
        },
        lion: {
            markup: '<lion-input name="email"><label slot="label">Email address</label></lion-input>',
            ready: litReady,
            update: litUpdate('modelValue', 'next@example.com')
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-input type="Email" name="email" placeholder="name@example.com" value="first@example.com" required></ui5-input>',
            ready: ui5Ready,
            update: ui5Update('value', 'next@example.com')
        },
        spectrum: {
            markup: '<sp-textfield type="email" name="email" placeholder="name@example.com" value="first@example.com" required></sp-textfield>',
            createHost: spectrumHost,
            ready: litReady,
            update: litUpdate('value', 'next@example.com')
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
        ui5: {
            iterations: 1,
            markup: `<ui5-menu opener="benchmark-ui5-menu-opener" open>
                <ui5-menu-item-group check-mode="Multiple">
                    <ui5-menu-item text="Cut"></ui5-menu-item>
                    <ui5-menu-item text="Copy"></ui5-menu-item>
                    <ui5-menu-item text="Wrap text" checked></ui5-menu-item>
                </ui5-menu-item-group>
            </ui5-menu>`,
            createHost: ui5MenuHost,
            ready: ui5Ready
        },
        spectrum: {
            iterations: 1,
            markup: `<sp-menu label="Editing actions">
                <sp-menu-item value="cut">Cut</sp-menu-item>
                <sp-menu-item value="copy">Copy</sp-menu-item>
                <sp-menu-item value="wrap" selected>Wrap text</sp-menu-item>
            </sp-menu>`,
            createHost: spectrumHost,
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
            update: shoelaceUpdate('checked', true)
        },
        ui5: {
            iterations: 1,
            markup: '<ui5-menu-item text="Notifications" additional-text="On"></ui5-menu-item>',
            ready: ui5Ready,
            update: ui5Update('disabled', true)
        },
        spectrum: {
            markup: '<sp-menu-item value="notifications">Notifications</sp-menu-item>',
            createHost: spectrumHost,
            ready: litReady,
            update: litUpdate('selected', true)
        }
    }
};
