import { getProject, types } from '@theatre/core';

const params = new URLSearchParams(location.search);
const withStudio = params.has('studio');

let studio = null;
if (withStudio) {
  const mod = await import('@theatre/studio');
  studio = mod.default;
  studio.initialize();
}

const project = getProject('scroll-demo');
const sheet = project.sheet('Scene');
const card = sheet.object('Card', {
  y: types.number(0, { range: [-120, 120] }),
  opacity: types.number(1, { range: [0, 1] }),
});

const el = document.getElementById('card');
const readout = document.getElementById('readout');

function paint(v) {
  el.style.transform = `translateY(${v.y}px)`;
  el.style.opacity = String(v.opacity);
  readout.textContent = `y ${Math.round(v.y)} · opacity ${v.opacity.toFixed(2)}`;
}

card.onValuesChange(paint);
paint(card.value);

// 스크롤 위치를 시퀀스 위치로 넘긴다. 키프레임은 ?studio에서 만든다.
const stage = document.querySelector('.stage');
function onScroll() {
  const rect = stage.getBoundingClientRect();
  const total = rect.height + window.innerHeight;
  const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
  sheet.sequence.position = p * sheet.sequence.pointer.length;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
