// Mouse and keyboard, read as actions the world consumes once per frame.
// The lamp follows the mouse; a click fires the beam; Space spends a sweep charge.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SWEEP = 4;
export const ACTION_FIRE = 8;

export function createInput(canvas) {
  let actions = 0;
  let aimX = 480;
  let aimY = 320;
  let mouseDown = false;

  function aimFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    aimX = ((event.clientX - rect.left) / rect.width) * 960;
    aimY = ((event.clientY - rect.top) / rect.height) * 640;
  }

  canvas.addEventListener('mousemove', aimFromEvent);
  canvas.addEventListener('mousedown', (event) => {
    aimFromEvent(event);
    mouseDown = true;
    actions |= ACTION_FIRE | ACTION_CONFIRM;
  });
  window.addEventListener('mouseup', () => {
    mouseDown = false;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space') {
      actions |= ACTION_SWEEP;
      event.preventDefault();
    } else if (event.code === 'Enter') actions |= ACTION_CONFIRM;
    else if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
  });

  return {
    /** The lamp's aim in logical units; the beam fires toward this point. */
    aim() {
      return { x: aimX, y: aimY };
    },
    mouseDown() {
      return mouseDown;
    },
    /** The actions since the last call; each is delivered exactly once. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
