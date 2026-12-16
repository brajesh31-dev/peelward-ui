# Registration Dial

Preview horizontal and vertical registration errors on a two-ink print proof, then intentionally apply the offset. Cobalt is the master, and coral is the moving impression. This is a local preview tool, not a printer calibration or control interface.

## Contents

- [Installation](#installation)
- [Mount a registration control](#mount-a-registration-control)
- [Adjust and commit](#adjust-and-commit)
- [State, events and constraints](#state-events-and-constraints)
- [Validation and accessibility](#validation-and-accessibility)

## Installation

Install the scoped release through GitHub Packages. Keep your registry credentials outside the working tree:

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
npm install @brajesh31-dev/registration-dial
```

Import through your bundler or import map. To use it on a static site without a build tool, download the released standalone `index.js`, host it alongside your page, and import it as a relative browser module.

## Mount a registration control

```html
<pw-registration-dial id="alignment"></pw-registration-dial>
<script type="module">
  import '@brajesh31-dev/registration-dial';
  const dial = document.querySelector('#alignment');
  dial.offset = { x: -6, y: 4 };
  dial.addEventListener('registrationdialchange', ({ detail }) => {
    console.log(detail.action, detail.x, detail.y);
  });
</script>
```

Positive X moves right, positive Y moves down. Each offset ranges from -12 to +12 in whole proof units. These units are **not** physical lengths. The responsive plate maps each unit to 3.4 units in its SVG view box.

## Adjust and commit

| Control | Behavior |
| --- | --- |
| **Horizontal offset**, **Vertical offset** | Native number inputs. Type signed whole values or use the spinbutton keys. The valid value remains a draft. |
| Drag the central overprint | Pointer-captured drag edits the same draft, with the same bounds. Releasing ends the drag but does not commit. |
| **Apply alignment** | Commits a valid draft that differs from the current alignment. Enter can submit the native form. |
| **Cancel preview** | Discards a draft or invalid input and restores the current alignment. |
| **Reset to zero** | Restores both draft and committed values to zero; emits a reset only when committed values change. |
| Escape or capture loss | Active drag restores its starting draft. Escape from the focused controls when not dragging cancels the draft. |

Setting zero on both axes aligns the coral circle and frame with their cobalt counterparts. The screen continues to identify both the applied and preview values without relying on a visual match. A secondary pointer is ignored. Touch users can edit the native inputs instead of dragging; outside the central drag pad the page scrolls normally.

## State, events and constraints

- `offset` initializes and replaces both committed and draft offsets without an event.
- `value` is the frozen applied `{ x, y }`; `preview` is the frozen draft at the last valid position. An incomplete or invalid native input stops Apply and does not move the plate until both inputs are valid.
- `range` exposes the immutable `{ min: -12, max: 12, step: 1 }`.
- `registrationdialchange` bubbles and crosses shadow boundaries only for a changed committed value. Its frozen detail is `{ x, y, action }`, where action is `apply` or `reset`.

The pure `normalizeRegistrationOffset(value)` clamps numbers, rounds fractions, and defaults an invalid axis to zero. `registrationOffsetAt(dx, dy, scale, start?)` projects a relative pointer vector at a given CSS-pixel-per-proof-unit scale. Invalid projection inputs preserve the normalized start. Neither function requires a browser.

## Validation and accessibility

Run `node --test components/registration-dial/test/*.test.js` from the repository root and open the demo through a local static server to check native keyboard and touch behavior, boundary validation, pointer cancellation, and commit events. The component has no idle motion. Reduced motion removes the short plate settling transition while preserving direct manipulation. It never connects to a printer, modifies a file, or sends data.

Original code and illustrations are licensed under the [MIT License](LICENSE).
