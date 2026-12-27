// Click a screenshot to see it bigger. It grows from where it is, and shrinks back there.
import { calm, settle } from './motion.js';

const viewer = document.querySelector('.viewer');
const big = viewer.querySelector('img');
let from = null, closing = false;

const between = () => {
  const a = from.getBoundingClientRect(), b = big.getBoundingClientRect();
  return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`;
};

async function open(link) {
  const small = link.querySelector('img');
  from = small; big.src = link.getAttribute('href'); big.alt = small.alt;
  await big.decode().catch(() => {});
  viewer.classList.toggle('tall', big.naturalHeight > big.naturalWidth * 2.5);   // whole-page pictures scroll
  viewer.showModal();
  viewer.scrollTop = 0;
  if (calm) return;
  big.animate([{ transform: between() }, { transform: 'none' }], { duration: 650, easing: settle });
  viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, pseudoElement: '::backdrop' });
}
async function close() {
  if (closing || !viewer.open) return;
  closing = true;
  if (!calm) await big.animate([{ transform: 'none', opacity: 1 }, { transform: between(), opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.5, 0, .2, 1)' }).finished.catch(() => {});
  viewer.close(); closing = false;
}

export function startZoom() {
  document.querySelectorAll('.shot').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault(); open(link);
  }));
  viewer.addEventListener('click', close);
  viewer.addEventListener('cancel', event => { event.preventDefault(); close(); });
}
