// Keyboard and mouse: key presses queue up as actions for the next frame; the mouse position is
// kept in playfield coordinates for hovering and clicking.

const queue = [];
const mouse = { x: -1, y: -1, inside: false };

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'use', KeyE: 'use', Enter: 'sleep', NumpadEnter: 'sleep',
  Digit1: 'tool:hoe', Digit2: 'tool:can', Digit3: 'tool:seeds', Digit4: 'tool:basket',
  KeyQ: 'seed:prev', KeyR: 'seed:next', KeyB: 'buy', KeyM: 'mute',
};

export function attachInput(canvas, toView) {
  window.addEventListener('keydown', (event) => {
    const action = KEYS[event.code];
    if (!action) return;
    event.preventDefault();
    queue.push({ type: action });
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toView(event.clientX, event.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => { mouse.inside = false; });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointerdown', (event) => {
    const p = toView(event.clientX, event.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    queue.push({ type: event.button === 2 ? 'rightclick' : 'click', x: p.x, y: p.y });
  });
}

export const takeActions = () => queue.splice(0, queue.length);
export const readMouse = () => mouse;
