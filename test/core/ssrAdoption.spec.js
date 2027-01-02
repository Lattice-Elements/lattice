import '../../src/all.js';

function flushBuild() {
    return new Promise(resolve => {
        requestAnimationFrame(() => resolve());
    });
}

function mount(html) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    document.body.append(wrapper);
    return wrapper;
}

describe('SSR DOM adoption (data-ssr)', () => {
    let fixture;

    afterEach(() => {
        fixture?.remove();
        fixture = null;
    });

    describe('Tier 1 components', () => {
        it('adopts ltc-card body slot without wrapping it again', async () => {
            fixture = mount(`
                <ltc-card class="ltc-card" data-ssr>
                    <div data-slot="header">Title</div>
                    <div data-slot="body">Content</div>
                    <div data-slot="footer">Footer</div>
                </ltc-card>
            `);
            const card = fixture.querySelector('ltc-card');
            const body = card.querySelector(':scope > [data-slot="body"]');
            await flushBuild();

            expect(card.querySelectorAll('[data-slot="body"]').length).toBe(1);
            expect(card.presenter.body).toBe(body);
        });

        it('adopts ltc-alert body and closable button and binds hide on click', async () => {
            fixture = mount(`
                <ltc-alert class="ltc-alert" open closable data-ssr>
                    <div data-slot="body">Saved</div>
                    <ltc-button variant="icon" data-slot="close" aria-label="Close">
                        <ltc-icon library="core" name="close"></ltc-icon>
                    </ltc-button>
                </ltc-alert>
            `);
            const alert = fixture.querySelector('ltc-alert');
            const body = alert.querySelector(':scope > [data-slot="body"]');
            const closeBtn = alert.querySelector(':scope > [data-slot="close"]');
            await flushBuild();

            expect(alert.querySelectorAll(':scope > [data-slot="body"]').length).toBe(1);
            expect(alert.querySelectorAll(':scope > [data-slot="close"]').length).toBe(1);
            expect(alert.presenter.body).toBe(body);
            expect(alert.presenter.state.closeButton).toBe(closeBtn);

            closeBtn.click();
            expect(alert.open).toBe(false);
        });

        it('adopts ltc-tag body and removable button and emits ltc-remove on click', async () => {
            fixture = mount(`
                <ltc-tag class="ltc-tag" removable data-ssr>
                    <span data-slot="body">Beta</span>
                    <ltc-button variant="icon" data-slot="remove" aria-label="Remove">
                        <ltc-icon library="core" name="close"></ltc-icon>
                    </ltc-button>
                </ltc-tag>
            `);
            const tag = fixture.querySelector('ltc-tag');
            const removeBtn = tag.querySelector(':scope > [data-slot="remove"]');
            await flushBuild();

            let removed = false;
            tag.addEventListener('ltc-remove', () => { removed = true; });
            expect(tag.querySelectorAll(':scope > [data-slot="body"]').length).toBe(1);
            expect(tag.querySelectorAll(':scope > [data-slot="remove"]').length).toBe(1);

            removeBtn.click();
            expect(removed).toBe(true);
        });

        it('adopts ltc-tree-item body, nodes, and chevron and toggles on chevron click', async () => {
            fixture = mount(`
                <ltc-tree class="ltc-tree" data-ssr>
                    <ltc-tree-item class="ltc-tree-item" data-ssr>
                        <div data-slot="body">
                            <ltc-icon class="ltc-chevron" library="core" name="chevron-right"></ltc-icon>
                            Parent
                        </div>
                        <div data-slot="nodes" role="group">
                            <ltc-tree-item class="ltc-tree-item" data-ssr>
                                <div data-slot="body">Child</div>
                            </ltc-tree-item>
                        </div>
                    </ltc-tree-item>
                </ltc-tree>
            `);
            const item = fixture.querySelector('ltc-tree > ltc-tree-item');
            const chevron = item.querySelector('[name="chevron-right"]');
            const nodes = item.querySelector(':scope > [data-slot="nodes"]');
            await flushBuild();

            expect(item.querySelectorAll(':scope > [data-slot="body"]').length).toBe(1);
            expect(item.querySelectorAll(':scope > [data-slot="nodes"]').length).toBe(1);
            expect(item.presenter.nodes).toBe(nodes);
            expect(item.presenter.state.expandIcons).toEqual([chevron]);

            chevron.click();
            expect(item.expanded).toBe(true);
        });

        it('adopts ltc-tabs scroll controls and ltc-tab close button without duplication', async () => {
            fixture = mount(`
                <ltc-tabs class="ltc-tabs" data-ssr>
                    <ltc-tab class="ltc-tab" value="a" active closable data-ssr>
                        General
                        <span data-slot="close" aria-hidden="true"></span>
                    </ltc-tab>
                    <div aria-hidden="true" data-slot="scroll-start"></div>
                    <div aria-hidden="true" data-slot="scroll-end"></div>
                </ltc-tabs>
            `);
            const tabs = fixture.querySelector('ltc-tabs');
            const tab = fixture.querySelector('ltc-tab');
            const start = tabs.querySelector('[data-slot="scroll-start"]');
            const close = tab.querySelector('[data-slot="close"]');
            await flushBuild();

            expect(tabs.querySelectorAll('[data-slot="scroll-start"]').length).toBe(1);
            expect(tabs.querySelectorAll('[data-slot="scroll-end"]').length).toBe(1);
            expect(tabs.presenter.state.scrollStart).toBe(start);
            expect(tab.querySelectorAll('[data-slot="close"]').length).toBe(1);
            expect(tab.presenter.state.closeButton).toBe(close);
        });

        it('adopts pre-rendered svg inside ltc-icon without replacing it', async () => {
            fixture = mount(`
                <ltc-icon class="ltc-icon" library="core" name="check" data-ssr>
                    <svg viewBox="0 0 16 16"><path d="M2 8l4 4 8-8"></path></svg>
                </ltc-icon>
            `);
            const icon = fixture.querySelector('ltc-icon');
            const svg = icon.querySelector('svg');
            await flushBuild();

            expect(icon.querySelector('svg')).toBe(svg);
        });
    });

    describe('Tier 2 components', () => {
        it('adopts ltc-button control, body slot, and caret', async () => {
            fixture = mount(`
                <ltc-button class="ltc-button" color="primary" caret data-ssr>
                    <button type="submit">
                        <span data-slot="body">Save</span>
                        <ltc-icon class="ltc-caret" library="core" name="caret" aria-hidden="true"></ltc-icon>
                    </button>
                </ltc-button>
            `);
            const button = fixture.querySelector('ltc-button');
            const nativeButton = button.querySelector(':scope > button');
            const caret = nativeButton.querySelector('.ltc-caret');
            await flushBuild();

            expect(button.querySelectorAll('button').length).toBe(1);
            expect(button.presenter.control).toBe(nativeButton);
            expect(button.presenter.state.caret).toBe(caret);
            expect(button.text).toBe('Save');
            expect(nativeButton.type).toBe('submit');

            button.disabled = true;
            expect(nativeButton.disabled).toBe(true);
        });

        it('adopts the loading spinner of an ltc-button without duplicating it', async () => {
            fixture = mount(`
                <ltc-button class="ltc-button" loading data-ssr>
                    <button type="button" disabled><ltc-icon class="ltc-loading-spinner"
                        library="core" name="spinner"></ltc-icon><span data-slot="body">Save</span></button>
                </ltc-button>
            `);
            const button = fixture.querySelector('ltc-button');
            const spinner = button.querySelector('.ltc-loading-spinner');
            await flushBuild();

            expect(button.presenter.state.spinner).toBe(spinner);
            expect(button.querySelectorAll('.ltc-loading-spinner').length).toBe(1);
            button.loading = false;
            expect(spinner.isConnected).toBe(false);
            button.loading = true;
            expect(button.control.firstElementChild).toBe(spinner);
        });

        it('adopts ltc-input label, box, native input, and clear button while preserving id and value', async () => {
            fixture = mount(`
                <ltc-input class="ltc-input" label="Email" placeholder="ada@example.com" clearable data-ssr>
                    <label data-slot="label" for="email-field">Email</label>
                    <div class="ltc-input-box">
                        <input id="email-field" type="email" value="ada@example.com">
                        <button type="button" class="ltc-input-clear" tabindex="-1"></button>
                    </div>
                </ltc-input>
            `);
            const field = fixture.querySelector('ltc-input');
            const label = field.querySelector('label');
            const nativeInput = field.querySelector('input');
            const clearBtn = field.querySelector('.ltc-input-clear');
            await flushBuild();

            expect(field.querySelectorAll('input').length).toBe(1);
            expect(field.querySelectorAll('label').length).toBe(1);
            expect(field.querySelectorAll('.ltc-input-clear').length).toBe(1);
            expect(field.presenter.control).toBe(nativeInput);
            expect(field.presenter.state.label).toBe(label);
            expect(nativeInput.id).toBe('email-field');
            expect(label.htmlFor).toBe('email-field');
            expect(nativeInput.placeholder).toBe('ada@example.com');
            expect(field.value).toBe('ada@example.com');

            let cleared = false;
            field.addEventListener('ltc-clear', () => { cleared = true; });
            clearBtn.click();
            expect(cleared).toBe(true);
            expect(field.value).toBe('');
        });

        it('adopts ltc-textarea label and native textarea', async () => {
            fixture = mount(`
                <ltc-textarea class="ltc-textarea" label="Notes" data-ssr>
                    <label data-slot="label" for="notes-field">Notes</label>
                    <textarea id="notes-field" rows="6">Draft text</textarea>
                </ltc-textarea>
            `);
            const field = fixture.querySelector('ltc-textarea');
            const nativeTextarea = field.querySelector('textarea');
            await flushBuild();

            expect(field.querySelectorAll('textarea').length).toBe(1);
            expect(field.presenter.control).toBe(nativeTextarea);
            expect(nativeTextarea.id).toBe('notes-field');
            expect(field.value).toBe('Draft text');
        });

        it('adopts ltc-checkbox label, box, and native checkbox and binds change events', async () => {
            fixture = mount(`
                <ltc-checkbox class="ltc-checkbox" data-ssr>
                    <label data-slot="body">
                        <input type="checkbox" checked>
                        <span class="ltc-checkbox-box"></span>
                        Remember me
                    </label>
                </ltc-checkbox>
            `);
            const checkbox = fixture.querySelector('ltc-checkbox');
            const nativeInput = checkbox.querySelector('input');
            const box = checkbox.querySelector('.ltc-checkbox-box');
            await flushBuild();

            expect(checkbox.querySelectorAll('input').length).toBe(1);
            expect(checkbox.presenter.control).toBe(nativeInput);
            expect(checkbox.presenter.box).toBe(box);
            expect(checkbox.checked).toBe(true);
            expect(checkbox.hasAttribute('checked')).toBe(true);

            nativeInput.click();
            expect(checkbox.checked).toBe(false);
        });

        it('adopts ltc-details, summary, body, and chevron and toggles on summary click', async () => {
            fixture = mount(`
                <ltc-details class="ltc-details" summary="More info" data-ssr>
                    <details>
                        <summary>More info<ltc-icon class="ltc-chevron" library="core" name="chevron-right"></ltc-icon></summary>
                        <div data-slot="body">Details content</div>
                    </details>
                </ltc-details>
            `);
            const details = fixture.querySelector('ltc-details');
            const nativeDetails = details.querySelector(':scope > details');
            const summary = nativeDetails.querySelector(':scope > summary');
            const chevron = summary.querySelector('[name="chevron-right"]');
            await flushBuild();

            expect(details.querySelectorAll('details').length).toBe(1);
            expect(details.presenter.control).toBe(nativeDetails);
            expect(details.presenter.state.expandIcons).toEqual([chevron]);

            summary.click();
            expect(details.open).toBe(true);
        });

        it('adopts ltc-range box, native range input, and label', async () => {
            fixture = mount(`
                <ltc-range class="ltc-range" label="Volume" min="0" max="100" data-ssr>
                    <label data-slot="label" for="vol-field">Volume</label>
                    <div class="ltc-range-box">
                        <input id="vol-field" type="range" min="0" max="100" value="40">
                    </div>
                </ltc-range>
            `);
            const range = fixture.querySelector('ltc-range');
            const nativeInput = range.querySelector('input');
            await flushBuild();

            expect(range.querySelectorAll('input').length).toBe(1);
            expect(range.presenter.control).toBe(nativeInput);
            expect(range.value).toBe(40);
            expect(range.presenter.state.box.style.getPropertyValue('--ltc-range-fraction')).toBe('0.4');
        });

        it('adopts ltc-radio-group and ltc-radio controls', async () => {
            fixture = mount(`
                <ltc-radio-group class="ltc-radio-group" label="Plan" value="pro" data-ssr>
                    <div data-slot="label" id="plan-label">Plan</div>
                    <fieldset data-slot="body" role="presentation">
                        <ltc-radio class="ltc-radio" value="free" data-ssr>
                            <label><input type="radio" value="free"><span data-slot="body">Free</span></label>
                        </ltc-radio>
                        <ltc-radio class="ltc-radio" value="pro" data-ssr>
                            <label><input type="radio" value="pro" checked><span data-slot="body">Pro</span></label>
                        </ltc-radio>
                    </fieldset>
                </ltc-radio-group>
            `);
            const group = fixture.querySelector('ltc-radio-group');
            const radios = [...group.querySelectorAll('ltc-radio')];
            const proInput = radios[1].querySelector('input');
            await flushBuild();

            expect(group.querySelectorAll('fieldset').length).toBe(1);
            expect(radios[1].presenter.control).toBe(proInput);
            expect(radios[1].querySelectorAll('[data-slot="body"]').length).toBe(1);
            expect(group.value).toBe('pro');
            expect(proInput.checked).toBe(true);
        });

        it('adopts ltc-split-panel separator and responds to keyboard repositioning', async () => {
            fixture = mount(`
                <ltc-split-panel class="ltc-split-panel" position="50" data-ssr>
                    <div data-slot="start">Start</div>
                    <div role="separator" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></div>
                    <div data-slot="end">End</div>
                </ltc-split-panel>
            `);
            const panel = fixture.querySelector('ltc-split-panel');
            const separator = panel.querySelector('[role="separator"]');
            await flushBuild();

            expect(panel.querySelectorAll('[role="separator"]').length).toBe(1);
            expect(panel.presenter.divider).toBe(separator);

            separator.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
            expect(panel.position).toBe(51);
        });
    });

    it('falls back cleanly to normal build when data-ssr is set without pre-rendered internals', async () => {
        fixture = mount(`
            <div>
                <ltc-button data-ssr>Fallback Button</ltc-button>
                <ltc-input data-ssr label="Fallback Input"></ltc-input>
            </div>
        `);
        await flushBuild();

        const button = fixture.querySelector('ltc-button');
        const input = fixture.querySelector('ltc-input');

        expect(button.querySelector('button')).toBeTruthy();
        expect(button.text).toBe('Fallback Button');
        expect(input.querySelector('input')).toBeTruthy();
        expect(input.querySelector('label').textContent).toBe('Fallback Input');
    });
});
