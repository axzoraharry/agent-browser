export interface Coast {
  x: number;
  z: number;
  facing: number;
  doorOpen: boolean;
  inside: boolean;
  path: Array<[number, number]>;
}

const SPEED = 7;

export function createCoast(): Coast {
  return { x: 24, z: 14, facing: 0, doorOpen: false, inside: false, path: [] };
}

export function solid(x: number, z: number, doorOpen: boolean): boolean {
  if (z < 7 || z > 35 || x < 1 || x > 47) return true;
  const southWall = z >= 17.7 && z <= 18.5 && x >= 16 && x <= 32;
  const gap = doorOpen && x >= 22.4 && x <= 25.6;
  if (southWall && !gap) return true;
  if (z >= 29.6 && z <= 30.4 && x >= 16 && x <= 32) return true;
  if (x >= 15.6 && x <= 16.4 && z >= 18 && z <= 30) return true;
  if (x >= 31.6 && x <= 32.4 && z >= 18 && z <= 30) return true;
  return false;
}

export function moveCoast(coast: Coast, ix: number, iz: number, dt: number): boolean {
  const walked = slide(coast, ix, iz, dt);
  if (walked) coast.path = [];
  return walked;
}

function slide(coast: Coast, ix: number, iz: number, dt: number): boolean {
  const len = Math.hypot(ix, iz);
  if (len < 1e-6) return false;
  const dist = SPEED * Math.min(Math.max(dt, 0), 0.2);
  const dx = (ix / len) * dist;
  const dz = (iz / len) * dist;
  coast.facing = Math.atan2(ix, iz);
  if (!solid(coast.x + dx, coast.z, coast.doorOpen)) coast.x += dx;
  if (!solid(coast.x, coast.z + dz, coast.doorOpen)) coast.z += dz;
  coast.inside = coast.x > 16.6 && coast.x < 31.4 && coast.z > 18.6 && coast.z < 29.5;
  return true;
}

export function routeTo(coast: Coast, goalX: number, goalZ: number): Array<[number, number]> {
  const start: [number, number] = [Math.round(coast.x), Math.round(coast.z)];
  const goal: [number, number] = [Math.round(goalX), Math.round(goalZ)];
  const key = (p: [number, number]) => `${p[0]},${p[1]}`;
  const open: Array<[number, number]> = [start];
  const came = new Map<string, [number, number] | null>();
  const cost = new Map<string, number>([[key(start), 0]]);
  came.set(key(start), null);
  while (open.length > 0) {
    open.sort((a, b) => (cost.get(key(a)) ?? 0) - (cost.get(key(b)) ?? 0));
    const current = open.shift();
    if (!current) break;
    if (current[0] === goal[0] && current[1] === goal[1]) break;
    for (const next of neighbors(current)) {
      if (solid(next[0], next[1], coast.doorOpen)) continue;
      const nextCost = (cost.get(key(current)) ?? 0) + 1;
      if (nextCost < (cost.get(key(next)) ?? 1e9)) {
        cost.set(key(next), nextCost);
        came.set(key(next), current);
        if (!open.some((row) => row[0] === next[0] && row[1] === next[1])) open.push(next);
      }
    }
  }
  const path: Array<[number, number]> = [];
  let cursor: [number, number] | null = goal;
  if (!came.has(key(goal))) return [];
  while (cursor) {
    path.push(cursor);
    cursor = came.get(key(cursor)) ?? null;
  }
  path.reverse();
  return path.slice(1);
}

export function approachDoor(coast: Coast): void {
  const goalZ = coast.doorOpen ? 22 : 16;
  coast.path = routeTo(coast, 24, goalZ);
}

export function walkToward(coast: Coast, x: number, z: number): void {
  coast.path = routeTo(coast, x, z);
}

export function followPath(coast: Coast, dt: number): boolean {
  const next = coast.path[0];
  if (!next) return false;
  const dx = next[0] - coast.x;
  const dz = next[1] - coast.z;
  if (Math.hypot(dx, dz) < 0.35) {
    coast.x = next[0];
    coast.z = next[1];
    coast.inside = coast.x > 16.6 && coast.x < 31.4 && coast.z > 18.6 && coast.z < 29.5;
    coast.path.shift();
    return coast.path.length > 0;
  }
  slide(coast, dx, dz, dt);
  return true;
}

export function describeCoast(coast: Coast): string {
  const purse = Math.hypot(coast.x - 26, coast.z - 24) < 2;
  if (coast.inside && purse) {
    return "The purse is the Happy Paisa address on BNB Chain. Nothing is paid.";
  }
  if (coast.inside) return "Mr. Happy is inside the coast house. The street address stays off the page.";
  const beach = Math.hypot(coast.x - 34, coast.z - 9) < 2;
  if (beach) return "Beach morning is the published event on the sand.";
  const atDoor = coast.x >= 21.5 && coast.x <= 26.5 && coast.z >= 15.8 && coast.z < 17.75;
  if (atDoor && coast.doorOpen) return "The door is open. Walk north into the house.";
  if (atDoor) return "The coast house door stays shut until the stay is approved.";
  return "Mr. Happy is on the path between the water and the coast house.";
}

function neighbors(cell: [number, number]): Array<[number, number]> {
  return [
    [cell[0] + 1, cell[1]],
    [cell[0] - 1, cell[1]],
    [cell[0], cell[1] + 1],
    [cell[0], cell[1] - 1],
  ];
}
