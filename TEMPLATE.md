# Use Peelward as a starter

This guide describes the source structure. It does not assert that a versioned template archive or template setting is already available. Use those only when the matching final release has been verified.

## Contents

- [Choose how to start](#choose-how-to-start)
- [Replace project identity and art](#replace-project-identity-and-art)
- [Verify your independent copy](#verify-your-independent-copy)

## Choose how to start

For an independent preview, use a complete source copy and run `npm run serve` over loopback. For a tagged starter, use the actual project template or verified archive only once it is published. Neither method grants authority to publish under the original GitHub package scope.

## Replace project identity and art

Change the project title, package scope, repository links, canonical demo URLs, preview metadata, and any publish conditions that name the original repository. Preserve the MIT notice and any required notices on inherited files. Document new artwork and make each demo's assets appropriate to its own purpose. Adopt a light base where useful and choose accents for the new project's actual content, not the number of colors in this example.

## Verify your independent copy

Run the unit, browser, doc-link, and build checks, then serve the output directory. Confirm the gallery and demo links point to your copy, and check keyboard, touch, and reduced-motion paths. Inspect package boundaries separately before offering commands. Remove owner-specific credentials or deployment settings rather than copying them into a different repository. Use [Release verification](docs/RELEASE.md) to separate source, gallery, template, and package evidence.
