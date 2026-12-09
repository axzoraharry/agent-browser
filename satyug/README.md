# Satyug stage A

In-memory Mr. Happy loop for one Goa trip. A stay is written only after an approval row is accepted. A payment row is not created or marked paid in this slice.

```bash
node satyug/test/stage-a.test.ts
node satyug/src/cli.ts "Plan a private villa in Goa for friends, budget 30000 INR"
SATYUG_FACTS="4 people from 2026-12-01 to 2026-12-04" node satyug/src/cli.ts "Plan a private villa in Goa for friends, budget 30000 INR"
```

Inventory here is sample data. Street addresses are not stored on the public villa row.

Stage B is the shell in `src/world.ts`. Mode switches use a cached camera preset and do not wait on an image model. The live mark in `preview/world.html` is the drawn Mr. Happy: sunglasses, open arms, star hands, pockets, two shoes, and the shirt line "nothing is everything". A still-camera tracker boxes that figure and the pointer. The box source is `shell`, not YOLO and not CYVL. Motion targets are four played poses plus one to four targets. If `MOTIONBRICKS_BIN` is unset, he stays on the drawn pose. A new solid is `sculta eval --strict` when `SCULTA_BIN` exists. A missing binary keeps the previous mesh. Generated jobs stay labeled generated.

The preview at `src/server.ts` uses this same session. Send an intent, then the missing facts. A stay row appears only after Approve. Payment stays unpaid.

```bash
node satyug/src/server.ts
node --test satyug/test/stage-b.test.ts satyug/test/stage-live.test.ts
```
