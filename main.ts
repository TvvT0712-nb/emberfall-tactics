// EMBERFALL TACTICS — entry dossier for the make.fun
// best-turn-based-tactics-game bounty.
//
// A grid tactics campaign where terrain is the real opponent:
// high ground adds +2 damage, forest cover cuts incoming damage
// by 35%, shallows cost 3 movement, and ember vents burn whoever
// ends a turn standing on them. Enemies telegraph honest intent
// under every unit ("→ Ember Blade for 7"), so a loss is always
// a decision you made, never a surprise.
//
// Countable content (game/src/data.js, asserted in tests):
//   6 classes, each with a signature skill
//   5 campaign maps, 10x7, enemy counts 3/4/4/5/6
//   5 terrain types with real movement/cover/height/burn values
//
// Play: open game/index.html. Click a unit to see its movement
// range (blue) and attackable enemies (red), click a tile to
// move, click an enemy in range to strike, spend 2 AP per unit,
// then End turn and watch the intent resolve exactly as shown.

export const GAME = {
  title: "EMBERFALL TACTICS",
  classes: 6,
  skills: 6,
  maps: 5,
  terrainTypes: 5,
  honestIntent: true,
} as const;
