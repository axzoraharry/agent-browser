import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildSolid, scultaCommand } from "../src/geometry.ts";
import { trackMarker, trackPerson } from "../src/track.ts";
import { requestMotion, runMotion } from "../src/motion.ts";
import { createShell, finishGeneration, preferReducedMotion, queueGeneration, skip3d, switchMode } from "../src/world.ts";

const pose = (x: number) => ({ x, y: 0, z: 0, facing: 0 });

test("a mode switch only swaps the cached preset", () => {
  const shell = createShell();
  shell.state = "ready";
  const before = shell.jobs.length;
  switchMode(shell, "finance");
  assert.equal(shell.preset.panel, "payments");
  assert.equal(shell.preset.camera.dolly, false);
  assert.deepEqual(shell.preset.camera.position, [0, 6, 14]);
  assert.equal(shell.jobs.length, before);
  switchMode(shell, "travel");
  assert.equal(shell.preset.panel, "villas");
  assert.equal(shell.preset.camera.dolly, true);
});

test("skip 3D keeps the intent bar and hides the canvas", () => {
  const shell = createShell();
  skip3d(shell);
  assert.equal(shell.state, "degraded");
  assert.equal(shell.preset.canvasHidden, true);
  assert.equal(shell.intentEnabled, true);
  assert.equal(shell.meshId, "coast-authored");
});

test("reduced motion stops the camera dolly", () => {
  const shell = createShell();
  preferReducedMotion(shell);
  switchMode(shell, "travel");
  assert.equal(shell.state, "reduced-motion");
  assert.equal(shell.preset.camera.dolly, false);
});

test("a generation job cannot drop its generated label", () => {
  const shell = createShell();
  const job = queueGeneration(shell, "image");
  assert.equal(job.labeledGenerated, true);
  finishGeneration(job, true);
  assert.equal(job.status, "ready");
  job.labeledGenerated = false as unknown as true;
  assert.throws(() => finishGeneration(job, true), /labeled generated/);
});

test("motion targets stay on the last played poses when MotionBricks is absent", () => {
  const request = requestMotion([pose(0), pose(1), pose(2), pose(3)], [pose(4), pose(5)]);
  const result = runMotion(request, "");
  assert.equal(result.status, "unavailable");
  assert.equal(result.runtime, "missing");
  assert.deepEqual(result.played, request.context);
  assert.match(result.sentence, /not installed|did not start/);
  assert.throws(() => requestMotion([pose(0)], [pose(1)]), /four poses/);
  assert.throws(() => requestMotion([pose(0), pose(1), pose(2), pose(3)], [pose(1), pose(2), pose(3), pose(4), pose(5)]), /one to four/);
});

test("the live mark is the drawn Mr. Happy", () => {
  const html = readFileSync(new URL("../preview/world.html", import.meta.url), "utf8");
  assert.match(html, /happy\.id = "happy"/);
  assert.match(html, /nothing/);
  assert.match(html, /everything/);
  assert.match(html, /drawn pose/);
  assert.match(html, /not YOLO/);
});

test("the tracker follows the drawn mark and does not claim YOLO", () => {
  const person = trackPerson({ x: 10, y: 20, w: 80, h: 160 });
  const marker = trackMarker({ x: 40, y: 50 });
  assert.equal(person.label, "person");
  assert.equal(person.source, "shell");
  assert.equal(person.x, 10);
  assert.equal(marker.label, "marker");
  assert.equal(marker.source, "shell");
  assert.equal(marker.x, 22);
});

test("a missing Sculta binary keeps the previous mesh", () => {
  const command = scultaCommand("/tmp/satyug-solid.glb");
  assert.deepEqual(command.slice(0, 3), ["sculta", "eval", "--strict"]);
  assert.equal(command.some((part) => part.includes("wrong-nebula")), false);
  const result = buildSolid(
    { previousMeshId: "coast-authored", pipe: 'box("table", 1, 1, 1)\n', outPath: "/tmp/satyug-solid.glb" },
    "sculta-not-installed",
  );
  assert.equal(result.job.status, "failed");
  assert.equal(result.job.labeledGenerated, true);
  assert.equal(result.meshId, "coast-authored");
  assert.match(result.sentence, /previous mesh/);
});
