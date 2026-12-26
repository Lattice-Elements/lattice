import LatticeComponent from '../../src/core/LatticeComponent.js';
import BadgePresenter from '../../src/components/badge/BadgePresenter.js';
import '../../src/all.js';

describe('BodyText', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => container.remove());

    function mount(markup) {
        container.innerHTML = markup;
        return container.firstElementChild;
    }

    function slot(host, name) {
        return host.querySelector(`[data-slot="${name}"]`);
    }

    it('changes a button label and keeps its control, prefix, suffix, and caret', () => {
        const button = mount(`<ltc-button caret aria-label="Save card">
            <i data-slot="prefix">P</i> Edit <i data-slot="suffix">S</i>
        </ltc-button>`);
        const { control } = button;
        const kept = [slot(button, 'prefix'), slot(button, 'suffix'), slot(button, 'body')];

        expect(button.text).toBe('Edit');
        button.text = 'Save';

        expect(button.text).toBe('Save');
        expect(slot(button, 'body').textContent).toBe('Save');
        expect(control.parentNode).toBe(button);
        for (const node of kept) expect(node.parentNode).toBe(control);
        expect(control.querySelector('.ltc-caret')).not.toBeNull();
        expect(control.getAttribute('aria-label')).toBe('Save card');
    });

    it('changes a tag label and keeps its prefix and remove button', () => {
        const tag = mount('<ltc-tag removable><i data-slot="prefix">P</i>Draft</ltc-tag>');
        const kept = [slot(tag, 'prefix'), slot(tag, 'body'), slot(tag, 'remove')];

        tag.text = 'Final';

        expect(tag.text).toBe('Final');
        expect([...tag.children]).toEqual(kept);
    });

    it('changes badge text, writing values as text and nullish values as empty', () => {
        const badge = mount('<ltc-badge>1</ltc-badge>');
        const body = slot(badge, 'body');

        badge.text = 2;
        expect(body.textContent).toBe('2');
        badge.text = '<b>3</b>';
        expect(body.childElementCount).toBe(0);
        expect(badge.text).toBe('<b>3</b>');
        badge.text = null;
        expect(badge.text).toBe('');
        expect(body.parentNode).toBe(badge);
    });

    it('replaces only unslotted content before the first connection', () => {
        const button = document.createElement('ltc-button');
        button.innerHTML = '<i data-slot="prefix">P</i><!-- note -->Edit';

        expect(button.text).toBe('Edit');
        button.text = 'Save';
        expect(button.text).toBe('Save');
        container.append(button);

        expect(button.text).toBe('Save');
        expect(slot(button, 'body').textContent).toBe('Save');
        expect(slot(button, 'prefix').textContent).toBe('P');
    });

    it('replays text assigned before upgrade', () => {
        class LateBadge extends LatticeComponent.present(BadgePresenter) {
            static defaultTagName = 'ltc-late-text-badge';
        }
        const badge = mount('<ltc-late-text-badge>Old</ltc-late-text-badge>');
        badge.text = 'New';

        LateBadge.register();

        expect(badge.text).toBe('New');
        expect(slot(badge, 'body').textContent).toBe('New');
    });

    it('keeps its text across reconnects', () => {
        const badge = mount('<ltc-badge>Old</ltc-badge>');
        badge.text = 'New';

        badge.remove();
        container.append(badge);

        expect(badge.childNodes.length).toBe(1);
        expect(badge.text).toBe('New');
    });
});
