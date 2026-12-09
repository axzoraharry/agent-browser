import assert from "node:assert/strict";
import test from "node:test";
import {
  createMissions,
  createTeam,
  findLandmark,
  finishCourse,
  missionProgress,
  nextPlay,
  searchBox,
  solvePuzzle,
  startCourse,
  verifyVenue,
} from "../src/missions.ts";

test("the city missions pay points and leave the rupees unpaid", () => {
  const board = createMissions();
  assert.match(searchBox(board, 24, 14), /Dhoondhna/);
  assert.equal(board.search, "open");
  assert.match(searchBox(board, 34, 9), /not paid/);
  assert.equal(board.points, 500);

  assert.match(solvePuzzle(board, "gta"), /Karni hai/);
  assert.match(solvePuzzle(board, "satyug goa"), /\+1,000/);
  assert.equal(board.points, 1500);

  assert.match(startCourse(board, 40, 20, 0), /Create a team/);
  assert.match(createTeam(board, "Jahan", "Coast"), /Jahan is on Coast/);
  assert.match(startCourse(board, 24, 14, 1_000), /approved ground/);
  assert.match(startCourse(board, 40, 20, 1_000), /started/);
  assert.match(finishCourse(board, 2_000), /still has/);
  assert.match(finishCourse(board, 10_000), /supervised/);
  assert.equal(board.points, 2000);

  assert.match(findLandmark(board, 24, 16, false), /door stays shut/);
  assert.match(findLandmark(board, 24, 16, true), /not paid/);
  assert.equal(board.rupeesPrepared, 5_000);
  assert.equal(missionProgress(board), 1);

  assert.match(verifyVenue(board, "nope"), /does not match/);
  assert.match(verifyVenue(board, "coast-house"), /Authorized place/);
  assert.equal(board.venueCodeAccepted, true);
  assert.equal(nextPlay(board, true).action, "done");
});

test("play walks the missions in order and stops at the shut door", () => {
  const board = createMissions();
  assert.equal(nextPlay(board, false).action, "team");
  createTeam(board, "Jahan", "Coast");
  assert.equal(nextPlay(board, false).goto, "search");
  board.search = "done";
  assert.equal(nextPlay(board, false).goto, "puzzle");
  board.puzzle = "done";
  assert.equal(nextPlay(board, false).action, "course");
  board.course = "running";
  board.courseStartedAt = 0;
  assert.equal(nextPlay(board, false).action, "finish");
  board.course = "done";
  assert.equal(nextPlay(board, false).action, "stay");
  assert.equal(nextPlay(board, true).action, "landmark");
});
