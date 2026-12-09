export interface Pin {
  id: "search" | "puzzle" | "course" | "landmark";
  x: number;
  z: number;
  title: string;
  place: string;
}

export const pins: Pin[] = [
  { id: "search", x: 34, z: 9, title: "Mystery box", place: "Beach morning" },
  { id: "puzzle", x: 10, z: 12, title: "Secret puzzle", place: "Sand lounge" },
  { id: "course", x: 40, z: 20, title: "Team course", place: "Approved ground" },
  { id: "landmark", x: 24, z: 16, title: "Landmark", place: "Coast house" },
];

export interface MissionBoard {
  playerName: string;
  teamName: string;
  points: number;
  rupeesPrepared: number;
  search: "open" | "done";
  puzzle: "open" | "done";
  course: "open" | "running" | "done";
  landmark: "open" | "done";
  courseStartedAt: number | null;
  venueCodeAccepted: boolean;
}

export function createMissions(): MissionBoard {
  return {
    playerName: "",
    teamName: "",
    points: 0,
    rupeesPrepared: 0,
    search: "open",
    puzzle: "open",
    course: "open",
    landmark: "open",
    courseStartedAt: null,
    venueCodeAccepted: false,
  };
}

export function createTeam(board: MissionBoard, player: string, team: string): string {
  const who = player.trim().slice(0, 24);
  const name = team.trim().slice(0, 24);
  if (!who || !name) return "A player name and a team name are both required.";
  board.playerName = who;
  board.teamName = name;
  return `${who} is on ${name}. One coast, alag-alag locations.`;
}

export function searchBox(board: MissionBoard, x: number, z: number): string {
  if (!atPin(x, z, "search")) return "Dhoondhna. The mystery box is on the beach.";
  if (board.search === "done") return "The beach box is already open.";
  board.search = "done";
  board.points += 500;
  return "Mystery box open. +500 points. Paise are not paid.";
}

export function solvePuzzle(board: MissionBoard, letters: string): string {
  const got = letters.toUpperCase().replace(/[^A-Z]/g, "");
  if (got !== "SATYUGGOA") return "Karni hai. The nine letters are not SATYUGGOA.";
  if (board.puzzle === "done") return "The puzzle is already done.";
  board.puzzle = "done";
  board.points += 1000;
  return "Puzzle done. +1,000 points. Nothing is paid.";
}

export function startCourse(board: MissionBoard, x: number, z: number, now: number): string {
  if (!board.teamName) return "Create a team first.";
  if (!atPin(x, z, "course")) return "The course is on the approved ground, east of the house.";
  if (board.course === "done") return "The course is already finished.";
  board.course = "running";
  board.courseStartedAt = now;
  return "Supervised course started. Stay on the approved ground until the clock ends.";
}

export function finishCourse(board: MissionBoard, now: number, needMs = courseMs): string {
  if (board.course !== "running" || board.courseStartedAt == null) return "The course has not started.";
  const left = needMs - (now - board.courseStartedAt);
  if (left > 0) return `The clock still has ${Math.ceil(left / 1000)} seconds.`;
  board.course = "done";
  board.points += 500;
  return "Course finished. +500 points. The ground stayed supervised.";
}

export function findLandmark(board: MissionBoard, x: number, z: number, doorOpen: boolean): string {
  if (!doorOpen) return "The landmark is the coast house. The door stays shut until the stay is approved.";
  const inside = x > 16.6 && x < 31.4 && z > 18.6 && z < 29.5;
  if (!atPin(x, z, "landmark") && !inside) return "Walk to the coast house.";
  if (board.landmark === "done") return "The clue is already found.";
  board.landmark = "done";
  board.points += 250;
  board.rupeesPrepared += 5_000;
  return "Clue found. +250 points. 5000 INR is prepared and not paid.";
}

export function verifyVenue(board: MissionBoard, code: string): string {
  if (code.trim().toUpperCase() !== "COAST-HOUSE") return "That venue code does not match the coast house.";
  board.venueCodeAccepted = true;
  return "Venue code accepted. Authorized place: the coast house. Nothing is paid.";
}

export const courseMs = 8_000;

export interface PlayStep {
  action: "team" | "search" | "puzzle" | "course" | "finish" | "stay" | "landmark" | "code" | "done";
  label: string;
  objective: string;
  goto: "search" | "puzzle" | "course" | "door" | null;
}

export function nextPlay(board: MissionBoard, doorOpen: boolean): PlayStep {
  if (!board.teamName) {
    return { action: "team", label: "Join the coast", objective: "Name the player and the team, then play.", goto: null };
  }
  if (board.search !== "done") {
    return { action: "search", label: "Search the beach", objective: "Dhoondhna. The mystery box is on the sand.", goto: "search" };
  }
  if (board.puzzle !== "done") {
    return { action: "puzzle", label: "Solve the puzzle", objective: "Karni hai. Order the nine letters at the sand lounge.", goto: "puzzle" };
  }
  if (board.course === "running") {
    return { action: "finish", label: "Finish the course", objective: "The clock is running on the approved ground.", goto: "course" };
  }
  if (board.course !== "done") {
    return { action: "course", label: "Start the course", objective: "Walk the team onto the approved ground.", goto: "course" };
  }
  if (!doorOpen) {
    return { action: "stay", label: "Ask for the stay", objective: "The coast house door opens after the stay is approved.", goto: "door" };
  }
  if (board.landmark !== "done") {
    return { action: "landmark", label: "Take the clue", objective: "The door is open. Walk into the house.", goto: "door" };
  }
  if (!board.venueCodeAccepted) {
    return { action: "code", label: "Enter the venue code", objective: "The code is the coast house. Nothing is paid.", goto: null };
  }
  return { action: "done", label: "Coast clear", objective: "All four missions are done. The rupees stay prepared.", goto: null };
}

export function courseRemainingMs(board: MissionBoard, now: number): number | null {
  if (board.course !== "running" || board.courseStartedAt == null) return null;
  return Math.max(0, courseMs - (now - board.courseStartedAt));
}

export function missionProgress(board: MissionBoard): number {
  const done = [board.search, board.puzzle, board.course, board.landmark].filter((row) => row === "done").length;
  return done / 4;
}

export function leaderboard(board: MissionBoard): Array<{ rank: number; team: string; points: number }> {
  const rows = [
    { team: "Tide", points: 4100 },
    { team: "Lantern", points: 3600 },
    { team: "Market", points: 2900 },
  ];
  if (board.teamName) rows.push({ team: board.teamName, points: board.points });
  return rows
    .sort((a, b) => b.points - a.points || a.team.localeCompare(b.team))
    .map((row, index) => ({ rank: index + 1, team: row.team, points: row.points }));
}

export function missionView(board: MissionBoard) {
  return {
    playerName: board.playerName,
    teamName: board.teamName,
    points: board.points,
    rupeesPrepared: board.rupeesPrepared,
    paid: false,
    progress: missionProgress(board),
    search: board.search,
    puzzle: board.puzzle,
    course: board.course,
    landmark: board.landmark,
    venueCodeAccepted: board.venueCodeAccepted,
    pins,
    leaderboard: leaderboard(board),
    notice: "Authorized place, supervised course, and play you start yourself. Rewards stay prepared until a transaction hash exists.",
  };
}

function atPin(x: number, z: number, id: Pin["id"]): boolean {
  const pin = pins.find((row) => row.id === id);
  if (!pin) return false;
  return Math.hypot(x - pin.x, z - pin.z) < 2.4;
}
