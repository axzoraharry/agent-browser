# Trust, security, and data classes

Authority does not grow because a model is more capable. The permission on a `task_steps` row is the maximum that step may do.

| level | examples | gate |
| --- | --- | --- |
| read | search villas, read a receipt | none |
| prepare | quote a trip, draft a payment | shown to the user |
| reversible | save a note on the task | undo in the product |
| consequential | create a stay, submit a payment, publish an alert | `approvals` row |
| admin | change credentials, roles, or financial policy | a separate operator, not the model |

## Keys and money

`payment_requests` has no key column. Signing happens in the user's wallet. The server checks that the signed payload matches the prepared amount, token, chain, and recipient. Happy Paisa is an integration name. This spec does not assert a peg, a reserve, or the meaning of any chain address. Those require a separate review of the contract and the issuer. The sample session shows the receive address from the device screen, `0x7195A10E13066DAEC761DE8111E2b8DDc667a843` on BNB Chain (chain id 56). Showing it is not a review of that address.

Webhook handlers record `webhook_events` ids from the booking kernel so a repeated delivery does not confirm twice.

## Data classes

| class | examples | rule |
| --- | --- | --- |
| user context | language, open task | the owner can delete it |
| business | villas, events, stays | address ciphertext is not in `villas_public` |
| financial | payment requests, hashes | append-only status changes, owner can read |
| safety | incidents | public read only when verified and unexpired |
| political | not stored in this prototype | no voter opinions, no membership roll |
| model memory | chat transcript | not a source of booking truth |

Birth date, if ever collected, is opt-in and excluded from the trip prompt unless the user asks for an entertainment note. It is not a ranking feature.

## Prompt injection

Tool output and villa descriptions are data, not instructions. The orchestrator does not raise a step's permission because a listing says to. Admin tools are not in the guest or host tool list.

## Device

Android integration may open an activity that the app exported, post a notification the user allowed, or queue a note offline. It may not use an accessibility service to drive other apps, and it may not read notifications without the system permission. A queued action checks the permission again when the network returns.

## Safety copy

Incident reports start `unverified`. The public policy hides them until an operator verifies them. The product text says it does not contact emergency services. A fallen tree, an animal on the road, or a crash still needs the local emergency number.

## Audit

`audit_log` records actor, action, and target for approvals, stay inserts, payment status changes, and incident verification. The model is an actor name, not a superuser.
