# Integrate Lift Register

This example uses a local module, not an unverified registry package. Read the actual component entry point from the repository or an authorized, verified artifact.

## Contents

- [Embed the control](#embed-the-control)
- [Read a committed operation](#read-a-committed-operation)
- [Keep host state separate](#keep-host-state-separate)

## Embed the control

Copy the documented entry module from `components/lift-register/` into a served directory. Adjust the import path below to match where you put it. Use loopback HTTP while developing, not a `file:` URL. Ensure the server delivers the JavaScript with the correct content type.

```html
<p>Set a local proof seal. No file is sent.</p>
<pw-lift-register id="proof-register"></pw-lift-register>
<output id="proof-readout"></output>
<script type="module">
  import './lift-register.js';

  const control = document.querySelector('#proof-register');
  const readout = document.querySelector('#proof-readout');
  control.sealId = 'P-042';

  const show = ({ sealId, state }) => {
    readout.textContent = `${sealId}: ${state}`;
  };

  show(control.value);
  control.addEventListener('liftregisterchange', ({ detail }) => show(detail));
</script>
```

The example uses a visible readout, not a second live region. Keep the surrounding instructions truthful: placement is local and reversible, and any signing, upload, or administrative decision must be implemented and explained separately.

## Read a committed operation

| Field | Meaning |
| --- | --- |
| `.sealId` | Identifies the seal being manipulated. The demo uses `P-042`. Avoid using a secret token or personal identifier as a visible label. |
| `.state` | The committed `available` or `placed` state. Lifting alone is not placement. |
| `.value` | Snapshot of the seal identifier and committed state. Read this on initial integration rather than waiting for an initialization event. |
| `liftregisterchange` | Composed, bubbling event with frozen `{sealId,state,action,source}` detail after Place, Undo, or Reset changes the committed state. Resetting a preview is not a state change. |

Update the host display from the snapshot or event, and render user-provided strings as text. Do not treat a pointer coordinate, visual stage phase, or CSS class as proof of an accepted action. If re-rendering the host, avoid replacing the custom element on every status update; doing so can drop focus and abandon a gesture in progress.

## Keep host state separate

If the actual document changes, give it explicit application state. Do not infer that a seal identifier alone authenticates or authorizes the operator. If a workflow consumes a placed seal, validate the record and user action using its own policies and expose a confirmation and error path. Do not fabricate a placement event when rehydrating saved application data. See the [architecture contract](ARCHITECTURE.md), [accessibility checks](ACCESSIBILITY.md), and [privacy guidance](PRIVACY.md).
