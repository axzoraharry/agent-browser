import { spawnSync } from "node:child_process";

export interface Pose {
  x: number;
  y: number;
  z: number;
  facing: number;
}

export interface MotionRequest {
  context: [Pose, Pose, Pose, Pose];
  targets: Pose[];
}

export interface MotionResult {
  status: "unavailable" | "ready";
  runtime: "missing" | "motionbricks";
  played: Pose[];
  sentence: string;
}

export function requestMotion(context: Pose[], targets: Pose[]): MotionRequest {
  if (context.length !== 4) {
    throw new Error("MotionBricks needs the four poses that were actually played.");
  }
  if (targets.length < 1 || targets.length > 4) {
    throw new Error("A target is one to four poses.");
  }
  return {
    context: [context[0], context[1], context[2], context[3]],
    targets: targets.map(copyPose),
  };
}

export function runMotion(request: MotionRequest, bin = process.env.MOTIONBRICKS_BIN): MotionResult {
  const played = request.context.map(copyPose);
  if (!bin) {
    return {
      status: "unavailable",
      runtime: "missing",
      played,
      sentence: "MotionBricks is not installed. The avatar stays on the last played poses.",
    };
  }
  const probe = spawnSync(bin, ["--version"], { encoding: "utf8", timeout: 2000 });
  if (probe.error || probe.status !== 0) {
    return {
      status: "unavailable",
      runtime: "missing",
      played,
      sentence: "MotionBricks did not start. The avatar stays on the last played poses.",
    };
  }
  return {
    status: "ready",
    runtime: "motionbricks",
    played,
    sentence: "MotionBricks accepted the poses. Playback must record the frames it shows.",
  };
}

function copyPose(pose: Pose): Pose {
  return { x: pose.x, y: pose.y, z: pose.z, facing: pose.facing };
}
