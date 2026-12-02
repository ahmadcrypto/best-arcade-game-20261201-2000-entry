// Everything the eye sees: night sea, the lighthouse and its sweeping lamp, the
// creatures, the beam, and every screen (title, play, paused, game over). The HUD
// is drawn, never DOM: score at the top, lives in the top-left corner, wave at top-right.

import { LIGHTHOUSE_BASE, LIGHTHOUSE_TOP, LIGHTHOUSE_X, SEA_TOP, SHORE_X, VIEW_H, VIEW_W } from './config.js';
import { ENEMY_STATS, KIND_JELLY, KIND_SHARK, KIND_SHIP, KIND_WAVE } from './enemies.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const STARS = [];
for (let i = 0; i < 90; i++) {
  STARS.push({
    x: (i * 137.5) % VIEW_W,
    y: (i * 89.3) % 300,
    r: 0.6 + ((i * 7) % 10) / 8,
    tw: (i * 0.37) % (Math.PI * 2),
  });
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;

  function drawSky(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, SEA_TOP);
    sky.addColorStop(0, '#0b1030');
    sky.addColorStop(0.6, '#1b2a52');
    sky.addColorStop(1, '#2c4a6e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, SEA_TOP);
    for (const s of STARS) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.4 + s.tw);
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon.
    ctx.fillStyle = '#f4eeda';
    ctx.beginPath();
    ctx.arc(150, 92, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9d2b8';
    ctx.beginPath();
    ctx.arc(140, 84, 7, 0, Math.PI * 2);
    ctx.arc(160, 100, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(time) {
    const sea = ctx.createLinearGradient(0, SEA_TOP, 0, VIEW_H);
    sea.addColorStop(0, '#123a4d');
    sea.addColorStop(1, '#071a2c');
    ctx.fillStyle = sea;
    ctx.fillRect(0, SEA_TOP, VIEW_W, VIEW_H - SEA_TOP);
    ctx.strokeStyle = 'rgba(140, 220, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const y = SEA_TOP + 28 + row * 48;
      ctx.beginPath();
      for (let x = 0; x <= VIEW_W; x += 16) {
        const waveY = y + Math.sin(x * 0.02 + time * 1.6 + row * 1.7) * 6;
        if (x === 0) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }
    // Shore and cliff the lighthouse stands on.
    ctx.fillStyle = '#3a2f26';
    ctx.beginPath();
    ctx.moveTo(SHORE_X, SEA_TOP - 40);
    ctx.lineTo(VIEW_W, SEA_TOP - 90);
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(SHORE_X, VIEW_H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#57463a';
    ctx.beginPath();
    ctx.moveTo(SHORE_X, SEA_TOP - 40);
    ctx.lineTo(VIEW_W, SEA_TOP - 90);
    ctx.lineTo(VIEW_W, SEA_TOP - 60);
    ctx.lineTo(SHORE_X, SEA_TOP - 10);
    ctx.closePath();
    ctx.fill();
  }

  function drawLighthouse(state) {
    const lampX = LIGHTHOUSE_X - 8;
    const lampY = 168;
    // Rotating lamp cone, sweeping the sea.
    const angle = state.lampAngle;
    const cone = ctx.createLinearGradient(lampX, lampY, lampX + Math.cos(angle) * 420, lampY + Math.sin(angle) * 420);
    cone.addColorStop(0, 'rgba(255, 240, 170, 0.55)');
    cone.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY);
    ctx.arc(lampX, lampY, 420, angle - 0.16, angle + 0.16);
    ctx.closePath();
    ctx.fill();
    // Tower: red and white bands, a gallery, the lamp room.
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(LIGHTHOUSE_X - 34, LIGHTHOUSE_BASE);
    ctx.lineTo(LIGHTHOUSE_X - 16, LIGHTHOUSE_TOP + 30);
    ctx.lineTo(LIGHTHOUSE_X + 16, LIGHTHOUSE_TOP + 30);
    ctx.lineTo(LIGHTHOUSE_X + 34, LIGHTHOUSE_BASE);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(LIGHTHOUSE_X - 29, 330, 58, 46);
    ctx.fillRect(LIGHTHOUSE_X - 21, 230, 42, 40);
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(LIGHTHOUSE_X - 26, LIGHTHOUSE_TOP + 6, 52, 26);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(lampX, lampY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath();
    ctx.arc(lampX, lampY, 20, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
    // Integrity cracks show as the lighthouse takes hits.
    if (state.lives < 3) {
      ctx.strokeStyle = 'rgba(20, 20, 30, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(LIGHTHOUSE_X - 10, 420);
      ctx.lineTo(LIGHTHOUSE_X + 4, 450);
      ctx.lineTo(LIGHTHOUSE_X - 6, 480);
      ctx.stroke();
    }
  }

  function drawEnemy(enemy, time) {
    const stats = ENEMY_STATS[enemy.kind];
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    if (enemy.flash > 0) {
      ctx.shadowColor = '#fff6c9';
      ctx.shadowBlur = 18;
    }
    if (enemy.kind === KIND_WAVE) {
      ctx.fillStyle = stats.color;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, Math.PI, 0);
      ctx.arc(-11, 4, 12, Math.PI, 0);
      ctx.arc(11, 4, 12, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8fa3ff';
      ctx.beginPath();
      ctx.arc(-7, -4, 3, 0, Math.PI * 2);
      ctx.arc(7, -4, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.kind === KIND_JELLY) {
      ctx.fillStyle = stats.color;
      ctx.beginPath();
      ctx.arc(0, -4, enemy.radius, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stats.color;
      ctx.lineWidth = 3;
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(t * 7, 8);
        ctx.quadraticCurveTo(t * 9, 22 + Math.sin(time * 3 + t) * 5, t * 7, 34);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-7, -8, 3, 0, Math.PI * 2);
      ctx.arc(7, -8, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.kind === KIND_SHARK) {
      ctx.fillStyle = stats.color;
      ctx.beginPath();
      ctx.moveTo(-enemy.radius, 0);
      ctx.quadraticCurveTo(0, -enemy.radius, enemy.radius + 12, 0);
      ctx.quadraticCurveTo(0, enemy.radius, -enemy.radius, 0);
      ctx.fill();
      ctx.fillStyle = stats.color;
      ctx.beginPath();
      ctx.moveTo(-6, -14);
      ctx.lineTo(4, -24);
      ctx.lineTo(10, -12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-enemy.radius + 4, 0);
      ctx.lineTo(-enemy.radius - 12, -12);
      ctx.lineTo(-enemy.radius - 12, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff5d5d';
      ctx.beginPath();
      ctx.arc(12, -4, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.kind === KIND_SHIP) {
      ctx.fillStyle = stats.color;
      ctx.beginPath();
      ctx.moveTo(-40, 6);
      ctx.lineTo(40, 6);
      ctx.lineTo(30, 26);
      ctx.lineTo(-30, 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d7d6e';
      ctx.fillRect(-6, -34, 5, 40);
      ctx.fillStyle = 'rgba(159, 232, 201, 0.8)';
      ctx.beginPath();
      ctx.moveTo(-6, -34);
      ctx.lineTo(26, -12);
      ctx.lineTo(-6, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#eafff3';
      ctx.beginPath();
      ctx.arc(-18, -6, 3, 0, Math.PI * 2);
      ctx.arc(4, -6, 3, 0, Math.PI * 2);
      ctx.arc(22, -6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Health pips for tough creatures.
    if (enemy.maxHp > 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(-18, -enemy.radius - 14, 36, 5);
      ctx.fillStyle = '#7dff9a';
      ctx.fillRect(-18, -enemy.radius - 14, 36 * (enemy.hp / enemy.maxHp), 5);
    }
    ctx.restore();
  }

  function drawHud(state, screen) {
    // Top bar: lives in the top-left corner, score centred at the top, wave top-right.
    ctx.fillStyle = 'rgba(6, 12, 28, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, 52);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px system-ui, sans-serif';
    let hearts = '';
    for (let i = 0; i < 3; i++) hearts += i < state.lives ? '♥' : '♡';
    ctx.fillStyle = '#ff6b81';
    ctx.fillText(hearts, 16, 27);
    ctx.fillStyle = '#cfe3ff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('NYAWA', 118, 28);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(`SKOR ${state.score}`, VIEW_W / 2, 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9fe8c9';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`WAVE ${state.wave}`, VIEW_W - 16, 27);
    // Sweep charges, bottom-left.
    ctx.textAlign = 'left';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`SAPUAN (SPASI): ${'●'.repeat(state.sweepCharges)}${'○'.repeat(2 - state.sweepCharges)}`, 16, VIEW_H - 18);
    if (screen === SCREEN_PLAY && state.breakTimer > 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText(`WAVE ${state.wave + 1} DATANG...`, VIEW_W / 2, 110);
    }
  }

  function drawBeams(state) {
    for (const beam of state.beams) {
      const endX = beam.x + beam.dx * 900;
      const endY = beam.y + beam.dy * 900;
      ctx.strokeStyle = 'rgba(255, 246, 201, 0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(beam.x, beam.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(beam.x, beam.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
    for (const sweep of state.sweeps) {
      ctx.strokeStyle = 'rgba(255, 233, 168, 0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(sweep.x, sweep.y, sweep.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 233, 168, 0.15)';
      ctx.beginPath();
      ctx.arc(sweep.x, sweep.y, sweep.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPanel(title, lines, hint) {
    ctx.fillStyle = 'rgba(6, 12, 28, 0.82)';
    const w = 620;
    const h = 120 + lines.length * 34;
    const x = (VIEW_W - w) / 2;
    const y = 150;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(title, VIEW_W / 2, y + 58);
    ctx.fillStyle = '#e8f0ff';
    ctx.font = '20px system-ui, sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, y + 108 + i * 34));
    ctx.fillStyle = '#9fe8c9';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(hint, VIEW_W / 2, y + h - 24);
  }

  function draw(state, screen, best) {
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake * 24, (Math.random() - 0.5) * state.shake * 24);
    }
    drawSky(state.time);
    drawSea(state.time);
    drawLighthouse(state);
    for (const enemy of state.enemies) drawEnemy(enemy, state.time);
    drawBeams(state);
    drawParticles(state);
    drawHud(state, screen);
    if (screen === SCREEN_TITLE) {
      drawPanel(
        'PENJAGA MERCUSUAR',
        [
          'Makhluk laut datang dari gelap. Jaga cahayanya tetap menyala.',
          'Gerakkan mouse untuk membidik, KLIK untuk menembak sinar.',
          'SPASI = Sapuan Cahaya (hanya 2 kali per wave).',
          'Makin dekat musuh ditembak, makin besar skornya.',
          'Jangan biarkan mereka mencapai mercusuar:',
          '3 kali tembus, cahaya padam.',
        ],
        'Klik atau tekan Enter untuk mulai',
      );
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('JEDA', ['Permainan dijeda.', 'Cahaya menunggu perintahmu.'], 'Tekan P atau Enter untuk lanjut');
    } else if (screen === SCREEN_OVER) {
      drawPanel(
        'CAHAYA PADAM',
        [
          `SKOR AKHIR: ${state.score}`,
          `Skor terbaik: ${best}   •   Wave tercapai: ${state.wave}   •   Musuh dikalahkan: ${state.kills}`,
          'Mercusuar itu jatuh, tapi laut masih menunggu penjaga baru.',
        ],
        'Klik atau tekan Enter untuk main lagi',
      );
    }
    ctx.restore();
  }

  return { draw };
}
