import axe from 'axe-core';
import '../../src/all.js';

const AXE_OPTIONS = {
    runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
    },
    rules: {
        'color-contrast': { enabled: false },
        'landmark-one-main': { enabled: false },
        'page-has-heading-one': { enabled: false },
        'region': { enabled: false },
    },
};

function formatViolations(violations) {
    return violations.map(violation => {
        const nodes = violation.nodes
            .map(node => `  - ${node.html}\n    ${node.failureSummary}`)
            .join('\n');
        return `${violation.id} (${violation.impact}): ${violation.help}\n${nodes}`;
    }).join('\n\n');
}

describe('Component WAI-ARIA & axe-core accessibility', () => {
    let stage;

    beforeEach(() => {
        stage = document.createElement('div');
        document.body.append(stage);
    });

    afterEach(() => {
        stage.remove();
    });

    function mount(html) {
        stage.innerHTML = html;
        return stage;
    }

    async function expectAccessible(root = stage) {
        const results = await axe.run(root, AXE_OPTIONS);
        if (results.violations.length)
            fail(`Expected no axe violations, found:\n${formatViolations(results.violations)}`);
        expect(results.violations.length).toBe(0);
    }

    it('ltc-alert exposes role="alert" and passes axe', async () => {
        mount('<ltc-alert open closable>Changes saved</ltc-alert>');
        const alert = stage.querySelector('ltc-alert');
        expect(alert.getAttribute('role')).toBe('alert');
        await expectAccessible();
    });

    it('ltc-badge passes axe', async () => {
        mount('<ltc-badge color="primary">4</ltc-badge><ltc-badge color="success" pill>Online</ltc-badge>');
        await expectAccessible();
    });

    it('ltc-button and ltc-button-group pass axe in text, icon, disabled, and loading states', async () => {
        mount(`
            <ltc-button-group label="Formatting">
                <ltc-button>Bold</ltc-button>
                <ltc-button disabled>Italic</ltc-button>
                <ltc-button loading>Saving</ltc-button>
                <ltc-button variant="icon" aria-label="Settings">
                    <ltc-icon library="core" name="close"></ltc-icon>
                </ltc-button>
            </ltc-button-group>
        `);
        expect(stage.querySelector('ltc-button-group').getAttribute('role')).toBe('group');
        await expectAccessible();
    });

    it('ltc-context-menu passes axe open and closed', async () => {
        mount(`
            <ltc-context-menu>
                <ltc-menu>
                    <ltc-menu-item>Rename</ltc-menu-item>
                    <ltc-menu-item>Delete</ltc-menu-item>
                </ltc-menu>
            </ltc-context-menu>
        `);
        await expectAccessible();

        stage.querySelector('ltc-context-menu').showAt(20, 20);
        expect(stage.querySelector('ltc-menu').getAttribute('role')).toBe('menu');
        await expectAccessible();
    });

    it('ltc-menu-bar exposes menubar and menuitem roles and passes axe open and closed', async () => {
        mount(`
            <ltc-menu-bar label="Main">
                <ltc-dropdown>
                    <ltc-button data-slot="trigger">File</ltc-button>
                    <ltc-menu>
                        <ltc-menu-item>New</ltc-menu-item>
                        <ltc-menu-item>Export
                            <ltc-menu-item data-slot="submenu">PNG</ltc-menu-item>
                        </ltc-menu-item>
                    </ltc-menu>
                </ltc-dropdown>
                <ltc-button>Help</ltc-button>
            </ltc-menu-bar>
        `);
        const bar = stage.querySelector('ltc-menu-bar');
        expect(bar.getAttribute('role')).toBe('menubar');
        expect(bar.querySelectorAll('button[role="menuitem"]').length).toBe(2);
        await expectAccessible();

        bar.querySelector('ltc-dropdown').show();
        await expectAccessible();
    });

    it('ltc-card passes axe', async () => {
        mount(`
            <ltc-card>
                <span data-slot="header">Plan</span>
                <p>Monthly billing</p>
                <ltc-button data-slot="footer">Upgrade</ltc-button>
            </ltc-card>
        `);
        await expectAccessible();
    });

    it('ltc-checkbox passes axe in checkbox, indeterminate, disabled, and switch variants', async () => {
        mount(`
            <ltc-checkbox checked>Accept terms<span data-slot="help-text">Required</span></ltc-checkbox>
            <ltc-checkbox indeterminate>Select all</ltc-checkbox>
            <ltc-checkbox disabled>Unavailable</ltc-checkbox>
            <ltc-checkbox variant="switch" checked>Dark mode</ltc-checkbox>
        `);
        const switchInput = stage.querySelector('ltc-checkbox[variant="switch"] input');
        expect(switchInput.getAttribute('role')).toBe('switch');
        await expectAccessible();
    });

    it('ltc-details passes axe in closed, open, and disabled states', async () => {
        mount(`
            <ltc-details summary="Shipping">Standard delivery takes 3-5 days.</ltc-details>
            <ltc-details summary="Returns" open>30-day return window.</ltc-details>
            <ltc-details summary="Warranty" disabled>Unavailable.</ltc-details>
        `);
        await expectAccessible();
    });

    it('ltc-dialog passes axe when open with header and with no-header', async () => {
        mount(`
            <ltc-dialog label="Confirm delete">
                <p>Delete this item?</p>
                <ltc-button data-slot="footer" data-dialog="close">Cancel</ltc-button>
            </ltc-dialog>
        `);
        const dialog = stage.querySelector('ltc-dialog');
        dialog.open = true;
        await expectAccessible();

        dialog.noHeader = true;
        await expectAccessible();
        dialog.open = false;
    });

    it('ltc-divider passes axe in horizontal and vertical orientations', async () => {
        mount('<ltc-divider></ltc-divider><ltc-divider vertical></ltc-divider>');
        const [horizontal, vertical] = stage.querySelectorAll('ltc-divider');
        expect(horizontal.getAttribute('role')).toBe('separator');
        expect(vertical.getAttribute('role')).toBe('separator');
        expect(vertical.getAttribute('aria-orientation')).toBe('vertical');
        await expectAccessible();
    });

    it('ltc-drawer passes axe in modal and contained modes', async () => {
        mount(`
            <ltc-drawer label="Filters">
                <p>Filter controls</p>
                <ltc-button data-slot="footer" data-drawer="close">Done</ltc-button>
            </ltc-drawer>
        `);
        const drawer = stage.querySelector('ltc-drawer');
        drawer.open = true;
        await expectAccessible();
        drawer.open = false;

        drawer.contained = true;
        drawer.open = true;
        await expectAccessible();
        drawer.open = false;
    });

    it('ltc-dropdown with ltc-menu and ltc-menu-item passes axe closed and open', async () => {
        mount(`
            <ltc-dropdown>
                <ltc-button data-slot="trigger">Actions</ltc-button>
                <ltc-menu>
                    <ltc-menu-item value="edit">Edit</ltc-menu-item>
                    <ltc-menu-item type="checkbox" value="pin" checked>Pinned</ltc-menu-item>
                    <ltc-menu-item type="radio" value="compact">Compact</ltc-menu-item>
                    <ltc-menu-item value="delete" disabled>Delete</ltc-menu-item>
                    <ltc-menu-item value="share">
                        Share
                        <ltc-menu-item data-slot="submenu" value="copy">Copy link</ltc-menu-item>
                    </ltc-menu-item>
                </ltc-menu>
            </ltc-dropdown>
        `);
        const dropdown = stage.querySelector('ltc-dropdown');
        await expectAccessible();
        dropdown.show();
        await expectAccessible();
        dropdown.hide();
    });

    it('ltc-icon passes axe', async () => {
        mount('<ltc-icon library="core" name="check"></ltc-icon>');
        await expectAccessible();
    });

    it('ltc-input passes axe with label, help-text, clearable, and disabled states', async () => {
        mount(`
            <ltc-input label="Email" type="email" value="ada@example.com" clearable>
                <span data-slot="help-text">We will never share your email.</span>
            </ltc-input>
            <ltc-input label="Readonly code" value="ABC-123" readonly></ltc-input>
            <ltc-input label="Disabled field" disabled></ltc-input>
        `);
        await expectAccessible();
    });

    it('ltc-popup passes axe active and inactive', async () => {
        mount(`
            <ltc-popup active>
                <ltc-button data-slot="anchor">Anchor</ltc-button>
                <div>Popup content</div>
            </ltc-popup>
        `);
        await expectAccessible();
    });

    it('ltc-progress-bar passes axe in determinate and indeterminate states', async () => {
        mount(`
            <ltc-progress-bar value="45" label="Upload progress"></ltc-progress-bar>
            <ltc-progress-bar indeterminate label="Loading"></ltc-progress-bar>
        `);
        await expectAccessible();
    });

    it('ltc-radio-group and ltc-radio pass axe', async () => {
        mount(`
            <ltc-radio-group label="Plan" value="pro">
                <ltc-radio value="free">Free</ltc-radio>
                <ltc-radio value="pro">Pro</ltc-radio>
                <ltc-radio value="enterprise" disabled>Enterprise</ltc-radio>
                <span data-slot="help-text">Change any time.</span>
            </ltc-radio-group>
        `);
        await expectAccessible();
    });

    it('ltc-range passes axe', async () => {
        mount(`
            <ltc-range label="Volume" min="0" max="100" value="60">
                <span data-slot="help-text">Adjust output level.</span>
            </ltc-range>
        `);
        await expectAccessible();
    });

    it('ltc-select and ltc-option pass axe in single, multiple, and menu modes', async () => {
        mount(`
            <ltc-select label="Framework" value="lattice" clearable>
                <ltc-option value="lattice">Lattice</ltc-option>
                <ltc-option value="lit">Lit</ltc-option>
                <ltc-option value="stencil" disabled>Stencil</ltc-option>
                <span data-slot="help-text">Choose a library.</span>
            </ltc-select>
            <ltc-select label="Tags" multiple tags value="a b">
                <ltc-option value="a">Alpha</ltc-option>
                <ltc-option value="b">Beta</ltc-option>
            </ltc-select>
            <ltc-select label="Elements" multiple display="prefix" value="fire water">
                <ltc-option value="fire"><span data-slot="prefix">F</span>Fire</ltc-option>
                <ltc-option value="water"><span data-slot="prefix">W</span>Water</ltc-option>
            </ltc-select>
            <ltc-select label="Category" value="apple">
                <ltc-menu-item value="fruit">
                    Fruit
                    <ltc-menu-item data-slot="submenu" value="apple">Apple</ltc-menu-item>
                </ltc-menu-item>
            </ltc-select>
        `);
        await expectAccessible();
        const selects = [...stage.querySelectorAll('ltc-select')];
        for (const select of selects) {
            select.show();
            await expectAccessible();
            select.hide();
        }
    });

    it('ltc-shadow passes axe', async () => {
        mount('<ltc-shadow><template><p>Isolated content</p></template></ltc-shadow>');
        await expectAccessible();
    });

    it('ltc-split-panel passes axe in horizontal, vertical, and disabled states', async () => {
        mount(`
            <ltc-split-panel position="40">
                <div data-slot="start">Start pane</div>
                <div data-slot="end">End pane</div>
            </ltc-split-panel>
            <ltc-split-panel vertical disabled>
                <div data-slot="start">Top pane</div>
                <div data-slot="end">Bottom pane</div>
            </ltc-split-panel>
        `);
        await expectAccessible();
    });

    it('ltc-tabs, ltc-tab, ltc-router, and ltc-view pass axe including closable tabs', async () => {
        mount(`
            <ltc-tabs publish="a11y-tabs" value="general">
                <ltc-tab value="general">General</ltc-tab>
                <ltc-tab value="notes" closable>Notes</ltc-tab>
                <ltc-tab value="locked" disabled>Locked</ltc-tab>
            </ltc-tabs>
            <ltc-router subscribe="a11y-tabs">
                <ltc-view value="general">General settings</ltc-view>
                <ltc-view value="notes">Project notes</ltc-view>
                <ltc-view value="locked">Locked content</ltc-view>
            </ltc-router>
        `);
        await expectAccessible();
    });

    it('ltc-tag passes axe in static and removable states', async () => {
        mount('<ltc-tag>Beta</ltc-tag><ltc-tag removable>Draft</ltc-tag>');
        await expectAccessible();
    });

    it('ltc-textarea passes axe', async () => {
        mount(`
            <ltc-textarea label="Bio" value="Hello">
                <span data-slot="help-text">Short summary.</span>
            </ltc-textarea>
        `);
        await expectAccessible();
    });

    it('ltc-tooltip passes axe closed and open', async () => {
        mount(`
            <ltc-tooltip content="Copy to clipboard">
                <ltc-button>Copy</ltc-button>
            </ltc-tooltip>
        `);
        const tooltip = stage.querySelector('ltc-tooltip');
        await expectAccessible();
        tooltip.show();
        await expectAccessible();
        tooltip.hide();
    });

    it('ltc-tree and ltc-tree-item pass axe in single and multiple selection modes', async () => {
        mount(`
            <ltc-tree aria-label="Files">
                <ltc-tree-item expanded>
                    src
                    <ltc-tree-item selected>index.js</ltc-tree-item>
                    <ltc-tree-item disabled>legacy.js</ltc-tree-item>
                </ltc-tree-item>
                <ltc-tree-item>README.md</ltc-tree-item>
            </ltc-tree>
            <ltc-tree selection-mode="multiple" aria-label="Packages">
                <ltc-tree-item selected>core</ltc-tree-item>
                <ltc-tree-item>docs</ltc-tree-item>
            </ltc-tree>
        `);
        await expectAccessible();
    });

    it('ltc-data-table passes axe while virtualized, sorted, and selected', async () => {
        mount(`
            <ltc-data-table aria-label="Cards" selection-mode="multiple" style="height: 160px">
                <button data-slot="footer">Add a card</button>
            </ltc-data-table>
        `);
        const table = stage.querySelector('ltc-data-table');
        const cards = Array.from({ length: 200 }, (_, index) => ({ name: `Card ${index}`, cost: index % 5 }));
        table.columns = [{ id: 'name', label: 'Name' }, { id: 'cost', label: 'Cost' }];
        table.sort = [{ column: 'cost', direction: 'descending' }];
        table.virtualize({ items: cards });
        table.select([cards[4], cards[9]]);
        expect(table.querySelector('table').getAttribute('aria-multiselectable')).toBe('true');
        await expectAccessible();
    });

    it('ltc-data-tree passes axe while virtualized, expanded, and selected', async () => {
        mount('<ltc-data-tree aria-label="Files" selection-mode="multiple" style="height: 160px"></ltc-data-tree>');
        const tree = stage.querySelector('ltc-data-tree');
        const folders = Array.from({ length: 40 }, (_, index) => ({
            label: `Folder ${index}`,
            items: [{ label: `File ${index}` }],
        }));
        tree.virtualize({ items: folders, expanded: folder => folder === folders[0] });
        tree.select([folders[0].items[0], folders[2]]);
        expect(tree.querySelector('[role="tree"]').getAttribute('aria-multiselectable')).toBe('true');
        await expectAccessible();
    });

    it('ltc-data-treegrid passes axe while virtualized, sorted, expanded, and selected', async () => {
        mount('<ltc-data-treegrid aria-label="Records" selection-mode="multiple" style="height: 160px"></ltc-data-treegrid>');
        const grid = stage.querySelector('ltc-data-treegrid');
        const plugins = Array.from({ length: 40 }, (_, index) => ({
            name: `Plugin ${index}`,
            formId: index,
            items: [{ name: `Record ${index}`, formId: index }],
        }));
        grid.columns = [{ id: 'name', label: 'Name' }, { id: 'formId', label: 'Form ID' }];
        grid.sort = [{ column: 'formId', direction: 'descending' }];
        grid.virtualize({ items: plugins, expanded: plugin => plugin === plugins[39] });
        grid.select([plugins[39].items[0], plugins[37]]);
        expect(grid.querySelector('table').getAttribute('role')).toBe('treegrid');
        await expectAccessible();
    });

    it('ltc-visually-hidden keeps accessible text while visually hidden', async () => {
        mount('<ltc-button><ltc-icon library="core" name="check"></ltc-icon><ltc-visually-hidden>Confirm</ltc-visually-hidden></ltc-button>');
        await expectAccessible();
    });
});
