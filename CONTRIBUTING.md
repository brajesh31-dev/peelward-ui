# Contributing to Peelward UI

Start with a print-proof interaction a user needs. Make the action clear and reversible before tuning the seal art or animation.

## Contents

- [Preview and test](#preview-and-test)
- [Scope the change](#scope-the-change)
- [Provide evidence](#provide-evidence)
- [Keep publication separate](#keep-publication-separate)

## Preview and test

Use the Node version pinned in `.node-version`. Run `npm run serve` and follow the gallery link to Lift Register. The control can be explored locally; do not change it to require hosted assets or an account just to preview a placement. Use `npm test`, `npm run build`, `npm run test:browser`, and `node scripts/verify-doc-links.mjs` when the toolchain is available. See [Testing](docs/TESTING.md).

## Scope the change

| Change | Include with the proposal |
| --- | --- |
| Seal placement or cancellation | Accepted value, native button route, real pointer scenario, and event checks. |
| Proof art or theme | Original or properly licensed work, purpose in this specific example, readable text over the actual color palette, and mobile layout. |
| Keyboard or motion behavior | Visible focus, non-drag equivalent, and the same committed outcome under reduced motion. |
| Docs or packaging | Exact commands and paths; clearly label an unpublished candidate; verify what actually ships. |

Make meaningful changes in one file per commit. Keep unrelated refactors separate so a reviewer can resolve the actual concern. Do not repurpose a static preview as the component implementation. Keep CI aligned with the exact revision being published. See [Architecture](docs/ARCHITECTURE.md).

## Provide evidence

For an interaction fix, contrast the expected and observed state, including a rejected or canceled path. A screenshot cannot establish event correctness on its own. Record the browser/version, viewport, input mode, and whether touch was emulated. For keyboard, reduced motion, and announcement behavior, use [Accessibility](docs/ACCESSIBILITY.md). Do not claim untested engines or screen readers work.

Keep original source code under the project license. Disclose any third-party work that requires a specific notice or redistribution permission; do not remove a required notice to simplify documentation. Never submit secrets, real proofs, or private account materials.

## Keep publication separate

A branch, passing test, or local archive does not publish the work. Use the separate [release procedure](docs/RELEASE.md) for verified Pages, GitHub package, and exact artifact checks. Do not overwrite releases or publish to public npm as part of contribution work.
