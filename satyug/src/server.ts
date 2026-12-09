import { createReadStream } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname } from "node:path";
import { pathToFileURL } from "node:url";
import { approachDoor, createCoast, describeCoast, followPath, moveCoast, walkToward, type Coast } from "./coast.ts";
import {
  courseRemainingMs,
  createMissions,
  createTeam,
  findLandmark,
  finishCourse,
  missionView,
  nextPlay,
  pins,
  searchBox,
  solvePuzzle,
  startCourse,
  verifyVenue,
  type MissionBoard,
} from "./missions.ts";
import { connectFlyBrain } from "./flybrain.ts";
import { history } from "./history.ts";
import { approve, createSession, provide, reject, start, taskView, type Session } from "./orchestrator.ts";
import { sampleUserId, sampleWorld } from "./sample.ts";
import type { Task } from "./types.ts";

const root = new URL("../../", import.meta.url);

export function listen(port = 0): Promise<ReturnType<typeof createServer>> {
  const session = createSession(sampleWorld);
  const coast = createCoast();
  const missions = createMissions();
  let current: Task | null = null;
  const server = createServer(async (req, res) => {
    try {
      await route(session, coast, missions, () => current, (task) => {
        current = task;
      }, req, res);
    } catch (error) {
      sendJson(res, 422, { message: error instanceof Error ? error.message : "The session refused that." });
    }
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function route(
  session: Session,
  coast: Coast,
  missions: MissionBoard,
  current: () => Task | null,
  setCurrent: (task: Task) => void,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (req.method === "GET" && url.pathname === "/api/history") {
    sendJson(res, 200, { entries: history });
    return;
  }
  if (req.method === "GET" && !url.pathname.startsWith("/api/")) {
    serveFile(url.pathname, res);
    return;
  }
  const body = await readBody(req);
  if (req.method === "POST" && url.pathname === "/api/session/intent") {
    const text = String(body.text ?? "");
    const open = current();
    if (open && open.status !== "succeeded" && open.status !== "failed" && open.status !== "cancelled") {
      sendJson(res, 200, snapshot(session, open));
      return;
    }
    const task = start(session, sampleUserId, text);
    setCurrent(task);
    sendJson(res, 200, snapshot(session, task));
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/session/facts") {
    const task = provide(session, String(body.taskId ?? ""), String(body.text ?? ""));
    setCurrent(task);
    sendJson(res, 200, snapshot(session, task));
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/session/approve") {
    const task = approve(session, String(body.stepId ?? ""));
    setCurrent(task);
    sendJson(res, 200, snapshot(session, task));
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/session/reject") {
    const task = reject(session, String(body.stepId ?? ""));
    setCurrent(task);
    sendJson(res, 200, snapshot(session, task));
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/coast") {
    sendJson(res, 200, coastView(coast, false));
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/coast") {
    if (typeof body.stayOpen === "boolean") coast.doorOpen = body.stayOpen;
    const dt = Number(body.dt ?? 0.05);
    const moveX = Number(body.moveX ?? 0);
    const moveZ = Number(body.moveZ ?? 0);
    let walking = false;
    if (Math.hypot(moveX, moveZ) > 0.01) {
      walking = moveCoast(coast, moveX, moveZ, dt);
    } else {
      if (body.approach === true || body.goto === "door") approachDoor(coast);
      const pin = pins.find((row) => row.id === body.goto);
      if (pin) walkToward(coast, pin.x, pin.z);
      if (coast.path.length > 0) walking = followPath(coast, dt);
    }
    sendJson(res, 200, coastView(coast, walking));
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/mission") {
    const sentence = missions.teamName ? `${missions.playerName} is on ${missions.teamName}.` : "Zindagi mein mission. Nothing is paid.";
    sendJson(res, 200, missionPayload(missions, coast, sentence));
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/mission") {
    const action = String(body.action ?? "");
    let sentence = "That mission action is unknown.";
    if (action === "team") sentence = createTeam(missions, String(body.player ?? ""), String(body.team ?? ""));
    if (action === "search") sentence = searchBox(missions, coast.x, coast.z);
    if (action === "puzzle") sentence = solvePuzzle(missions, String(body.letters ?? ""));
    if (action === "course") sentence = startCourse(missions, coast.x, coast.z, Date.now());
    if (action === "finish") sentence = finishCourse(missions, Date.now());
    if (action === "landmark") sentence = findLandmark(missions, coast.x, coast.z, coast.doorOpen);
    if (action === "code") sentence = verifyVenue(missions, String(body.code ?? ""));
    sendJson(res, 200, missionPayload(missions, coast, sentence));
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/fly") {
    const text = String(body.text ?? current()?.intent ?? "");
    sendJson(res, 200, await connectFlyBrain(text));
    return;
  }
  sendJson(res, 404, { message: "No such session route." });
}

function missionPayload(missions: MissionBoard, coast: Coast, sentence: string) {
  return {
    ...missionView(missions),
    sentence,
    next: nextPlay(missions, coast.doorOpen),
    courseRemainingMs: courseRemainingMs(missions, Date.now()),
  };
}

function coastView(coast: Coast, walking: boolean) {
  return {
    x: coast.x,
    z: coast.z,
    facing: coast.facing,
    inside: coast.inside,
    doorOpen: coast.doorOpen,
    walking,
    sentence: describeCoast(coast),
  };
}

function snapshot(session: Session, task: Task) {
  const view = taskView(session, task.id);
  return {
    taskId: task.id,
    message: task.message,
    status: task.status,
    missing: task.missing,
    claims: task.claims,
    steps: view.steps.map((step) => ({
      id: step.id,
      position: step.position,
      tool: step.tool,
      status: step.status,
      permission: step.permission,
    })),
    approvals: view.approvals.map((row) => ({
      stepId: row.stepId,
      summary: row.summary,
      decision: row.decision,
    })),
    stays: session.world.stays.map((stay) => ({
      id: stay.id,
      status: stay.status,
      totalCents: stay.totalCents,
      currency: stay.currency,
    })),
    payments: session.world.payments.map((payment) => ({
      id: payment.id,
      status: payment.status,
      amountCents: payment.amountCents,
      tokenSymbol: payment.tokenSymbol,
      chainId: payment.chainId,
      recipient: payment.recipient,
      txHash: payment.txHash,
    })),
    villas: session.world.villas.map((villa) => ({
      code: villa.code,
      title: villa.title,
      areaLabel: villa.areaLabel,
      capacity: villa.capacity,
      nightlyPriceCents: villa.nightlyPriceCents,
      currency: villa.currency,
    })),
  };
}

function serveFile(pathname: string, res: ServerResponse): void {
  const allowed = new Set(["/satyug/preview/world.html", "/replica/design/tokens.css", "/"]);
  if (pathname === "/") {
    res.writeHead(302, { location: "/satyug/preview/world.html" });
    res.end();
    return;
  }
  if (!allowed.has(pathname)) {
    sendJson(res, 404, { message: "That file is not in the preview." });
    return;
  }
  const fileUrl = new URL(`.${pathname}`, root);
  if (!fileUrl.pathname.startsWith(root.pathname)) {
    sendJson(res, 404, { message: "That file is outside the preview." });
    return;
  }
  const type = extname(fileUrl.pathname) === ".css" ? "text/css" : "text/html";
  const stream = createReadStream(fileUrl);
  stream.on("error", () => sendJson(res, 404, { message: "That file is not in the preview." }));
  stream.once("open", () => {
    res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
    stream.pipe(res);
  });
}

function readBody(req: IncomingMessage): Promise<{
  text?: string;
  taskId?: string;
  stepId?: string;
  moveX?: number;
  moveZ?: number;
  dt?: number;
  stayOpen?: boolean;
  approach?: boolean;
  goto?: string;
  action?: string;
  player?: string;
  team?: string;
  letters?: string;
  code?: string;
}> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > 8_000) reject(new Error("The request is too large."));
      else chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("The body is not JSON."));
      }
    });
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.SATYUG_PORT || 8765);
  listen(port).then((server) => {
    const address = server.address();
    const live = typeof address === "object" && address ? address.port : port;
    console.log(`Satyug session http://127.0.0.1:${live}/satyug/preview/world.html`);
  });
}
