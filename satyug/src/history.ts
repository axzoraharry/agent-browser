export interface HistoryEntry {
  id: string;
  kind: string;
  ref: string;
  note: string;
}

export const history: HistoryEntry[] = [
  {
    id: "trip",
    kind: "session",
    ref: "satyug/src/orchestrator.ts",
    note: "A Goa quote waits for approval. A stay row is written only after that step is approved. Payment is not marked paid.",
  },
  {
    id: "mark",
    kind: "figure",
    ref: "satyug/preview/world.html",
    note: "Mr. Happy is the drawn figure: sunglasses, open arms, and the shirt line nothing is everything.",
  },
  {
    id: "motion",
    kind: "external",
    ref: "NVlabs/motionbricks",
    note: "Pose-to-pose motion. Weights stay out of this repo. A missing binary keeps the last pose.",
  },
  {
    id: "solid",
    kind: "external",
    ref: "wrong-nebula/sculta",
    note: "Strict solids run in a separate GPL process. Source is not copied here.",
  },
  {
    id: "flybrain",
    kind: "external",
    ref: "jppaquet/flybrain",
    note: "MIT MaleCNS connectome server. This backend calls its HTTP API. The connectome is not stored here.",
  },
  {
    id: "aaa",
    kind: "shelf",
    ref: "jrouwe/JoltPhysics",
    note: "Horizon Forbidden West names this physics library. The shelf stays outside the repo. The fly kart is the game body the connectome can drive.",
  },
  {
    id: "tracker",
    kind: "shell",
    ref: "satyug/src/track.ts",
    note: "The green box is a shell tracker. It is not YOLO and not a CYVL survey.",
  },
  {
    id: "screens",
    kind: "external",
    ref: "https://jyjt.video",
    note: "Junkyard Jumbotron can tile old phones. It is not started by this session.",
  },
  {
    id: "nodes",
    kind: "external",
    ref: "axzoraharry/axzora-node",
    note: "Old phones can join a Mr. Happy cluster. This session does not enroll a node.",
  },
];

export const aaaShelf = [
  "jrouwe/JoltPhysics",
  "TokisanGames/Terrain3D",
  "RodZill4/material-maker",
  "effekseer/Effekseer",
  "Zylann/godot_voxel",
  "recastnavigation/recastnavigation",
  "guillaumeblanc/ozz-animation",
  "ConfettiFX/The-Forge",
  "zeux/meshoptimizer",
  "Auburn/FastNoise2",
] as const;
