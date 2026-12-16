# Browser and input support

Lift Register is a native custom element without a framework runtime. Its primary action is a local transfer from liner to proof register. Browser support is reported in terms of actions actually verified, not a general list of browser brands.

## Contents

- [Verified local paths](#verified-local-paths)
- [Runtime requirements](#runtime-requirements)
- [Test another browser or device](#test-another-browser-or-device)

## Verified local paths

The private candidate was served over loopback and exercised with Chromium 159.0.8154.59. The 390 CSS px touch context is emulated, not evidence from an iOS or Android device. No WebKit, Firefox, screen-reader, or real-device support level is claimed from this run.

| Input | What passed in the local candidate |
| --- | --- |
| Keyboard | Lift prepares the seal without changing committed state; Place commits once; Undo restores the liner. |
| Desktop pointer | A partial peel followed by Escape cancels; full peel and release in the named target commit once. |
| Narrow touch with reduced motion | Native buttons work, and real Chromium touch event dispatch exercises a captured peel and dock. Commit has no running decorative animation. |
| Both viewport sizes | Gallery and demo have their expected accessible route names, load local art and run without horizontal overflow or page errors. |

Test the button path even when pointer capture succeeds. An interaction that can only be finished with a drag does not meet the component contract. See [Testing](TESTING.md) and [Accessibility](ACCESSIBILITY.md) for the concrete steps.

## Runtime requirements

Serve the module over HTTP for local work or HTTPS for production. Use a supported JavaScript MIME type and load the module once. The component uses native Custom Elements, Shadow DOM, Pointer Events, media queries, and CSS transforms. Motion decorations may use Web Animations, but the state update does not require animation completion. The UI does not inject third-party scripts, request a remote asset at runtime, or require a clipboard permission.

Style the host and surrounding page without removing the component's focus treatment, hiding button names, or overriding document scroll. On touch, a press outside the seal should not affect the proof. If your application changes focus, replaces the element when state changes, or puts the board inside a clipped scrolling pane, test that composition separately.

## Test another browser or device

1. Record the exact source or live revision, browser/version, OS, viewport, zoom, input, and whether reduced motion is active.
2. Tab through native controls, lift, cancel, place, and undo. Check readable readiness, rejected placement, and one committed event for each accepted change.
3. Try a short peel, a release outside the target, and an accepted dock. Test surrounding vertical scroll and allow the component to return to a usable resting state.
4. Repeat without motion. The final status and emitted action must be unchanged even if there is no visual travel.
5. If testing with assistive technology, record the browser/screen-reader pair and verify names, focus, and announcements. Copy only fictional proof data into [a support report](../SUPPORT.md).

State what you exercised, and call out gaps instead of marking an entire operating system supported.
