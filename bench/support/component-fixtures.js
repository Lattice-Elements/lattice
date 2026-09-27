import './register-components.js';

function nextEvent(element, type) {
    return new Promise(resolve => element.addEventListener(type, resolve, { once: true }));
}

async function shoelaceReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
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
        }
    }
};
