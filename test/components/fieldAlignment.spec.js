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
                <span data-slot="help-text">Help text that may wrap onto a second line</span>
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
});
