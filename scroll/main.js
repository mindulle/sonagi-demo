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

let schedulePreview = () => {};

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

  const view = document.createElement('button');
  view.textContent = 'state 보기';
  view.style.cssText = btn.style.cssText;
  const pre = document.createElement('pre');
  pre.id = 'statePreview';
  pre.style.cssText = 'position:fixed;right:16px;bottom:76px;z-index:99999;width:min(420px,calc(100vw - 32px));max-height:40vh;overflow:auto;margin:0;padding:12px;border:1px solid #161513;background:#faf8f3;color:#161513;font-family:var(--mono);font-size:12px;line-height:1.5;white-space:pre-wrap;display:none';
  let timer = null;
  const renderPreview = () => {
    if (pre.style.display === 'none') return;
    pre.textContent = JSON.stringify(studio.createContentOfSaveFile('scroll-demo'), null, 2);
  };
  view.onclick = () => {
    pre.style.display = pre.style.display === 'none' ? 'block' : 'none';
    renderPreview();
  };
  schedulePreview = () => {
    if (pre.style.display === 'none') return;
    clearTimeout(timer);
    timer = setTimeout(renderPreview, 250);
  };

  bar.append(btn, view);
  document.body.append(bar, pre);
}

function paint(v) {
  el.style.transform = `translateY(${v.y}px)`;
  el.style.opacity = String(v.opacity);
  readout.textContent = `y ${Math.round(v.y)} · opacity ${v.opacity.toFixed(2)}`;
}

card.onValuesChange(v => { paint(v); schedulePreview(); });
paint(card.value);
