// Everything the Framer runtime (React + Motion) did on this site.
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Parallax + drag. Both write to `translate`, so they add up and never touch `transform`. */
const MOVING = '.framer-1hlrz4x-container,.framer-1h9yf7p-container,.framer-ykpj2i-container,.framer-1an17s0-container,.framer-1jd642x-container,.framer-v4sosd-container,.framer-me72rb,.framer-skpi0v,.framer-h4hs79,.framer-1kkvl6i,[data-drag]';
const items = $$(MOVING).map(el => ({ el, x: 0, y: 0, rate: 0, spin: 0 }));
let pageLength = 1;

function place(item) {
  const top = Math.max(0, scrollY);
  item.el.style.translate = `${item.x}px ${item.y + item.rate * top}px`;
  item.el.style.rotate = item.spin ? `${item.spin * top / pageLength}deg` : '';
}
function measure() {
  pageLength = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  for (const item of items) {
    const css = getComputedStyle(item.el);
    item.rate = calm ? 0 : parseFloat(css.getPropertyValue('--parallax')) || 0;
    item.spin = calm ? 0 : parseFloat(css.getPropertyValue('--spin')) || 0;
  }
  items.forEach(place);
}
let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    for (const item of items) if (item.rate || item.spin) place(item);
  });
}, { passive: true });
addEventListener('resize', measure);
addEventListener('load', measure);
measure();

/* Drag with inertia */
for (const item of items) {
  const { el } = item;
  if (!('drag' in el.dataset)) continue;
  let from = null, trail = [], glide = 0, moved = false;
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    if (e.button) return;
    cancelAnimationFrame(glide);
    from = { x: item.x - e.clientX, y: item.y - e.clientY, px: e.clientX, py: e.clientY };
    trail = [];
    moved = false;
  });
  el.addEventListener('pointermove', e => {
    if (!from) return;
    if (!moved) {
      if (Math.hypot(e.clientX - from.px, e.clientY - from.py) < 3) return;
      moved = true;
      el.setPointerCapture(e.pointerId);
    }
    item.x = from.x + e.clientX;
    item.y = from.y + e.clientY;
    trail.push([e.timeStamp, item.x, item.y]);
    if (trail.length > 6) trail.shift();
    place(item);
  });
  const drop = e => {
    if (!from) return;
    from = null;
    if (!moved || calm || !trail.length) return;
    const [t, x, y] = trail[0], dt = trail.at(-1)[0] - t;
    if (dt <= 0 || e.timeStamp - trail.at(-1)[0] > 100) return;
    const reach = 800 / dt, dx = (item.x - x) * reach, dy = (item.y - y) * reach;
    const start = performance.now(), x0 = item.x, y0 = item.y;
    glide = requestAnimationFrame(function step(now) {
      const p = 1 - Math.exp(-Math.max(0, now - start) / 750);
      item.x = x0 + dx * p;
      item.y = y0 + dy * p;
      place(item);
      if (p < .995) glide = requestAnimationFrame(step);
    });
  };
  el.addEventListener('pointerup', drop);
  el.addEventListener('pointercancel', drop);
  // Letting go of a dragged picture must not open the card's link
  el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
}

/* Card hover: swap the variant class, then animate the parts from the old place to the new one */
const PARTS = '.framer-wgpa7t,.framer-i680z,.framer-14kuope,.framer-5v56e6,.framer-jv59vm,.framer-yk9lwh,.framer-to7y64,.framer-cgdf7e,.framer-vs8di0,.framer-1y06g7z,.framer-ut40cj,.framer-me72rb,.framer-skpi0v,.framer-h4hs79,.framer-1kkvl6i,.framer-1e1ouk2';
const spring = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim();
// [component, normal variant, hovered variant, delay in, delay out]
const HOVERS = [
  ['iAc7s', '75k4ky', '5og99d', 100, 200],
  ['jIK3u', '1o47csd', '47ek1h', 100, 200],
  ['jIK3u', '1pl6kd0', '9t0uv2', 0, 600],
  ['7ee6k', '1bpamgf', '1078lla', 100, 200],
  ['P8moR', '1ndchr3', 'z9d55q', 100, 200],
  ['WlKfL', 'pq8pxy', '1lg5prz', 100, 200],
  ['Rzahf', '1e65cao', 'xb0jo8', 100, 200],
];
const box = el => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight];
function swap(card, from, to) {
  const parts = $$(PARTS, card), before = parts.map(box);
  card.classList.replace(from, to);
  if (calm) return;
  const after = parts.map(box), timing = { duration: 450, easing: spring };
  parts.forEach((el, i) => {
    const [x, y, w, h] = before[i], [x2, y2, w2, h2] = after[i];
    // The hovered state of this part is also shifted by -50% of its height
    const shift = !el.matches('.framer-vs8di0') ? 0 : to === 'framer-v-z9d55q' ? h / 2 : -h / 2;
    const dx = x - x2, dy = y - y2 + shift;
    if (dx || dy) el.animate({ translate: [`${dx}px ${dy}px`, '0px 0px'] }, { ...timing, composite: 'add' });
    if (w !== w2 || h !== h2) el.animate({ width: [`${w}px`, `${w2}px`], height: [`${h}px`, `${h2}px`] }, timing);
  });
}
if (mouse) for (const [component, normal, hovered, wait, waitOut] of HOVERS) {
  for (const card of $$(`.framer-${component}.framer-v-${normal}`)) {
    let timer;
    const go = (from, to, delay) => {
      clearTimeout(timer);
      timer = setTimeout(() => card.classList.contains(from) && swap(card, from, to), delay);
    };
    card.addEventListener('mouseenter', () => go(`framer-v-${normal}`, `framer-v-${hovered}`, wait));
    card.addEventListener('mouseleave', () => go(`framer-v-${hovered}`, `framer-v-${normal}`, waitOut));
  }
}

/* Dot cursor */
if (mouse) {
  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.hidden = true;
  dot.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14m6-6-6 6m-6-6 6 6"/></svg><svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.59956 5.40583L24.3294 4.07896C26.4816 3.87482 27.0453 4.02793 28.4288 4.99756L34.1167 8.97819C35.0391 9.64162 35.3466 9.84576 35.3466 10.6113V32.4026C35.3466 33.7805 34.8341 34.5971 33.0919 34.6991L12.4924 35.9239C11.1601 35.975 10.5452 35.8219 9.87907 34.9543L5.72843 29.5958C4.9598 28.5751 4.65234 27.8606 4.65234 26.993V7.60028C4.65234 6.47754 5.16477 5.5079 6.59956 5.40583Z" fill="white"/><path fill-rule="evenodd" clip-rule="evenodd" d="M24.3294 4.07953L6.59956 5.40641C5.16477 5.50848 4.65234 6.47811 4.65234 7.60085V26.9936C4.65234 27.8612 4.9598 28.6267 5.72843 29.5963L9.87907 35.0059C10.5452 35.8735 11.2114 36.0776 12.4924 35.9755L33.0919 34.7507C34.8341 34.6487 35.3466 33.8321 35.3466 32.4542V10.6118C35.3466 9.89737 35.0903 9.69323 34.2192 9.08083C34.168 9.02979 34.1167 9.02979 34.0655 8.97876L28.4288 5.04917C27.0965 4.0285 26.5329 3.92643 24.3294 4.07953ZM12.9536 10.2546C11.2626 10.3567 10.9039 10.4077 9.93031 9.59116L7.52192 7.70292C7.26571 7.44775 7.36819 7.14155 8.03434 7.09052L25.0981 5.86571C26.5329 5.76364 27.2503 6.22295 27.8139 6.68225L30.7347 8.77463C30.8885 8.82566 31.1959 9.1829 30.786 9.1829L13.1586 10.2546H12.9536ZM11.0064 32.2501V13.7249C11.0064 12.9083 11.2626 12.5511 11.98 12.5001L32.2208 11.3263C32.8869 11.2753 33.1944 11.6835 33.1944 12.5001V30.8722C33.1944 31.6887 33.0406 32.3522 31.9646 32.4032L12.5949 33.5259C11.5188 33.628 11.0064 33.2197 11.0064 32.2501ZM30.1198 14.7456C30.2223 15.3069 30.1198 15.8683 29.5562 15.9193L28.6338 16.1235V29.8005C27.8139 30.2598 27.0965 30.4639 26.4816 30.4639C25.508 30.4639 25.2518 30.1577 24.4832 29.2391L18.3341 19.6448V28.8819L20.2813 29.3412C20.2813 29.3412 20.2813 30.4639 18.744 30.4639L14.4396 30.7191C14.3372 30.4639 14.4396 29.8515 14.8496 29.7494L15.9769 29.4432V17.1952L14.4396 17.0421C14.3372 16.4807 14.6446 15.6642 15.5157 15.6131L20.1276 15.3069L26.4816 25.0033V16.4297L24.8419 16.2255C24.7394 15.5621 25.2006 15.0518 25.8155 15.0007L30.1198 14.7456Z" fill="black"/></svg>';
  document.body.append(dot);
  const kinds = { kj8ibw: 'arrow', '12h8t2z': 'arrow', bu42an: 'notion' };
  addEventListener('pointermove', e => {
    if (dot.hidden) {
      dot.hidden = false;
      document.documentElement.classList.add('has-cursor');
    }
    dot.style.translate = `${e.clientX}px ${e.clientY}px`;
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    const zone = e.target.closest('[data-framer-cursor]');
    dot.className = `cursor ${kinds[zone?.dataset.framerCursor] || ''}`;
  });
  document.documentElement.addEventListener('mouseleave', () => { dot.hidden = true; });
}

/* Click, Enter or Space on elements that act as buttons */
const press = (el, action) => {
  el.addEventListener('click', action);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); action(); }
  });
};

/* Phone menu */
for (const nav of $$('nav.framer-v-g1uiwz')) {
  const button = nav.querySelector('.framer-6b3m26'), panel = nav.querySelector('.framer-16zycjs');
  press(button, () => {
    const height = panel.offsetHeight;
    const open = nav.classList.toggle('framer-v-1vj0lva');
    nav.classList.toggle('framer-v-g1uiwz', !open);
    button.setAttribute('aria-expanded', open);
    if (!calm) panel.animate({ height: [`${height}px`, `${panel.offsetHeight}px`], overflow: ['hidden', 'hidden'] }, { duration: 450, easing: spring });
  });
}

/* "Drag me" checklist */
for (const todo of $$('.framer-Aohx4')) {
  press(todo, () => todo.setAttribute('aria-checked', todo.getAttribute('aria-checked') === 'false'));
}

/* Videos load and play only while they are on screen */
const watcher = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) { target.pause(); continue; }
    target.play().catch(() => {}); // the browser may refuse to autoplay sound
    if (target.controls) watcher.unobserve(target); // the lesson with sound: start once, then it is up to the visitor
  }
});
for (const video of $$('video[data-autoplay]')) {
  video.muted = !video.controls;
  watcher.observe(video);
}
