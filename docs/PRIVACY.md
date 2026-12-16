# Privacy and local proof state

## Contents

- [What Lift Register handles](#what-lift-register-handles)
- [What belongs to the host](#what-belongs-to-the-host)
- [Safe handling in examples and reports](#safe-handling-in-examples-and-reports)

## What Lift Register handles

The control uses a seal identifier, local placement state, and transient input needed to show a preview. The demo's sample seal is `P-042`. The [integration guide](INTEGRATION.md) describes the event and fields. Placement is a local UI result, not a file transfer, signature, audit log, participant identity, or proof that an operator had permission.

Inspect the standalone demo separately from the site that hosts it. Opening a site still makes ordinary document, script, and asset requests to the host. A host may log those requests under its own policy. A normal network request for the demo does not prove an upload happened, and a local action should not need a remote destination merely to update its status.

## What belongs to the host

| Host decision | Recommended boundary |
| --- | --- |
| Display a seal ID | Use a short UI identifier, not an access token, contact address, customer ID, or confidential filename. |
| Retain placement history | Design retention and disclosure independently. Do not describe a DOM event as an authoritative audit record. |
| Attach a real print proof | Handle content in a separate explicit action and explain whether it stays in memory or leaves the device. |
| Submit to a review system | Require appropriate authorization and user intent. Validate the record independently from the browser event. |
| Observe usage | State what is collected and where in a host-specific policy; do not attribute a host integration to the library. |

The integration owns any persistence or network call it adds. The proof interaction does not require applications to dispatch a remote change or to send artwork elsewhere.

## Safe handling in examples and reports

Use sample IDs and art for demos. Before attaching a screenshot, strip document titles, real identifiers, and other confidential material. For debugging, a short sequence and selected event fields are normally enough. Do not post raw browser exports, private URLs, secrets, or real customer proofs in a public issue. See [Security reporting](../SECURITY.md) and [Support](../SUPPORT.md).
