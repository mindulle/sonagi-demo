const G = 'cubic-bezier(0.15,0.85,0.35,1)';
const D = 'cubic-bezier(0.4,0,0.2,1)';
const O = 'cubic-bezier(0,0,0.2,1)';

const VARIANTS = [
  { id: 'link', label: 'LINK', meta: '150ms · ease-default',
    build: (chip, line) => [{ el: line, kf: [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], dur: 150, ease: D }] },
  { id: 'lift', label: 'LIFT', meta: '250ms · golden snap',
    build: (chip) => [{ el: chip, kf: [{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }], dur: 250, ease: G }] },
  { id: 'lift-link', label: 'LIFT + LINK', meta: '250 / 150ms',
    build: (chip, line) => [
      { el: chip, kf: [{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }], dur: 250, ease: G },
      { el: line, kf: [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], dur: 150, ease: D },
    ] },
  { id: 'fade', label: 'FADE', meta: '150ms · ease-out',
    build: (chip) => [{ el: chip, kf: [{ opacity: 0.25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], dur: 150, ease: O }] },
];

const only = new URLSearchParams(location.search).get('v');
const list = only ? VARIANTS.filter(v => v.id === only.split(',').includes(v.id)) : VARIANTS;

const rowsEl = document.getElementById('rows');
const anims = [];
let maxDur = 0;

for (const v of list) {
  const row = document.createElement('div');
  row.className = 'row';
  row.dataset.v = v.id;
  row.innerHTML = `<span class="lbl">${v.label}</span>
    <div class="track"><div class="chip"><span class="line"></span></div></div>
    <span class="meta">${v.meta}</span>`;
  rowsEl.appendChild(row);
  const chip = row.querySelector('.chip');
  const line = row.querySelector('.line');
  for (const spec of v.build(chip, line)) {
    const anim = spec.el.animate(spec.kf, { duration: spec.dur, easing: spec.ease, fill: 'forwards' });
    anim.pause();
    anim.currentTime = 0;
    anims.push(anim);
    maxDur = Math.max(maxDur, spec.dur);
  }
}

window.__maxDur = maxDur;
window.__seek = (ms) => {
  for (const a of anims) a.currentTime = Math.min(ms, a.effect.getTiming().duration);
  document.getElementById('frame').textContent = `t=${ms}ms`;
  return true;
};
window.__seek(0);
window.__ready = true;
