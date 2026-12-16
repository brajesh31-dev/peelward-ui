# Build a gallery from Peelward

Peelward's starter includes the ten standalone demos, original light print-room artwork, the gallery, package examples, and verification tools. Start with it when you want a static component library with its own documentation and demonstrations. If you need only one control, use the gallery's standalone download or install that component's scoped package instead.

## Contents

- [Pick a starting point](#pick-a-starting-point)
- [Run the gallery](#run-the-gallery)
- [Change project identity before publishing](#change-project-identity-before-publishing)
- [Replace or build a component](#replace-or-build-a-component)
- [Verify your independent copy](#verify-your-independent-copy)

## Pick a starting point

The [project repository](https://github.com/brajesh31-dev/peelward-ui) is the working source. GitHub's [template creation flow](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template) gives a new project its own history. Choose the default branch. Use the separately listed checked release archive when you need an immutable version; check its SHA-256 digest before extracting it. The new project does not become entitled to publish using the original maintainer's account or package scope.

| Starting point | Good for | What to check |
| --- | --- | --- |
| GitHub template | Your own gallery and repository identity | Replace owner conditions and Pages URLs before deploying. |
| Versioned archive | A teaching or offline copy tied to one source revision | Verify the release checksum and preserve the license with redistributed material. |
| Just a component | Using one control without importing the print-room gallery | Keep its own license, package exports and API; no shared runtime is required. |

## Run the gallery

With the supported Node version in `.node-version`, install the locked development tools and serve the source over HTTP:

```sh
npm ci --ignore-scripts
npm run serve
```

Open the loopback URL printed by the server. Avoid opening the gallery directly with `file:`; module loading depends on browser origin rules. For deployment, run `npm run build` and serve the generated `dist/` directory from the URL path you configured.

## Change project identity before publishing

1. Update the display name, owner, description, package scope, canonical URLs, image paths, social-preview text, sitemap, and documentation links. Search for the original owner and project slug before pushing.
2. Remove or replace distribution workflows tied to the original repository. In a private fork or generated repository, use a new package name and scope you control. Never copy a token into the repository or a package manifest.
3. Keep the original MIT license and copyright notice on the material you reuse. Track your own original assets separately; if you add a font or artwork you do not own, verify its license before publishing and retain any required notice.
4. Replace sample content and preview artwork with examples appropriate to your product. Avoid hard-coded production data in a public demo. Palette choices can change; retain legibility, focus styles, high-contrast boundaries, and reduced-motion behavior.
5. Configure your own Pages source, security settings, Topics, remote deployment, and defaults. Smoke-test links under the final subpath before enabling a package or release workflow.

## Replace or build a component

Each folder includes an independent module, optional platform types, license, a demo, project-specific README, and tests. Keep heavy demo art and documentation images out of a runtime tarball unless they are required. Starting from a tested pattern is useful; changing all components to share a global stylesheet or runtime is not required.

Check that the user can complete the actual task by keyboard and touch. Name state changes in text rather than relying on a paint color. Draft state should not save itself unless the UI explicitly says that changes apply immediately. See [integration contracts](docs/INTEGRATION.md) and [accessibility](docs/ACCESSIBILITY.md).

## Verify your independent copy

```sh
npm test
node scripts/verify-doc-links.mjs
npm run build
```

Use the browser suites listed in [Testing](docs/TESTING.md) and exercise keyboard, touch, and reduced motion. A real deployment should compare the generated revision marker and demo routes with the commit you intend to serve. For a release, open a fresh project and install the exact tarball, check the published digest, and distinguish package, static hosting, and starter verification. See [Release verification](docs/RELEASE.md).
