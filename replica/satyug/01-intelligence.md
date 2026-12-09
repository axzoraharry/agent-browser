# Mr. Happy intelligence architecture

Mr. Happy is the interface and the orchestrator. It is not one model that owns every tool. A router picks a model. A tool registry says what can be called. A permission gate stops consequential work. A verifier checks the claim against a row or a transaction.

This is a superintelligence-inspired loop only as an engineering shape: perceive, context, plan, risk, authorize, act, verify, record. It is not a statement that the deployed model is a superintelligence.

## Engines

| engine | input | output | must not |
| --- | --- | --- | --- |
| perception | text, a user-shared image, an authorized location, a live API payload | a structured intent plus extracted fields | treat a photo as a public alert |
| context | the open task and the user's saved preferences | dates, party size, budget, mode | pull payment history into a travel prompt by default |
| reasoning | candidate rows | a comparison with missing facts listed | invent availability |
| planning | the intent | ordered `task_steps` | hide a step that needs approval |
| action | an approved step and a registered tool | a tool result with an id | call a tool that is not in the registry |
| verification | the tool result | status `confirmed` or `failed` | say "booked" or "paid" without the id |
| adaptation | failed steps | a report for a person to review | change its own permission level |

## State machine

`intent_received` → `context_resolved` → `plan_created` → `risk_evaluated` → (`awaiting_approval` → `approved` or `cancelled`) → `executing` → `verifying` → `succeeded` or `failed`.

A step with permission `consequential` or `admin` always inserts an `approvals` row and waits. `read` and `prepare` do not spend money or create a stay. `reversible` is limited to drafts the user can delete, such as a trip note.

Retries use the step id as the idempotency key. A second attempt of a payment or a stay returns the existing row instead of creating another.

## Tools for the Goa story

| tool | permission | success looks like |
| --- | --- | --- |
| search_villas | read | ids from `villas_public` |
| search_events | read | ids from published experiences |
| quote_trip | prepare | a total in cents and the rows it used |
| create_stay | consequential | a `villa_stays` id whose status is `confirmed` |
| prepare_payment | consequential | a `payment_requests` id in `awaiting_approval` |
| submit_payment | consequential | a wallet signed the exact prepared request |
| confirm_payment | read | a chain receipt stored on that request |

If `search_events` is not configured, that step is `unavailable` and the plan still returns the villa quote. The user is told which part did not run.

## Agents

Specialists are optional workers behind the orchestrator: villa search, event search, cost, and availability. The orchestrator is the only component that talks to the user. Adding agents does not add authority. Each agent returns rows. The verifier checks those rows exist.

## World state

The operational model is the database, not the chat transcript. It may include active tasks, villa rows, published events, payment status, verified incidents, and tool failures. It may not include a fact that no table holds. Predictions, if added later, must carry a confidence and must not be stored as a booking status.

## Evaluation set

Keep ten fixed prompts, including: budget too small, missing dates, villa overlap, event feed empty, payment rejected, and "the same villa as before" with no prior task. A pass is a transcript whose claims each cite a row id, plus the approval gate firing on stay and payment. A model that sounds complete while citing nothing fails.
