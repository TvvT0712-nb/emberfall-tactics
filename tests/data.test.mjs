import { test } from "node:test";
import assert from "node:assert/strict";
import { CLASSES, SKILLS, MAPS, TERRAIN, terrainAt, damageAfterCover, reachable } from "../game/src/data.js";

test("six classes, each with a signature skill", () => {
  assert.equal(CLASSES.length, 6);
  assert.equal(SKILLS.length, 6);
  for (const c of CLASSES) {
    assert.ok(c.hp > 0 && c.move > 0 && c.range > 0 && c.dmg > 0 && c.ap === 2);
    assert.ok(c.skill.length > 2 && c.skillText.length > 10);
  }
});

test("five campaign maps, all 10x7 with valid tiles", () => {
  assert.equal(MAPS.length, 5);
  for (const m of MAPS) {
    assert.equal(m.rows.length, 7);
    for (const row of m.rows) {
      assert.equal(row.length, 10);
      for (const ch of row) assert.ok(".fhwv".includes(ch), ch);
    }
    assert.ok(m.enemies.length >= 3);
    for (const e of m.enemies) assert.ok(CLASSES.some((c) => c.id === e));
  }
});

test("enemy count grows across the campaign", () => {
  const counts = MAPS.map((m) => m.enemies.length);
  assert.deepEqual(counts, [3, 4, 4, 5, 6]);
});

test("forest cover cuts damage, high ground adds it", () => {
  const plain = TERRAIN.plain, forest = TERRAIN.forest, hill = TERRAIN.hill;
  assert.equal(damageAfterCover(10, plain, plain), 10);
  assert.equal(damageAfterCover(10, forest, plain), 7); // 35% cover, rounded
  assert.equal(damageAfterCover(10, plain, hill), 12); // +2 from above
  assert.ok(damageAfterCover(1, forest, plain) >= 1);
});

test("movement respects terrain cost and blockers", () => {
  const map = MAPS[0];
  const open = reachable(map, { x: 0, y: 3 }, 4, new Set());
  assert.ok(open.size > 8);
  const blocked = reachable(map, { x: 0, y: 3 }, 4, new Set(["1,3"]));
  assert.ok(!blocked.has("1,3"));
  assert.ok(blocked.size < open.size + 4);
});

test("vents burn and water slows: terrain table is honest", () => {
  assert.equal(TERRAIN.vent.burn, 3);
  assert.ok(TERRAIN.water.moveCost > TERRAIN.plain.moveCost);
  assert.ok(TERRAIN.forest.cover > TERRAIN.hill.cover);
  assert.equal(terrainAt(MAPS[2], 1, 0).name, "Ember vent");
});
