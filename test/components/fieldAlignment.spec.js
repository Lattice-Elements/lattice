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
            </ltc-select>`;
        for (const element of row.querySelectorAll('*'))
            element.style.boxSizing = boxSizing;
        document.body.append(row);
        return [...row.querySelectorAll('.ltc-input-box, .ltc-select-combobox')];
    }

    for (const boxSizing of ['content-box', 'border-box']) {
        it(`lines up input and select boxes with ${boxSizing} sizing`, () => {
            const tops = mountRow(boxSizing).map(box => box.getBoundingClientRect().top);

            for (const top of tops) expect(top).toBeCloseTo(tops[0], 0);
        });
    }
});
