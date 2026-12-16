# Performance review

Measure the gallery, a standalone demo, and the published install archive independently. Preview artwork can dominate network cost without enlarging the component archive. A small transfer can still be followed by a slow or leaky pointer interaction.

## Contents

- [First local measurement](#first-local-measurement)
- [Collect a local baseline](#collect-a-local-baseline)
- [Profile the seal interaction](#profile-the-seal-interaction)
- [Accept or reject a change](#accept-or-reject-a-change)

## First local measurement

The pre-publication stage was tested on loopback in fresh Chromium 159.0.8154.59 contexts, with no scrolling or interaction. Resource timing was sampled at network idle. Desktop and narrow runs produced identical request counts and decoded bytes for each route; this does not measure CDN compression, memory, or perceived speed.

| Route | Viewports | Response bodies | Total decoded bytes | Image bytes |
| --- | --- | ---: | ---: | ---: |
| Gallery | 1360 × 900 and 390 × 844 | 3 | 16,642 | 4,364 |
| Lift Register demo | 1360 × 900 and 390 × 844 | 3 | 19,547 | 3,163 |

A local packaging dry run contained five files and measured 8,574 bytes packed, 21,503 bytes unpacked. The demo art isn't in the runtime package. The gallery's social image isn't a request made during a normal visit to the gallery. These are candidate measurements, not installed or published registry claims.

## Collect a local baseline

Build from a named revision and serve only the output. In a new browser context at a fixed viewport, load the gallery without scrolling, then repeat from a clean context for the Lift Register demo. Save the request list and record bytes before interaction. Label the engine/version, viewport, cache setting, and revision. No baseline timing, field performance, or hosted delivery claim is implied by these commands.

```sh
npm run build
npm run serve -- dist
```

A DevTools console check for the local response bodies:

```js
const entries = [
  ...performance.getEntriesByType('navigation'),
  ...performance.getEntriesByType('resource'),
];
console.table(entries.map(({ name, initiatorType, decodedBodySize, transferSize }) =>
  ({ path: new URL(name).pathname, initiatorType, decodedBodySize, transferSize })));
```

Inline images count toward the document or script, not an external image response. A missing transfer size may reflect cached or unavailable timing data. Use the network panel to identify format and cache behavior. Check a separate full scroll for gallery thumbnails, and run `npm pack --dry-run --json` from the component folder to inspect the install boundary. Measure the production route separately on its exact revision rather than reusing localhost byte counts.

## Profile the seal interaction

Record idle time, a deliberate lift and accepted drop, a canceled or rejected drag, and two quick button operations. Repeat on a narrow viewport and with reduced motion. Observe long tasks, event handlers, layout work, paints, and whether offscreen or detached elements continue scheduling work.

| Phase | What should justify work | Regression to catch |
| --- | --- | --- |
| Idle | Imperceptible rest; no ongoing drag processing is needed. | An effect requeues frames or wakes timers without a visible change. |
| Preview | Pointer input changes the lifted presentation; state stays available. | Rebuilding entire content, publishing an event per move, or measuring layout repeatedly after writes. |
| Commit | One accepted update, one final status, optional bounded animation. | Relying on animation completion to place the seal or producing duplicate changes. |
| Cancel or detach | Clear the provisional presentation and release transient resources. | Remaining captured input, delayed old state, a stale effect, or a loop after removal. |

Do not optimize preview work by dropping the final gesture result. If changes coalesce pointer updates, verify the last sample or destination is still used on acceptance. Reduced motion is not permission to ignore regressions on the standard path.

## Accept or reject a change

- Compare the same route, input sequence, revision boundary, engine, viewport, art, and cache setting. Record both successful and failing evidence.
- Explain any new image request or archive growth, and keep demo-only art outside install payloads unless it is intentionally required.
- Re-run the [behavior checks](TESTING.md). State, single-event commits, cancellation, keyboard parity, and focus must remain correct.
- Report local, deployed, and package evidence separately; follow [Release verification](RELEASE.md).
