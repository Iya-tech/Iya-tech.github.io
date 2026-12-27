// Moves between the start page and the other pages. The clicked paper travels with you.
import { calm, camera, animate, allDone, clear, pose, away, centerOf } from './motion.js';

const pages = new Map([...document.querySelectorAll('main > [id]')].map(page => [page.id, page]));
const home = pages.get('home');
const ground = document.querySelector('.ground');
const siteTitle = document.title;
let current = 'home', homeScroll = 0, trip = 0;

export function startPages() {
  // Links are ordinary #links, so back, forward and shared links all work the same way
  addEventListener('hashchange', () => go(idFromAddress()));
  history.scrollRestoration = 'manual';
  current = idFromAddress();
  pages.forEach((page, id) => { page.hidden = id !== current; });
  describe(current);
  showPart();
}

// The address can name a page (#dms) or a part of one (#redesign)
const target = () => document.getElementById(location.hash.slice(1));
const idFromAddress = () => target()?.closest('main > [id]')?.id ?? 'home';
const showPart = () => { const part = target(); if (part && !pages.has(part.id)) part.scrollIntoView(); };

function describe(id) {
  ground.dataset.ground = id;
  document.title = pages.get(id).dataset.title ? `${pages.get(id).dataset.title}, ${siteTitle}` : siteTitle;
  document.querySelectorAll('.nav nav a').forEach(link => {
    const here = link.hash === `#${id}` || (link.hash === '#home' && pages.get(id).matches('.project'));
    if (here) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
}

async function go(id) {
  if (id === current) return;
  clear();
  showPapers();
  document.querySelectorAll('[data-leaving]').forEach(putAway);
  const thisTrip = ++trip, before = current, leaving = pages.get(before), arriving = pages.get(id);
  current = id;
  if (before === 'home') homeScroll = scrollY;
  document.querySelectorAll('video').forEach(video => video.pause());

  // Hold the old page still while the new one takes its place
  const held = scrollY, box = leaving.getBoundingClientRect();
  if (!calm) { leaving.dataset.leaving = ''; Object.assign(leaving.style, { position: 'fixed', top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, margin: 0, zIndex: id === 'home' ? 0 : 2, pointerEvents: 'none' }); leaving.inert = true; }
  else leaving.hidden = true;
  arriving.hidden = false;
  scrollTo(0, id === 'home' ? homeScroll : 0);
  showPart();
  const oldGround = !calm && ground.cloneNode();
  describe(id);
  arriving.querySelector('h1')?.setAttribute('tabindex', '-1');
  arriving.querySelector('h1')?.focus({ preventScroll: true });
  if (calm) return;

  ground.before(oldGround);
  const runs = [animate(ground, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease' })];
  const shared = sharedPaper(before, id);
  if (before === 'home') runs.push(...scatter(shared), ...unfold(arriving, shared));
  else if (id === 'home') runs.push(...fold(leaving), ...gather(shared));
  else runs.push(...fold(leaving), ...unfold(arriving, shared));
  await allDone(runs);
  oldGround.remove();
  if (thisTrip !== trip) return;               // a newer click took over and already cleaned up
  putAway(leaving);
  clear(runs);
  showPapers();
}

// Papers are hidden only while their twin is travelling
const showPapers = () => document.querySelectorAll('a.thing, .hero').forEach(el => { el.style.visibility = ''; });

function putAway(page) {
  delete page.dataset.leaving; page.inert = false; page.removeAttribute('style');
  page.hidden = page.id !== current;
}

// The same paper on the start page and at the top of its own page
function sharedPaper(before, after) {
  const small = home.querySelector(`a.thing[href="#${before === 'home' ? after : before}"]`);
  const big = pages.get(before === 'home' ? after : before).querySelector('.hero');
  if (!small || !big || (before !== 'home' && after !== 'home')) return null;
  const a = centerOf(small), b = centerOf(big);
  const turn = parseFloat(getComputedStyle(small).rotate) - parseFloat(getComputedStyle(big).rotate);
  return { small, big, x: a.x - b.x, y: a.y - b.y, scale: small.offsetWidth / big.offsetWidth, turn };
}

const onScreen = el => { const box = el.getBoundingClientRect(); return box.width && box.bottom > -80 && box.top < innerHeight + 80; };
const homePapers = shared => [...home.querySelectorAll('.world > :not(.back, .cover)')].filter(el => el !== shared?.small && el.getClientRects().length);
const folder = () => [home.querySelector('.back'), home.querySelector('.cover')];

// Leaving the start page: papers fly past the edges as if the camera pushed in
function scatter(shared) {
  const from = shared ? centerOf(shared.small) : { x: innerWidth / 2, y: innerHeight / 2 };
  if (shared) shared.small.style.visibility = 'hidden';
  return [
    ...homePapers(shared).map((el, i) => animate(el, [{ transform: pose(el) }, { transform: pose(el, { ...away(el, from), scale: 1.35, turn: i % 2 ? 24 : -24 }) }], { duration: 850, delay: i % 5 * 18, easing: camera, fill: 'both' })),
    ...folder().map((el, i) => animate(el, [{ translate: '0 0' }, { translate: i ? '-110vw 0' : '110vw 0' }], { duration: 750, easing: camera, fill: 'both' })),
  ];
}

// Coming back: the same trip in reverse
function gather(shared) {
  const from = shared ? centerOf(shared.small) : { x: innerWidth / 2, y: innerHeight / 2 };
  const runs = [
    ...homePapers(shared).map((el, i) => animate(el, [{ transform: pose(el, { ...away(el, from), scale: 1.35, turn: i % 2 ? 24 : -24 }) }, { transform: pose(el) }], { duration: 1050, delay: 60 + i % 6 * 24 })),
    ...folder().map((el, i) => animate(el, [{ translate: i ? '-110vw 0' : '110vw 0' }, { translate: '0 0' }], { duration: 850 })),
  ];
  if (shared && onScreen(shared.big)) {
    const { small, big, x, y, scale, turn } = shared;
    big.style.visibility = 'hidden';
    runs.push(animate(small, [{ transform: pose(small, { x: -x, y: -y, scale: 1 / scale, turn: -turn }), zIndex: 20 }, { transform: pose(small), zIndex: 20 }], { duration: 950 }));
  }
  return runs;
}

// Page contents grow in from small, one after another
function unfold(page, shared) {
  const runs = [];
  const hero = page.querySelector('.hero');
  if (shared) {
    const { x, y, scale, turn } = shared;
    runs.push(animate(hero, [{ transform: pose(hero, { x, y, scale, turn }), zIndex: 20 }, { transform: pose(hero), zIndex: 20 }], { duration: 1000, easing: 'cubic-bezier(.45, 0, .1, 1)' }));
  } else if (hero) runs.push(animate(hero, [{ transform: pose(hero, { x: -innerWidth * .5, turn: -20 }) }, { transform: pose(hero) }], { duration: 1000 }));
  parts(page).forEach((el, i) => runs.push(animate(el, [{ transform: pose(el, { x: innerWidth * .06, y: innerHeight * .42, scale: .45, turn: i % 2 ? 7 : -7 }), opacity: 0 }, { opacity: 1, offset: .45 }, { transform: pose(el), opacity: 1 }], { duration: 1000, delay: 230 + i * 75 })));
  return runs;
}
function fold(page) {
  return [page.querySelector('.hero'), ...parts(page)].filter(Boolean).filter(onScreen)
    .map((el, i) => animate(el, [{ transform: pose(el), opacity: 1 }, { transform: pose(el, { y: innerHeight * .5, scale: .5, turn: i % 2 ? 7 : -7 }), opacity: 0 }], { duration: 380, delay: i * 16, easing: 'cubic-bezier(.4, 0, .8, .6)', fill: 'both' }));
}
const parts = page => [...(page.querySelector('.words') ?? page).children].filter(onScreen);
