# Peelward architecture

Peelward UI models a local print-proof interaction: separate a seal from its backing, indicate where it belongs, and commit placement only when the operator deliberately accepts it. A host may use the interaction in a workflow, but the control does not approve a job, authenticate an operator, or upload a proof.

## Contents

- [Proof Signoff draft and snapshot](#proof-signoff-draft-and-snapshot)
- [Repository boundaries](#repository-boundaries)
- [Lift Register state model](#lift-register-state-model)
- [Events and consumer ownership](#events-and-consumer-ownership)
- [Registration Dial preview and applied offset](#registration-dial-preview-and-applied-offset)
- [Trim Gauge marker classification](#trim-gauge-marker-classification)
- [Ink Limit Card arithmetic and state](#ink-limit-card-arithmetic-and-state)
- [Add a control](#add-a-control)
- [Paper Stock Folio preview and committed stock](#paper-stock-folio-preview-and-committed-stock)
- [Signature Map sheet ordering](#signature-map-sheet-ordering)
- [Ink Pass Order stable identities](#ink-pass-order-stable-identities)
- [Proof Flip coordinate reflection](#proof-flip-coordinate-reflection)
- [Job Ticket local download boundary](#job-ticket-local-download-boundary)

## Repository boundaries

| Surface | Owns | Must not own |
| --- | --- | --- |
| Lift Register module | Native control semantics, interaction phases, local seal state, and event delivery | Authentication, remote approval, network requests, or gallery navigation |
| Standalone demo | Sample seal identifier, proof context, and a useful demonstration of how a host interprets state | A separate reconstruction of the component behavior |
| Gallery and artwork | Original preview materials, clearly labeled examples, and how to reach them | Component dependencies or claims that a candidate package is live |
| Host application | Data validation, persistence, authorization, and any separately disclosed workflow actions | Inferring an accepted decision from a transient animation frame |
| Staging and package tools | Exact source revision, file containment, and distribution checks | A mutable or shared release version for independent controls |

The demo should import the actual custom element. Component modules should not pull in gallery styles or another demo. Keep illustrative downloadable assets distinct from the installable runtime; document any artwork intentionally carried by the runtime.

## Lift Register state model

The element registers as `<pw-lift-register>`. Its durable local fields are the seal identifier and a committed state of `available` or `placed`. Read a fresh snapshot through `.value`, or inspect `.sealId` and the read-only `.state` separately. A seal identifier is trimmed to 12 characters; empty or non-string input falls back to `P-042`. A visual phase on the stage can distinguish lifting, approaching, or returning without creating another committed state.

```mermaid
stateDiagram-v2
  [*] --> Available
  Available --> Available: Lift or preview without commit
  Available --> Available: Cancel or release outside target
  Available --> Placed: Place button or accepted drop
  Placed --> Available: Undo placement or Reset
```

The diagram represents committed state only. In particular, a pointer lift can change the visual phase while `.value.state` remains `available`. The [testing guide](TESTING.md) separates observed phase from accepted placement and verifies that cancellation does not masquerade as a decision. Visual motion is allowed to settle after the decision; it must not own it.

## Events and consumer ownership

A user operation that changes committed state emits `liftregisterchange`. Resetting only a lifted preview can restore its appearance without publishing an event. The event bubbles and crosses the shadow boundary. Its frozen detail contains `sealId`, resulting `state`, `action` (`place`, `undo`, or `reset`), and `source` (`button` or `pointer`). Native key activation of a button belongs to the button path. Consumers should use the resulting state, not derive it from event timing or inspect private stage markup.

```mermaid
flowchart LR
  I["Pointer gesture or native button"] --> D{"Accepted local operation?"}
  D -->|"No: lift, preview, cancel"| P["Visual feedback only"]
  D -->|"Yes: place, undo, reset"| C["Commit local state"]
  C --> S["Visible status and snapshot"]
  C --> E["Composed local change event"]
  E --> H["Host decides whether to act"]
  H --> V["Validate permissions separately if needed"]
```

Treat DOM events as UI input, not trusted instructions. Browser code can dispatch another event with the same name. Keep server authorization and job approval in a separate application layer, and never turn a sample event into an upload silently. See [Privacy](PRIVACY.md) and [Integration](INTEGRATION.md).

## Registration Dial preview and applied offset

Registration Dial compares two locally drawn print layers. A fixed reference plate provides a baseline; the moving plate shows a signed integer offset for each axis. This illustration is a browser coordinate model, not a calibration interface for a printer or an approval record.

```mermaid
flowchart LR
  Input["Native offset fields or plate gesture"] --> Draft["Provisional x / y"]
  Draft --> Preview["Draw moving ink and show signed values"]
  Draft --> Cancel["Cancel: restore last applied offset"]
  Draft --> Apply["Explicit Apply"]
  Apply --> Commit["Commit one valid x / y snapshot"]
  Reset["Reset to zero"] --> Commit
  Commit --> Event["Emit registrationdialchange only on change"]
```

The host can render its own result or persist an offset after receiving an event. Do not interpret a pointer move as approval or invoke a printer from a control callback. A repeated reset when the committed position is already zero does not produce a duplicate commit.

## Add a control

Start from a distinct user task. Specify the accepted value, cancellation path, and non-drag alternative before choosing motion. Use a light project-specific palette with visible text and focus in every state. Give each component its own art and example; match the visual language without reusing images as interchangeable decoration. A new component needs a real demo, documented public behavior, and a reproducible validation path before it belongs in a release.


## Trim Gauge marker classification

Trim Gauge applies the same percentage inset to both axes in a normalized artwork box. Markers on an actual guide are included in the safe area; margins are not physical cut dimensions. A host supplies named positions, not actual file contents.

```mermaid
flowchart LR
  Host["Normalized marker positions and labels"] --> Review["Classify against inclusive inset"]
  Slider["Native safe-margin slider"] --> Draft["Preview inset percentage"]
  Draft --> Review
  Review --> List["Text status and risk list"]
  Draft --> Apply["Apply margin"]
  Apply --> State["Committed margin and changed-value event"]
```

Keep a host export or proof judgment separate from the visual classification. A marker represents a point, not the full extent of a line of text or an image. Don't claim that every element inside the guide will survive a production cut unless the host can verify that independently.


## Ink Limit Card arithmetic and state

The card adds four normalized channel values to get a coverage total. The cap comes from the host. The difference is total minus cap and is expressed in percentage points; neither a below-cap result nor the swatch drawing validates a proof, profile, paper or device. Changing host settings can change the summary without a user event.

```mermaid
flowchart LR
  Fields["Four integer channel inputs"] --> Draft["Provisional channel values"]
  Cap["Host-provided cap"] --> Summary["Total and signed difference"]
  Draft --> Summary
  Draft --> Apply["Explicit valid Apply"]
  Apply --> Value["Applied snapshot and one change event"]
  Draft --> Cancel["Cancel restores applied channels"]
```

Keep the numerical summary and the applied snapshot separate. An above-cap preview remains informational. An embedding application may enforce its own workflow rules after checking the relevant production data.

## Proof Signoff draft and snapshot

The host supplies checkpoint IDs and labels with required flags. The element stores current checked IDs and derives missing required IDs without touching committed state. The signoff action copies an immutable snapshot once the required entries are checked. Cancel restores the last committed selection; reset clears the review and announces a reset only when committed state existed. This is local UI state, not a durable approval or identity record.

## Paper Stock Folio preview and committed stock

The host owns the stock list and specifies stable IDs, labels, weight, finish, and optional presentation fields. The component stores two IDs: the committed selection and the specimen being inspected. The radio group and material preview derive from the latter. Host updates establish current state without simulating a user event. Only a changed **Apply stock** emits a frozen snapshot. Cancel returns to the committed specimen without writing. The skin textures are decorative; serialized choices should use stock IDs, never measured colors inferred from artwork.

## Signature Map sheet ordering

A nested saddle-stitched signature uses four panels per sheet. If the requested page count is *N*, pad to *M = 4 × ceil(N / 4)* slots. For zero-based outer-to-inner sheet *i*, the left-bound front has slots *M − 2i* and *1 + 2i*; the back has *2 + 2i* and *M − 1 − 2i*. If a slot exceeds *N*, the diagram labels it blank. Right binding swaps each spread’s two columns. The math is independent of the sheet and side being inspected, which are view-only state. An applied snapshot stores page count and binding direction, not a printer setup.

## Ink Pass Order stable identities

Pass metadata and the sequence are separate. The host supplies literal labels and stable pass IDs. Moving a pass updates a draft array, not the committed order and not its metadata. Restore the previous array on Cancel and emit a frozen ordered array once on a changed Apply. A drag gesture is not necessary for any part of the operation, and the local sequence is not a print command.

## Proof Flip coordinate reflection

The component treats the proof as a rectangle with percentages measured from the top left. On the front, use the host landmark as given. On the back, the diagram reflects x for the vertical long-axis turn or y for the horizontal short-axis turn while retaining the other coordinate. The geometry changes with face or axis, not a transform guessed from the rendered artwork. View changes emit a frozen snapshot, while host setters update silently.

## Job Ticket local download boundary

The component validates four fields and formats a plain-text ticket. The preview and export use the same formatter. A valid export creates a local Blob URL, starts a browser download, and revokes the URL. The component owns neither storage nor delivery beyond the attempted browser action. Do not include private production information in public demo fixtures.
