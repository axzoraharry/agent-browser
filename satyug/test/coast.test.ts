import assert from "node:assert/strict";
import test from "node:test";
import { approachDoor, createCoast, describeCoast, followPath, moveCoast, solid } from "../src/coast.ts";
import { listen } from "../src/server.ts";

test("water and a shut door stop Mr. Happy, and an open door lets him in", () => {
  const coast = createCoast();
  for (let i = 0; i < 40; i += 1) moveCoast(coast, 0, -1, 0.1);
  assert.ok(coast.z >= 7);
  assert.equal(solid(coast.x, coast.z, false), false);

  const north = createCoast();
  for (let i = 0; i < 80; i += 1) moveCoast(north, 0, 1, 0.1);
  assert.ok(north.z < 17.7);
  assert.equal(north.inside, false);
  assert.match(describeCoast(north), /door stays shut/);

  north.doorOpen = true;
  for (let i = 0; i < 40; i += 1) moveCoast(north, 0, 1, 0.1);
  assert.ok(north.z > 19);
  assert.equal(north.inside, true);
  assert.match(describeCoast(north), /inside the coast house/);
});

test("the path reaches the shut door and crosses it once the stay is approved", () => {
  const shut = createCoast();
  approachDoor(shut);
  assert.ok(shut.path.length >= 2);
  assert.ok(shut.path[shut.path.length - 1][1] <= 16);
  for (let i = 0; i < 200 && shut.path.length > 0; i += 1) followPath(shut, 0.1);
  assert.ok(Math.hypot(shut.x - 24, shut.z - 16) < 1.2);
  assert.equal(shut.inside, false);

  const open = createCoast();
  open.doorOpen = true;
  approachDoor(open);
  for (let i = 0; i < 400 && open.path.length > 0; i += 1) followPath(open, 0.1);
  assert.equal(open.inside, true);
  assert.match(describeCoast({ ...open, x: 26, z: 24, inside: true }), /Nothing is paid/);
});

test("the live coast keeps the door shut until a stay is confirmed", async () => {
  const server = await listen(0);
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const base = `http://127.0.0.1:${port}`;
  try {
    let body = { sentence: "", doorOpen: false, inside: false, z: 0 };
    for (let i = 0; i < 40; i += 1) {
      const response = await fetch(`${base}/api/coast`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ approach: i === 0, stayOpen: false, dt: 0.1 }),
      });
      body = await response.json();
    }
    assert.equal(body.doorOpen, false);
    assert.equal(body.inside, false);
    assert.match(body.sentence, /door stays shut/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
