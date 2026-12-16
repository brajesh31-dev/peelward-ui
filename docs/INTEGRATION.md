# Integrate Peelward Components

Use the gallery to evaluate a control, then integrate its local module, a verified release archive, or the pinned GitHub package. The first example shows Lift Register; the sections below explain how to integrate a wider proof-room workflow.

## Contents

- [Embed the control](#embed-the-control)
- [Read a committed operation](#read-a-committed-operation)
- [Keep host state separate](#keep-host-state-separate)
- [Choose a control by the task](#choose-a-control-by-the-task)
- [Initialize data from a host](#initialize-data-from-a-host)
- [Handle previews without writes](#handle-previews-without-writes)
- [Verify in your application](#verify-in-your-application)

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

## Choose a control by the task

Embed only the controls the screen needs. Each module registers one unique element; using the download for one does not require importing a gallery stylesheet or another component.

| User task | Element | Host inputs | Commit boundary |
| --- | --- | --- | --- |
| Align an overprint | `<pw-registration-dial>` | `.offset = {x, y}` | Apply alignment or a changed reset |
| Inspect artwork markers against a guide | `<pw-trim-gauge>` | `.markers` with normalized coordinates; `.margin` | Apply the margin |
| Check total CMYK coverage | `<pw-ink-limit-card>` | `.channels` and `.cap` | Apply the four channels together |
| Review several proof requirements | `<pw-proof-signoff>` | `.checkpoints` and optional initial `.checked` | Sign off or reset the local review |
| Plan pages on folded sheets | `<pw-signature-map>` | `.settings` with page count and binding direction | Apply the print layout settings |
| Sequence named ink passes | `<pw-ink-pass-order>` | `.passes` metadata and applied `.order` | Apply the reordered pass IDs |
| Inspect a landmark from both proof faces | `<pw-proof-flip>` | `.landmarks`, `.axis`, `.side`, and `.selectedId` | View change only; host decides what to persist |
| Create a local print job handoff | `<pw-job-ticket>` | `.ticket` with ID, title, copies and stock | Download current valid text |
| Choose a paper through visual specimens | `<pw-paper-stock-folio>` | `.stocks` and optional `.selectedId` | Apply the chosen specimen |

Prefer the control that matches the decision you want to capture. A preview exists to support judgment: it isn't a saved value. Keep accessible labels and explanatory text visible when you remove the example framing.

## Initialize data from a host

Module import establishes the element definition, so set structured properties from JavaScript after it loads. Update a property from saved application state as an initial snapshot; do not dispatch the component's user event on startup. Use ordinary DOM methods or a framework ref rather than serializing lists into HTML attributes. These are standalone modules; they do not store their state in a cookie, local storage, or request to a server.

For example, a proof review can start with two required checks and one optional note:

```html
<pw-proof-signoff id="proof-review"></pw-proof-signoff>
<output id="review-result">No local review saved</output>
<script type="module">
  import './proof-signoff.js';

  const review = document.querySelector('#proof-review');
  const result = document.querySelector('#review-result');
  review.checkpoints = [
    { id: 'alignment', label: 'Check the alignment proof', required: true },
    { id: 'trim', label: 'Review safe guides', required: true },
    { id: 'stock', label: 'Compare paper against the sample' },
  ];
  review.addEventListener('proofsignoffchange', ({ detail }) => {
    result.textContent = detail.value
      ? detail.value.checked.length + ' marks in this local review'
      : 'No local review saved';
  });
</script>
```

Keep the source of record in the host application if there is one. Provide an independent save status when there is a network operation. A failure to persist does not retroactively alter the local preview; show that the server did not accept the operation and let the user choose what to do next. Don't apply delayed network results to a different proof or overwrite a newer review.

## Handle previews without writes

| Component | Inspect the draft | Read the committed state | Listen for changes |
| --- | --- | --- | --- |
| Registration Dial | `.preview` | `.value` | `registrationdialchange` |
| Trim Gauge | `.previewMargin` | `.value.margin` | `trimgaugechange` |
| Ink Limit Card | `.preview`, `.summary` | `.value` | `inklimitcardchange` |
| Proof Signoff | `.preview` | `.value` (null before a saved review) | `proofsignoffchange` |
| Signature Map | `.preview`, `.panels` | `.value` | `signaturemapchange` |
| Ink Pass Order | `.preview` | `.value`, `.order` | `inkpassorderchange` |
| Proof Flip | Current view, no separate draft | `.value` | `proofflipchange` |
| Job Ticket | `.exportText` if valid | `.value` validated current ticket, not a saved record | `jobticketdownload` |
| Paper Stock Folio | `.preview`, `.previewId` | `.value`, `.selectedId` | `paperstockfoliochange` |

Do not poll the preview or treat focus, checking a box, or a pointer move as confirmation. The event payload is intended to be read, not mutated. Use stable IDs in domain records; labels are for people and can change between languages. Separate CSS themes and illustrations from stored state. A swatch tint is representative artwork, not a color profile.

## Verify in your application

1. Test the same commit path from pointer, touch and keyboard. Confirm your surrounding form does not submit when a component's local Apply is used.
2. Trigger Cancel with an altered preview and verify your application still shows its previous committed setting.
3. Test unrecognized IDs, empty and replaced checkpoint or stock lists, and long labels at narrow widths. Don't put sensitive or private information into labels included in shared screenshots.
4. Test reduced motion and allow the visible status to stand on its own without the animation. Verify browser support using the [compatibility guide](BROWSER_SUPPORT.md).
5. Verify the component code from the pinned package, or compare a standalone file against the checksum of a tagged archive. See [release verification](RELEASE.md).
