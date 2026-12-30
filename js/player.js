// Plays the voice-over on this page. YouTube loads only after a click, and stops when the player closes.
import { calm, settle, centerOf } from './motion.js';

const player = document.querySelector('.player');
const deck = player.querySelector('.deck'), screen = player.querySelector('.screen');

function open(cassette) {
  const video = new URL(cassette.href).searchParams.get('v');
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0&playsinline=1`;
  frame.title = player.getAttribute('aria-label');
  frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';   // YouTube needs to know which site is asking
  screen.replaceChildren(frame);
  player.showModal();
  if (calm) return;
  const from = centerOf(cassette.querySelector('img')), to = centerOf(deck);
  deck.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(.2) rotate(-6deg)`, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: settle });
  player.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, pseudoElement: '::backdrop' });
}

export function startPlayer() {
  document.querySelectorAll('.cassette').forEach(cassette => cassette.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault(); open(cassette);
  }));
  player.querySelector('button').addEventListener('click', () => player.close());
  player.addEventListener('click', event => { if (event.target === player) player.close(); });
  player.addEventListener('close', () => screen.replaceChildren());
  addEventListener('hashchange', () => player.close());
}
