// Tiny synthesized sounds (WebAudio, no files): a zap for the beam, a chime for a
// kill, a low thud when the lighthouse is hit. Silence when audio is unavailable.

export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type, gain) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish; a failure here never stops the game.
    }
  }
  return {
    shoot() {
      tone(880, 0.08, 'square', 0.04);
    },
    kill() {
      tone(1320, 0.1, 'sine', 0.06);
    },
    hit() {
      tone(110, 0.25, 'sawtooth', 0.09);
    },
    wave() {
      tone(523, 0.12, 'sine', 0.05);
      setTimeout(() => tone(784, 0.14, 'sine', 0.05), 120);
    },
    over() {
      tone(220, 0.4, 'triangle', 0.08);
      setTimeout(() => tone(165, 0.5, 'triangle', 0.08), 200);
    },
  };
}
