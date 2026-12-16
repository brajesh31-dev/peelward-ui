# Lift Register

Lift a matte, corner-notched inspection seal and transfer it to a named proof register. This is a local interface for a print-proof interaction, not a certification, signature, or approval mechanism.

## Contents

- [Install](#install)
- [Set up a proof](#set-up-a-proof)
- [Controls and input methods](#controls-and-input-methods)
- [State and events](#state-and-events)
- [Motion, boundaries, and testing](#motion-boundaries-and-testing)

## Install

Use GitHub Packages for the scoped package. Keep registry credentials in authorized environment configuration outside the repository.

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/lift-register
```

Use your application’s bundler or import map for a bare package import. A static page can instead download the released standalone `index.js`, serve it alongside the page, and import it by relative URL.

## Set up a proof

```html
<pw-lift-register id="register"></pw-lift-register>
<script type="module">
  import '@brajesh31-dev/lift-register';
  const register = document.querySelector('#register');
  register.sealId = 'P-042';
  register.addEventListener('liftregisterchange', ({ detail }) => {
    // Render a local activity log or update the host's in-memory view.
    console.log(detail.sealId, detail.action, detail.state);
  });
</script>
```

`sealId` labels the seal and is included in its event snapshot. It defaults to `P-042` and takes up to 12 code units of trimmed plain text; choose short stable IDs. Updating it does not dispatch an event or change placement. The element does not persist state after a page reload.

## Controls and input methods

| Control | Effect |
| --- | --- |
| Pointer or touch | Start around the notched upper-right corner. Peel down-left until the seal lifts, keep holding, and carry it to **Proof checked**. |
| **Lift seal** | Lifts the seal without a drag. |
| **Place seal** | Commits the already-lifted seal to the register. |
| **Undo placement** | Returns a placed seal to the liner. |
| **Reset** | Cancels a lift or restores a placed seal to its liner. |
| Escape | Cancels an active gesture or a keyboard-started lift while interacting with the component. |

Use Tab and Enter or Space for the standard button interaction. Controls stay in the tab order and expose availability through their accessible disabled state. Placement is never inferred from a gesture passing over the register. Release the pointer **in** the target after lifting to commit. Missing the target, losing capture, or having a browser interruption resets the transient peel without emitting a change. The liner remains in its original position.

## State and events

The public committed `state` is `available` or `placed`. The interim peel and lifted positions are communicated visually and, at the intentional lift boundary, through the status; they are not committed placement. `value` returns a snapshot containing `sealId` and `state`.

A single bubbling and composed `liftregisterchange` event occurs only when a user places an available seal, undoes a placed seal or resets a placed seal. The detail is frozen and contains:

- `sealId`: the identifier shown on the seal
- `state`: the new committed placement state
- `action`: `place`, `undo` or `reset`
- `source`: `pointer` for a completed mouse, pen or touch drag; otherwise `button`

There is no automatic callback for lifting, resetting an uncommitted lift or dropping outside the target. Host applications are responsible for any real approval, permissions, persistence and audit logging.

## Motion, boundaries, and testing

Before lifting, a faceted underside follows the diagonal input and reveals the stationary liner. After the threshold, a bounded tilt and the pointer position move the seal. When a placed seal settles, the register mark and status identify the result independent of motion. Preferred reduced motion suppresses the decorative tilt and transitions; direct input and the threshold remain available. There is no animation loop or request to an external service.

Pure exports `peelProgress(dx,dy,threshold?)` and `dockingHit(x,y,rect)` can be used in Node. Run `node --test components/lift-register/test/*.test.js` and serve the repository locally to exercise `components/lift-register/demo.html`. Check short pull, missed drop, accepted drop, keyboard lift/place/undo, touch, and the reduced-motion setting separately.

Original component assets and code are licensed under [MIT](LICENSE).
