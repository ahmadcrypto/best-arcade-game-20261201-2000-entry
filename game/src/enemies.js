// The sea's creatures: what each kind is, how fast it swims, how much light it takes
// to banish, and what it is worth. New kinds unlock as the waves climb.

export const KIND_WAVE = 'wave'; // Ombak Gelap: a slow, rolling dark wave.
export const KIND_JELLY = 'jelly'; // Ubur-Ubur Bayang: drifts up and down as it comes.
export const KIND_SHARK = 'shark'; // Hiu Kabut: fast, appears from wave 3.
export const KIND_SHIP = 'ship'; // Kapal Hantu: big and slow, appears from wave 5.

export const ENEMY_STATS = {
  [KIND_WAVE]: { hp: 1, speed: 34, radius: 22, score: 10, color: '#5b6ee1' },
  [KIND_JELLY]: { hp: 2, speed: 46, radius: 20, score: 20, color: '#c86dd7' },
  [KIND_SHARK]: { hp: 3, speed: 78, radius: 26, score: 30, color: '#7d8aa5' },
  [KIND_SHIP]: { hp: 6, speed: 22, radius: 40, score: 60, color: '#9fe8c9' },
};

/** Which kinds a wave may send: the sea gets bolder as the night goes on. */
export function kindsForWave(wave) {
  const kinds = [KIND_WAVE, KIND_JELLY];
  if (wave >= 3) kinds.push(KIND_SHARK);
  if (wave >= 5) kinds.push(KIND_SHIP);
  return kinds;
}

/** A fresh enemy at the left edge of the sea, swimming for the lighthouse. */
export function spawnEnemy(random, wave, y) {
  const kinds = kindsForWave(wave);
  const kind = random.pick(kinds);
  const stats = ENEMY_STATS[kind];
  const speed = stats.speed * random.range(0.85, 1.2) * (1 + (wave - 1) * 0.07);
  return {
    kind,
    x: -40,
    y,
    baseY: y,
    hp: stats.hp,
    maxHp: stats.hp,
    speed,
    radius: stats.radius,
    score: stats.score,
    color: stats.color,
    wobble: random.range(0, Math.PI * 2),
    wobbleSpeed: random.range(1.2, 2.4),
    flash: 0,
  };
}

/** Move one enemy a step; jellyfish weave, the rest swim straight for the shore. */
export function stepEnemy(enemy, dt) {
  enemy.x += enemy.speed * dt;
  enemy.wobble += enemy.wobbleSpeed * dt;
  if (enemy.kind === KIND_JELLY) enemy.y = enemy.baseY + Math.sin(enemy.wobble) * 46;
  if (enemy.flash > 0) enemy.flash -= dt;
}
