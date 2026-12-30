import '../../src/all.js';
import { escapeHtml, render, supportedSsrTags } from '../../src/ssr.js';

function flushBuild() {
    return new Promise(resolve => {
        requestAnimationFrame(() => resolve());
    });
}

describe('SSR HTML generator (@lattice-elements/lattice/ssr)', () => {
    let fixture;

    afterEach(() => {
        fixture?.remove();
        fixture = null;
    });

    it('escapes HTML special characters in text and attribute values', () => {
        expect(escapeHtml('<script>"a" & \'b\'</script>'))
            .toBe('&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;');

        const html = render('ltc-button', {
            attrs: { 'aria-label': 'Save "draft"' },
            text: '<Save & Close>',
        });

        expect(html).toContain('aria-label="Save &quot;draft&quot;"');
        expect(html).toContain('&lt;Save &amp; Close&gt;');
    });

    it('emits valid adoptable markup for Tier 1 and Tier 2 components', async () => {
        fixture = document.createElement('div');
        fixture.innerHTML = [
            render('ltc-card', {
                slots: { header: 'Title', footer: 'Footer' },
                body: '<p>Body</p>',
            }),
            render('ltc-alert', {
                attrs: { open: true, closable: true, color: 'success' },
                text: 'Saved',
            }),
            render('ltc-tag', {
                attrs: { removable: true, pill: true },
                text: 'Beta',
            }),
            render('ltc-button', {
                attrs: { color: 'primary', type: 'submit', caret: true },
                text: 'Submit',
            }),
            render('ltc-input', {
                attrs: {
                    id: 'ssr-email',
                    name: 'email',
                    type: 'email',
                    label: 'Email',
                    value: 'ada@example.com',
                    clearable: true,
                    required: true,
                },
            }),
            render('ltc-textarea', {
                attrs: { id: 'ssr-notes', label: 'Notes', rows: 5, value: 'Hello' },
            }),
            render('ltc-checkbox', {
                attrs: { name: 'agree', checked: true },
                text: 'Agree',
            }),
            render('ltc-details', {
                attrs: { summary: 'More' },
                text: 'Details body',
            }),
            render('ltc-range', {
                attrs: { id: 'ssr-vol', label: 'Volume', min: 0, max: 100, value: 60 },
            }),
            render('ltc-radio-group', {
                attrs: { id: 'ssr-plan', label: 'Plan', value: 'pro' },
                body: render('ltc-radio', { attrs: { value: 'free' }, text: 'Free' })
                    + render('ltc-radio', { attrs: { value: 'pro', checked: true }, text: 'Pro' }),
            }),
            render('ltc-split-panel', {
                attrs: { position: 35 },
                slots: { start: 'Left', end: 'Right' },
            }),
            render('ltc-tabs', {
                body: render('ltc-tab', { attrs: { value: 'a', active: true, closable: true }, text: 'A' }),
            }),
            render('ltc-tree', {
                body: render('ltc-tree-item', {
                    text: 'Root',
                    slots: { nodes: render('ltc-tree-item', { text: 'Leaf' }) },
                }),
            }),
            render('ltc-progress-bar', { attrs: { value: 45, label: 'Upload' } }),
        ].join('');

        const nativeInput = fixture.querySelector('#ssr-email input');
        const nativeButton = fixture.querySelector('ltc-button[color="primary"] > button');
        const nativeCheckbox = fixture.querySelector('ltc-checkbox input');
        const nativeDetails = fixture.querySelector('ltc-details > details');
        const separator = fixture.querySelector('ltc-split-panel > [role="separator"]');

        document.body.append(fixture);
        await flushBuild();

        expect(fixture.querySelector('#ssr-email').presenter.control).toBe(nativeInput);
        expect(fixture.querySelector('#ssr-email').value).toBe('ada@example.com');
        expect(fixture.querySelector('#ssr-email label').htmlFor).toBe('ssr-email-control');
        expect(fixture.querySelector('#ssr-email .ltc-input-clear').getAttribute('aria-label'))
            .toBe('Clear entry');
        expect(fixture.querySelector('ltc-button[color="primary"]').presenter.control).toBe(nativeButton);
        expect(fixture.querySelector('ltc-checkbox').presenter.control).toBe(nativeCheckbox);
        expect(fixture.querySelector('ltc-checkbox').checked).toBe(true);
        expect(fixture.querySelector('ltc-details').presenter.control).toBe(nativeDetails);
        expect(fixture.querySelector('ltc-split-panel').presenter.divider).toBe(separator);
        expect(fixture.querySelector('ltc-split-panel').position).toBe(35);
        expect(fixture.querySelector('ltc-card').querySelectorAll(':scope > [data-slot="body"]').length).toBe(1);
        expect(fixture.querySelector('ltc-alert').querySelectorAll(':scope > [data-slot="close"]').length).toBe(1);
        expect(fixture.querySelector('ltc-tag').querySelectorAll(':scope > [data-slot="remove"]').length).toBe(1);
        expect(fixture.querySelector('ltc-range').value).toBe(60);
        expect(fixture.querySelector('ltc-radio-group').value).toBe('pro');
        expect(fixture.querySelector('ltc-progress-bar').getAttribute('aria-valuenow')).toBe('45');
    });

    it('renders unsupported Tier 3 tags without data-ssr so they fall back to :not(:defined)', () => {
        const html = render('ltc-dialog', {
            attrs: { label: 'Confirm' },
            text: 'Are you sure?',
        });

        expect(html).not.toContain('data-ssr');
        expect(html).toContain('class="ltc-dialog"');
        expect(supportedSsrTags).toContain('ltc-input');
        expect(supportedSsrTags).not.toContain('ltc-dialog');
    });
});
