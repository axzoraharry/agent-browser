import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import { connectFlyBrain, stimulusFor } from "../src/flybrain.ts";
import { aaaShelf, history } from "../src/history.ts";
import { listen } from "../src/server.ts";

test("a Goa intent is wind, and a drive intent uses the kart", () => {
  assert.equal(stimulusFor("Plan a private villa in Goa for friends").event, "wind");
  assert.equal(stimulusFor("Plan a private villa in Goa for friends").world, null);
  const game = stimulusFor("Drive the kart like Horizon");
  assert.equal(game.world, "kart");
  assert.equal(game.physics, "jrouwe/JoltPhysics");
  assert.equal(aaaShelf.includes("jrouwe/JoltPhysics"), true);
  assert.equal(history.some((entry) => entry.ref === "jppaquet/flybrain"), true);
  assert.equal(history.some((entry) => entry.note.includes("nothing is everything")), true);
});

test("a missing fly brain stays unavailable and does not book", async () => {
  const link = await connectFlyBrain("Plan a villa in Goa", "http://127.0.0.1:9");
  assert.equal(link.status, "unavailable");
  assert.equal(link.event, "wind");
  assert.equal(link.sessionId, null);
  assert.match(link.sentence, /jppaquet\/flybrain/);
  assert.equal(link.shelf.includes("wrong-nebula/sculta"), false);
});

test("a live fly brain session receives the stimulus and does not load Jolt", async () => {
  const fly = createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      const body = raw ? JSON.parse(raw) : {};
      res.setHeader("content-type", "application/json");
      if (req.url === "/api/live/start") res.end(JSON.stringify({ id: "fly-1", world: body.params?.world ?? null }));
      else if (req.url === "/api/live/event") res.end(JSON.stringify({ key: body.key, n: 1 }));
      else if (req.url === "/api/live/world") res.end(JSON.stringify({ world: body.world }));
      else {
        res.statusCode = 404;
        res.end("{}");
      }
    });
  });
  await new Promise<void>((resolve) => fly.listen(0, "127.0.0.1", () => resolve()));
  const address = fly.address();
  const port = typeof address === "object" && address ? address.port : 0;
  try {
    const link = await connectFlyBrain("Drive a kart", `http://127.0.0.1:${port}`);
    assert.equal(link.status, "linked");
    assert.equal(link.sessionId, "fly-1");
    assert.equal(link.world, "kart");
    assert.match(link.sentence, /not loaded/);
  } finally {
    await new Promise((resolve) => fly.close(resolve));
  }
});

test("the preview exposes history and an unavailable fly", async () => {
  const server = await listen(0);
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const base = `http://127.0.0.1:${port}`;
  const previous = process.env.FLYBRAIN_URL;
  process.env.FLYBRAIN_URL = "http://127.0.0.1:9";
  try {
    const listed = await fetch(`${base}/api/history`);
    const body = await listed.json();
    assert.equal(body.entries.some((entry: { ref: string }) => entry.ref === "jppaquet/flybrain"), true);
    const fly = await fetch(`${base}/api/fly`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "Plan a private villa in Goa" }),
    });
    const link = await fly.json();
    assert.equal(link.status, "unavailable");
    assert.equal(link.event, "wind");
  } finally {
    if (previous === undefined) delete process.env.FLYBRAIN_URL;
    else process.env.FLYBRAIN_URL = previous;
    await new Promise((resolve) => server.close(resolve));
  }
});
