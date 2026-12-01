import { getProject } from '@theatre/core';
import rawState from './state.json';

const params = new URLSearchParams(location.search);
const withStudio = params.has('studio');

let studio = null;
if (withStudio) {
  const mod = await import('@theatre/studio');
  studio = mod.default;
  studio.initialize();
}

// state.json이 비어 있으면 넘기지 않는다(빈 객체는 Theatre가 거부한다).
const hasState = rawState && Object.keys(rawState).length > 0;
const project = hasState
  ? getProject('scroll-demo', { state: rawState })
  : getProject('scroll-demo');
const sheet = project.sheet('Scene');
const card = sheet.object('Card', {
  y: 0,
  opacity: 1,
});

const el = document.getElementById('card');
const readout = document.getElementById('readout');

if (withStudio) {
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:99999;display:flex;gap:8px;font-family:var(--mono);font-size:12px';
  const btn = document.createElement('button');
  btn.textContent = 'state 내보내기';
  btn.style.cssText = 'min-height:44px;padding:0 14px;border:1px solid #161513;background:#faf8f3;color:#161513;cursor:pointer';
  btn.onclick = () => {
    const json = studio.createContentOfSaveFile('scroll-demo');
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'state.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  bar.appendChild(btn);
  document.body.appendChild(bar);
}

function paint(v) {
  el.style.transform = `translateY(${v.y}px)`;
  el.style.opacity = String(v.opacity);
  readout.textContent = `y ${Math.round(v.y)} · opacity ${v.opacity.toFixed(2)}`;
}

card.onValuesChange(paint);
paint(card.value);
