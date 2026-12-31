# CSS performance

Lattice renders thousands of components per page in its target applications, so the cost of matching its selectors and laying out its nodes is paid per instance. This file lists which CSS patterns are cheap, moderate, and expensive in Chromium, with the measurements behind each rating and the replacement to reach for. `npm run lint:css` enforces the expensive patterns as errors and flags the lintable moderate patterns as warnings.

Write stupid-simple CSS: a component class, direct-child combinators, attributes, and native pseudo-classes. It is the fastest CSS to match and the easiest to read.

## Measuring

```sh
npm run bench:css
npm run bench:css -- --filter ":has" --rounds 11
```

`tasks/css-cost.js` renders a grid of hosts (`--hosts`, default 2,000), each with a button and two spans, and adds `--rules` (default 200) generated rules for each variant in `tasks/css-cost-variants.js`. It reports three timings against the variant's reference:

- **First render**: insert the hosts and force style and layout.
- **Restyle**: toggle an attribute on every host.
- **Child change**: toggle `data-slot` on every host's inner span.

Every sample uses a fresh page. Rounds interleave the variants in alternating order, and each figure is the median. Run it with the machine otherwise idle, since background load easily shifts results by 10%. To add a pattern, add a variant to `tasks/css-cost-variants.js` against the closest reference.

The figures below come from a run on 2026-12-30 (Chromium, 2,000 hosts, 200 rules) of the script's predecessor. Rows marked pending were added to the benchmark afterward; fill them in from `npm run bench:css` on an idle machine. Treat differences under about 5% as noise.

## Expensive: lint errors

These patterns are banned. `stylelint.config.js` rejects them, and a disable needs the approval described under [Exceptions](#exceptions).

| Pattern | First render | Restyle | Child change | Why |
| --- | --- | --- | --- | --- |
| `:has()` on the subject | +59% | 4× | 14× | Chromium must re-evaluate `:has()` rules whenever any descendant changes. |
| One `:has()` rule anywhere in the sheet | ~0% | ~0% | 3× | Turns on `:has()` invalidation for the whole document. |
| `:is()` / `:where()` as the subject | +26% | +44% | | The rule loses its tag or class bucket, so it is tried against every element. |
| `:is()` in the compound before `>` | pending | pending | | Loses the ancestor fast-reject filter. |
| `:nth-child()` and the `:nth-*()` family | +19% | 2.6× | | Needs sibling counting, and sibling changes invalidate it. |
| `:not()` with a selector list | pending | pending | | Matched like `:is()` inside `:not()`. |

Nesting with `&` used to belong here: in the browser, one level of nesting cost +6% first render and +75% restyle, and two levels +37% and about 3×, because Chromium matches `&` like `:is()`. The build now flattens nesting into plain selectors (`flatCssPlugin` in `tasks/esbuild.js`), and `npm run validate:package` fails if any shipped CSS still contains `&`. Write nesting freely in source.

## Moderate: warnings where lintable

Use these when they are the simplest way to express the design, and not on nodes that every instance of a common component renders when a cheaper option exists. Stylelint warns on the ones it can recognize; since lint runs with `--max-warnings 0`, each use needs a disable with a reason.

| Pattern | Cost | Linted | Prefer |
| --- | --- | --- | --- |
| `display: grid` on small slot wrappers | +180% vs `inline` | yes | Block or inline flow, margins |
| `display: grid` on the host | +33% | yes | Flex or block flow |
| `display: inline-flex` / `flex` on small slot wrappers | +41% vs `inline-block` | no | `inline-block` with `vertical-align`, or flow layout |
| `container-type` and `@container` | +17% | yes | An attribute the presenter sets |
| Universal `*` | pending | yes | A tag, class, or `[data-slot]` |
| `::before` / `::after` with `content` on every instance | +27% (button: −16% capacity) | no | Only on the instances that show it, or a real part |
| Simple `:not()` | +5% / +50% restyle | no | An attribute for the positive case |
| `:not(:last-child)` | +13% / 2× restyle | no | Margins on `:first-child`, or `gap` |
| `+` / `~` sibling combinators | 0–10% / +35–60% restyle | no | Fine for native state (see below) |
| `:first-child` / `:last-child` | 0–10% / +35–60% restyle | no | Fine when it saves a presenter attribute |

Grid is the right tool for two-dimensional layouts such as `label-position="start"`, the router's stacked views, and the split panel's tracks. Those uses carry a described disable.

## Cheap

These are within noise: custom properties (including 20 per host), `@layer`, attribute selectors on the host, direct-child and descendant combinators with a class or tag subject, explicit selector lists (`> button, > a`), `:hover`, `:focus-visible`, `:focus-within`, `:checked`, `:disabled`, `:defined`, transitions, and `box-shadow`.

## Replacements

**Native state through a sibling.** Put the native control before the element it styles and use `+`. The checkbox renders its input before `.ltc-checkbox-box` and styles `> label > input:checked + .ltc-checkbox-box`. The radio wraps its content in `span[data-slot="body"]` after the input and styles `input:checked + [data-slot="body"]`.

**Presenter-derived attributes.** When the presenter already knows a fact, reflect it as an attribute instead of asking CSS to discover it. Current examples:

- `data-buttons` on the radio group body when its radios use `variant="button"` (`RadioGroupPresenter.syncButtonLayout`).
- `data-prefixed` on a menu when any item has a prefix (`MenuPresenter.syncPrefixAlignment`).
- `data-holds-checked` on menu items that lead to the chosen item (`MenuMode.markCheckedPaths`).
- `data-custom-icon` on clear buttons and select triggers that hold a slotted icon (`placeSlottedIcon` in `IconSlots.js`).

**Child margins instead of `:has()` padding.** Rather than changing a button's padding when it has a prefix, give the prefix a margin that offsets the padding: `margin-inline-start: calc(var(--ltc-button-gap) - var(--ltc-button-spacing))`. Tags and inputs use the same approach.

**Explicit selector lists.** Write `> button, > a` instead of `> :is(button, a)`, and chain `:not(:disabled):not([aria-disabled="true"])` instead of listing selectors in one `:not()`.

**`:focus-within`** instead of `:has(:focus-visible)` for highlighting a container.

**Flex baseline participation** keeps buttons with icons on the text baseline. A flex container takes its baseline from the items aligned with `align-items: baseline`, so the button aligns its label by baseline, centers icons and the caret with `align-self: center`, and sets `line-height` to the button's inner height to center the label. This replaced a `:has()` rule that added a zero-width `::before`, and needs no pseudo-element.

**Lazy parts.** Generated nodes that most instances never show belong behind a trigger. Tabs adds its scroll arrows on the first pointer hover or focus instead of on build.

## Evidence from components

The December 2026 capacity regressions came from these patterns. Each figure is a capacity A/B (components rendered within the time budget) with every component measured in its own browser.

| Component | Cause | Capacity cost |
| --- | --- | --- |
| Button | `:has()` rules for prefix and suffix padding | −18% |
| Button, tag | `:is(button, a)` | −6 to −8% |
| Button | Always-on baseline `::before` (tried as a `:has()` replacement) | −16% |
| Input | `inline-flex` on the prefix and suffix spans | −2% (kept: block slots would split an icon from its text) |
| Tabs | Building both scroll arrows eagerly | the whole regression; lazy arrows render 20% more |
| Popup, tag, select, button, menu, input | Shipping nested CSS unflattened | −17%, −10%, −4%, −3%, −3%, −1% |

## Exceptions

A pattern on these lists is sometimes the only practical way to get a behavior. Disable the rule for one line and say why:

```css
/* stylelint-disable-next-line selector-pseudo-class-disallowed-list -- a hidden panel must collapse the tracks, and no later sibling can do it */
```

Stylelint rejects disables without a `--` description and disables that suppress nothing. An expensive pattern needs the maintainer's approval before it is added; a moderate one needs only the description. Current exceptions:

- **Split panel** uses `:has()` three times, so a hidden panel can collapse the grid tracks, and uses `display: grid` for those tracks. Split panels are rare per page.
- **Tabs** uses `container-type` and two `@container` scroll-state queries, so the arrows show and hide without script.
- **Router** uses `display: grid` so overlapping views share one cell during transitions.
- **Input, range, select, and textarea** use `display: grid` for the opt-in `label-position="start"` layout.
- **Button group** uses `> * > .ltc-button` for buttons inside a wrapper such as a tooltip.
- **`theme/undefined.css`** mirrors the router and split panel grids before upgrade.
