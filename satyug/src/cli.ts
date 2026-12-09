import { approve, createSession, provide, start, taskView } from "./orchestrator.ts";
import { sampleUserId, sampleWorld } from "./sample.ts";

const session = createSession(sampleWorld);
const said = process.argv.slice(2).join(" ") || "Plan a private villa in Goa for friends, budget 30000 INR";
let task = start(session, sampleUserId, said);
if (task.status === "context_resolved" && process.env.SATYUG_FACTS) {
  task = provide(session, task.id, process.env.SATYUG_FACTS);
}
const view = taskView(session, task.id);
console.log(JSON.stringify({ message: task.message, status: task.status, missing: task.missing, steps: view.steps.map((step) => ({ tool: step.tool, status: step.status, id: step.id })), approvals: view.approvals.map((row) => ({ stepId: row.stepId, summary: row.summary })) }, null, 2));

const approveId = process.env.SATYUG_APPROVE;
if (approveId) {
  const done = approve(session, approveId);
  console.log(JSON.stringify({ message: done.message, status: done.status, stays: session.world.stays, payments: session.world.payments }, null, 2));
}
