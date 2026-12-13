// EMBERFALL TACTICS — countable content data.
// 6 classes, 6 signature skills, 5 campaign maps, 5 terrain types.
// Terrain changes decisions: high ground adds damage and range,
// forest cover cuts incoming damage, water slows movement,
// ember vents burn whoever ends a turn on them.

export const TERRAIN = {
  plain: { name: "Plain", moveCost: 1, cover: 0, height: 0, color: "#3d5a3a" },
  forest: { name: "Forest", moveCost: 2, cover: 0.35, height: 0, color: "#24402a" },
  hill: { name: "High ground", moveCost: 2, cover: 0.1, height: 1, color: "#7a6a45" },
  water: { name: "Shallows", moveCost: 3, cover: 0, height: 0, color: "#2c5f7c" },
  vent: { name: "Ember vent", moveCost: 1, cover: 0, height: 0, color: "#8a3b26", burn: 3 },
};

export const CLASSES = [
  { id: "blade", name: "Ember Blade", hp: 26, move: 4, range: 1, dmg: 9, ap: 2,
    skill: "Cinder Arc", skillText: "Hit every adjacent enemy for 5.",
    color: "#e86a4a", glyph: "B" },
  { id: "lancer", name: "Ash Lancer", hp: 22, move: 5, range: 2, dmg: 8, ap: 2,
    skill: "Skewer Line", skillText: "Strike through the target to the tile behind.",
    color: "#e8b44a", glyph: "L" },
  { id: "archer", name: "Cinder Archer", hp: 18, move: 4, range: 4, dmg: 7, ap: 2,
    skill: "Rain of Sparks", skillText: "Arrows fall on a 2x2 area for 4 each.",
    color: "#7ac74f", glyph: "A" },
  { id: "warden", name: "Stone Warden", hp: 36, move: 3, range: 1, dmg: 6, ap: 2,
    skill: "Bulwark", skillText: "Adjacent allies take half damage this round.",
    color: "#9aa5b1", glyph: "W" },
  { id: "pyre", name: "Pyre Caller", hp: 17, move: 4, range: 3, dmg: 10, ap: 2,
    skill: "Vent Eruption", skillText: "Every ember vent erupts for 6.",
    color: "#c44ae8", glyph: "P" },
  { id: "medic", name: "Field Chirurgeon", hp: 20, move: 4, range: 2, dmg: 4, ap: 2,
    skill: "Field Dressing", skillText: "Heal an ally for 10 and cleanse burn.",
    color: "#4ac7c7", glyph: "C" },
];

export const SKILLS = CLASSES.map((c) => ({ classId: c.id, name: c.skill, text: c.skillText }));

// Maps are 10x7. Legend: . plain, f forest, h hill, w water, v vent.
export const MAPS = [
  { name: "1 · Ashford Crossing", objective: "Rout the raiders",
    rows: ["....ff....", ".hh....ww.", ".hh..ff.w.", "....vv....", ".ff....hh.", ".w...ff.h.", "....ff...."],
    enemies: ["blade", "archer", "blade"] },
  { name: "2 · The Drowned Ford", objective: "Hold the shallows",
    rows: ["..ww..ff..", ".hww....h.", "..ww.vv...", "ffww..ff..", "..ww....h.", ".hww..ff..", "..ww......"],
    enemies: ["lancer", "archer", "warden", "blade"] },
  { name: "3 · Ventfield", objective: "Turn the vents on them",
    rows: [".v..ff..v.", "....hh....", "ff.v..v.ff", "....vv....", ".hh....hh.", "ff.v..v.ff", ".v..ff..v."],
    enemies: ["pyre", "blade", "archer", "lancer"] },
  { name: "4 · Warden's Hill", objective: "Take the high ground",
    rows: ["....hh....", ".ffhhhhff.", "..hhhhhh..", ".ffhhhhff.", "....hh....", ".w......w.", "....ff...."],
    enemies: ["warden", "archer", "archer", "blade", "medic"] },
  { name: "5 · Emberfall Keep", objective: "Break the keep guard",
    rows: ["h..v..v..h", ".ff....ff.", "..hh..hh..", ".v..vv..v.", "..hh..hh..", ".ff....ff.", "h..w..w..h"],
    enemies: ["warden", "pyre", "lancer", "archer", "blade", "medic"] },
];

export const TILE_OF = { ".": "plain", f: "forest", h: "hill", w: "water", v: "vent" };

export function terrainAt(map, x, y) {
  return TERRAIN[TILE_OF[map.rows[y][x]]];
}

export function damageAfterCover(base, defenderTerrain, attackerTerrain) {
  let dmg = base;
  if (attackerTerrain.height > defenderTerrain.height) dmg += 2; // high ground
  dmg = Math.round(dmg * (1 - defenderTerrain.cover));
  return Math.max(1, dmg);
}

export function reachable(map, start, movePoints, occupied) {
  const key = (x, y) => x + "," + y;
  const cost = new Map([[key(start.x, start.y), 0]]);
  const queue = [{ x: start.x, y: start.y, c: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.c - b.c);
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= 10 || ny >= 7) continue;
      if (occupied.has(key(nx, ny))) continue;
      const nc = cur.c + terrainAt(map, nx, ny).moveCost;
      if (nc > movePoints) continue;
      if (nc < (cost.get(key(nx, ny)) ?? Infinity)) {
        cost.set(key(nx, ny), nc);
        queue.push({ x: nx, y: ny, c: nc });
      }
    }
  }
  cost.delete(key(start.x, start.y));
  return cost;
}
