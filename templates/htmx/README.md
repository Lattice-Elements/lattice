# Lattice + HTMX

Minimal HTML-over-the-wire example combining [`@lattice-elements/lattice`](https://github.com/Lattice-Elements/lattice) with HTMX and Node's built-in `http` server.

## Why Lattice fits HTMX

- Light-DOM form controls (`<ltc-input>`, `<ltc-select>`) submit native form data directly in `hx-post` requests.
- Server-returned HTML fragments containing `<ltc-card>`, `<ltc-badge>`, and `<ltc-alert>` self-upgrade on DOM insertion with zero re-initialization code.

## Getting started

```sh
npx degit Lattice-Elements/lattice/templates/htmx my-lattice-htmx-app
cd my-lattice-htmx-app
npm install
npm start
```
