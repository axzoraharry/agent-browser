import assert from "node:assert/strict";
import test from "node:test";
import { listen } from "../src/server.ts";

async function post(base: string, path: string, body: unknown) {
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  assert.equal(response.status, 200);
  return payload;
}

test("the preview session quotes, waits, and books only the approved stay", async () => {
  const server = await listen(0);
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const base = `http://127.0.0.1:${port}`;
  try {
    const page = await fetch(`${base}/satyug/preview/world.html`);
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /nothing/);
    const intent = await post(base, "/api/session/intent", {
      text: "Plan a private villa in Goa for friends, budget 30000 INR",
    });
    assert.equal(intent.status, "context_resolved");
    assert.deepEqual(intent.missing, ["dates", "party size"]);
    assert.equal(intent.stays.length, 0);
    const planned = await post(base, "/api/session/facts", {
      taskId: intent.taskId,
      text: "4 people from 2026-12-01 to 2026-12-04",
    });
    assert.equal(planned.status, "awaiting_approval");
    assert.equal(planned.stays.length, 0);
    assert.match(planned.message, /Nothing is booked yet/);
    const stay = planned.approvals.find((row: { summary: string; stepId: string }) => row.summary.startsWith("Book "));
    assert.ok(stay);
    const done = await post(base, "/api/session/approve", { stepId: stay.stepId });
    assert.equal(done.status, "succeeded");
    assert.equal(done.stays.length, 1);
    assert.equal(done.stays[0].status, "confirmed");
    assert.equal(done.payments.length, 0);
    assert.match(done.message, /not paid/);
    assert.equal(done.villas.some((villa: { code: string }) => "address" in villa), false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
