(() => {
  const root = document.querySelector('#spotlight');
  if (!root) return;
  const stage = root.querySelector('[data-stage]');
  const slides = [...root.querySelectorAll('[data-slide]')];
  const pickers = [...root.querySelectorAll('[data-picker]')];
  const rotation = root.querySelector('[data-rotation]');
  const status = root.querySelector('[data-status]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 7500;

  let current = 0;
  let auto = !reduced.matches;
  let timer;
  let inView = true;
  let hover = false;
  let start = null;
  let suppressClick = false;
  let rotationBeforePointer = null;

  function schedule() {
    clearTimeout(timer);
    if (auto && !document.hidden && inView && !hover) {
      timer = setTimeout(() => display(current + 1, false), interval);
    }
  }
  function setAuto(value) {
    auto = value;
    const label = auto ? '暂停轮播' : '自动轮播';
    rotation.setAttribute('aria-label', label);
    rotation.title = label;
    rotation.firstElementChild.textContent = auto ? 'Ⅱ' : '▶';
    schedule();
  }
  function display(index, manual) {
    if (manual) setAuto(false);
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      pickers[i].setAttribute('aria-pressed', String(i === current));
    });
    if (manual) status.textContent = slides[current].getAttribute('aria-label');
    schedule();
  }

  root.querySelector('[data-prev]').onclick = () => display(current - 1, true);
  root.querySelector('[data-next]').onclick = () => display(current + 1, true);
  pickers.forEach((button, i) => button.onclick = () => display(i, true));
  rotation.onpointerdown = () => { rotationBeforePointer = auto; };
  rotation.onclick = () => {
    setAuto(!(rotationBeforePointer ?? auto));
    rotationBeforePointer = null;
  };
  root.addEventListener('focusin', () => setAuto(false));
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') {hover = true; schedule();} });
  root.addEventListener('pointerleave', () => {hover = false; schedule();});
  root.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const next = { ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:slides.length-1 };
    const moveFocus = !!event.target.closest('[data-slide], [data-picker]');
    display(next[event.key], true);
    if (moveFocus) pickers[current].focus({ preventScroll:true });
  });
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = {x:event.clientX, y:event.clientY, id:event.pointerId};
    suppressClick = false;
  });
  window.addEventListener('pointerup', event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX-start.x, dy = event.clientY-start.y;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)*1.4) {
      suppressClick = true;
      display(current + (dx < 0 ? 1 : -1), true);
      setTimeout(() => suppressClick = false, 400);
    }
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('click', event => {
    if (suppressClick) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => { if (reduced.matches) setAuto(false); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {inView=entry.isIntersecting; schedule();}).observe(stage);
  }
  setAuto(auto);
})();
