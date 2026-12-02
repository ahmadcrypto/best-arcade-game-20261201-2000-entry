// Staging for screenshots: ?shot=start|play|end (with &seed=N) arranges a fixed scene
// from the game's own code, so a screenshot is a real render, never a mockup.

import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { EVENT_OVER } from './world.js';

/** Aim like a player would: at the creature closest to the lighthouse. */
function aimAtThreat(world) {
  let threat = null;
  for (const e of world.state.enemies) {
    if (!threat || e.x > threat.x) threat = e;
  }
  return threat ? { x: threat.x, y: threat.y } : { x: 400, y: 520 };
}

/**
 * @param {'start'|'play'|'end'} name Which scene to stage.
 * @returns {{ screen: string, best: number }} The screen to draw and the best score to show.
 */
export function stageShot(name, world) {
  if (name === 'start') {
    // Let the title backdrop drift a little so the sea is alive behind the panel.
    for (let i = 0; i < 90; i++) world.step(STEP, { x: 480, y: 320 }, false, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // A mid-game moment on wave 4: points on the board, a wave in full swing.
    world.reset();
    world.state.score = 1250;
    world.state.wave = 4;
    world.state.lives = 3;
    world.state.sweepCharges = 1;
    // Seven seconds of the wave swimming in untouched, so the sea is full — the
    // fastest sharks are near the shore by then — then two seconds of fire at
    // the nearest threat, as a player would: the beam, a kill, the wave still coming.
    for (let i = 0; i < 60 * 9; i++) {
      const firing = i >= 60 * 7 && i % 14 === 0;
      world.step(STEP, aimAtThreat(world), firing, false, false);
    }
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  // end: the keeper fights for a while — points and kills on the board — then the
  // sea overwhelms the light, and the game-over panel shows the real final score.
  world.reset();
  let guard = 0;
  while (guard < 60 * 240) {
    const firing = guard < 60 * 45 && guard % 14 === 0;
    const events = world.step(STEP, aimAtThreat(world), firing, false, false);
    guard++;
    if (events & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
