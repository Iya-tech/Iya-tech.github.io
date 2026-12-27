// Small helpers every animation uses. Only transform and opacity move, which keeps it smooth.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const settle = 'cubic-bezier(.22, 1, .36, 1)';      // fast start, long soft landing
export const camera = 'cubic-bezier(.7, 0, .16, 1)';       // slow, fast, slow
export const wait = ms => new Promise(done => setTimeout(done, ms));

const turnOf = el => parseFloat(getComputedStyle(el).rotate) || 0;

export function centerOf(el) {
  const box = el.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

// A pose measured from where the element normally rests. {} means "at rest".
export function pose(el, { x = 0, y = 0, scale = 1, turn = 0 } = {}) {
  const rest = turnOf(el);
  return `rotate(${-rest}deg) translate(${x}px, ${y}px) rotate(${rest + turn}deg) scale(${scale})`;
}

// Every animation is kept here until it is cleared. Clearing puts the element back at rest,
// so an interrupted move can never leave a paper off the screen.
const moving = new Set();
export function animate(el, frames, { easing = settle, ...options }) {
  const eased = frames.map(frame => ({ easing, ...frame }));   // ease each step, not the whole run
  const run = el.animate(eased, { fill: 'backwards', ...options });
  moving.add(run);
  return run;
}
export const clear = (runs = [...moving]) => runs.forEach(run => { run.cancel(); moving.delete(run); });
export const allDone = runs => Promise.allSettled(runs.map(run => run.finished));

// How far to push something so it leaves the screen, moving away from a point.
export function away(el, from) {
  const at = centerOf(el);
  let dx = at.x - from.x, dy = at.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  if (length < 40) { dx = 0; dy = -length; }
  const far = Math.hypot(innerWidth, innerHeight) * .62 + Math.max(el.clientWidth, el.clientHeight) / 2;
  return { x: dx / length * far, y: dy / length * far };
}
