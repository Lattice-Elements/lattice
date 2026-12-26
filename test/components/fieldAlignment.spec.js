import '../../src/all.js';
import geometryStyles from '../../src/theme/geometry.css';
import typographyStyles from '../../src/theme/typography.css';

describe('field alignment on the last baseline', () => {
    let style;
    let row;

    beforeAll(() => {
        style = document.createElement('style');
        style.textContent = [geometryStyles, typographyStyles].join('\n');
        document.head.append(style);
    });

    afterAll(() => style.remove());

    afterEach(() => row?.remove());

    function mountRow(boxSizing) {
        row = document.createElement('div');
        row.style.cssText = 'display: flex; gap: 8px; align-items: last baseline;';
        row.innerHTML = `
            <ltc-input placeholder="Text">Text</ltc-input>
            <ltc-input type="number" value="4">Number</ltc-input>
            <ltc-input placeholder="Suffix">Suffix
                <ltc-icon data-slot="suffix" library="core" name="check"></ltc-icon>
            </ltc-input>
            <ltc-select label="Select" value="a">
                <ltc-option value="a">Alpha</ltc-option>
            </ltc-select>
            <ltc-input placeholder="Help">Help
                <span data-slot="help-text">Help text long enough that it has to wrap onto a second line</span>
            </ltc-input>
            <ltc-select label="Select help" value="a">
                <ltc-option value="a">Alpha</ltc-option>
                <span data-slot="help-text">Select help</span>
            </ltc-select>
            <ltc-checkbox>Plain</ltc-checkbox>
            <ltc-checkbox>Helped<span data-slot="help-text">Checkbox help</span></ltc-checkbox>`;
        for (const element of row.querySelectorAll('*'))
            element.style.boxSizing = boxSizing;
        document.body.append(row);
        return row;
    }

    function topsOf(selector) {
        return [...row.querySelectorAll(selector)].map(box => box.getBoundingClientRect().top);
    }

    for (const boxSizing of ['content-box', 'border-box']) {
        it(`lines up fields with and without help text with ${boxSizing} sizing`, () => {
            mountRow(boxSizing);
            const fields = topsOf('.ltc-input-box, .ltc-select-combobox');
            const checkboxes = topsOf('.ltc-checkbox > label');

            for (const top of fields) expect(top).toBeCloseTo(fields[0], 0);
            expect(checkboxes[1]).toBeCloseTo(checkboxes[0], 0);
        });
    }

    it('wraps help text at the width of the control instead of widening the field', () => {
        mountRow('border-box');
        row.style.width = '4000px';
        const plain = row.querySelector('ltc-input');
        const field = row.querySelector('ltc-input:has([data-slot="help-text"])');
        const help = field.querySelector('[data-slot="help-text"]');

        expect(field.getBoundingClientRect().width).toBeCloseTo(
            plain.getBoundingClientRect().width, 0);
        expect(help.getBoundingClientRect().height).toBeGreaterThan(
            parseFloat(getComputedStyle(help).fontSize) * 2);
    });

    const selectOptions = '<ltc-option value="a">Alpha</ltc-option>';

    for (const [tag, boxSelector, clearSelector, options] of [
        ['ltc-input', '.ltc-input-box', '.ltc-input-clear', ''],
        ['ltc-select', '.ltc-select-combobox', '.ltc-select-clear', selectOptions],
    ]) {
        it(`gives the ${tag} clear button a 1.25em target without growing the field`, () => {
            row = document.createElement('div');
            row.innerHTML = `
                <${tag} label="Plain" value="a">${options}</${tag}>
                <${tag} label="Clearable" value="a" clearable>${options}</${tag}>`;
            document.body.append(row);
            const [plain, clearable] = row.querySelectorAll(boxSelector);
            const clear = row.querySelector(`[clearable] ${clearSelector}`).getBoundingClientRect();
            const fontSize = parseFloat(getComputedStyle(clearable).fontSize);

            expect(clearable.getBoundingClientRect().height).toBeCloseTo(
                plain.getBoundingClientRect().height, 0);
            expect(clear.width).toBeCloseTo(fontSize * 1.25, 0);
            expect(clear.height).toBeCloseTo(fontSize * 1.25, 0);
        });
    }
});
