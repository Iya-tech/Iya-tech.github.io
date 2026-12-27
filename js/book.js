// The folder on the start page: waits, peeks, opens, zooms in on the name, then pulls back.
import { calm, camera, settle, wait, animate, allDone, clear, pose, away } from './motion.js';

const root = document.documentElement;
const home = document.getElementById('home');
const world = home.querySelector('.world');
const cover = home.querySelector('.cover');
const butterfly = home.querySelector('.butterfly');
const find = name => home.querySelector(name);
const isPhone = () => matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px)').matches;

const PEEK_AT = 800, OPEN_AT = 2900;           // milliseconds
const opening = { cover: 950, closeUp: 1000, hold: 650, pullBack: 1150 };

export async function startBook() {
  if (!root.classList.contains('closed')) return;
  clearTimeout(window.openAnyway);
  await Promise.race([cover.querySelector('img').decode().catch(() => {}), wait(1500)]);
  let open;
  const clicked = new Promise(done => { open = done; });
  cover.addEventListener('click', open, { once: true });
  cover.addEventListener('pointerenter', () => root.classList.add('peek'));
  setTimeout(() => root.classList.add('peek'), PEEK_AT);
  await Promise.race([clicked, wait(OPEN_AT)]);
  await openBook();
}

async function openBook() {
  const phone = isPhone(), u = world.clientWidth / (phone ? 39 : 128);
  const closed = el => getComputedStyle(el).transform;
  const papers = ['.sheet', '.doily'].map(find);
  const from = new Map([find('.back'), ...papers].map(el => [el, closed(el)]));
  const coverFrom = coverPose(u);
  root.classList.remove('closed', 'peek');

  const { closeUp, hold, pullBack } = opening;
  const back = closeUp + hold;                 // when the camera starts pulling back
  const runs = [];
  const move = (el, frames, options) => runs.push(animate(el, frames, options));

  move(cover, [
    { transform: coverFrom, zIndex: 30, easing: 'cubic-bezier(.5, 0, .8, .6)' },
    { transform: coverMiddle(u), zIndex: 30, offset: .4 },
    { transform: coverMiddle(u), zIndex: 1, offset: .4, easing: 'cubic-bezier(.15, .5, .3, 1)' },
    { transform: getComputedStyle(cover).transform === 'none' ? 'none' : coverOpen(u), zIndex: 1 },
  ], { duration: opening.cover });
  from.forEach((start, el) => move(el, [{ transform: start }, { transform: el.matches('.back') ? 'none' : pose(el) }], { duration: closeUp + 100, delay: el.matches('.back') ? 0 : 120 }));

  // Name and photo arrive while the camera is close
  const zoom = phone ? 1.1 : 1.5, shiftX = phone ? 0 : 41 * u, shiftY = phone ? 1.5 * u : 5 * u;
  world.style.transformOrigin = phone ? `50% ${36 * u}px` : '50% 50%';
  const near = extra => `translate(${shiftX}px, ${shiftY}px) scale(${zoom + extra})`;
  move(world, [
    { transform: 'none', easing: settle },
    { transform: near(0), offset: closeUp / (back + pullBack), easing: 'linear' },
    { transform: near(.025), offset: back / (back + pullBack), easing: camera },
    { transform: 'none' },
  ], { duration: back + pullBack });
  const rise = (name, x, y, turn, delay) => { const el = find(name); move(el, [{ transform: pose(el, { x: x * u, y: y * u, turn, scale: .8 }), opacity: 0 }, { opacity: 1, offset: .2 }, { transform: pose(el), opacity: 1 }], { duration: 1050, delay }); };
  rise('.name', 12, 4, 0, 260);
  rise('.sofia', 10, 44, 16, 300);
  rise('.intro', 10, 8, 0, 380);

  // The rest slides in from the edges during the pull back
  const behind = ['.voice'].map(find);
  behind.forEach(el => move(el, [{ transform: pose(el, { x: -9 * u, turn: -8 }), opacity: 0 }, { opacity: 1, offset: .1 }, { transform: pose(el), opacity: 1 }], { duration: 900, delay: back + 500 }));
  const placed = new Set([...['.name', '.sofia', '.intro'].map(find), ...behind, butterfly]);
  const middle = { x: innerWidth / 2, y: innerHeight / 2 };
  const rest = [...home.querySelectorAll('.thing')].filter(el => !placed.has(el) && el.getClientRects().length);
  rest.forEach((el, i) => {
    const project = el.matches('a'), out = away(el, middle);
    const start = project && !phone ? { x: 62 * u, y: out.y * .25, turn: 22 } : { ...out, turn: i % 2 ? 34 : -34 };
    move(el, [{ transform: pose(el, start) }, { transform: pose(el) }], { duration: 1150, delay: back + 130 + i * 38 });
  });
  move(document.querySelector('.nav'), [{ transform: 'translateY(-80px)' }, { transform: 'none' }], { duration: 700, delay: back + 350 });
  if (butterfly.getClientRects().length) {
    move(butterfly, [
      { transform: pose(butterfly, { x: 60 * u, y: -34 * u, turn: -40 }) },
      { transform: pose(butterfly, { x: 24 * u, y: 6 * u, turn: 24 }), offset: .5 },
      { transform: pose(butterfly, { x: 7 * u, y: -8 * u, turn: -12 }), offset: .8 },
      { transform: pose(butterfly) },
    ], { duration: 2000, delay: back + 400, easing: 'cubic-bezier(.4, 0, .4, 1)' });
    flap(2400, back + 400);
  }
  await allDone(runs);
  clear(runs);
}

// The cover is one half of the open folder, squeezed to the size of the closed one.
function coverPose(u, turn = 0, part = 0) {
  const get = name => parseFloat(getComputedStyle(world).getPropertyValue(name));
  const [bx, by, bw, bh, cx, cy, cw, ch] = ['--bx', '--by', '--bw', '--bh', '--cx', '--cy', '--cw', '--ch'].map(get);
  const mix = (a, b) => a + (b - a) * part;
  return `perspective(${190 * u}px) translate(${mix(cx - bx, 0) * u}px, ${mix(cy + ch / 2 - by - bh / 2, 0) * u}px) scale(${mix(cw / bw, 1)}, ${mix(ch / bh, 1)}) rotateY(${turn}deg)`;
}
const coverMiddle = u => coverPose(u, -90, .4);
const coverOpen = u => coverPose(u, -180, 1);

function flap(duration, delay = 0) {
  if (calm) return;
  butterfly.querySelectorAll('.wing').forEach(wing => wing.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.18)' }, { transform: 'scaleX(1)' }], { duration: 230, delay, iterations: Math.round(duration / 230) }));
}

// The butterfly visits whichever project you point at
export function followPointer() {
  if (!matchMedia('(hover: hover)').matches) return;
  let restAt;
  const flyTo = target => {
    const old = butterfly.style.translate; butterfly.style.translate = 'none';
    restAt = { x: butterfly.offsetLeft, y: butterfly.offsetTop }; butterfly.style.translate = old;
    const x = target.offsetLeft + target.offsetWidth * .84 - restAt.x, y = target.offsetTop - butterfly.clientHeight * .5 - restAt.y;
    butterfly.style.translate = `${x}px ${y}px`; flap(1150);
  };
  home.querySelectorAll('a.thing').forEach(link => link.addEventListener('pointerenter', () => flyTo(link)));
}
