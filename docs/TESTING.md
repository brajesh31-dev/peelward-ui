# Test Peelward

The standalone Lift Register demo is the working fixture. Test it with real controls and a separate host readout. A passing screenshot or a selected CSS phase is not enough to demonstrate a committed seal placement.

## Contents

- [Exercise Proof Signoff](#exercise-proof-signoff)
- [Preview the correct artifact](#preview-the-correct-artifact)
- [Exercise Lift Register](#exercise-lift-register)
- [Exercise Registration Dial](#exercise-registration-dial)
- [Exercise Trim Gauge](#exercise-trim-gauge)
- [Exercise Ink Limit Card](#exercise-ink-limit-card)
- [Review actual browser evidence](#review-actual-browser-evidence)
- [Distinguish local and hosted checks](#distinguish-local-and-hosted-checks)
- [Exercise Paper Stock Folio](#exercise-paper-stock-folio)
- [Exercise Signature Map](#exercise-signature-map)
- [Exercise Ink Pass Order](#exercise-ink-pass-order)
- [Exercise Proof Flip](#exercise-proof-flip)
- [Exercise Job Ticket](#exercise-job-ticket)

## Preview the correct artifact

Use the Node version pinned by the checkout. Run `npm run serve` from the repository root and open the loopback URL printed by the server. Follow the gallery link to the independent demo, or open [the component demo](../components/lift-register/demo.html) from the loopback server. This previews checked-in assets without a hosted service. If development dependencies or the installed browser are unavailable offline, preview and test the keyboard flow manually first. Do not use a `file:` URL to diagnose an ES module failure.

With the locked development tools and browser already installed:

```sh
npm test
npm run build
npm run test:browser
node scripts/verify-doc-links.mjs
```

Use `npm run serve -- dist` to open the build output, not the source tree, when confirming all staged paths and media requests. Preparation and test execution are different: record the actual commands and their outcomes.

## Exercise Lift Register

| Scenario | Inputs | Result to assert |
| --- | --- | --- |
| Initial/register | Open the demo and read the seal. | The visible example and `.value` identify the expected seal and committed state; there are no load errors. |
| Lift only | Activate **Lift seal**. | Visual phase may differ from idle. Committed state still reads `available`; no placement event. |
| Intentional place | Complete an accepted drop, then repeat the task with native **Place seal** from the available state. | Exactly one accepted event per placement; state is `placed` with the expected seal identity, action, and input source. |
| Rejected drop | Lift and release outside the valid placement zone. | The proof remains available; no event falsely reports placement. |
| Interrupted pointer | Interrupt a supported pointer sequence and try interacting again. | No stranded preview and no accepted event from the interrupted action. |
| Undo and reset | From distinct placed states, exercise **Undo placement** and **Reset**. Try Reset after lifting but before placing. | Committed resets and undos restore available state and report the actual action. Resetting just the lifted preview does not publish a state change. |
| Event contract | Listen outside the component and inspect accepted details. | Event bubbles and crosses the shadow boundary. Detail exposes only `sealId`, `state`, `action`, and `source` and is frozen. |
| Keyboard and narrow touch | Tab through native controls, operate them, and repeat at narrow width with emulated or physical touch. | Focus stays usable, instructions wrap, and no drag-only action is required. |
| Reduced motion | Repeat deliberate placement and undo with the preference enabled. | Same accepted state and event sequence, without requiring the effect to complete. |

Use the action available in each state rather than directly mutating class names. In browser tests, assert committed state and event counts separately from a visual phase. Prefer waiting on meaningful state to adding sleeps for a transition. If an action intentionally does nothing, capture the absence of a change rather than interpreting a visually settled animation as an event.

## Review actual browser evidence

Record engine and version, viewport, input method, reduced-motion setting, route, and source revision. Test a desktop layout and a 390 px-wide layout. Note whether touch was emulated or physical. The automated runner's engine is not evidence for other engines, device latency, or compatibility with a specific screen reader. Consult [Accessibility](ACCESSIBILITY.md) for the manual review.

## Distinguish local and hosted checks

Inspect the exact workflow revision and deployed revision marker before claiming a public route passed. Verify the actual hosted demo links and image requests independently of local build success. An offline browser run proves behavior for its local bytes, not publication, registry availability, or package integrity. Follow [Release verification](RELEASE.md) for those checks.


## Exercise Registration Dial

On a staged build, run `node scripts/registration-browser.mjs`. Change both axis values, verify the preview, and cancel. Include a valid negative and positive endpoint in the test. Updating the numeric draft should leave the committed state and emitted events unchanged. Activate Apply using a native control, then reset to zero and repeat Reset to confirm it produces no duplicate commit.

Test the same confirmation using touch in a narrow viewport with reduced motion. Host-driven configuration must update state without emitting a user event. This is evidence for the specified browser and local visualization, not proof of hardware registration accuracy.


## Exercise Trim Gauge

Use `node scripts/trim-gauge-browser.mjs` against a staged gallery. Compare the initial safe area with zero inset and the maximum supported inset. The artwork review should still list named markers when their status changes. Use a point on a boundary to verify the inclusive rule; do not infer crossing from an animation. Changing or canceling the slider must leave the last accepted margin unchanged.

Use keyboard Apply and repeat it without further edits to verify a single change event. In the narrow touch run, tap the slider and then the Apply button separately and compare the accepted value to the prior preview. Test reduced motion and literal marker labels. The test does not trim documents and does not establish a printer's actual safe limits.


## Exercise Ink Limit Card

Serve the staged build and run `node scripts/ink-limit-browser.mjs`. Verify the four-channel sum, subtract the cap to obtain the signed difference, and confirm a changed draft does not write the applied values. Cancel should restore the last applied channels. Apply an above-cap draft intentionally and verify one event with the exact component summary. Repeat Apply and verify no duplicate event.

Change the cap and channels by host assignment to exercise the equality case without a user event. Check a narrow touch viewport with reduced motion. This tests arithmetic and UI commitments, not a color profile, press limit, or physical output.

## Exercise Proof Signoff

Use `node scripts/proof-signoff-browser.mjs` against a fresh static build. Verify that the two required checkboxes can be checked by keyboard, optional entries can stay unchecked, and signoff records one snapshot. Toggle an optional entry, cancel, and check that the committed snapshot and event count did not change. Reset and confirm both the displayed status and public state return to the beginning. The same test checks narrow touch under reduced motion.

## Exercise Paper Stock Folio

Run `node scripts/paper-stock-browser.mjs` after the static build. Start on Cotton Rag; use an arrow key to preview Cloud Vellum without changing the committed ID, then cancel and verify both IDs return to Cotton Rag. Trigger an explicit apply, verify the emitted stock record is immutable, and set a new selection from the host without emitting another user event. Repeat on a narrow touch viewport under reduced motion and check for horizontal overflow.

## Exercise Signature Map

After building the gallery, run `node scripts/signature-map-browser.mjs`. For ten pages, assert that the first sheet front contains one blank and page one; on the back confirm page two and one blank. Verify applying right binding swaps the columns and produces one changed snapshot. Changing side or sheet must not emit a settings event. Cancel must restore applied settings. Repeat with touch and reduced motion, checking panel labels and overflow.

## Exercise Ink Pass Order

Run `node scripts/ink-pass-browser.mjs` against the built gallery. Move a named pass by keyboard, assert the draft changed but the committed order and event count did not, and check focus remains on the moved pass. Cancel once and apply a changed order once; mark boundary moves separately. Repeat with native button taps on a 390px reduced-motion viewport.

## Exercise Proof Flip

After the static build, run `node scripts/proof-flip-browser.mjs`. The default caption starts at 24%, 72%. Flip around the vertical axis and verify 76%, 72%; then choose the horizontal axis to verify 24%, 28% on the back. Verify the named button remains focused, events include immutable snapshots, and the same result can be reached by touch at 390px with reduced motion.

## Exercise Job Ticket

Run `node scripts/job-ticket-browser.mjs` after building. Check that opening the disclosure leaves the download count unchanged. Trigger a real download, read its bytes, compare them with the visible ticket snapshot, and verify the frozen event. Make the copies field invalid, confirm the button cannot request a download, and check 390px touch in reduced motion.
