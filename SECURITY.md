# Security Policy

## Reporting a Vulnerability

Please report security vulnerabilities privately through
[GitHub Private Vulnerability Reporting](https://github.com/Lattice-Elements/lattice/security/advisories/new)
rather than opening a public issue.

Include a clear description of the issue, affected versions, and minimal
reproduction steps. We will acknowledge reports within 72 hours and coordinate a
fix and disclosure timeline with you.

## Supported Versions

Security fixes are applied to the latest minor release of the current major
version.

## Supply-Chain Security

Lattice is designed to keep its runtime and release surface small and verifiable:

- **Single runtime dependency:** `@floating-ui/dom` is the only package in
  `dependencies`.
- **No install scripts:** The published package defines no `preinstall`,
  `install`, or `postinstall` scripts and ships only the compiled `dist/`
  directory.
- **Automated, provenance-verified publishing:** Releases are published from
  GitHub Actions (`.github/workflows/publish.yml`) using npm Trusted Publishing
  (OIDC) with Sigstore provenance attestations and no long-lived npm tokens.
- **Pinned CI actions:** GitHub Actions workflows pin third-party actions to
  full commit SHAs and run with minimal `GITHUB_TOKEN` permissions.

## Runtime Security Considerations

- **SVG icons (`<ltc-icon>`):** `<ltc-icon>` renders resolved SVG markup
  directly into the light DOM. When parsing an icon (once per unique SVG
  string, before caching), Lattice sanitizes the markup by removing non-SVG
  elements, `<script>`, `<style>`, `<foreignObject>`, and `<handler>` elements,
  animation elements that target `on*` or URL attributes, `on*` event-handler
  attributes, unsafe URL schemes (`javascript:`, `vbscript:`, `data:`), and
  non-fragment `<use>` references. Because icons still render into the light
  DOM, treat this as defense in depth and prefer trusted SVG sources for
  `<ltc-icon src="...">` and custom `IconLibrary` implementations.
