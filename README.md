# Lattice

[![CI](https://github.com/Lattice-Elements/lattice/actions/workflows/ci.yml/badge.svg)](https://github.com/Lattice-Elements/lattice/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@lattice-elements/lattice)](https://www.npmjs.com/package/@lattice-elements/lattice)
[![types](https://img.shields.io/npm/types/@lattice-elements/lattice)](https://www.npmjs.com/package/@lattice-elements/lattice)
[![license](https://img.shields.io/npm/l/@lattice-elements/lattice)](LICENSE)
[![docs](https://img.shields.io/badge/docs-lattice.js.org-blue)](https://lattice.js.org)
[![discord](https://img.shields.io/badge/Discord-Join%20the%20chat-5965f2.svg?style=flat&logo=discord&logoColor=white)](https://discord.gg/BG8Y2rGRum)

**Light DOM for a faster web.**

Lattice is an open source library of 40 browser-native custom elements. It builds on
the patterns and success of [Shoelace](https://shoelace.style/), with improvements to
performance and customization.

- **Fast.** Lattice leads or ties in 35 of 37 components in our capacity benchmark
  against Shoelace, Web Awesome, Spectrum, UI5, and Lion, with roughly 3× the median
  capacity of Shoelace.
- **Easy to style.** Components render ordinary elements in the light DOM, so normal
  CSS selectors work and CSS `@layer` keeps global resets and overrides predictable.
- **Themeable.** Light and dark themes define `--ltc-*` tokens for color, spacing,
  radii, and typography.
- **Tree-shakable & minimal supply chain.** Importing a component has no side effects
  until you register it, `@floating-ui/dom` is the only runtime dependency, and the
  package ships with zero install scripts.
- **Extensible.** Elements are thin facades over presenters and mixins that you can
  reuse in your own components.
- **Typed.** TypeScript declarations are included.

## Installation

```bash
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

## Styling & light-DOM tradeoff

Because Lattice renders native controls in light DOM, normal CSS selectors work—and
unlayered global resets (Tailwind Preflight, Bootstrap Reboot, or bare `button { ... }`
rules) can reach into components too. Lattice puts its styles in
`@layer lattice.components, lattice.states`, giving you three clean paths:

1. **CSS `@layer` (recommended):** Declare layer order once so resets stay below Lattice
   and utilities/overrides sit above it:
   ```css
   /* Tailwind CSS v4 */
   @layer theme, base, lattice.components, lattice.states, components, utilities;
   @import "tailwindcss";
   @import "@lattice-elements/lattice/theme/lattice-dark.css";
   ```
   Unlayered resets like Bootstrap can be imported directly into a lower layer with
   `@import "bootstrap/dist/css/bootstrap.min.css" layer(base);`.
2. **Scoped selectors:** In unlayered stylesheets, use `>` direct-child combinators and
   explicit classes instead of bare tag descendants, and guard host `display` rules with
   `:not([hidden])`.
3. **`<ltc-shadow>` (escape hatch):** When embedding Lattice on a page whose global CSS
   you cannot control, wrap the region in `<ltc-shadow><template>...</template></ltc-shadow>`.

Override theme tokens to restyle every component, or target a component's elements
directly inside `@layer overrides`:

```css
.ltc-theme-dark {
  --ltc-color-primary-600: mediumseagreen;
}

@layer overrides {
  .ltc-button > button {
    text-transform: uppercase;
  }
}
```

See [Styling & Light DOM](https://lattice.js.org/styling-and-light-dom) for the full guide and Tailwind Preflight test results.

## Icons

Register a library to choose where `<ltc-icon>` loads its icons from. Register it before
calling `register(...)` so icons already in the page render right away. An icon whose
library isn't registered yet emits `ltc-error`, then loads once the library is registered:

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

```bash
mkdir -p .agents/skills
cp -r path/to/lattice/skills/build-ui-with-lattice .agents/skills/
cp -r path/to/lattice/skills/migrate-from-shoelace .agents/skills/
```

Machine-readable documentation is also published with the docs site at
[`llms.txt`](https://lattice.js.org/llms.txt),
[`llms-full.txt`](https://lattice.js.org/llms-full.txt), and
`/<component>.md` for every component.

## Migrating from Shoelace

See the [migration guide](https://lattice.js.org/migration-guide) for the
full Shoelace 2.x / Web Awesome 3.x migration guide, including CSS `@layer`
architecture, light-DOM behavioral gotchas, and verification checks.

## Browser support

Lattice targets current versions of Chrome, Edge, Firefox, and Safari. It relies on
ES2022, custom elements, CSS cascade layers, and native CSS nesting.

## Security & supply chain

- **One runtime dependency:** `@floating-ui/dom` is the only package in `dependencies`,
  and Lattice ships with no `preinstall`/`install`/`postinstall` scripts.
- **Provenance-verified releases:** Releases are published from GitHub Actions via npm
  Trusted Publishing (OIDC) with Sigstore provenance attestations and no long-lived npm
  tokens.
- **Vulnerability disclosure:** See [`SECURITY.md`](SECURITY.md).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for pull request expectations and
[`DEVELOPMENT.md`](DEVELOPMENT.md) for setup, tests, benchmarks, and the
documentation site.

## License

Lattice is released under the [MIT license](LICENSE). Its public API is modeled on
[Shoelace](https://shoelace.style/), and its light and dark palettes are derived from
Shoelace's MIT-licensed themes (Copyright © 2020 A Beautiful Site, LLC).
