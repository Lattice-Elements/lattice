import type { LatticeIntrinsicElements, LatticeButton } from '@lattice-elements/lattice';

type Equal<A, B> =
    (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

function assertType<T extends true>(): T | void {}

let buttonRef: LatticeButton | null = null;

export const button = (
    <ltc-button
        ref={(el: LatticeButton | null) => { buttonRef = el; }}
        variant="outline"
        color="primary"
        disabled
        aria-label="Save"
        data-slot="suffix"
    >
        Save
    </ltc-button>
);

// @ts-expect-error Unknown variants are rejected in JSX.
export const badButton = <ltc-button variant="primary">Bad</ltc-button>;

// @ts-expect-error Read-only properties are not JSX attributes.
export const badReadonly = <ltc-button control={document.createElement('button')} />;

export const select = (
    <ltc-select
        label="Framework"
        label-position="start"
        max-options-visible={5}
        multiple
        value={['a']}
        onltc-show={event => {
            assertType<Equal<typeof event.detail, null>>();
        }}
    >
        <ltc-option value="a">A</ltc-option>
    </ltc-select>
);

export const dropdown = (
    <ltc-dropdown
        onltc-select={event => {
            event.detail.item.getTextLabel();
        }}
    >
        <ltc-button data-slot="trigger">Open</ltc-button>
        <ltc-menu>
            <ltc-menu-item value="edit">Edit</ltc-menu-item>
        </ltc-menu>
    </ltc-dropdown>
);

export const tabs = <ltc-tabs publish="docs-nav" />;

type ButtonAttrs = LatticeIntrinsicElements['ltc-button'];
assertType<Equal<ButtonAttrs['variant'], 'solid' | 'outline' | 'text' | 'icon' | null | undefined>>();

export { buttonRef };
