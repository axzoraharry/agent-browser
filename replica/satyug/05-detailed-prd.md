# Satyug Digital World — Detailed PRD

Owner: AXZORA Private Limited, Goa, India.
Product: Satyug Digital World.
Interface: Mr. Happy.
Hospitality: Rashi Se Villa.
Events: Funky Heads.
Payments: Happy Paisa.
Date: 2026-12-09.
Status: product requirements. The short gate stays in `00-master-prd.md`. This document says what the product is, what the running prototype already does, and what the contract still requires.

A sent command is not a completed action. Mr. Happy may understand, plan, act only with authorization, and report a result only after a stored row can prove it.

Two layers appear in every section below.

| layer | what it is |
| --- | --- |
| Running prototype | The in-memory session in `satyug/`. One sample villa, the drawn figure, the coast, the city missions, and a local HTTP server on port 8765. |
| Product contract | Postgres in `schema-platform.sql`, a signed-in host, real inventory, and a signature from the person's wallet. The prototype does not claim these are live. |

The product name is Satyug. The GTA name is not used.

## 1. Product

Satyug is a Goa world a person can ask, walk, and pay inside, with the same approval rule in every mode.

Mr. Happy is the figure on the screen: sunglasses, open arms, star hands, pockets, two shoes, and the shirt line "nothing is everything". He is the interface, not a claim of a person or of a superintelligence. His caption is the current task or the place he is standing.

Three modules share that figure:

| module | job | public fact | hidden until a person confirms |
| --- | --- | --- | --- |
| Rashi Se Villa | a place to stay | area, capacity, nightly price, rules | street address |
| Funky Heads | a published event | title, area, price, capacity | a promise that is not a row |
| Happy Paisa | a prepared payment | amount, token, chain, recipient, status | a private key, a seed, or a hash that was never stored |

The shell has seven modes. Navigation, identity, and the approval gate stay the same in each.

| mode | shows | refuses to show |
| --- | --- | --- |
| travel | area, capacity, price, dates | a street address before confirmation |
| event | published events and capacity | a vendor promise that is not a row |
| finance | prepared amount, token, chain, recipient, status | a private key, a seed, or an unsigned "sent" state |
| safety | verified incidents that have not expired | an unverified report treated as confirmed |
| command | tasks, failures, approvals | hidden tool output |
| creation | generated image and video jobs | a generated picture labeled as a real photo |
| governance | issue status for a connected office, if one exists | a claim that the model made an official decision |

## 2. People

| person | wants | account |
| --- | --- | --- |
| Host | to offer a villa and see the stay after it is approved | signed in, in the product contract |
| Guest | a stay and a published event inside a budget | can book without an account |
| Player | to walk the coast, join a team, and finish missions | the same session as the guest in the prototype |

In the prototype one person is all three. The sample user id is `host-1`. The sample player name used on the page is Jahan, on the team Coast. Those are session labels, not accounts.

## 3. The trip

A person says: plan a private villa in Goa for friends, budget 30000 INR.

The prototype reads four facts from plain text: an INR amount, a party size, a pair of dates written `YYYY-MM-DD to YYYY-MM-DD`, and the word Goa. Anything it cannot read stays missing. It asks only for the missing facts. It does not invent a date, a party, or a budget.

The sample world has one villa and one event.

| row | public fields | price |
| --- | --- | --- |
| Coast house, code `SV-GOA-0108` | North Goa, capacity 6, rules say the address stays off the row | 8,000 INR a night |
| Beach morning, published | Goa, capacity 20 | 2,000 INR |

The acceptance story, which the prototype runs:

1. Store the intent. Status moves from `intent_received` to `context_resolved`.
2. If dates, party size, or budget are missing, say what is missing and book nothing.
3. When the facts are present, search the public villas and the published events. A missing row is unknown. The session does not guess that a villa is free.
4. Quote nights times the nightly price, plus the published event, when the party fits the capacity and the dates do not overlap a pending or confirmed stay.
5. If the total is over the budget, say it does not fit and show the cheapest honest total. Do not ask for a booking.
6. Stop at `awaiting_approval` before any stay row or payment row.
7. After the person approves the stay step, write one confirmed stay. A second stay on the same dates fails and leaves the first stay confirmed.
8. The task can read `succeeded` when the stay is confirmed. The payment is still not paid.
9. "Same villa as last time", when this account has no earlier stay, says there is no earlier stay.

Sample that fits: 4 people, 2026-12-01 to 2026-12-04, budget 30,000 INR. Three nights at 8,000 INR plus Beach morning at 2,000 INR is 26,000 INR.

The plan is six steps.

| step | permission | prototype behavior |
| --- | --- | --- |
| search villas | read | runs immediately |
| search events | read | runs immediately, or `unavailable` if that tool is turned off |
| quote | prepare | runs immediately |
| create stay | consequential | waits for Approve |
| prepare payment | consequential | waits for a second Approve |
| confirm payment | read | stays unavailable until a transaction hash exists |

Reject on the stay writes no row. Reject on the payment sends nothing.

The product contract uses the same steps against `villas_public`, `experiences`, and `villa_stays`. Two active stays on one villa fail the exclusion constraint `villa_stays_no_overlap`. The public villa view has no street-address column.

## 4. The world

The prototype paints a coast the figure can walk. It is not a shipped AAA world. Collision is the session's own. Jolt Physics is named and not loaded.

| place | rule |
| --- | --- |
| Water, south of the sand | the body cannot enter |
| Sand and the path | walkable |
| Coast house walls | solid |
| Door in the south wall | shut until a stay on this session is confirmed; then the gap is walkable |
| Interior | walkable after the door is open |
| Purse inside | shows the Happy Paisa receive address; nothing is paid |

Arrow keys or WASD move him when the intent box is not focused. Walk to the door follows a path along the sand and stops at the shut door. After approval, the same path can enter the house.

Mode switches still use a cached camera preset. They do not wait on an image model. Skip 3D hides the canvas and keeps the intent box and the panel. Reduced motion stops the camera dolly.

A still-camera box follows the figure (`person`, source `shell`, confidence 0.91) and the pointer (`marker`, source `shell`). The box is not YOLO and not a CYVL survey.

MotionBricks, when `MOTIONBRICKS_BIN` is set, is asked for a transition from the four poses that were actually played, plus one to four targets at 30 Hz. If the binary is missing, he stays on the last drawn pose. Sculta, when `SCULTA_BIN` is set, runs `sculta eval --strict` in a separate process. A missing binary keeps the previous mesh. Sculta source is GPL and is not copied into this repo. A generation job cannot be stored unlabeled.

The product contract for the shell remains Stage B in `02-world-engine.md`: a mode switch paints a cached scene or a flat fallback inside the interaction budget, and generated media stays labeled generated.

## 5. City missions

The coast is also a city of missions. Points are a score. Rupees from a mission are prepared and unpaid. There is no entry fee and no cash prize.

| pin | place | what the player does | score |
| --- | --- | --- | --- |
| Mystery box | Beach morning, on the sand | stand at the pin and search | +500 points |
| Secret puzzle | Sand lounge | submit the nine letters `SATYUGGOA` | +1,000 points |
| Team course | Approved ground, east of the house | create a team, stand on the ground, wait out the clock | +500 points |
| Landmark | Coast house | the stay must already be approved, then stand at the house | +250 points and 5,000 INR prepared |

A search away from the beach says the box is still to be found. A wrong puzzle string is refused. The course does not start without a team name and a player name, and it does not finish before the clock ends. The landmark does not open while the door is shut.

The venue code is `COAST-HOUSE`. A different code is refused. Accepting the code records that the place is the coast house. It does not pay anyone.

The leaderboard starts with three standing teams, Tide, Lantern, and Market. The player's team is added with the points they have earned. Sample labels on the page are the player Jahan and the team Coast.

Play is the one control on the map. It reads the next step from the board: join the team, walk to the beach and search, order the nine letters, start the course, finish it after the clock, ask for the stay, take the clue, then enter the venue code. Asking for the stay sends the trip. It does not approve the stay. The door opens only after Approve. When every step is done the label is Coast clear and the rupees stay prepared.

Copy on the board states the rule in one sentence: an authorized place, a supervised course, and play the person starts. Rewards stay prepared until a transaction hash exists.

## 6. Money

Happy Paisa in this session is a prepared payment, not a paid one.

The second Approve stores a payment request:

| field | prototype value |
| --- | --- |
| token | HAPPY |
| chain | BNB Chain, chain id 56 |
| recipient | `0x7195A10E13066DAEC761DE8111E2b8DDc667a843` |
| amount | the quoted stay total, in INR cents |
| status | `awaiting_approval` |
| transaction hash | empty |

That recipient is the receive address shown on the device screen. Showing it is not a review of the token, a peg, a reserve, or the role of the address. The token address published on the Axzora superapp landing page is a different string and is not the recipient this session uses.

The approval sheet names the amount, the token, the chain, and the recipient, and says the wallet must sign. No key is stored. `confirm_payment` does not run. Status becomes `confirmed` only after a hash is stored for the chain the person was shown. The product contract checks that a signature matches the prepared amount, token, chain, and recipient. A mismatch fails and is not retried with different fields under the same id.

Mission points and the 5,000 INR landmark line are a score and a prepared amount. They are not an entry fee, a pool, or a cash prize.

## 7. External pieces

These are named so the session can call them or refuse them. Their code and weights are not vendored here.

| piece | relationship | when it is absent |
| --- | --- | --- |
| `jppaquet/flybrain` | MIT connectome server. Default `http://127.0.0.1:9000`. A Goa intent sends `wind`. An intent that says game, drive, kart, or Horizon also asks for the kart world. | The answer is `unavailable`. The connectome is not downloaded. The fly does not write a stay. |
| MotionBricks | Pose-to-pose motion from four played poses. | The figure stays on the last pose. |
| Sculta | Strict solids in a separate GPL process. | The previous mesh stays. |
| AAA shelf | Ten named repositories, with `jrouwe/JoltPhysics` as the physics library named by Horizon Forbidden West. | None are cloned or loaded. Coast collision is the session's own. |
| `axzoraharry/axzora-node` | Old phones can take a role for Mr. Happy later. | This session does not enroll a node. |
| Junkyard Jumbotron | `https://jyjt.video` can tile old phones. | It is not started. |

`GET /api/history` lists the trip, the drawn mark, MotionBricks, Sculta, the fly, the shelf, the shell tracker, the jumbotron, and the phone-node repo.

## 8. Authority

Authority does not grow because a model is more capable. The permission on a step is the maximum that step may do.

| level | examples | gate |
| --- | --- | --- |
| read | search villas, read a receipt | none |
| prepare | quote a trip, draft a payment | shown to the person |
| reversible | save a note on the task | undo in the product |
| consequential | create a stay, prepare a payment, publish an alert | an approvals row |
| admin | credentials, roles, financial policy | a separate operator, not the model |

Out of the prototype, and not implied by a later stage:

- Dispatching ambulances or replacing 112, 108, or any emergency service.
- Publishing a public safety alert from an unverified photo.
- A political party, voter file, or campaign.
- Reading or changing a phone by bypassing Android permissions.
- Messaging a person with no network path. Offline delivery works only between devices that are actually in range.
- Astrology as a factual match.
- A claim that Happy Paisa is pegged, reserved, or that a chain address has a reviewed role.
- An entry fee or a cash prize for the city missions.
- Copying GPL program source into this repo, or shipping MotionBricks weights before the model card is accepted.

Generated pictures and solids stay labeled generated. The public villa row has no street address.

## 9. Surfaces

The product contract is the HTTPS API in `03-api-and-events.md`. It checks a signed-in user. The prototype is a different process.

| prototype route | effect |
| --- | --- |
| `POST /api/session/intent` | start a trip from the sample world |
| `POST /api/session/facts` | fill dates, party size, or budget |
| `POST /api/session/approve` | run one approved step |
| `POST /api/session/reject` | skip that step |
| `GET /api/coast` and `POST /api/coast` | read or move the body; a goto of `door`, `search`, `puzzle`, or `course` sets a path |
| `GET /api/mission` and `POST /api/mission` | read the board, or run team, search, puzzle, course, finish, landmark, or venue code |
| `POST /api/fly` | call the fly-brain server, or report it unavailable |
| `GET /api/history` | the named external pieces |

The preview page is `satyug/preview/world.html`, served by `node satyug/src/server.ts` on `127.0.0.1:8765`.

## 10. Acceptance

These already pass on the prototype.

| check | where |
| --- | --- |
| A fitting quote waits, and approval writes one confirmed stay without marking payment paid | `satyug/test/stage-a.test.ts` |
| The second approval stores the BNB Chain address and leaves the transaction hash empty | `satyug/test/stage-a.test.ts` |
| Overlap leaves the original stay confirmed | `satyug/test/stage-a.test.ts` |
| A budget that cannot fit does not ask for a booking | `satyug/test/stage-a.test.ts` |
| Rejecting the stay writes no row | `satyug/test/stage-a.test.ts` |
| "Same villa" with no prior stay does not invent one | `satyug/test/stage-a.test.ts` |
| The public villa row has no address field | `satyug/test/stage-a.test.ts` |
| Mode switches use a cached preset; reduced motion stops the dolly; a generation job cannot drop its label | `satyug/test/stage-b.test.ts` |
| The live mark is the drawn figure, and the tracker source is `shell` | `satyug/test/stage-b.test.ts` |
| The HTTP session quotes, waits, and books only the approved stay | `satyug/test/stage-live.test.ts` |
| Water and a shut door stop the body; an open door lets him in | `satyug/test/coast.test.ts` |
| Beach search, the puzzle, the course clock, and the landmark; rupees stay prepared; a wrong venue code is refused | `satyug/test/missions.test.ts` |
| A missing fly-brain server is `unavailable` and does not book | `satyug/test/flybrain.test.ts` |

These are still ahead of the prototype. They are the product contract, not a claim about the session on port 8765.

| check | stage |
| --- | --- |
| Villa search uses real rows, and two overlapping stays fail `villa_stays_no_overlap` in Postgres | Stage C |
| A wallet signs the prepared payload, and `confirmed` requires a stored transaction hash | Stage D |
| The device only starts Android flows the platform allows, and a queued offline action re-checks permission | Stage E |
| Unverified incidents are not public, and expired rows drop out of the read policy | Stage F |
| A fixed set of trip prompts is scored for unknown data left unknown, approvals requested, and claims matched to row ids | Stage G |

Stage G does not raise the model's authority.

## 11. Where the rest of the contract lives

- The short gate: `00-master-prd.md`
- Intelligence and the state machine: `01-intelligence.md`
- The shell: `02-world-engine.md`
- HTTP and events: `03-api-and-events.md`
- Authority and data classes: `04-security.md`
- Tables: `schema-platform.sql` and `../schema.sql`
- The running session: `../../satyug/README.md`
