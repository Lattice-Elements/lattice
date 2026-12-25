import { refreshTranslations, registerTranslation } from '../../src/index.js';
import { translate } from '../../src/core/localization.js';
import '../../src/all.js';

describe('localization', () => {
    let container;

    afterEach(() => container?.remove());

    function mount(html, lang = '') {
        container = document.createElement('div');
        if (lang) container.lang = lang;
        container.innerHTML = html;
        document.body.append(container);
        return container.firstElementChild;
    }

    function generatedLabels(root) {
        return {
            close: root.querySelector('ltc-dialog [data-slot="close"]')?.ariaLabel,
            remove: root.querySelector('ltc-tag [data-slot="remove"]')?.ariaLabel,
            alertClose: root.querySelector('ltc-alert [data-slot="close"]')?.ariaLabel,
            clear: root.querySelector('ltc-select .ltc-select-clear')?.ariaLabel,
            progress: root.querySelector('ltc-progress-bar')?.ariaLabel,
            resize: root.querySelector('ltc-split-panel [role="separator"]')?.ariaLabel,
        };
    }

    const FIXTURE = `<div>
        <ltc-dialog label="Dialog"></ltc-dialog>
        <ltc-tag removable>Tag</ltc-tag>
        <ltc-alert closable>Alert</ltc-alert>
        <ltc-select clearable><ltc-option value="a">A</ltc-option></ltc-select>
        <ltc-progress-bar value="20"></ltc-progress-bar>
        <ltc-split-panel>
            <div data-slot="start"></div>
            <div data-slot="end"></div>
        </ltc-split-panel>
    </div>`;

    it('labels generated controls in English by default', () => {
        expect(generatedLabels(mount(FIXTURE))).toEqual({
            close: 'Close',
            remove: 'Remove',
            alertClose: 'Close',
            clear: 'Clear entry',
            progress: 'Progress',
            resize: 'Resize',
        });
    });

    it('uses the translation for the nearest lang, then its base language', () => {
        registerTranslation({
            $code: 'fr',
            close: 'Fermer',
            remove: 'Retirer',
            clearEntry: 'Effacer',
            progress: 'Progression',
            resize: 'Redimensionner',
        });

        expect(generatedLabels(mount(FIXTURE, 'fr-CA'))).toEqual({
            close: 'Fermer',
            remove: 'Retirer',
            alertClose: 'Fermer',
            clear: 'Effacer',
            progress: 'Progression',
            resize: 'Redimensionner',
        });
    });

    it('falls back to English for terms a translation leaves out', () => {
        registerTranslation({ $code: 'de', close: 'Schließen' });
        const root = mount(FIXTURE, 'de');

        expect(generatedLabels(root).close).toBe('Schließen');
        expect(generatedLabels(root).resize).toBe('Resize');
    });

    it('relabels built components when a translation is registered', () => {
        const root = mount(FIXTURE, 'es');
        expect(generatedLabels(root).close).toBe('Close');

        registerTranslation({ $code: 'es', close: 'Cerrar', progress: 'Progreso' });

        expect(generatedLabels(root).close).toBe('Cerrar');
        expect(generatedLabels(root).progress).toBe('Progreso');
    });

    it('relabels components after the language changes and translations refresh', () => {
        registerTranslation({ $code: 'nl', resize: 'Formaat wijzigen' });
        const root = mount(FIXTURE);

        container.lang = 'nl';
        refreshTranslations();

        expect(generatedLabels(root).resize).toBe('Formaat wijzigen');
    });

    it('keeps an explicit progress bar label over the translated default', () => {
        registerTranslation({ $code: 'sv', progress: 'Fortschritt' });
        const bar = mount('<ltc-progress-bar label="Upload"></ltc-progress-bar>', 'sv');

        refreshTranslations();
        expect(bar.ariaLabel).toBe('Upload');
        bar.label = '';
        expect(bar.ariaLabel).toBe('Fortschritt');
    });

    it('refreshes components inside ltc-shadow roots', () => {
        const shadow = mount(`<ltc-shadow lang="pt">
            <template><ltc-tag removable>Tag</ltc-tag></template>
        </ltc-shadow>`);

        registerTranslation({ $code: 'pt', remove: 'Quitar' });

        expect(generatedLabels(shadow.shadowRoot).remove).toBe('Quitar');
    });

    it('passes arguments to function terms', () => {
        registerTranslation({
            $code: 'it',
            selected: count => `${count} selected`,
        });
        const element = mount('<span></span>', 'it');

        expect(translate(element, 'selected', 3)).toBe('3 selected');
    });
});
