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

Lattice is not published to npm yet, and the `lattice` package there is an unrelated
project. For now, build a package from a clone of this repository with Node.js 22 or
newer:

```sh
npm ci
npm pack
```

Then install the resulting file in your project:

```sh
npm install path/to/lattice-1.0.0.tgz
```

## Quick start

In an app with a bundler, import a theme and register the components you use.
`register()` also registers anything they depend on:

```js
import 'lattice/theme/lattice-dark.css';
import { register, LatticeButton, LatticeInput } from 'lattice';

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

For the light theme, use `lattice/theme/lattice-light.css` with `ltc-theme-light`. To
register every component at once, import `lattice/all` or load the bundled
`lattice/lattice.min.js` script.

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
import { register, registerIconLibrary, LatticeButton, UrlIconLibrary } from 'lattice';

registerIconLibrary('default', new UrlIconLibrary(name => `/assets/icons/${name}.svg`));
register(LatticeButton);
```

```html
<ltc-icon name="search"></ltc-icon>
```

## Migrating from Shoelace

See [`docs/_pages/migration-guide.html`](docs/_pages/migration-guide.html) for the
full Shoelace 2.x / Web Awesome 3.x migration guide, including CSS `@layer`
architecture, light-DOM behavioral gotchas, and verification checks.

Lattice also ships a distributable Agent Skill at
[`skills/migrate-from-shoelace/SKILL.md`](skills/migrate-from-shoelace/SKILL.md)
for coding agents (Claude Code, Antigravity, Codex, Cursor, etc.). Copy it into
your project's skills directory before starting a migration:

```sh
mkdir -p .agents/skills
cp -r path/to/lattice/skills/migrate-from-shoelace .agents/skills/
```

## Browser support

Lattice targets current versions of Chrome, Edge, Firefox, and Safari. It relies on
ES2022, custom elements, CSS cascade layers, and native CSS nesting.

## Contributing

See [`DEVELOPMENT.md`](DEVELOPMENT.md) for setup, tests, benchmarks, and the
documentation site.

## License

Lattice is released under the MIT license. Its public API is modeled on
[Shoelace](https://shoelace.style/), and its light and dark palettes are derived from
Shoelace's MIT-licensed themes (Copyright © 2020 A Beautiful Site, LLC).
