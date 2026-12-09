# API and live events

JSON over HTTPS. The browser never receives the service-role key. Guest booking of a meeting still uses the routes in `replica/architecture.md`. The routes below are the Satyug shell.

| method path | does | who | result |
| --- | --- | --- | --- |
| POST /api/tasks | store an intent | signed-in user | task `intent_received` |
| POST /api/tasks/:id/plan | run read and prepare tools | owner | steps, then `awaiting_approval` if needed |
| POST /api/tasks/:id/approve | approve one consequential step | owner | approval row, then execution |
| POST /api/tasks/:id/reject | stop the step | owner | task `cancelled` or step `skipped` |
| GET /api/villas | search the public view | anyone | code, area, capacity, price, rules |
| POST /api/villas | create inventory | host | villa id, address stored encrypted |
| POST /api/stays | create a stay after approval | owner via task | stay id or overlap error |
| GET /api/experiences | published events | anyone | rows with status `published` |
| POST /api/payments | prepare a request | owner via task | status `awaiting_approval` |
| POST /api/payments/:id/submit | attach a wallet signature | owner | status `submitted` |
| POST /api/webhooks/chain | record a receipt | chain watcher | `confirmed` or `failed` |
| POST /api/incidents | file a report | signed-in user | `unverified` |
| POST /api/incidents/:id/verify | mark verified or rejected | operator role | changes the public read |
| GET /api/incidents | verified and unexpired only | anyone | no reporter contact details |
| POST /api/generations | queue an image or video | owner | job id, labeled generated |

Stay creation and payment preparation are refused with 409 unless the task step is `approved`.

## Payment body

The prepare call stores and shows: `amount_cents`, `currency`, `token_symbol`, `chain_id`, `recipient`, and `purpose`. Submit accepts a signature over that exact payload. A mismatch is `failed` and is not retried with different fields under the same id.

## Events

Socket channel `user:{id}`. Payloads are small. Clients refetch the row.

| event | when | payload |
| --- | --- | --- |
| task.updated | status changes | task id, status |
| step.updated | a step changes | step id, status |
| stay.updated | a stay is confirmed, cancelled, or rejected | stay id, status |
| payment.updated | prepared, submitted, confirmed, failed | payment id, status |
| generation.updated | job ready or failed | job id, status |
| incident.updated | verification changes | incident id, verification |

An event is not proof. The client renders the status from the row it fetches. Duplicate events are safe because the row is the source of truth.

## Errors

| code | meaning |
| --- | --- |
| 409 overlap | the exclusion constraint rejected the stay or the meeting |
| 409 approval | the step was not approved |
| 422 unknown | a required fact is missing, such as dates |
| 424 tool | a tool is not configured; the step is `unavailable` |
| 502 chain | the watcher could not read a receipt; status stays `submitted` |

## Local preview

`node satyug/src/server.ts` is the in-memory session on port 8765. It is not the HTTPS API above and it does not check a signed-in user.

| method path | does |
| --- | --- |
| POST /api/session/intent | start a trip from the sample villas |
| POST /api/session/facts | fill missing dates, party size, or budget |
| POST /api/session/approve | run one approved step |
| POST /api/session/reject | skip that step |
| POST /api/fly | call jppaquet/flybrain on port 9000 |
| GET /api/history | the trip, the drawn mark, and the external repos |

A fly call never writes a stay. If that process is down, the answer is `unavailable` and the connectome is not downloaded.
