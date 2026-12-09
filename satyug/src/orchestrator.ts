import { happyPaisa } from "./paisa.ts";
import { missingFacts, nightsBetween, perceive, rangesOverlap } from "./perceive.ts";
import type {
  Approval,
  ExperienceRow,
  PaymentRequest,
  Stay,
  Task,
  TaskStep,
  ToolRegistry,
  TripFacts,
  VillaPublic,
  World,
} from "./types.ts";

const FULL_REGISTRY: ToolRegistry = {
  search_villas: true,
  search_events: true,
  quote_trip: true,
  create_stay: true,
  prepare_payment: true,
  submit_payment: true,
  confirm_payment: true,
};

const PERMISSION: Record<keyof ToolRegistry, TaskStep["permission"]> = {
  search_villas: "read",
  search_events: "read",
  quote_trip: "prepare",
  create_stay: "consequential",
  prepare_payment: "consequential",
  submit_payment: "consequential",
  confirm_payment: "read",
};

export interface Session {
  world: World;
  tasks: Task[];
  steps: TaskStep[];
  approvals: Approval[];
  registry: ToolRegistry;
}

export function createSession(world: World, registry: Partial<ToolRegistry> = {}): Session {
  return {
    world: {
      villas: world.villas.map((villa) => publicVilla(villa)),
      experiences: world.experiences.map((row) => ({ ...row })),
      stays: world.stays.map((stay) => ({ ...stay })),
      payments: world.payments.map((payment) => ({ ...payment })),
    },
    tasks: [],
    steps: [],
    approvals: [],
    registry: { ...FULL_REGISTRY, ...registry },
  };
}

function publicVilla(villa: VillaPublic): VillaPublic {
  return {
    id: villa.id,
    code: villa.code,
    title: villa.title,
    capacity: villa.capacity,
    areaLabel: villa.areaLabel,
    nightlyPriceCents: villa.nightlyPriceCents,
    currency: villa.currency,
    rules: villa.rules,
  };
}

function inr(cents: number): string {
  return `${(cents / 100).toFixed(0)} INR`;
}

export function start(session: Session, userId: string, intent: string): Task {
  const task: Task = {
    id: crypto.randomUUID(),
    userId,
    intent,
    mode: "travel",
    status: "intent_received",
    facts: {},
    missing: [],
    message: "",
    claims: [],
  };
  session.tasks.push(task);
  task.facts = perceive(intent);
  task.status = "context_resolved";
  return resolve(session, task);
}

export function provide(session: Session, taskId: string, text: string): Task {
  const task = requireTask(session, taskId);
  if (task.status !== "context_resolved") {
    throw new Error("This task is no longer waiting for facts.");
  }
  task.facts = perceive(text, task.facts);
  return resolve(session, task);
}

function resolve(session: Session, task: Task): Task {
  task.missing = missingFacts(task.facts);
  const noPriorStay =
    /\bsame villa\b/i.test(task.intent) && !session.world.stays.some((stay) => stay.hostId === task.userId);
  if (task.missing.length > 0) {
    task.message = `I still need ${task.missing.join(" and ")}. Nothing is booked.`;
    if (noPriorStay) task.message = `There is no earlier stay on this account. ${task.message}`;
    task.claims = [];
    return task;
  }
  if (nightsBetween(task.facts.startDate ?? "", task.facts.endDate ?? "") <= 0) {
    task.missing = ["dates"];
    task.message = "The end date has to be after the start date. Nothing is booked.";
    return task;
  }
  const planned = plan(session, task);
  if (noPriorStay) planned.message = `There is no earlier stay on this account. ${planned.message}`;
  return planned;
}

function plan(session: Session, task: Task): Task {
  const order: (keyof ToolRegistry)[] = [
    "search_villas",
    "search_events",
    "quote_trip",
    "create_stay",
    "prepare_payment",
  ];
  order.forEach((tool, index) => {
    session.steps.push({
      id: crypto.randomUUID(),
      taskId: task.id,
      userId: task.userId,
      position: index + 1,
      tool,
      permission: PERMISSION[tool],
      status: "queued",
      input: {},
      output: {},
      error: null,
    });
  });
  task.status = "plan_created";
  for (const step of stepsFor(session, task.id)) {
    if (step.permission === "consequential" || step.permission === "admin") continue;
    runStep(session, task, step);
  }
  task.status = "risk_evaluated";
  const quote = stepsFor(session, task.id).find((step) => step.tool === "quote_trip");
  const affordable = quote?.output.fitsBudget === true;
  if (!affordable) {
    task.message = String(quote?.output.sentence ?? "No quote was produced. Nothing is booked.");
    task.claims = claimsFrom(session, task.id);
    for (const step of stepsFor(session, task.id)) {
      if (step.permission === "consequential") step.status = "skipped";
    }
    return task;
  }
  for (const step of stepsFor(session, task.id)) {
    if (step.permission === "consequential" && step.status === "queued") {
      holdForApproval(session, task, step);
    }
  }
  task.status = "awaiting_approval";
  task.claims = claimsFrom(session, task.id);
  const stay = stepsFor(session, task.id).find((step) => step.tool === "create_stay");
  task.message = `${quote?.output.sentence} Approve ${stay?.id} to book. Nothing is booked yet.`;
  return task;
}

export function approve(session: Session, stepId: string): Task {
  const step = requireStep(session, stepId);
  const task = requireTask(session, step.taskId);
  if (step.status !== "awaiting_approval") {
    throw new Error("This step is not waiting for approval.");
  }
  const approval = session.approvals.find((row) => row.stepId === step.id && row.decision == null);
  if (!approval) throw new Error("This step has no approval row.");
  approval.decision = "approved";
  approval.decidedAt = new Date().toISOString();
  task.status = "approved";
  runStep(session, task, step);
  return finish(session, task);
}

export function reject(session: Session, stepId: string): Task {
  const step = requireStep(session, stepId);
  const task = requireTask(session, step.taskId);
  if (step.status !== "awaiting_approval") {
    throw new Error("This step is not waiting for approval.");
  }
  const approval = session.approvals.find((row) => row.stepId === step.id && row.decision == null);
  if (!approval) throw new Error("This step has no approval row.");
  approval.decision = "rejected";
  approval.decidedAt = new Date().toISOString();
  step.status = "skipped";
  step.error = "Rejected before any write.";
  if (step.tool === "create_stay") {
    task.status = "cancelled";
    task.message = "The stay was rejected. No stay row was written.";
  } else {
    task.message = `${step.tool} was rejected. No payment was sent.`;
    task.status = stayConfirmed(session, task.id) ? "succeeded" : "awaiting_approval";
  }
  task.claims = claimsFrom(session, task.id);
  return task;
}

function finish(session: Session, task: Task): Task {
  const stayStep = stepsFor(session, task.id).find((step) => step.tool === "create_stay");
  if (stayStep?.status === "failed") {
    task.status = "failed";
    task.claims = claimsFrom(session, task.id);
    for (const step of stepsFor(session, task.id)) {
      if (step.tool === "prepare_payment" && step.status === "awaiting_approval") step.status = "skipped";
    }
    return task;
  }
  const pending = stepsFor(session, task.id).filter((step) => step.status === "awaiting_approval");
  task.claims = claimsFrom(session, task.id);
  if (stayConfirmed(session, task.id)) {
    task.status = "verifying";
    task.status = "succeeded";
    task.message = `Stay ${confirmedStay(session, task.id)?.id} is confirmed.`;
    if (pending.length > 0) {
      task.message += " Payment is still waiting for approval and is not paid.";
    }
    return task;
  }
  if (pending.length > 0) {
    task.status = "awaiting_approval";
    task.message = "Still waiting for approval. Nothing further was written.";
  }
  return task;
}

function holdForApproval(session: Session, task: Task, step: TaskStep): void {
  step.status = "awaiting_approval";
  const quote = stepsFor(session, task.id).find((row) => row.tool === "quote_trip");
  session.approvals.push({
    id: crypto.randomUUID(),
    stepId: step.id,
    userId: task.userId,
    summary:
      step.tool === "create_stay"
        ? `Book ${String(quote?.output.villaCode)} for ${inr(Number(quote?.output.totalCents))} from ${task.facts.startDate} to ${task.facts.endDate}.`
        : `Prepare a payment of ${inr(Number(quote?.output.totalCents))} in ${happyPaisa.tokenSymbol} on ${happyPaisa.chainLabel} to ${happyPaisa.recipient}. The wallet must sign it. No key is stored.`,
    decision: null,
    decidedAt: null,
  });
}

function runStep(session: Session, task: Task, step: TaskStep): void {
  if (step.permission === "consequential" || step.permission === "admin") {
    const approval = session.approvals.find((row) => row.stepId === step.id && row.decision === "approved");
    if (!approval) {
      step.status = "failed";
      step.error = "Consequential work needs an approval row.";
      task.status = "failed";
      task.message = step.error;
      return;
    }
  }
  const tool = step.tool as keyof ToolRegistry;
  if (!session.registry[tool]) {
    step.status = "unavailable";
    step.error = `${step.tool} is not configured.`;
    return;
  }
  step.status = "running";
  task.status = "executing";
  try {
    step.output = execute(session, task, step);
    step.status = "confirmed";
    step.error = null;
  } catch (error) {
    step.status = "failed";
    step.error = error instanceof Error ? error.message : "Tool failed.";
    task.status = "failed";
    task.message = step.error;
  }
}

function execute(session: Session, task: Task, step: TaskStep): Record<string, unknown> {
  const facts = task.facts as Required<TripFacts>;
  if (step.tool === "search_villas") return searchVillas(session, facts);
  if (step.tool === "search_events") return searchEvents(session.world.experiences, facts);
  if (step.tool === "quote_trip") return quote(session, task, facts);
  if (step.tool === "create_stay") return createStay(session, task, facts);
  if (step.tool === "prepare_payment") return preparePayment(session, task);
  throw new Error(`${step.tool} is not available in this slice.`);
}

function searchVillas(session: Session, facts: Required<TripFacts>): Record<string, unknown> {
  const nights = nightsBetween(facts.startDate, facts.endDate);
  const rows = session.world.villas
    .filter((villa) => !held(session, villa.id, facts.startDate, facts.endDate))
    .filter((villa) => villa.areaLabel.toLowerCase().includes(facts.area.toLowerCase()))
    .filter((villa) => villa.capacity >= facts.partySize)
    .map((villa) => ({
      id: villa.id,
      code: villa.code,
      nightlyPriceCents: villa.nightlyPriceCents,
      totalCents: villa.nightlyPriceCents * nights,
      capacity: villa.capacity,
    }));
  return { ids: rows.map((row) => row.id), rows, nights };
}

function held(session: Session, villaId: string, startDate: string, endDate: string): boolean {
  return session.world.stays.some(
    (stay) =>
      stay.villaId === villaId &&
      (stay.status === "pending" || stay.status === "confirmed") &&
      rangesOverlap(stay.startDate, stay.endDate, startDate, endDate),
  );
}

function searchEvents(experiences: ExperienceRow[], facts: Required<TripFacts>): Record<string, unknown> {
  const rows = experiences.filter(
    (row) => row.status === "published" && row.areaLabel.toLowerCase().includes(facts.area.toLowerCase()),
  );
  return {
    ids: rows.map((row) => row.id),
    rows: rows.map((row) => ({ id: row.id, title: row.title, priceCents: row.priceCents })),
  };
}

function quote(session: Session, task: Task, facts: Required<TripFacts>): Record<string, unknown> {
  const villaStep = stepsFor(session, task.id).find((step) => step.tool === "search_villas");
  const eventStep = stepsFor(session, task.id).find((step) => step.tool === "search_events");
  const eventNote =
    eventStep?.status === "unavailable"
      ? " Event search is not available, so this quote uses the villa only."
      : "";
  const villaRows = (villaStep?.output.rows as { id: string; code: string; totalCents: number }[]) ?? [];
  if (villaRows.length === 0) {
    return {
      fitsBudget: false,
      sentence: `No villa row matches this party and area. I do not know of one that is free.${eventNote}`,
      ids: [],
    };
  }
  const cheapest = [...villaRows].sort((a, b) => a.totalCents - b.totalCents)[0];
  if (!cheapest) {
    return { fitsBudget: false, sentence: "No villa row matches.", ids: [] };
  }
  const eventRows = (eventStep?.output.rows as { id: string; priceCents: number | null }[]) ?? [];
  const event = eventRows.find((row) => row.priceCents != null);
  const eventCents = event?.priceCents ?? 0;
  const totalCents = cheapest.totalCents + eventCents;
  const fitsBudget = totalCents <= facts.budgetCents;
  const sentence = fitsBudget
    ? `${cheapest.code} is ${inr(totalCents)} for these dates, inside the ${inr(facts.budgetCents)} budget.${eventNote}`
    : `The cheapest matching stay is ${cheapest.code} at ${inr(totalCents)}, over the ${inr(facts.budgetCents)} budget. I did not book it.${eventNote}`;
  return {
    fitsBudget,
    villaId: cheapest.id,
    villaCode: cheapest.code,
    totalCents,
    eventId: event?.id ?? null,
    sentence,
    ids: [cheapest.id, event?.id].filter((id): id is string => Boolean(id)),
  };
}

function createStay(session: Session, task: Task, facts: Required<TripFacts>): Record<string, unknown> {
  const quoteStep = stepsFor(session, task.id).find((step) => step.tool === "quote_trip");
  if (quoteStep?.output.fitsBudget !== true) {
    throw new Error("Refusing to book a stay that was not inside the budget.");
  }
  const villaId = String(quoteStep.output.villaId);
  const idempotencyKey = `${task.id}:${villaId}:${facts.startDate}:${facts.endDate}`;
  const existing = session.world.stays.find((stay) => stay.idempotencyKey === idempotencyKey);
  if (existing) return { id: existing.id, status: existing.status, idempotent: true };

  const clash = session.world.stays.find(
    (stay) =>
      stay.villaId === villaId &&
      (stay.status === "pending" || stay.status === "confirmed") &&
      rangesOverlap(stay.startDate, stay.endDate, facts.startDate, facts.endDate),
  );
  if (clash) {
    throw new Error(`That villa is already held (${clash.id}). The existing stay is still ${clash.status}.`);
  }
  const stay: Stay = {
    id: crypto.randomUUID(),
    villaId,
    hostId: task.userId,
    guestName: "Guest",
    guestEmail: "guest@example.com",
    startDate: facts.startDate,
    endDate: facts.endDate,
    partySize: facts.partySize,
    status: "confirmed",
    totalCents: Number(quoteStep.output.totalCents),
    currency: "inr",
    idempotencyKey,
  };
  session.world.stays.push(stay);
  return { id: stay.id, status: stay.status };
}

function preparePayment(session: Session, task: Task): Record<string, unknown> {
  const quoteStep = stepsFor(session, task.id).find((step) => step.tool === "quote_trip");
  const idempotencyKey = `${task.id}:payment`;
  const existing = session.world.payments.find((row) => row.idempotencyKey === idempotencyKey);
  if (existing) return { id: existing.id, status: existing.status, idempotent: true };
  const payment: PaymentRequest = {
    id: crypto.randomUUID(),
    userId: task.userId,
    taskId: task.id,
    purpose: "villa_stay",
    amountCents: Number(quoteStep?.output.totalCents ?? 0),
    currency: "inr",
    tokenSymbol: happyPaisa.tokenSymbol,
    chainId: happyPaisa.chainId,
    recipient: happyPaisa.recipient,
    status: "awaiting_approval",
    txHash: null,
    idempotencyKey,
  };
  session.world.payments.push(payment);
  return { id: payment.id, status: payment.status, paid: false };
}

function claimsFrom(session: Session, taskId: string): string[] {
  const claims: string[] = [];
  for (const step of stepsFor(session, taskId)) {
    if (step.status === "unavailable") claims.push(`${step.tool} did not run: ${step.error}`);
    if (step.status === "confirmed" && step.output.id) claims.push(`${step.tool} ${step.output.id}`);
    const ids = step.output.ids;
    if (step.status === "confirmed" && Array.isArray(ids)) {
      claims.push(`${step.tool} rows ${ids.join(", ") || "none"}`);
    }
  }
  return claims;
}

function stepsFor(session: Session, taskId: string): TaskStep[] {
  return session.steps.filter((step) => step.taskId === taskId).sort((a, b) => a.position - b.position);
}

function stayConfirmed(session: Session, taskId: string): boolean {
  return confirmedStay(session, taskId)?.status === "confirmed";
}

function confirmedStay(session: Session, taskId: string): Stay | undefined {
  const step = stepsFor(session, taskId).find((row) => row.tool === "create_stay" && row.status === "confirmed");
  return session.world.stays.find((stay) => stay.id === step?.output.id);
}

function requireTask(session: Session, taskId: string): Task {
  const task = session.tasks.find((row) => row.id === taskId);
  if (!task) throw new Error("No such task.");
  return task;
}

function requireStep(session: Session, stepId: string): TaskStep {
  const step = session.steps.find((row) => row.id === stepId);
  if (!step) throw new Error("No such step.");
  return step;
}

export function taskView(session: Session, taskId: string): {
  task: Task;
  steps: TaskStep[];
  approvals: Approval[];
} {
  const task = requireTask(session, taskId);
  const steps = stepsFor(session, task.id);
  const ids = new Set(steps.map((step) => step.id));
  return {
    task,
    steps,
    approvals: session.approvals.filter((row) => ids.has(row.stepId)),
  };
}
