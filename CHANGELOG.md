# Changelog

## Release (2026-12-10)

* ember-estree 0.9.1 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#90](https://github.com/NullVoxPopuli/ember-estree/pull/90) Keep source columns after a multi-line template with a custom parser ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-10-21)

* ember-estree 0.9.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#86](https://github.com/NullVoxPopuli/ember-estree/pull/86) Widen @glimmer/syntax range to >= 0.95.0 ([@johanrd](https://github.com/johanrd))

#### Committers: 1
- Johan Røed ([@johanrd](https://github.com/johanrd))

## Release (2026-09-04)

* ember-estree 0.8.1 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#84](https://github.com/NullVoxPopuli/ember-estree/pull/84) Print type arguments and end expression default exports with a semicolon ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-08-25)

* ember-estree 0.8.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#81](https://github.com/NullVoxPopuli/ember-estree/pull/81) [breaking] Expose the script parser's diagnostics as ast.errors instead of throwing ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :bug: Bug Fix
* `ember-estree`
  * [#82](https://github.com/NullVoxPopuli/ember-estree/pull/82) Keep the export default wrapper around a default-exported template ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-08-24)

* ember-estree 0.7.1 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#78](https://github.com/NullVoxPopuli/ember-estree/pull/78) Use void placeholders so statement-start templates survive ASI ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#77](https://github.com/NullVoxPopuli/ember-estree/pull/77) Sort content-tag results into source order before building placeholders ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-07-16)

* ember-estree 0.7.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#75](https://github.com/NullVoxPopuli/ember-estree/pull/75) Add statement/statements tagged-template AST builders ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-07-12)

* ember-estree 0.6.11 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#73](https://github.com/NullVoxPopuli/ember-estree/pull/73) print: accept File nodes and weave comments into the output ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :house: Internal
* `ember-estree`
  * [#71](https://github.com/NullVoxPopuli/ember-estree/pull/71) Align bench delta formatting with ember-eslint-parser ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-07-03)

* ember-estree 0.6.10 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#69](https://github.com/NullVoxPopuli/ember-estree/pull/69) Blank out backticks/dollars in placeholder JS instead of escaping ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-06-30)

* ember-estree 0.6.9 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#67](https://github.com/NullVoxPopuli/ember-estree/pull/67) Add primitive indentation to printed block output ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#68](https://github.com/NullVoxPopuli/ember-estree/pull/68) Print string literals from raw source to preserve escapes ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#65](https://github.com/NullVoxPopuli/ember-estree/pull/65) Print remaining TS/V8 nodes; fix dropped enum members ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-06-29)

* ember-estree 0.6.8 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#63](https://github.com/NullVoxPopuli/ember-estree/pull/63) Add print support for TSParenthesizedType ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-06-29)

* ember-estree 0.6.7 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#61](https://github.com/NullVoxPopuli/ember-estree/pull/61) Preserve TypeScript `type` modifier when printing imports/exports ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-06-29)

* ember-estree 0.6.6 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#59](https://github.com/NullVoxPopuli/ember-estree/pull/59) Quote text attribute values when printing ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-06-29)

* ember-estree 0.6.5 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#57](https://github.com/NullVoxPopuli/ember-estree/pull/57) Print ParenthesizedExpression and Glimmer block params ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-05-12)

* ember-estree 0.6.4 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#55](https://github.com/NullVoxPopuli/ember-estree/pull/55) Bump dependencies ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam ([@evoactivity](https://github.com/evoactivity))

## Release (2026-04-28)

* ember-estree 0.6.3 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#53](https://github.com/NullVoxPopuli/ember-estree/pull/53) fix: sort comments before buildTokenStream so token stream stays monotonic ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :memo: Documentation
* `ember-estree`
  * [#51](https://github.com/NullVoxPopuli/ember-estree/pull/51) Add auto-generated AST node reference to README ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-24)

* ember-estree 0.6.2 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#49](https://github.com/NullVoxPopuli/ember-estree/pull/49) perf: drop zimmerframe from outer-AST walk, always use visitorKeys ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
  * [#48](https://github.com/NullVoxPopuli/ember-estree/pull/48) perf: use parser visitorKeys for outer-AST walk in custom-parser path ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :house: Internal
* `ember-estree`
  * [#46](https://github.com/NullVoxPopuli/ember-estree/pull/46) Allow manual bench runs via workflow_dispatch with selectable refs ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-24)

* ember-estree 0.6.1 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#44](https://github.com/NullVoxPopuli/ember-estree/pull/44) Splice templates in place when a custom parser is used ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-23)

* ember-estree 0.6.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#42](https://github.com/NullVoxPopuli/ember-estree/pull/42) Token stream: comment tokens, extracted token module, ESLint opt-in flag ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-23)

* ember-estree 0.5.1 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#40](https://github.com/NullVoxPopuli/ember-estree/pull/40) Fix visitor path chain: pass placeholder path into Glimmer subtree walk ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-04-23)

* ember-estree 0.5.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#36](https://github.com/NullVoxPopuli/ember-estree/pull/36) Add API for mutating the AST during initial parse ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* `ember-estree`
  * [#37](https://github.com/NullVoxPopuli/ember-estree/pull/37) Unify OXC and custom-parser traversal into a single zimmerframe walk ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 2
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-04-20)

* ember-estree 0.4.3 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#31](https://github.com/NullVoxPopuli/ember-estree/pull/31) Keep Glimmer comment nodes in template body with semantic types ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :house: Internal
* `ember-estree`
  * [#34](https://github.com/NullVoxPopuli/ember-estree/pull/34) Update release-plan ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#33](https://github.com/NullVoxPopuli/ember-estree/pull/33) Revert "Prepare Release v0.4.3" ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  * [#32](https://github.com/NullVoxPopuli/ember-estree/pull/32) Prepare Release v0.4.3 ([@github-actions[bot]](https://github.com/apps/github-actions))

#### Committers: 3
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- GitHub Actions [Bot] ([@github-actions](https://github.com/apps/github-actions))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-03-19)

* ember-estree 0.4.2 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#27](https://github.com/NullVoxPopuli/ember-estree/pull/27) Handle gts filepath ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam Potter ([@evoactivity](https://github.com/evoactivity))

## Release (2026-03-19)

* ember-estree 0.4.1 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#26](https://github.com/NullVoxPopuli/ember-estree/pull/26) Convert Glimmer nodes to plain objects ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :house: Internal
* `ember-estree`
  * [#24](https://github.com/NullVoxPopuli/ember-estree/pull/24) Add benchmark infrastructure with CI comparison ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- NullVoxPopuli's reduced-access account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-03-19)

* ember-estree 0.4.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#21](https://github.com/NullVoxPopuli/ember-estree/pull/21) Extract more from eslint-parser ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 1
- NullVoxPopuli's reduced-access account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

## Release (2026-03-16)

* ember-estree 0.3.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#17](https://github.com/NullVoxPopuli/ember-estree/pull/17) Remove parent removal by default ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :memo: Documentation
* `ember-estree`
  * [#19](https://github.com/NullVoxPopuli/ember-estree/pull/19) Cleanup zmod example ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-03-15)

* ember-estree 0.2.0 (minor)

#### :rocket: Enhancement
* `ember-estree`
  * [#16](https://github.com/NullVoxPopuli/ember-estree/pull/16) Use content-tag v4 directly, eliminate Buffer-based byte↔char offset conversion ([@Copilot](https://github.com/apps/copilot-swe-agent))
  * [#14](https://github.com/NullVoxPopuli/ember-estree/pull/14) Add TypeScript type declarations for public API ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-estree`
  * [#13](https://github.com/NullVoxPopuli/ember-estree/pull/13) Add Unicode component tests and fix UTF-8/UTF-16 byte offset mismatch ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 1
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))

## Release (2026-03-15)

* ember-estree 0.1.2 (patch)

#### :bug: Bug Fix
* `ember-estree`
  * [#11](https://github.com/NullVoxPopuli/ember-estree/pull/11) Resolve class body template placeholders into GlimmerTemplate nodes ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-estree`
  * [#10](https://github.com/NullVoxPopuli/ember-estree/pull/10) Add CHANGELOG.md to oxfmt ignore list ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 1
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))

## Release (2026-03-15)

* ember-estree 0.1.1 (patch)

#### :memo: Documentation
* `ember-estree`
  * [#8](https://github.com/NullVoxPopuli/ember-estree/pull/8) Add basic README and fix lints ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal
* `ember-estree`
  * [#7](https://github.com/NullVoxPopuli/ember-estree/pull/7) Upgrade actions/checkout@v4 to v6 in CI workflow ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### Committers: 1
- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))

## Release (2026-03-15)

- ember-estree 0.1.0 (minor)

#### :rocket: Enhancement

- `ember-estree`
  - [#3](https://github.com/NullVoxPopuli/ember-estree/pull/3) Add print/parse exports, Glimmer→ESTree transforms, CI workflow, replace prettier with oxfmt/oxlint, swap jscodeshift examples for zmod ([@Copilot](https://github.com/apps/copilot-swe-agent))

#### :house: Internal

- `ember-estree`
  - [#6](https://github.com/NullVoxPopuli/ember-estree/pull/6) Add publint to lint script and configure package files ([@Copilot](https://github.com/apps/copilot-swe-agent))
  - [#5](https://github.com/NullVoxPopuli/ember-estree/pull/5) Update keywords and author in package.json ([@NullVoxPopuli](https://github.com/NullVoxPopuli))
  - [#2](https://github.com/NullVoxPopuli/ember-estree/pull/2) Add release-plan ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 2

- Copilot [Bot] ([@copilot-swe-agent](https://github.com/apps/copilot-swe-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)
