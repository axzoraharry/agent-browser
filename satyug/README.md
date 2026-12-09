# Satyug stage A

In-memory Mr. Happy loop for one Goa trip. A stay is written only after an approval row is accepted. A payment row is not created or marked paid in this slice.

```bash
node satyug/test/stage-a.test.ts
node satyug/src/cli.ts "Plan a private villa in Goa for friends, budget 30000 INR"
SATYUG_FACTS="4 people from 2026-12-01 to 2026-12-04" node satyug/src/cli.ts "Plan a private villa in Goa for friends, budget 30000 INR"
```

Inventory here is sample data. Street addresses are not stored on the public villa row.

Stage B is the shell in `src/world.ts`. Mode switches use a cached camera preset and do not wait on an image model. The live mark in `preview/world.html` is the drawn Mr. Happy: sunglasses, open arms, star hands, pockets, two shoes, and the shirt line "nothing is everything". A still-camera tracker boxes that figure and the pointer. The box source is `shell`, not YOLO and not CYVL. Motion targets are four played poses plus one to four targets. If `MOTIONBRICKS_BIN` is unset, he stays on the drawn pose. A new solid is `sculta eval --strict` when `SCULTA_BIN` exists. A missing binary keeps the previous mesh. Generated jobs stay labeled generated.

The city missions in `src/missions.ts` sit on that coast. Play on the map joins the team, walks to the next pin, and does that mission: a beach search, a nine-letter puzzle, a timed course on the approved ground, and a landmark clue at the house. The stay is still approved by hand. Points add up. A 5000 INR clue stays prepared and unpaid. The venue code is `COAST-HOUSE`. The page does not use the GTA name.

The coast in `src/coast.ts` is a walkable plot: water stops him, the house wall stops him, and the door opens only after a stay is confirmed. Arrow keys or WASD move him when the intent box is not focused. Walk to the door follows a path along the sand. Inside, the purse names the Happy Paisa address and stays unpaid. Jolt Physics is not loaded. This collision is the session's own.

The preview at `src/server.ts` uses this same session. Send an intent, then the missing facts. A stay row appears only after Approve. A second Approve stores a Happy Paisa payment request to `0x7195A10E13066DAEC761DE8111E2b8DDc667a843` on BNB Chain (chain id 56). That row stays `awaiting_approval` with no transaction hash. No key is stored.

Fly brain is a separate MIT server, [jppaquet/flybrain](https://github.com/jppaquet/flybrain). This backend calls `POST /api/live/start` and `POST /api/live/event` on `FLYBRAIN_URL` (default `http://127.0.0.1:9000`). A Goa intent sends `wind`. An intent that says game, drive, kart, or Horizon also asks that server for the kart world. Jolt Physics and the rest of the AAA shelf are named and not cloned. `GET /api/history` lists the trip, the drawn mark, MotionBricks, Sculta, the fly, the shelf, the shell tracker, Junkyard Jumbotron, and the phone-node repo.

```bash
# in a clone of jppaquet/flybrain, not in this repo
./run.sh --port 9000
```

```bash
node satyug/src/server.ts
node --test satyug/test/stage-b.test.ts satyug/test/stage-live.test.ts
```
