import '../../src/all.js';
import {
    LatticeButton,
    LatticeCheckbox,
    LatticeDetails,
    LatticeIcon,
    LatticeMenuItem,
} from '../../src/components.js';
import LatticeComponent from '../../src/core/LatticeComponent.js';
import register from '../../src/core/register.js';

describe('component registration', () => {
    it('registers every component through the all entry point', () => {
        for (const tagName of [
            'ltc-alert',
            'ltc-badge',
            'ltc-button',
            'ltc-button-group',
            'ltc-card',
            'ltc-checkbox',
            'ltc-context-menu',
            'ltc-details',
            'ltc-divider',
            'ltc-dropdown',
            'ltc-icon',
            'ltc-input',
            'ltc-menu',
            'ltc-menu-bar',
            'ltc-menu-item',
            'ltc-option',
            'ltc-popup',
            'ltc-shadow',
        ]) expect(customElements.get(tagName)).toBeDefined();
    });

    it('registers dependencies recursively', () => {
        class Dependency extends LatticeComponent {
            static defaultTagName = 'ltc-test-registration-dependency';
        }
        class Parent extends LatticeComponent {
            static defaultTagName = 'ltc-test-registration-parent';
            static dependencies = [Dependency];
        }

        register(Parent);

        expect(customElements.get(Dependency.defaultTagName)).toBe(Dependency);
        expect(customElements.get(Parent.defaultTagName)).toBe(Parent);
    });

    it('registers components that depend on each other', () => {
        class First extends LatticeComponent {
            static defaultTagName = 'ltc-test-registration-first';
            static get dependencies() {
                return [Second];
            }
        }
        class Second extends LatticeComponent {
            static defaultTagName = 'ltc-test-registration-second';
            static dependencies = [First];
        }

        register(First);

        expect(customElements.get(First.defaultTagName)).toBe(First);
        expect(customElements.get(Second.defaultTagName)).toBe(Second);
    });

    it('is idempotent for the same constructor and tag', () => {
        class Component extends LatticeComponent {
            static defaultTagName = 'ltc-test-registration-idempotent';
        }

        expect(() => register(Component, Component)).not.toThrow();
        expect(customElements.get(Component.defaultTagName)).toBe(Component);
    });

    it('throws when another constructor occupies the tag', () => {
        const tagName = 'ltc-test-registration-collision';
        class ExistingComponent extends HTMLElement {}
        class Component extends LatticeComponent {
            static defaultTagName = tagName;
        }
        customElements.define(tagName, ExistingComponent);

        expect(() => register(Component)).toThrowError(
            `A different ${tagName} component is already registered.`
        );
    });

    it('supports an explicit custom tag', () => {
        const tagName = 'ltc-test-registration-custom';
        class Component extends LatticeComponent {}

        Component.register(tagName);

        expect(customElements.get(tagName)).toBe(Component);
    });

    it('declares icon dependencies for components that render icons', () => {
        for (const Component of [
            LatticeButton,
            LatticeCheckbox,
            LatticeDetails,
            LatticeMenuItem,
        ]) expect(Component.dependencies).toContain(LatticeIcon);
    });
});
