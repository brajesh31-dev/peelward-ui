# Accessibility

Lift Register must let an operator place or return the seal without needing a precise drag, color distinction, or animated reveal. The browser demo shows the accessible paths that an embedding page should preserve.

## Contents

- [Proof Signoff keyboard review](#proof-signoff-keyboard-review)
- [Equivalent paths](#equivalent-paths)
- [Focus and status](#focus-and-status)
- [Reduced motion and legibility](#reduced-motion-and-legibility)
- [Verify on the actual page](#verify-on-the-actual-page)
- [Align by numbers instead of dragging](#align-by-numbers-instead-of-dragging)
- [Read trim risks without color](#read-trim-risks-without-color)
- [Read ink coverage without seeing the bars](#read-ink-coverage-without-seeing-the-bars)
- [Paper Stock Folio specimen selection](#paper-stock-folio-specimen-selection)
- [Signature Map panel and blank labels](#signature-map-panel-and-blank-labels)
- [Ink Pass Order without dragging](#ink-pass-order-without-dragging)
- [Proof Flip without relying on animation](#proof-flip-without-relying-on-animation)
- [Job Ticket preview and download](#job-ticket-preview-and-download)

## Equivalent paths

| Intent | Native or keyboard route | What to verify |
| --- | --- | --- |
| Lift the seal | Tab to **Lift seal**, then Enter or Space. | The visual preview can change, but the committed state remains available. |
| Place deliberately | Use **Place seal** instead of dragging to the proof. | The placed result and seal identity are visible and communicated in the control's status. |
| Recover from a placement | Use **Undo placement**. | The seal is available again; focus has not dropped into an inaccessible stage. |
| Restore the initial condition | Use **Reset** when the example exposes it. | The displayed state and readout agree. Reset is not an external approval or deletion. |
| Cancel pointer manipulation | Interrupt or release outside the accepted target without relying on a successful drop. | The result stays available and does not emit a placement event. |
| Navigate onward | Use Tab and Shift+Tab before, during, and after the interaction. | A decorative lifted layer never traps focus or blocks the native alternatives. |

The native choices are part of the primary interface, not hidden fallback buttons. Preserve their accessible names and meaningful disabled states if embedding in a custom layout.

## Focus and status

Keep a visible focus indicator over the actual light palette and proof art. After placing or undoing, check the browser's focused element rather than assuming it remained on a control that is now unavailable. Keep the labeled **Lift register status** readable. If a host adds an announcement, avoid repeating a component announcement for the same operation. A provisional hover, drag position, or rounded progress value does not need a stream of voiced updates.

Make the seal identifier and placed/available result explicit in text or programmatic state. Do not rely on hue, texture, card angle, or motion to encode whether placement was accepted. Meaningful context in the art should also be available in text; purely decorative fragments should not add tab stops.

## Reduced motion and legibility

Test with `prefers-reduced-motion` enabled and disabled. Decorative peeling or settling can be shortened or omitted, but the button path, valid drop, event, and status must still work. Check narrow widths, enlarged text, page zoom, and forced colors where the browser supports them. Verify label wrapping and adequate targets on the actual page, including the state in which the button group is at its longest.

## Verify on the actual page

1. Use only the keyboard to enter, lift, place, undo, reset, and leave the component. Record any focus loss and whether the status communicates the result.
2. On touch hardware or clearly labeled emulation, place once, abort another lift, and try scrolling beside the proof. Confirm canceled input never publishes a placement.
3. Repeat the intentional action with reduced motion. Compare committed state and event detail, not transition duration.
4. Use a named screen reader/browser combination to check names, order, and announcement timing. Record what was actually evaluated.

Automated roles, focus, and event checks are useful evidence; they are not a screen-reader or cross-engine certification. Pair this guide with [Testing](TESTING.md) and record which evidence is still missing.


## Align by numbers instead of dragging

Registration Dial names the horizontal and vertical numeric fields separately, with signed values and a known integer step. The preview must be understandable without distinguishing cobalt from coral. Read the draft state and committed state separately, and provide named Apply, Cancel preview, and Reset to zero controls rather than forcing a drag or a timed gesture.

Set an offset, cancel it, and check that the committed result did not change. Set a different offset and apply it with Enter or a tap. The accepted status should remain readable when motion is reduced or disabled.


## Read trim risks without color

The illustration uses glacier-blue guides and contrasting crop ticks, but every marker also belongs to a named textual list with a readable status. The title of a marker and whether it is safe must remain available without relying on color or precise pointer placement.

Use the native Safe margin slider with arrows, Home, and End, then compare the preview and applied values. Cancel preview restores the last applied guide. A count changing while the slider moves is not confirmation that a cut happened. Ensure focus, exact values, and the named Apply action are available without any motion.


## Read ink coverage without seeing the bars

Each native field has a full channel name and an exact integer value. The outcome uses a visible total and text for below, at, or above the configured cap. A colored bar alone does not communicate whether the target is exceeded, and the chosen illustrative inks do not imply a predicted print color.

Use the fields with the keyboard and verify that updating the draft does not silently commit it. Both Apply and Cancel remain readable with reduced motion. On a narrow viewport, check that each signed result and field name stays legible without horizontal scrolling.

## Proof Signoff keyboard review

Each checkpoint uses a native checkbox. Tab between controls and use Space to toggle the focused item. The component shows which checkpoints are required and updates a textual progress summary. The named status reports whether a draft is ready or saved, so state does not rely on ink color. The separate signoff action is deliberate. Reduced-motion users get the same controls and state without the staged reveal.

## Paper Stock Folio specimen selection

The specimen deck is a native radio group. Tab enters the group at its checked option; the arrow keys move among the choices. Check the user-visible paper name, weight and finish to distinguish stocks without relying on the artwork. The selected radio previews a specimen but does not commit it. Follow with **Apply stock** to save it or **Cancel preview** to restore the radio and readout. At reduced motion, the preview still changes immediately; the paper flourish is not needed to understand the result.

## Signature Map panel and blank labels

Use the labeled page-count field and native selectors for binding, sheet and side. The displayed diagram alone is not the map: its left and right panel labels include the page number or the word **Blank**. Inspect either side without saving. Apply or cancel edits from the separate action buttons. Reduced motion changes sides without the decorative flip, with the same textual panel order.

## Ink Pass Order without dragging

Use the move buttons named for each pass and direction. After moving a pass, keyboard focus stays with the same pass control, even though the row changes position. List numbers and a textual status announce the resulting sequence. The colored edges are decorative, and a reduced-motion user can make exactly the same changes without watching a row animation.

## Proof Flip without relying on animation

Choose a landmark and turn axis with native selectors. The flip button keeps the same accessible name on either face. The named status identifies the current side and coordinates, so a moving mark or a color difference isn't needed to understand the result. Under reduced motion nothing visually turns, but the labels and geometry update immediately.

## Job Ticket preview and download

The free-text fields and quantity spinbutton have native labels. Preview is a disclosure; opening it does not save a file. Download is a separate, named action. The status describes whether the browser was asked to download a ticket and does not claim the file was saved. Test both keyboard and touch, including an error and the reduced-motion route.
