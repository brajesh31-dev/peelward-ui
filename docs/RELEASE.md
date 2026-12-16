# Release verification

Treat the gallery, versioned GitHub archive, GitHub Packages publication, and final template as separate artifacts. Verify them on the exact source revision. A static site deployment does not publish a registry package.

## Contents

- [Establish the candidate](#establish-the-candidate)
- [Run the quality gates](#run-the-quality-gates)
- [Verify each distribution channel](#verify-each-distribution-channel)
- [Publish a starter snapshot](#publish-a-starter-snapshot)
- [Handle a failed or partial release](#handle-a-failed-or-partial-release)

## Establish the candidate

Record the candidate source SHA, component name, proposed version, and intended channel before any publication. Confirm that the only remaining branch is `main` and that in-scope issues, pull requests, and Dependabot findings are resolved. If any cannot be resolved without a decision, record the blocker and stop short of a verified release. Preserve existing tags and packages.

Confirm MIT coverage for the original files shipped by this project. Preserve notices where separately licensed inputs require them. Verify the actual archive contents, including the independent runtime entry point, any declarations, instructions, and license. Gallery-only visuals, private files, test credentials, and unrelated component runtimes do not belong in the consumer archive.

## Run the quality gates

Use the Node version from `.node-version` and the declared test setup. From the exact candidate checkout:

```sh
npm test
npm run build
npm run test:browser
node scripts/verify-doc-links.mjs
npm run serve -- dist
```

Verify the staged gallery and actual demo using mouse or touch, native buttons, and reduced motion. See [Testing](TESTING.md) for behavior evidence. Inspect native GitHub CodeQL and the configured secret, malware, and dependency checks on the matching revision, as applicable. Keep a real check result or explicit unavailable result; a passing JavaScript test or green unrelated workflow does not replace a missing native check.

## Verify each distribution channel

| Channel | Required evidence |
| --- | --- |
| Pages | Exact source SHA demonstrated by the deploy and revision marker; gallery and direct demo load; art and modules resolve; a real placement and cancellation can be reproduced. |
| GitHub Release | Fetch the actual published install archive and compare its SHA-256 with the published checksum and the approved candidate. Verify the archive file list and consume it from a clean fixture. Do not confuse a source ZIP with the install archive. |
| GitHub Packages | Verify the exact scope, identifier, version, registry endpoint, and artifact integrity. Confirm a clean consumer installation and actual module import. GitHub credentials and npmjs.com are unrelated channels. |
| Final template | Once the completed project passes all gates, verify the repository's template setting, its intended contents, and a fresh copy or local archive test. If a template snapshot is published, verify its checksum and scope independently. |

For an npm-style archive, run `npm pack --dry-run --json` from the actual component folder as a first file-list check. A dry run is not a release. Use a clean consumer directory with no workspace symlinks or global dependencies. Do not put registry credentials in shell examples, source files, or reports. **Do not publish to public npmjs.com as part of this project workflow.** Install commands and release links appear only after their individual targets are verified.

## Publish a starter snapshot

The starter is a source archive for a new project, not a runtime package. Confirm the repository offers **Use this template**, that all ten component releases are public, and that the release workflow is run on the exact last verified main revision. It packages only tracked files, checks the zip's paths and required component sources, expands it into a clean temporary project, then installs development tools and runs the unit, documentation, and build checks. The zip and its SHA-256 checksum are separate release assets. The template never publishes to npmjs.com or the GitHub npm registry.

If a Pages deployment fails before picking up an uploaded artifact, inspect the deployment job and confirm the static build completed. Reruns use a distinct artifact name for each attempt, so the deployment cannot pick up the prior attempt's upload by name. Reconfirm Pages revision from the public URL before approving a release.

## Handle a failed or partial release

Name the exact failed job, operation, revision, or artifact. Keep valid evidence from unaffected channels and do not imply the whole candidate succeeded. Fix the smallest reversible cause and rerun against the complete candidate. Do not overwrite an already published artifact or tag to hide a mismatch; a changed artifact needs a new version. See [Template use](../TEMPLATE.md) for the separate starter boundary.
