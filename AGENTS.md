# AGENTS.md

Before completing a code-changing task:
- Run `npm test` after the final edit. Do not introduce new failures; compare against the failures present before your change.
- Run `npm run lint` after the final edit. It runs ESLint and Stylelint and must exit cleanly with no warnings; do not add `eslint-disable` comments or relax rules to get there. Stylelint disables are allowed only as `CSS-PERFORMANCE.md` describes.
- After changing docs examples, component doc blocks, or docs tooling, also run `npm run build:docs` and `npm run test:docs`.
- After changing a component's docs examples or CSS, run `npm run review:docs -- <slug>` and inspect every contact sheet in `build/docs-review/<slug>/`. Check that each example demonstrates its feature at 1920x1080, that controls stay reachable, and that the report's warnings are deliberate.
- After adding or removing a component, or publishing capacity results, run `npm run fix:counts` so written component counts and benchmark figures (leads, ratios, and the trailing-components table) in the README, skills, `context7.json`, and docs pages match; `npm run test:counts` and `test:docs` fail when they drift.
- After changing exports, entry points, or the build, also run `npm run build`, `npm run validate:package`, `npm run test:types`, and `npm run test:package`.
- Fix failures rather than weakening tests or checks.
- Report validation results and any unresolved blockers, including failures that predate your change.
- Remove any comments added in the diff that rule 10 does not allow.

## 1. Design Priorities

**1.1.** Lattice exists to be fast. Do not regress rendering or lifecycle performance for convenience. Treat per-instance work in constructors, `build()`, and watchers as hot paths.

**1.2.** Within that constraint, optimize for developer experience: readability, ease of modification, and ease of adding future capabilities, both for library authors and for consumers extending components.

**1.3.** Prefer elegant, simple designs with low cognitive complexity. Do not optimize for minimum line count or minimum file count.

**1.4.** Prefer familiar, consistently applied architectural patterns over locally smaller implementations when the familiar pattern makes the code easier to understand and extend.

**1.5.** Prefer designs where adding a new capability is localized: ideally, new behavior can be added without modifying or understanding unrelated existing implementations.

## 2. Control Flow

**2.1.** Keep control flow flat. Avoid nesting loops and conditionals. Place conditional logic at function boundaries: early guards or final result selection. If conditionals or ternaries interrupt a function's main work, extract focused helpers.

**2.2.** Avoid `else`. Use `return`, `continue`, and `break` to terminate cases early and keep the remaining path unindented.

**2.3.** Do not use `switch` statements.

**2.4.** Avoid conditional dispatch chains. Represent variation structurally with separate functions, classes, mixins, or design patterns instead.

**2.5.** A single ternary is acceptable in a variable assignment or return statement when immediately readable. Avoid dense ternaries and do not nest them.

**2.6.** Prefer straightforward imperative control flow when functional composition would introduce nesting or obscure execution order. Simple `for` loops with `continue` are often preferable to nested `map`, `filter`, or `flatMap` expressions.

## 3. Structural Dispatch and Strategies

**3.1.** Prefer structural dispatch over conditional dispatch. When several behaviors implement the same concept, represent them as separate implementations rather than branches in one function.

**3.2.** The Strategy pattern is a favored pattern in this codebase. Seriously consider it for most problems involving varying behavior, multiple cases, recognition, or dispatch. Existing examples: the select mode registry in `src/components/select/selectModes.js`, the `attach` map in `InputPresenter`, and `tasks/docs/jsDocStrategies.js`.

**3.3.** Strategy systems should normally use an explicitly ordered registry. The first matching strategy owns the input.

**3.4.** Matching should normally be a static/class-level operation. Construct a strategy instance only after that strategy matches.

**3.5.** Compute or parse matching state once and pass it into the strategy instance. Do not repeat recognition work during execution.

**3.6.** Put shared mechanics in the base strategy. Concrete strategies should contain only the policy or behavior that varies.

**3.7.** Prefer inheritance when strategies share meaningful implementation behavior.

**3.8.** Adding a new strategy should normally require only adding its implementation and registering it at the appropriate priority. Avoid designs that require editing existing strategies to add a new case.

## 4. Semantic Modeling and State

**4.1.** Convert compact, encoded, or protocol-specific representations into semantic program concepts at their boundary. Attribute strings become typed values through the codecs in `src/core/propertyValues.js`.

**4.2.** Do not spread magic values or knowledge of external encodings through application logic. Prefer properties such as `isLeaf` over repeated interpretation of raw DOM state.

**4.3.** Store canonical or useful intermediate state on the object that owns it. Presenter-internal nodes and bookkeeping belong in `this.state`; public state belongs in the host's attributes or the native control.

**4.4.** Prefer getters for inexpensive derived state so work is deferred until needed.

**4.5.** If derived state is expensive or repeatedly accessed, cache it on the instance rather than eagerly computing unrelated state.

## 5. Responsibilities and Modules

**5.1.** Follow the single responsibility principle for functions, classes, and files.

**5.2.** Treat files as architectural units, not containers for loosely related code. Prefer several small, focused files over large multi-purpose files.

**5.3.** A module should expose a small, coherent concept. Keep orchestration, generic mechanisms, and component-specific policies separate when they are distinct responsibilities.

**5.4.** Keep functions small and focused enough that their control flow and purpose can be understood locally.

**5.5.** Put regular expressions in named variables at file scope. Simple patterns with one to three characters in their body may remain inline, as may patterns in spec files.

**5.6.** Keep the library tree-shakable. Importing a component module must not register it or cause other side effects; registration happens only through `register()` or `src/all.js`. A component must not import `src/components.js` or unrelated components.

**5.7.** Get approval before adding a runtime dependency. `@floating-ui/dom` is the only one.

## 6. Robustness

**6.1.** Practice concrete defensiveness, not speculative defensiveness. Add validation or guards for specific, plausible failure modes rather than hypothetical misuse.

**6.2.** Do not introduce precautionary complexity unless it protects against a known problem or materially improves correctness.

**6.3.** Localize recoverable failures when practical. A problem with one operation should not automatically invalidate unrelated operations.

**6.4.** Prefer warning and safely skipping an individual operation over aborting the entire run when continued execution is safe.

**6.5.** Never perform a destructive operation when a known required precondition is unsatisfied.

**6.6.** Components must survive the custom element lifecycle edge cases: properties set before upgrade, attributes present at upgrade, repeated disconnect and reconnect, and children appended before or after the first connection. Building twice, duplicating generated nodes, and leaking listeners across reconnects are known failure modes.

## 7. Component Architecture

**7.1.** A component lives in `src/components/<slug>/` as three files: `Lattice<Name>.js` (the custom element, its doc block, `defaultTagName`, and `dependencies`), `<Name>Presenter.js` (behavior), and `<name>.css` (styles, assigned to `static styles`). Export the element from `src/components.js` and the presenter from `src/presenters.js`, keeping both alphabetical.

**7.2.** Keep elements thin. `LatticeComponent.present(Presenter)` builds the facade; behavior belongs in the presenter. Add members to the element class only when they are genuinely element-level, such as a static marker.

**7.3.** Compose properties from mixins. Reuse the shared mixins in `src/mixins/properties.js` before creating new ones, and create new ones with the `Attribute`, `ControlAttribute`, and `ControlProperty` factories. Use `Attribute` for state reflected on the host, `ControlAttribute` for attributes forwarded to the native control, and `ControlProperty` for IDL properties forwarded to the native control.

**7.4.** Put reusable behavior in a behavior mixin under `src/mixins/` following the existing shape: an `id`, optional `init` that registers watchers, and optional `afterBuild` run after build. Model each node a component generates, such as a close button, spinner, or label, as a part: a static class extending `src/core/Part.js` with a `key`, the `selector` that finds a server-rendered copy, `create`, `bind` for listeners and localized terms, and optional `container` and `attach` to place it. Shared parts live in `src/parts/`; component parts live beside their presenter. A mixin contributes default parts through `parts`, and `togglesParts` (`src/mixins/factories/togglesParts.js`) shows or hides them from an attribute. A presenter swaps a part by key with `static parts = { ...super.parts, spinner: ButtonSpinnerPart }`, and reaches parts through `part`, `placePart`, and `togglePart`, never by building the node itself.

**7.5.** React to state through `watch(key, callback)` and `changed(key)`. Reflected `Attribute` properties notify through `attributeChangedCallback`; do not call `changed` for them from the host's own presenter.

**7.6.** Expose public methods with `.proxy(...)` when they forward to `this.control`, and with `static get methods()` otherwise. Expose read-only values with `static get getters()`.

**7.7.** Lattice uses light DOM. Do not use Shadow DOM outside `ltc-shadow`. Slots are `data-slot` attributes on children, mapped by the presenter's `slots` getter; nodes without a recognized slot go to `body`. Generated nodes that must survive slot grouping belong in `managedChildNodes`.

**7.8.** Respect custom element constructor rules: the constructor may create detached nodes and register listeners and watchers, but must not add attributes or children to the host or read its children. Do that work in `build()` or `connected()`. The constructor's native control is a placeholder that an authored or server-rendered control may replace before build (rule 7.15), so register listeners on `this.control` in a `bindControl()` called from `build()`, not in the constructor.

**7.9.** Begin every `build()` override with `if (this.state.built) return;` and call `super.build()`. Builds are queued through `queueBuild`; do not assume a child has built when its parent builds.

**7.10.** List every Lattice element a component creates in its `dependencies`, such as `LatticeIcon` for a component that creates `ltc-icon`.

**7.11.** Prefer small event-based contracts between components. Emit state changes with `this.emit('ltc-<action>', detail)` whatever caused them, and say what caused one in `detail.source` when listeners may need to tell user changes from programmatic ones, as `ltc-reposition` does. Emitting only for user changes is the exception, kept for native-style `input` and `change` events and for requests such as `ltc-request-close`. Do not emit while a component applies its initial state during build. Cross-component wiring that is not parent-child goes through keyed `publish`/`subscribe` attributes (`src/core/selectionPublishing.js`), not direct references between components.

**7.12.** Put component DOM lookups in named getters, as `RouterPresenter.views` does. Do not scatter `querySelector` results throughout presenter methods.

**7.13.** Meet WAI-ARIA expectations. Follow the corresponding APG pattern for composite widgets, including roles, states, roving `tabindex`, and keyboard interaction. Maintain ARIA state from watchers, as `MenuItemPresenter` does for `role` and `aria-checked`.

**7.14.** Lattice's public API intentionally mirrors Shoelace. When designing or completing a component, start from the Shoelace and Web Awesome APIs (sources at `~/git/shoelace` and `~/git/webawesome`) and deviate only for a clear reason, such as light DOM, performance, or a simpler native-element design.

**7.15.** A component that wraps one native control lets authors write that control as a direct child, as the escape hatch for any native attribute Lattice does not forward. Declare `static controlSelector` (and `static controlHoldsContent` when the control's children are slot content, as for `details`); the framework adopts the match before replaying pre-upgrade properties, copies forwarded attributes onto it only where it lacks them, and calls `transferControl(provisional, authored)` so the presenter can carry live state such as `value` or `checked` from the placeholder. Native attributes win over forwarded ones. Document the authored form with an `@usage` tag and a docs example.

## 8. CSS and Visual Iteration

**8.1.** CSS is welcome when it materially improves layout, hierarchy, readability, or consistency. Avoid both speculative styling and overcorrecting toward an under-designed result.

**8.2.** Scope every rule under the component class, `.ltc-<slug>`, which `LatticeComponent` adds on connect. Use nested CSS and `>` direct-child selectors throughout so nested components never inherit each other's internal styles. Target `[data-slot]` children, native controls, and attributes rather than adding bespoke classes. Styles are wrapped in `@layer lattice.components` automatically; a later `lattice.states` layer hides components that have the `hidden` attribute, so component `display` rules need no `[hidden]` override. The build flattens nesting into plain selectors, so nesting costs nothing at runtime.

**8.3.** Express variants and states with attribute selectors such as `&[size="small"]` and `&:not([size])`, setting component-scoped custom properties named `--ltc-<component>-*` that the base rules consume.

**8.4.** Preserve established surfaces, spacing, and typography. Use the `--ltc-*` tokens from `src/theme/` rather than introducing nearby one-off colors or measurements, and check the result in `lattice-dark.css` when adding colors.

**8.5.** Give animations and transitions a `prefers-reduced-motion: reduce` override.

**8.6.** Treat screenshots and user feedback as iterative evidence. Compare the current rendering with the desired result, identify the smallest meaningful visual differences, and adjust those differences rather than broadly adding or removing styling.

**8.7.** When feedback says a change went too far, respond proportionally. Preserve accepted visual hierarchy and behavior while removing the specific excess, rather than reversing the entire design direction.

**8.8.** Give spacing ownership to one layer. Prefer a parent container's `gap` or its children's external margins, not both, unless the combined spacing is deliberate.

**8.9.** Verify edited CSS in a browser, for example through `npm run dev:docs`, as well as through the build. Browsers and esbuild may silently discard malformed declarations.

**8.10.** Write plain CSS, for speed and readability. Follow `CSS-PERFORMANCE.md`, which lists the expensive and moderate patterns with their measured costs and their replacements. Do not use `:has()`, `:is()`, `:where()`, the `:nth-*()` family, or a selector list inside `:not()`. When state lives in a native control, put the control before the element it styles and use a sibling combinator; when the presenter knows the state, reflect it as an attribute.

## 9. Tests, Docs, and Benchmarks

**9.1.** Cover component behavior with specs in `test/components/<slug>.spec.js`. Import `../../src/all.js`, mount fixtures in the real DOM, and remove them in `afterEach`.

**9.2.** Test through the public surface: attributes, properties, methods, events, and rendered structure. Cover attribute-to-property round trips, pre-upgrade property replay, reconnecting, and the ARIA state the component maintains.

**9.3.** Give each documented component examples in `docs/_examples/<slug>/`, one YAML file per example with `name`, `description`, and `source`. Examples must use only attributes, slots, and icons that exist.

**9.4.** When a component has reasonably equivalent counterparts in the comparison libraries, add a Lattice fixture to `bench/support/component-fixtures-lattice.js` and a scenario under `bench/scenarios/components/lattice/`.

## 10. JSDoc and Comments

**10.1.** Do not use comments to explain code. Express intent through names, small functions, and structure.

**10.2.** Every component class exported from `src/components.js` must have a doc block immediately before the class. The docs build parses it, so keep it accurate when slots, properties, values, events, or methods change. Use only `@name`, `@tag`, `@description`, `@usage`, `@accessibility`, `@slot`, `@default-slot`, `@prop`, `@values`, `@method`, and `@event`; unknown tags fail the docs build. Keep `@description` to a short 1–2 sentence summary, and use optional `@usage` tags (one per paragraph) only when additional usage details are truly necessary. Document each event the component emits, and each native event it guarantees, with `@event <name> - <description>` or `@event {{ <detail> }} <name> - <description>`, and describe events there rather than in `@description`. The build also generates the TypeScript declarations from it, so document every public member, include `null` in the type of a property that can be null, and write `@method` signatures with TypeScript types. Shared types, including the event map, live in `src/types.d.ts`.

**10.3.** Use JSDoc on other code to document extension-facing APIs when explicitly requested. You may suggest documentation for a specific API and explain why it would help.

**10.4.** Use named types in JSDoc. Import expressions and import tags inside JSDoc are prohibited; they do not resolve reliably in this project's WebStorm setup.

**10.5.** Use multiline blocks for function and class documentation. A single-line `@type` annotation on a variable or property is allowed.

**10.6.** Documented functions must explain their contract and specify every parameter's type and the return type, including `void`. Document relevant errors and edge cases.

**10.7.** A class other than a component element must have complete, consistent extension API documentation or no JSDoc. When updating documentation, make it complete and useful or omit it. Explicit user instructions take precedence.
