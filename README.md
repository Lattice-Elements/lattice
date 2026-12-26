# Lattice

**Light DOM for a faster web.**

Lattice is an open source library of 34 browser-native custom elements. It builds on
the patterns and success of [Shoelace](https://shoelace.style/), with improvements to
performance and customization.

- **Fast.** Lattice leads or ties in 34 of 36 components in our capacity benchmark
  against Shoelace, Web Awesome, Spectrum, UI5, and Lion, with roughly 3× the median
  capacity of Shoelace.
- **Easy to style.** Components render ordinary elements in the light DOM, so normal
  CSS selectors work and your unlayered rules always take precedence.
- **Themeable.** Light and dark themes define `--ltc-*` tokens for color, spacing,
  radii, and typography.
- **Tree-shakable.** Importing a component has no side effects until you register it,
  and `@floating-ui/dom` is the only runtime dependency.
- **Extensible.** Elements are thin facades over presenters and mixins that you can
  reuse in your own components.
- **Typed.** TypeScript declarations are included.

## Installation

```sh
npm install @lattice-elements/lattice
```

## Quick start

In an app with a bundler, import a theme and register the components you use.
`register()` also registers anything they depend on:

```js
import '@lattice-elements/lattice/theme/lattice-dark.css';
import { register, LatticeButton, LatticeInput } from '@lattice-elements/lattice';

register(LatticeButton, LatticeInput);
```

Add the matching theme class to your page, then use the elements in HTML:

```html
<html lang="en" class="ltc-theme-dark">
  <body>
    <ltc-input label="Name" placeholder="Ada Lovelace" clearable></ltc-input>
    <ltc-button color="primary">Continue</ltc-button>
  </body>
</html>
```

For the light theme, use `@lattice-elements/lattice/theme/lattice-light.css` with
`ltc-theme-light`. To register every component at once, import
`@lattice-elements/lattice/all` or load the bundled
`@lattice-elements/lattice/lattice.min.js` script.

## Starter templates

Ready-made starters live in [`templates/`](templates/):

| Template | Stack | Quick start |
| --- | --- | --- |
| [`vite-ts`](templates/vite-ts) | Vite + TypeScript | `npx degit Lattice-Elements/lattice/templates/vite-ts my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/vite-ts)) |
| [`tailwind`](templates/tailwind) | Vite + Tailwind CSS v4 | `npx degit Lattice-Elements/lattice/templates/tailwind my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/tailwind)) |
| [`astro`](templates/astro) | Astro 5 + View Transitions | `npx degit Lattice-Elements/lattice/templates/astro my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/astro)) |
| [`html-cdn`](templates/html-cdn) | Zero-build HTML + CDN | `npx degit Lattice-Elements/lattice/templates/html-cdn my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/html-cdn)) |
| [`htmx`](templates/htmx) | HTMX + Node HTTP | `npx degit Lattice-Elements/lattice/templates/htmx my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/htmx)) |
| [`extending-lattice`](templates/extending-lattice) | Vite + Custom Presenter | `npx degit Lattice-Elements/lattice/templates/extending-lattice my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/extending-lattice)) |
| [`react-19`](templates/react-19) | Vite + React 19 + TS | `npx degit Lattice-Elements/lattice/templates/react-19 my-app` ([StackBlitz](https://stackblitz.com/github/Lattice-Elements/lattice/tree/master/templates/react-19)) |

## Styling

Override theme tokens to restyle every component, or target a component's elements
directly:

```css
.ltc-theme-dark {
  --ltc-color-primary-600: mediumseagreen;
}

ltc-button > button {
  text-transform: uppercase;
}
```

## Icons

Register a library to choose where `<ltc-icon>` loads its icons from. Do this before
registering any components, since some of them register `<ltc-icon>` too:

```js
import {
  LatticeButton,
  register,
  registerIconLibrary,
  UrlIconLibrary,
} from '@lattice-elements/lattice';

registerIconLibrary('default', new UrlIconLibrary(name => `/assets/icons/${name}.svg`));
register(LatticeButton);
```

```html
<ltc-icon name="search"></ltc-icon>
```

## AI agent skills and docs

Lattice ships distributable Agent Skills for coding agents (Claude Code, Antigravity,
Codex, Cursor, etc.):

- [`skills/build-ui-with-lattice/SKILL.md`](skills/build-ui-with-lattice/SKILL.md) —
  teaches Lattice conventions (`register()`, theme classes, `data-slot`, CSS `@layer`,
  icon libraries, and light-DOM lifecycle).
- [`skills/migrate-from-shoelace/SKILL.md`](skills/migrate-from-shoelace/SKILL.md) —
  step-by-step playbook for migrating from Shoelace 2.x or Web Awesome 3.x.

Copy either skill into your project's skills directory:

```sh
mkdir -p .agents/skills
cp -r path/to/lattice/skills/build-ui-with-lattice .agents/skills/
cp -r path/to/lattice/skills/migrate-from-shoelace .agents/skills/
```

Machine-readable documentation is also published with the docs site at
[`llms.txt`](https://lattice-elements.github.io/lattice/llms.txt),
[`llms-full.txt`](https://lattice-elements.github.io/lattice/llms-full.txt), and
`/<component>.md` for every component.

## Migrating from Shoelace

See [`docs/_pages/migration-guide.html`](docs/_pages/migration-guide.html) for the
full Shoelace 2.x / Web Awesome 3.x migration guide, including CSS `@layer`
architecture, light-DOM behavioral gotchas, and verification checks.

## Browser support

Lattice targets current versions of Chrome, Edge, Firefox, and Safari. It relies on
ES2022, custom elements, CSS cascade layers, and native CSS nesting.

## Contributing

See [`DEVELOPMENT.md`](DEVELOPMENT.md) for setup, tests, benchmarks, and the
documentation site.

## License

Lattice is released under the [MIT license](LICENSE). Its public API is modeled on
[Shoelace](https://shoelace.style/), and its light and dark palettes are derived from
Shoelace's MIT-licensed themes (Copyright © 2020 A Beautiful Site, LLC).
