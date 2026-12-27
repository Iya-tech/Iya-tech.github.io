// Before and after: drag the slider, or use the arrow keys, to show more of either picture.
// Without scripts, both pictures simply show one under the other.
export function startCompare() {
  document.querySelectorAll('.compare').forEach(box => {
    const slider = box.querySelector('input');
    const show = () => box.style.setProperty('--v', slider.value / 100);
    slider.addEventListener('input', show);
    show();
    box.classList.add('ready');
  });
}
