export type WorldMode = "travel" | "event" | "finance" | "safety" | "command" | "creation" | "governance";

export type SceneState = "loading" | "ready" | "degraded" | "reduced-motion";

export interface CameraPreset {
  position: [number, number, number];
  lookAt: [number, number, number];
  dolly: boolean;
}

export interface ScenePreset {
  mode: WorldMode;
  camera: CameraPreset;
  fog: string;
  panel: string;
  canvasHidden: boolean;
}

export interface GenerationJob {
  id: string;
  kind: "image" | "video" | "solid";
  status: "queued" | "running" | "ready" | "failed";
  labeledGenerated: true;
}

export interface Shell {
  state: SceneState;
  mode: WorldMode;
  preset: ScenePreset;
  intentEnabled: boolean;
  jobs: GenerationJob[];
  meshId: string;
}

const PRESETS: Record<WorldMode, Omit<ScenePreset, "canvasHidden">> = {
  travel: {
    mode: "travel",
    camera: { position: [0, 2, 8], lookAt: [0, 1, -24], dolly: true },
    fog: "#0e141b",
    panel: "villas",
  },
  event: {
    mode: "event",
    camera: { position: [4, 3, 6], lookAt: [0, 1, -8], dolly: true },
    fog: "#12101c",
    panel: "events",
  },
  finance: {
    mode: "finance",
    camera: { position: [0, 6, 14], lookAt: [0, 1, 0], dolly: false },
    fog: "#0e141b",
    panel: "payments",
  },
  safety: {
    mode: "safety",
    camera: { position: [0, 8, 12], lookAt: [0, 0, -6], dolly: false },
    fog: "#1a140c",
    panel: "incidents",
  },
  command: {
    mode: "command",
    camera: { position: [0, 7, 16], lookAt: [0, 1, 0], dolly: false },
    fog: "#0e141b",
    panel: "tasks",
  },
  creation: {
    mode: "creation",
    camera: { position: [2, 2, 6], lookAt: [0, 1, -4], dolly: true },
    fog: "#10141b",
    panel: "jobs",
  },
  governance: {
    mode: "governance",
    camera: { position: [0, 5, 12], lookAt: [0, 1, -2], dolly: false },
    fog: "#101610",
    panel: "issues",
  },
};

export function createShell(): Shell {
  return {
    state: "loading",
    mode: "travel",
    preset: paint("travel", false),
    intentEnabled: true,
    jobs: [],
    meshId: "coast-authored",
  };
}

export function markReady(shell: Shell): Shell {
  if (shell.state === "degraded" || shell.state === "reduced-motion") return shell;
  shell.state = "ready";
  shell.preset = paint(shell.mode, false);
  return shell;
}

export function switchMode(shell: Shell, mode: WorldMode): Shell {
  shell.mode = mode;
  shell.preset = paint(mode, shell.state === "degraded");
  if (shell.state === "reduced-motion") shell.preset.camera.dolly = false;
  return shell;
}

export function skip3d(shell: Shell): Shell {
  shell.state = "degraded";
  shell.preset = paint(shell.mode, true);
  shell.intentEnabled = true;
  return shell;
}

export function preferReducedMotion(shell: Shell): Shell {
  shell.state = "reduced-motion";
  shell.preset = paint(shell.mode, false);
  shell.preset.camera.dolly = false;
  return shell;
}

export function queueGeneration(shell: Shell, kind: GenerationJob["kind"]): GenerationJob {
  const job: GenerationJob = {
    id: crypto.randomUUID(),
    kind,
    status: "queued",
    labeledGenerated: true,
  };
  shell.jobs.push(job);
  return job;
}

export function finishGeneration(job: GenerationJob, ok: boolean): GenerationJob {
  if (job.labeledGenerated !== true) {
    throw new Error("A generated asset has to stay labeled generated.");
  }
  job.status = ok ? "ready" : "failed";
  return job;
}

function paint(mode: WorldMode, canvasHidden: boolean): ScenePreset {
  const preset = PRESETS[mode];
  return {
    mode: preset.mode,
    camera: { ...preset.camera, position: [...preset.camera.position], lookAt: [...preset.camera.lookAt] },
    fog: preset.fog,
    panel: preset.panel,
    canvasHidden,
  };
}
