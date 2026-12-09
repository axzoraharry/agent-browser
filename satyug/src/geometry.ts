import { spawnSync } from "node:child_process";
import type { GenerationJob } from "./world.ts";

export interface SolidRequest {
  previousMeshId: string;
  pipe: string;
  outPath: string;
}

export interface SolidResult {
  meshId: string;
  job: GenerationJob;
  command: string[];
  sentence: string;
}

export function scultaCommand(outPath: string): string[] {
  return ["sculta", "eval", "--strict", "--out", outPath];
}

export function buildSolid(request: SolidRequest, bin = process.env.SCULTA_BIN): SolidResult {
  const command = bin ? [bin, "eval", "--strict", "--out", request.outPath] : scultaCommand(request.outPath);
  const job: GenerationJob = {
    id: crypto.randomUUID(),
    kind: "solid",
    status: "running",
    labeledGenerated: true,
  };
  const executable = command[0] ?? "sculta";
  const probe = spawnSync(executable, command.slice(1), {
    input: request.pipe,
    encoding: "utf8",
    timeout: 5000,
  });
  if (probe.error || probe.status !== 0) {
    job.status = "failed";
    return {
      meshId: request.previousMeshId,
      job,
      command,
      sentence: "Sculta did not produce a solid. The previous mesh stays on screen.",
    };
  }
  job.status = "ready";
  return {
    meshId: request.outPath,
    job,
    command,
    sentence: "Sculta wrote a generated solid. It is labeled generated.",
  };
}
