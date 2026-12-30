import { startBook, followPointer } from './book.js';
import { startPages } from './pages.js';
import { startZoom } from './zoom.js';
import { startDrag } from './drag.js';
import { startCompare } from './compare.js';
import { startPlayer } from './player.js';

startPages();
startZoom();
startDrag();
startCompare();
startPlayer();
followPointer();
startBook();

// Alaga menu clip
const film = document.querySelector('.film'), video = film.querySelector('video'), play = film.querySelector('button');
video.addEventListener('play', () => { play.textContent = 'Pause'; });
video.addEventListener('pause', () => { play.textContent = 'Play'; });
play.addEventListener('click', () => { if (video.paused) video.play().catch(() => {}); else video.pause(); });

// Copy email
const copy = document.querySelector('.copy'), mail = document.querySelector('.mail');
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(mail.textContent); copy.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(mail); copy.textContent = 'Selected'; }
  setTimeout(() => { copy.textContent = 'Copy email'; }, 2200);
});
