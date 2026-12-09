# Satyug Digital World — Master PRD v1.0

Owner: AXZORA Private Limited, Goa, India.
Product: Satyug Digital World. Interface: Mr. Happy. Hospitality module: Rashi Se Villa. Events module: Funky Heads. Payments module: Happy Paisa.
Date: 2026-11-07.
Status: engineering contract. Nothing in this folder is a claim that the system is already live, or that any model is an artificial superintelligence.

The line that gates every stage: Mr. Happy may understand, plan, act only with authorization, and report a result only after verification. A sent command is not a completed action.

## 1. Product boundary

In scope for the prototype:

- One signed-in host or operator, plus guests who book without an account.
- A typed or spoken intent that becomes a task with stored steps.
- A Goa trip plan: dates, party size, budget in INR, villa search, published events, a cost total, and an approval before any booking or payment.
- A 3D shell that stays responsive while slower jobs run.
- Villa inventory with a secret code and a hidden street address.
- Event listings that are published rows, not scraped pages.
- Payment requests that a person approves in a wallet. The model never holds a key.

Out of scope until a later stage, and not implied by this PRD:

- Dispatching ambulances or replacing 112, 108, or any emergency service.
- Publishing a public safety alert from an unverified photo.
- A political party, voter file, or campaign. That is a separate legal workstream under the Election Commission of India and applicable law. It is not a feature of the prototype.
- Reading or changing the phone by bypassing Android permissions.
- Messaging any person on earth with no network path. Offline delivery works only between devices that are actually in range of the chosen radio.
- Astrology as a factual match. A birth date may be stored only if the person opts in, and any matching copy must say it is not a scientific result.
- A claim that Happy Paisa is pegged to USDT, or that a specific chain address has a verified role. Those are reviews of the token contract, reserves, and redemption rules, not statements this spec can make.

## 2. The acceptance story

A person says: plan a private villa, an evening out, and a beach morning in Goa for friends, with a budget of 30000 INR.

The system must:

1. Store the intent as a task in `intent_received`.
2. Ask only for facts it does not already have: dates, party size, and which budget lines count.
3. Search `villas_public` and published `experiences`. If a row is missing, say it is unknown. Do not guess that a villa is free.
4. Write a plan whose total is at or under the budget, or say that it does not fit and show the cheapest honest total.
5. Stop at `awaiting_approval` before creating a `villa_stays` row or a `payment_requests` row.
6. After approval, insert the stay. Overlap with another pending or confirmed stay on that villa fails in the database.
7. Move to `succeeded` only when the stay row is `confirmed`. A prepared payment is `prepared` or `awaiting_approval`, never "paid", until a transaction hash is confirmed on the chain the user was shown.

## 3. Modes

One shell, seven modes. Navigation, identity, and the approval gate stay the same.

| mode | shows | does not show |
| --- | --- | --- |
| travel | area, capacity, price, dates | street address before confirmation |
| event | published events and capacity | a vendor promise that is not a row |
| finance | prepared amount, token, chain, recipient, status | a private key, seed, or unsigned "sent" state |
| safety | verified incidents that have not expired | an unverified report as if it were confirmed |
| command | tasks, failures, approvals | hidden tool output |
| creation | generated image and video jobs | a generated picture labeled as a real photo |
| governance | issue status for a connected office, if one exists | a claim that an official decision was made by the model |

## 4. Stages and acceptance

Stage A, intelligence foundation. Pass when a task moves through the state machine in `01-intelligence.md`, a missing tool becomes `unavailable` with a sentence to the user, and a consequential step cannot run without an `approvals` row.

Stage B, immersive shell. Pass when a mode switch paints a cached scene or a flat fallback within the interaction budget in `02-world-engine.md`, and a generation job is labeled generated. Character motion is a MotionBricks transition between poses the world placed. New solids come from a separate Sculta process in strict mode, not from copied Sculta source.

Stage C, Goa inventory. Pass when villa search uses real rows, the public view has no address column, and two overlapping stays on one villa fail `villa_stays_no_overlap`.

Stage D, Happy Paisa. Pass when the approval sheet shows recipient, amount, token, and chain, the model cannot sign, and `confirmed` requires a stored transaction hash.

Stage E, device. Pass when the app only starts Android flows the platform allows, and a queued offline action re-checks permission before it runs.

Stage F, safety and civic records. Pass when unverified incidents are not readable by the public policy, and expired rows drop out of the read policy.

Stage G, evaluation. Pass when a fixed set of trip prompts is scored for: unknown data left unknown, approvals requested, and final claims matched to row ids. This stage does not raise the model's authority.

## 5. Performance targets

These are budgets, not measured results.

| work | budget |
| --- | --- |
| control feedback | 100 ms |
| live state on an open socket, normal conditions | 1 s |
| voice, image, video, chain confirmation | depends on the provider; the shell must not freeze while they run |

## 6. Where the rest of the contract lives

- The detailed product requirements, including the running prototype and the contract that is still ahead: `05-detailed-prd.md`
- Intelligence, tools, and the state machine: `01-intelligence.md`
- 3D shell and UI states: `02-world-engine.md`
- HTTP and events: `03-api-and-events.md`
- Authority and data classes: `04-security.md`
- Booking kernel already specified: `../schema.sql` and `../architecture.md`
- Villas, tasks, payments, incidents: `schema-platform.sql`
- Visual roles: `../design/tokens.json`
