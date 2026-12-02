// The world: waves, scoring, the beam, the sweep, and the lighthouse's integrity.
// It knows nothing about drawing or input; it only advances the game one step at a time.

import {
  BEAM_COOLDOWN, BEAM_HIT_WIDTH, BEAM_RANGE, LIGHTHOUSE_X, LIVES, RISK_BONUS_MAX,
  SEA_TOP, SHORE_X, SWEEP_DAMAGE, SWEEP_MAX, SWEEP_RADIUS, VIEW_H, WAVE_BREAK_SECONDS,
  WAVE_COUNT_BASE, WAVE_COUNT_STEP, WAVE_SPAWN_GAP_MIN, WAVE_SPAWN_GAP_START,
} from './config.js';
import { spawnEnemy, stepEnemy } from './enemies.js';

export const EVENT_HIT = 1; // A creature reached the lighthouse.
export const EVENT_OVER = 2; // The lighthouse fell.
export const EVENT_WAVE_CLEAR = 4; // A wave was banished; the next one gathers.

export function createWorld(random) {
  const state = {
    score: 0,
    lives: LIVES,
    wave: 1,
    enemies: [],
    beams: [],
    sweeps: [],
    particles: [],
    spawnTimer: 0.8,
    toSpawn: WAVE_COUNT_BASE,
    breakTimer: 0,
    beamCooldown: 0,
    sweepCharges: SWEEP_MAX,
    kills: 0,
    shake: 0,
    lampAngle: -Math.PI / 2,
    time: 0,
  };

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = random.range(0, Math.PI * 2);
      const speed = random.range(40, 180);
      state.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: random.range(0.3, 0.7), maxLife: 0.7, color, size: random.range(2, 5),
      });
    }
  }

  /** Points for a kill: base value, plus up to RISK_BONUS_MAX extra the closer it died to the light. */
  function scoreFor(enemy) {
    const closeness = Math.max(0, Math.min(1, (enemy.x + 40) / (SHORE_X + 40)));
    return enemy.score + Math.round(enemy.score * closeness * RISK_BONUS_MAX);
  }

  function killEnemy(index, award) {
    const enemy = state.enemies[index];
    if (award) state.score += scoreFor(enemy);
    burst(enemy.x, enemy.y, enemy.color, 14);
    burst(enemy.x, enemy.y, '#ffe9a8', 6);
    state.enemies.splice(index, 1);
    state.kills += 1;
  }

  function fireBeam(aim) {
    const lamp = { x: LIGHTHOUSE_X - 8, y: 168 };
    const dx = aim.x - lamp.x;
    const dy = aim.y - lamp.y;
    const len = Math.hypot(dx, dy) || 1;
    const dir = { x: dx / len, y: dy / len };
    state.lampAngle = Math.atan2(dy, dx);
    state.beams.push({ x: lamp.x, y: lamp.y, dx: dir.x, dy: dir.y, life: 0.14 });
    // Hit-scan: the first creature the ray passes close to, within range, takes the light.
    let bestIndex = -1;
    let bestAlong = Infinity;
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      const relX = e.x - lamp.x;
      const relY = e.y - lamp.y;
      const along = relX * dir.x + relY * dir.y;
      if (along < 0 || along > BEAM_RANGE) continue;
      const perp = Math.abs(relX * dir.y - relY * dir.x);
      if (perp < BEAM_HIT_WIDTH + e.radius && along < bestAlong) {
        bestAlong = along;
        bestIndex = i;
      }
    }
    if (bestIndex >= 0) {
      const enemy = state.enemies[bestIndex];
      enemy.hp -= 1;
      enemy.flash = 0.12;
      burst(enemy.x, enemy.y, '#fff6c9', 5);
      if (enemy.hp <= 0) killEnemy(bestIndex, true);
    }
  }

  function fireSweep() {
    if (state.sweepCharges <= 0) return false;
    state.sweepCharges -= 1;
    const cx = LIGHTHOUSE_X - 30;
    const cy = 380;
    state.sweeps.push({ x: cx, y: cy, radius: 0, life: 0.45 });
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (Math.hypot(e.x - cx, e.y - cy) <= SWEEP_RADIUS + e.radius) {
        e.hp -= SWEEP_DAMAGE;
        e.flash = 0.15;
        if (e.hp <= 0) killEnemy(i, true);
      }
    }
    return true;
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.enemies = [];
    state.beams = [];
    state.sweeps = [];
    state.particles = [];
    state.spawnTimer = 0.8;
    state.toSpawn = WAVE_COUNT_BASE;
    state.breakTimer = 0;
    state.beamCooldown = 0;
    state.sweepCharges = SWEEP_MAX;
    state.kills = 0;
    state.shake = 0;
    state.time = 0;
  }

  function step(dt, aim, firing, sweep, attract) {
    state.time += dt;
    if (state.beamCooldown > 0) state.beamCooldown -= dt;
    if (state.shake > 0) state.shake -= dt;
    for (const beam of state.beams) beam.life -= dt;
    state.beams = state.beams.filter((b) => b.life > 0);
    for (const sweepFx of state.sweeps) {
      sweepFx.life -= dt;
      sweepFx.radius += 900 * dt;
    }
    state.sweeps = state.sweeps.filter((s) => s.life > 0);
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);

    // Title screen: creatures drift by as a backdrop; nothing can hurt the light.
    if (attract) {
      if (state.enemies.length < 4 && state.spawnTimer <= 0) {
        state.enemies.push(spawnEnemy(random, 1, random.range(SEA_TOP + 40, VIEW_H - 60)));
        state.spawnTimer = 1.4;
      }
      state.spawnTimer -= dt;
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const e = state.enemies[i];
        stepEnemy(e, dt);
        if (e.x > SHORE_X + 60) state.enemies.splice(i, 1);
      }
      return 0;
    }

    if (firing && state.beamCooldown <= 0) {
      fireBeam(aim);
      state.beamCooldown = BEAM_COOLDOWN;
    }
    if (sweep) fireSweep();

    let events = 0;
    if (state.breakTimer > 0) {
      state.breakTimer -= dt;
      if (state.breakTimer <= 0) {
        state.wave += 1;
        state.toSpawn = WAVE_COUNT_BASE + (state.wave - 1) * WAVE_COUNT_STEP;
        state.spawnTimer = 0.6;
        if (state.sweepCharges < SWEEP_MAX) state.sweepCharges += 1;
      }
    } else if (state.toSpawn > 0) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const gap = Math.max(
          WAVE_SPAWN_GAP_MIN,
          WAVE_SPAWN_GAP_START - state.wave * 0.09,
        );
        state.enemies.push(spawnEnemy(random, state.wave, random.range(SEA_TOP + 40, VIEW_H - 50)));
        state.toSpawn -= 1;
        state.spawnTimer = gap * random.range(0.7, 1.3);
      }
    } else if (state.enemies.length === 0) {
      state.breakTimer = WAVE_BREAK_SECONDS;
      events |= EVENT_WAVE_CLEAR;
    }

    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      stepEnemy(e, dt);
      if (e.x + e.radius >= SHORE_X) {
        state.enemies.splice(i, 1);
        state.lives -= 1;
        state.shake = 0.35;
        burst(SHORE_X, e.y, '#ff5d5d', 12);
        events |= EVENT_HIT;
        if (state.lives <= 0) events |= EVENT_OVER;
      }
    }
    return events;
  }

  return { state, step, reset, fireBeam, fireSweep };
}
