import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';
import undefinedStyles from '../../src/theme/undefined.css';

function createSandbox(extraStyles = '') {
    const frame = document.createElement('iframe');
    frame.style.width = '800px';
    frame.style.height = '600px';
    document.body.append(frame);
    const doc = frame.contentDocument;
    const style = doc.createElement('style');
    style.textContent = `${geometryStyles}\n${typographyStyles}\n${undefinedStyles}\n${extraStyles}`;
    doc.head.append(style);
    return {
        frame,
        doc,
        win: frame.contentWindow,
        mount(html) {
            doc.body.innerHTML = html;
            return doc.body.firstElementChild;
        },
        computed(element) {
            return frame.contentWindow.getComputedStyle(element);
        }
    };
}

describe('Pre-upgrade :not(:defined) styles', () => {
    let sandbox;

    afterEach(() => {
        sandbox?.frame.remove();
        sandbox = null;
    });

    it('hides overlays, options, closed alerts, and inactive views before upgrade', () => {
        sandbox = createSandbox();
        sandbox.mount(`
            <div>
                <ltc-dialog open><p>Dialog body</p></ltc-dialog>
                <ltc-drawer open><p>Drawer body</p></ltc-drawer>
                <ltc-option value="a">Option A</ltc-option>
                <ltc-alert>Closed alert</ltc-alert>
                <ltc-alert open>Open alert</ltc-alert>
                <ltc-view>Inactive view</ltc-view>
                <ltc-view active>Active view</ltc-view>
            </div>
        `);

        const { doc, computed } = sandbox;
        expect(computed(doc.querySelector('ltc-dialog')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-drawer')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-option')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-alert:not([open])')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-alert[open]')).display).toBe('flex');
        expect(computed(doc.querySelector('ltc-view:not([active])')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-view[active]')).display).toBe('block');
    });

    it('hides popover panels, submenus, and collapsed tree branches while keeping triggers visible', () => {
        sandbox = createSandbox();
        sandbox.mount(`
            <div>
                <ltc-popup>
                    <span data-slot="anchor">Anchor</span>
                    <div class="panel">Popup panel</div>
                </ltc-popup>
                <ltc-tooltip>
                    <button type="button">Trigger</button>
                    <span data-slot="content">Tip</span>
                </ltc-tooltip>
                <ltc-dropdown>
                    <ltc-button data-slot="trigger">Open</ltc-button>
                    <ltc-menu><ltc-menu-item>Item<ltc-menu data-slot="submenu"></ltc-menu></ltc-menu-item></ltc-menu>
                </ltc-dropdown>
                <ltc-tree>
                    <ltc-tree-item id="collapsed">Parent<ltc-tree-item id="nested-hidden">Child</ltc-tree-item></ltc-tree-item>
                    <ltc-tree-item id="expanded" expanded>Parent<ltc-tree-item id="nested-shown">Child</ltc-tree-item></ltc-tree-item>
                </ltc-tree>
            </div>
        `);

        const { doc, computed } = sandbox;
        expect(computed(doc.querySelector('ltc-popup')).display).toBe('contents');
        expect(computed(doc.querySelector('[data-slot="anchor"]')).display).not.toBe('none');
        expect(computed(doc.querySelector('.panel')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-tooltip')).display).toBe('contents');
        expect(computed(doc.querySelector('ltc-tooltip > [data-slot="content"]')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-dropdown > [data-slot="trigger"]')).display).toBe('inline-flex');
        expect(computed(doc.querySelector('ltc-dropdown > ltc-menu')).display).toBe('none');
        expect(computed(doc.querySelector('[data-slot="submenu"]')).display).toBe('none');
        expect(computed(doc.querySelector('#nested-hidden')).display).toBe('none');
        expect(computed(doc.querySelector('#nested-shown')).display).toBe('block');
    });

    it('clips visually-hidden elements before upgrade', () => {
        sandbox = createSandbox();
        const hidden = sandbox.mount('<ltc-visually-hidden>Screen reader text</ltc-visually-hidden>');
        const style = sandbox.computed(hidden);

        expect(style.position).toBe('absolute');
        expect(style.width).toBe('1px');
        expect(style.height).toBe('1px');
    });

    it('reserves size-aware heights for buttons, tags, and form fields', () => {
        sandbox = createSandbox();
        sandbox.mount(`
            <div>
                <ltc-button id="btn-sm" size="small">Small</ltc-button>
                <ltc-button id="btn-md">Medium</ltc-button>
                <ltc-button id="btn-lg" size="large">Large</ltc-button>
                <ltc-tag id="tag-sm" size="small">Small</ltc-tag>
                <ltc-tag id="tag-md">Medium</ltc-tag>
                <ltc-input id="input-plain"></ltc-input>
                <ltc-input id="input-labeled" label="Email" help-text="Work email"></ltc-input>
                <ltc-select id="select-md"><ltc-option value="1">One</ltc-option></ltc-select>
                <ltc-textarea id="textarea-md"></ltc-textarea>
                <ltc-range id="range-md"></ltc-range>
                <ltc-progress-bar id="progress"></ltc-progress-bar>
                <ltc-icon id="icon"></ltc-icon>
            </div>
        `);

        const { doc } = sandbox;
        const height = id => doc.querySelector(id).getBoundingClientRect().height;

        expect(height('#btn-sm')).toBeCloseTo(30, 0);
        expect(height('#btn-md')).toBeCloseTo(40, 0);
        expect(height('#btn-lg')).toBeCloseTo(50, 0);
        expect(height('#tag-sm')).toBeCloseTo(24, 0);
        expect(height('#tag-md')).toBeCloseTo(32, 0);
        expect(height('#input-plain')).toBeCloseTo(42, 0);
        expect(height('#input-labeled')).toBeGreaterThan(height('#input-plain'));
        expect(height('#select-md')).toBeCloseTo(42, 0);
        expect(height('#textarea-md')).toBeGreaterThan(90);
        expect(height('#range-md')).toBeCloseTo(20, 0);
        expect(height('#progress')).toBeCloseTo(16, 0);
        expect(doc.querySelector('#icon').getBoundingClientRect().width).toBeGreaterThan(0);
    });

    it('gives block and grid containers layout boxes so explicit heights apply', () => {
        sandbox = createSandbox();
        sandbox.mount(`
            <div>
                <ltc-data-table style="height: 240px;"></ltc-data-table>
                <ltc-data-tree style="height: 180px;"></ltc-data-tree>
                <ltc-data-treegrid style="height: 200px;"></ltc-data-treegrid>
                <ltc-split-panel style="height: 160px;">
                    <div data-slot="start">Start</div>
                    <div data-slot="end">End</div>
                </ltc-split-panel>
                <ltc-details summary="Collapsed">
                    <p>Line 1</p><p>Line 2</p><p>Line 3</p><p>Line 4</p>
                </ltc-details>
                <ltc-divider></ltc-divider>
            </div>
        `);

        const { doc, computed } = sandbox;
        expect(doc.querySelector('ltc-data-table').getBoundingClientRect().height).toBeCloseTo(240, 0);
        expect(doc.querySelector('ltc-data-tree').getBoundingClientRect().height).toBeCloseTo(180, 0);
        expect(doc.querySelector('ltc-data-treegrid').getBoundingClientRect().height).toBeCloseTo(200, 0);
        expect(computed(doc.querySelector('ltc-split-panel')).display).toBe('grid');
        expect(doc.querySelector('ltc-split-panel').getBoundingClientRect().height).toBeCloseTo(160, 0);
        expect(doc.querySelector('ltc-details').getBoundingClientRect().height).toBeLessThan(80);
        expect(computed(doc.querySelector('ltc-divider')).display).toBe('block');
    });

    it('respects the hidden attribute on undefined elements', () => {
        sandbox = createSandbox();
        sandbox.mount(`
            <div>
                <ltc-button hidden>Hidden button</ltc-button>
                <ltc-input hidden label="Hidden input"></ltc-input>
                <ltc-card hidden>Hidden card</ltc-card>
            </div>
        `);

        const { doc, computed } = sandbox;
        expect(computed(doc.querySelector('ltc-button')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-input')).display).toBe('none');
        expect(computed(doc.querySelector('ltc-card')).display).toBe('none');
    });

    it('yields to unlayered author CSS and stops matching once defined', () => {
        sandbox = createSandbox('ltc-button { min-block-size: 64px; }');
        const button = sandbox.mount('<ltc-button>Custom</ltc-button>');

        expect(button.getBoundingClientRect().height).toBeCloseTo(64, 0);

        const dialog = sandbox.doc.createElement('ltc-dialog');
        sandbox.doc.body.append(dialog);
        expect(sandbox.computed(dialog).display).toBe('none');

        sandbox.win.customElements.define('ltc-dialog', class extends sandbox.win.HTMLElement {});
        expect(sandbox.computed(dialog).display).toBe('inline');
    });

    it('does not apply placeholder rules to pre-rendered data-ssr elements', () => {
        sandbox = createSandbox();
        sandbox.mount(`
            <div>
                <ltc-details data-ssr><details><summary>Open</summary></details></ltc-details>
                <ltc-card data-ssr><div data-slot="body">Card</div></ltc-card>
                <ltc-checkbox data-ssr><label data-slot="body">Check</label></ltc-checkbox>
            </div>
        `);

        const { doc, computed } = sandbox;
        expect(computed(doc.querySelector('ltc-details')).visibility).toBe('visible');
        expect(computed(doc.querySelector('ltc-card')).paddingTop).toBe('0px');
        expect(computed(doc.querySelector('ltc-checkbox')).paddingLeft).toBe('0px');
    });
});
