const only = new URLSearchParams(location.search).get('v');

const res = await fetch('/compare/variants.json', { cache: 'no-store' });
const { eases, variants } = await res.json();

const list = only ? variants.filter((v) => only.split(',').includes(v.id)) : variants;
const rowsEl = document.getElementById('rows');
const anims = [];

for (const v of list) {
  const row = document.createElement('div');
  row.className = 'row';
  row.dataset.v = v.id;
  row.innerHTML = `<span class="lbl">${v.label}</span>
    <div class="track"><div class="chip"><span class="line"></span></div></div>
    <span class="meta">${v.meta}</span>`;
  rowsEl.appendChild(row);

  for (const part of v.parts) {
    const el = row.querySelector(part.target === 'line' ? '.line' : '.chip');
    const anim = el.animate(part.keyframes, {
      duration: part.duration,
      easing: eases[part.ease] || part.ease,
      fill: 'forwards',
    });
    anim.pause();
    anim.currentTime = 0;
    anims.push(anim);
  }
}

window.__seek = (ms) => {
  for (const a of anims) a.currentTime = Math.min(ms, a.effect.getTiming().duration);
  document.getElementById('frame').textContent = `t=${ms}ms`;
  return true;
};
window.__seek(0);
window.__ready = true;
