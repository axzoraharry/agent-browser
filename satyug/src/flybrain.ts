import { aaaShelf } from "./history.ts";

export interface FlyPlan {
  event: "wind" | "sugar" | "sound" | "loom";
  world: "kart" | null;
  physics: "jrouwe/JoltPhysics";
}

export interface FlyLink {
  status: "linked" | "unavailable";
  repo: "jppaquet/flybrain";
  event: FlyPlan["event"];
  world: "kart" | null;
  physics: FlyPlan["physics"];
  shelf: readonly string[];
  sessionId: string | null;
  sentence: string;
}

export function stimulusFor(text: string): FlyPlan {
  const game = /\b(game|drive|kart|horizon)\b/i.test(text);
  let event: FlyPlan["event"] = "wind";
  if (/\bgoa\b|\bcoast\b|\bwind\b/i.test(text)) event = "wind";
  else if (/\bsugar\b|\btaste\b|\bfood\b/i.test(text)) event = "sugar";
  else if (/\bsound\b|\bmusic\b|\bevent\b/i.test(text)) event = "sound";
  else if (/\bloom\b|\bthreat\b|\bsafety\b/i.test(text)) event = "loom";
  return { event, world: game ? "kart" : null, physics: "jrouwe/JoltPhysics" };
}

export async function connectFlyBrain(
  text: string,
  base = process.env.FLYBRAIN_URL || "http://127.0.0.1:9000",
): Promise<FlyLink> {
  const plan = stimulusFor(text);
  const shelf = aaaShelf;
  try {
    const started = await request(base, "/api/live/start", { params: { world: plan.world } });
    const sessionId = typeof started.id === "string" ? started.id : null;
    if (!sessionId) throw new Error("Fly brain did not open a session.");
    await request(base, "/api/live/event", { id: sessionId, key: plan.event });
    if (plan.world === "kart") await request(base, "/api/live/world", { id: sessionId, world: "kart" });
    return {
      status: "linked",
      repo: "jppaquet/flybrain",
      event: plan.event,
      world: plan.world,
      physics: plan.physics,
      shelf,
      sessionId,
      sentence: plan.world
        ? "Fly brain is driving the kart through synapses. Jolt Physics is named for a later body and is not loaded."
        : `Fly brain received ${plan.event} through synapses. No stay was booked by the fly.`,
    };
  } catch {
    return {
      status: "unavailable",
      repo: "jppaquet/flybrain",
      event: plan.event,
      world: plan.world,
      physics: plan.physics,
      shelf,
      sessionId: null,
      sentence: "Fly brain is not running. Clone jppaquet/flybrain and start it with ./run.sh --port 9000. The connectome stays in that process.",
    };
  }
}

async function request(base: string, path: string, body: unknown): Promise<{ id?: string }> {
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(1500),
  });
  if (!response.ok) throw new Error(`Fly brain answered ${response.status}.`);
  return (await response.json()) as { id?: string };
}
