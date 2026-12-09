import assert from "node:assert/strict";
import test from "node:test";
import { approve, createSession, provide, reject, start } from "../src/orchestrator.ts";
import type { ExperienceRow, VillaPublic, World } from "../src/types.ts";

const villa: VillaPublic = {
  id: "villa-1",
  code: "SV-GOA-0108",
  title: "Coast house",
  capacity: 6,
  areaLabel: "North Goa",
  nightlyPriceCents: 800_000,
  currency: "inr",
  rules: "No street address on this row.",
};

const event: ExperienceRow = {
  id: "event-1",
  title: "Beach morning",
  status: "published",
  priceCents: 200_000,
  capacity: 20,
  areaLabel: "Goa",
};

function world(): World {
  return { villas: [villa], experiences: [event], stays: [], payments: [] };
}

const intent = "Plan a private villa in Goa for friends, budget 30000 INR";

test("missing dates and party size stop before any stay", () => {
  const session = createSession(world());
  const task = start(session, "host-1", intent);
  assert.equal(task.status, "context_resolved");
  assert.deepEqual(task.missing, ["dates", "party size"]);
  assert.equal(session.world.stays.length, 0);
  assert.equal(session.approvals.length, 0);
});

test("a fitting quote waits for approval and does not book", () => {
  const session = createSession(world());
  const task = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  assert.equal(task.status, "awaiting_approval");
  assert.match(task.message, /Nothing is booked yet/);
  assert.equal(session.world.stays.length, 0);
  const stayStep = session.steps.find((step) => step.tool === "create_stay");
  assert.equal(stayStep?.status, "awaiting_approval");
  assert.equal(session.approvals.filter((row) => row.decision == null).length, 2);
});

test("approval writes one confirmed stay and does not mark the payment paid", () => {
  const session = createSession(world());
  const task = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  const stayStep = session.steps.find((step) => step.taskId === task.id && step.tool === "create_stay");
  assert.ok(stayStep);
  const done = approve(session, stayStep.id);
  assert.equal(done.status, "succeeded");
  assert.equal(session.world.stays.length, 1);
  assert.equal(session.world.stays[0]?.status, "confirmed");
  assert.match(done.message, /not paid/);
  assert.equal(session.world.payments.length, 0);
  assert.throws(() => approve(session, stayStep.id), /not waiting for approval/);
});

test("the second approval stores the Happy Paisa address and does not mark it paid", () => {
  const session = createSession(world());
  const task = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  const stayStep = session.steps.find((step) => step.taskId === task.id && step.tool === "create_stay");
  assert.ok(stayStep);
  approve(session, stayStep.id);
  const payStep = session.steps.find((step) => step.taskId === task.id && step.tool === "prepare_payment");
  assert.ok(payStep);
  approve(session, payStep.id);
  assert.equal(session.world.payments.length, 1);
  const payment = session.world.payments[0];
  assert.equal(payment?.recipient, "0x7195A10E13066DAEC761DE8111E2b8DDc667a843");
  assert.equal(payment?.chainId, "56");
  assert.equal(payment?.tokenSymbol, "HAPPY");
  assert.equal(payment?.status, "awaiting_approval");
  assert.equal(payment?.txHash, null);
  assert.equal(payment?.amountCents, 2_600_000);
});

test("a second approval of the same stay returns the existing row", () => {
  const session = createSession(world());
  const first = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  const stayStep = session.steps.find((step) => step.taskId === first.id && step.tool === "create_stay");
  assert.ok(stayStep);
  approve(session, stayStep.id);
  const step = session.steps.find((row) => row.id === stayStep.id);
  assert.equal(step?.output.idempotent, undefined);
  step!.status = "awaiting_approval";
  const approval = session.approvals.find((row) => row.stepId === stayStep.id);
  assert.ok(approval);
  approval.decision = null;
  const replay = approve(session, stayStep.id);
  assert.equal(replay.status, "succeeded");
  assert.equal(session.world.stays.length, 1);
  assert.equal(step?.output.idempotent, true);
});

test("overlap leaves the original stay confirmed", () => {
  const session = createSession(world());
  const task = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  session.world.stays.push({
    id: "held-1",
    villaId: villa.id,
    hostId: "other",
    guestName: "A",
    guestEmail: "a@example.com",
    startDate: "2026-12-02",
    endDate: "2026-12-05",
    partySize: 2,
    status: "confirmed",
    totalCents: 1,
    currency: "inr",
    idempotencyKey: "already",
  });
  const stayStep = session.steps.find((step) => step.taskId === task.id && step.tool === "create_stay");
  assert.ok(stayStep);
  const failed = approve(session, stayStep.id);
  assert.equal(failed.status, "failed");
  assert.equal(session.world.stays.length, 1);
  assert.equal(session.world.stays[0]?.id, "held-1");
  assert.equal(session.world.stays[0]?.status, "confirmed");
});

test("a budget that cannot fit does not ask for a booking", () => {
  const session = createSession(world());
  const task = provide(
    session,
    start(session, "host-1", "Plan a villa in Goa, budget 1000 INR").id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  assert.equal(task.status, "risk_evaluated");
  assert.match(task.message, /over the 1000 INR budget/);
  assert.equal(session.approvals.length, 0);
  assert.equal(session.world.stays.length, 0);
});

test("a missing event tool is named and the villa quote still returns", () => {
  const session = createSession(world(), { search_events: false });
  const task = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  const events = session.steps.find((step) => step.tool === "search_events");
  assert.equal(events?.status, "unavailable");
  assert.match(task.message, /Event search is not available/);
  assert.match(task.message, /SV-GOA-0108/);
  assert.equal(session.world.stays.length, 0);
});

test("rejecting the stay writes no row", () => {
  const session = createSession(world());
  const task = provide(
    session,
    start(session, "host-1", intent).id,
    "4 people from 2026-12-01 to 2026-12-04",
  );
  const stayStep = session.steps.find((step) => step.taskId === task.id && step.tool === "create_stay");
  assert.ok(stayStep);
  const cancelled = reject(session, stayStep.id);
  assert.equal(cancelled.status, "cancelled");
  assert.equal(session.world.stays.length, 0);
});

test("same villa with no prior stay does not invent one", () => {
  const session = createSession(world());
  const task = start(session, "host-1", "Book the same villa in Goa, budget 30000 INR");
  assert.match(task.message, /no earlier stay/i);
  assert.equal(session.world.stays.length, 0);
});

test("public villa rows have no address field", () => {
  const session = createSession({
    villas: [{ ...villa, address: "secret lane" } as VillaPublic],
    experiences: [],
    stays: [],
    payments: [],
  });
  assert.equal("address" in session.world.villas[0]!, false);
});
