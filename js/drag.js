// Mouse users can move the papers around. A plain click still opens the project.
export function startDrag() {
  document.querySelectorAll('[data-drag]').forEach(paper => {
    let start = null, moved = false, x = 0, y = 0;
    paper.draggable = false;
    paper.style.touchAction = 'pan-y';
    paper.addEventListener('dragstart', event => event.preventDefault());
    paper.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button) return;
      start = { x: event.clientX - x, y: event.clientY - y, fromX: event.clientX, fromY: event.clientY }; moved = false;
    });
    addEventListener('pointermove', event => {
      if (!start || (!moved && Math.hypot(event.clientX - start.fromX, event.clientY - start.fromY) < 6)) return;
      moved = true; x = event.clientX - start.x; y = event.clientY - start.y;
      paper.classList.add('held'); paper.style.translate = `${x}px ${y}px`;
    });
    const drop = () => { start = null; paper.classList.remove('held'); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    paper.addEventListener('click', event => { if (moved) { event.preventDefault(); event.stopPropagation(); moved = false; } });
    addEventListener('resize', () => { x = y = 0; paper.style.translate = ''; });
  });
}
