# Lattice + Tailwind CSS v4

Starter template combining [`@lattice-elements/lattice`](https://github.com/Lattice-Elements/lattice) with Tailwind CSS v4 and Vite.

## Why CSS `@layer` order matters

Lattice wraps component styles in `@layer lattice.components` and `@layer lattice.states`. Declaring the layer order at the top of `src/styles.css` puts Lattice safely above Tailwind's Preflight (`base`) reset while letting Tailwind `utilities` override component styles cleanly without `!important`:

```css
@layer theme, base, lattice.components, lattice.states, components, utilities;

@import "tailwindcss";
@import "@lattice-elements/lattice/theme/lattice-dark.css";
```

## Getting started

```sh
npx degit Lattice-Elements/lattice/templates/tailwind my-lattice-tailwind-app
cd my-lattice-tailwind-app
npm install
npm run dev
```
