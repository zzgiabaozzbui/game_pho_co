import './style.css';
import './geographic.css';
import stations from './stations.json';
import { createWorld, stationPosition } from './world.js';
import { newGame, restoreGame, checkIn, answer, useHint, score, stationPoints, claimChest, rewards } from './game.js';
import { copy } from './i18n.js';
import { mapData, unproject, routeBetween, routeLength } from './geo.js';
import { mapSvg, moveMapPlayer, updateMapRoute, zoomLargeMap, bindLargeMap, formatWgs84 } from './map-ui.js';
import { savePhoto, loadPhoto, clearPhotos } from './photos.js';
import { startChallenge, tickChallenge, solveChallenge, restoreChallenge } from './challenge.js';
import { routeHint } from './route-hints.js';

const app = document.querySelector('#app');
const SAVE = 'phoco3d-geo-save-v2';
let state, lang = 'vi', sound = false;
try { state = restoreGame(localStorage.getItem(SAVE)); lang = localStorage.getItem('phoco3d-lang') === 'en' ? 'en' : 'vi'; } catch { state = newGame(); }
let started = false, ready = false, near = null, target = 0, modal = null, current = null, world;
let noticeTimer, saveFailed = false, filter = 'all', shownHint = false, wrong = false, wrongOption = null, audioContext;
let lastPositionSave = 0, travelling = false, cameraPhoto = '', currentPhotoData = '';
let lastTelemetryPos = stationPosition(0), lastFocusedElement = null;
const optionOrders = stations.map(s => { const order = s.options.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } return order; });
let sprint = null; try { sprint = restoreChallenge(localStorage.getItem('phoco3d-sprint-v1')); } catch {}
const t = key => copy[lang][key];
const field = (s, key) => s[key + (lang === 'vi' ? 'Vi' : 'En')];
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${{
 book: '<path d="M3 4h6l3 2 3-2h6v16h-6l-3 2-3-2H3zM12 6v16"/>',
 camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
 sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q5 4 0 8M19 4q8 8 0 16"/>',
 help: '<circle cx="12" cy="12" r="9"/><path d="M9 8c0-4 7-3 6 1-.5 2-3 2-3 5M12 17v.1"/>',
 close: '<path d="m6 6 12 12M6 18 18 6"/>',
 chest: '<path d="M3 11v9h18v-9M3 11V7q9-8 18 0v4zM10 10h4v5h-4z"/>',
 arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>'
}[name] || ''}</svg>`;
const btn = (action, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
function save() { try { localStorage.setItem('phoco3d-sprint-v1', JSON.stringify(sprint)); localStorage.setItem(SAVE, JSON.stringify(state)); } catch { saveFailed = true; toast(t('saveError')); } }

function beep(type = 'success') {
 if (!sound) return;
 try {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  audioContext.resume();
  const now = audioContext.currentTime;
  if (type === 'shutter') {
   const bufSize = Math.floor(audioContext.sampleRate * 0.045);
   const buffer = audioContext.createBuffer(1, bufSize, audioContext.sampleRate);
   const data = buffer.getChannelData(0);
   for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
   const noise = audioContext.createBufferSource(), nGain = audioContext.createGain();
   noise.buffer = buffer;
   nGain.gain.setValueAtTime(0.14, now);
   nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
   noise.connect(nGain).connect(audioContext.destination);
   noise.start(now);
   const osc = audioContext.createOscillator(), gain = audioContext.createGain();
   osc.type = 'triangle';
   osc.frequency.setValueAtTime(1400, now + 0.03);
   osc.frequency.exponentialRampToValueAtTime(2400, now + 0.16);
   gain.gain.setValueAtTime(0.04, now + 0.03);
   gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
   osc.connect(gain).connect(audioContext.destination);
   osc.start(now + 0.03);
   osc.stop(now + 0.19);
   return;
  }
  if (type === 'near') {
   [587.33, 880].forEach((freq, i) => {
    const delay = i * 0.07;
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + delay);
    gain.gain.setValueAtTime(0.035, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(now + delay);
    osc.stop(now + delay + 0.24);
   });
   return;
  }
  if (type === 'step' || type === 'navigate') {
   const osc = audioContext.createOscillator(), gain = audioContext.createGain();
   osc.type = 'triangle';
   osc.frequency.setValueAtTime(320, now);
   osc.frequency.exponentialRampToValueAtTime(140, now + 0.065);
   gain.gain.setValueAtTime(0.05, now);
   gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
   osc.connect(gain).connect(audioContext.destination);
   osc.start(now);
   osc.stop(now + 0.08);
   return;
  }
  if (type === 'wrong' || type === false) {
   [220, 185].forEach((freq, i) => {
    const delay = i * 0.11;
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.78, now + delay + 0.22);
    gain.gain.setValueAtTime(0.06, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.24);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(now + delay);
    osc.stop(now + delay + 0.25);
   });
   return;
  }
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
   const delay = i * 0.095;
   const osc = audioContext.createOscillator(), gain = audioContext.createGain();
   osc.type = 'sine';
   osc.frequency.value = freq;
   gain.gain.setValueAtTime(0.048, now + delay);
   gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.36);
   osc.connect(gain).connect(audioContext.destination);
   osc.start(now + delay);
   osc.stop(now + delay + 0.4);
  });
 } catch { /* Audio is optional. */ }
}

function toast(message) { document.querySelector('.toast')?.remove(); const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = message; app.append(el); clearTimeout(noticeTimer); noticeTimer = setTimeout(() => el.remove(), 4200); }
function update(next) { for (const i of next.solved.filter(i => !state.solved.includes(i))) sprint = solveChallenge(sprint, i); const before = rewards(state); state = next; save(); world?.setSolved(state.solved); world?.setChestOpen?.(state.claimed.includes('final')); const earned = rewards(state).filter(r => !before.includes(r)); if (earned.length) setTimeout(() => toast(`${t('milestone')} · ${rewardName(earned[0])}`), 400); if (state.solved.length === 36 && target !== 36) { target = 36; world?.setTarget(36); } }
function rewardName(key) { return ({ stations_6: lang === 'vi' ? '6 dấu nghề' : '6 craft seals', stations_18: lang === 'vi' ? '18 dấu nghề' : '18 craft seals', stations_36: t('reward'), perfect_5: lang === 'vi' ? '5 câu đúng liên tiếp' : '5 perfect answers', score_2000: lang === 'vi' ? '2.000 điểm ký ức' : '2,000 memory points' })[key]; }

function downloadSouvenir(dataUrl, stationIndex = current) {
 const src = dataUrl || currentPhotoData || cameraPhoto;
 const s = stations[stationIndex ?? 0] || stations[0];
 if (!src || !src.startsWith('data:image/')) { toast(t('photoMissing')); return; }
 const a = document.createElement('a');
 a.href = src;
 a.download = `phoco-ky-uc-${s.slug}.png`;
 document.body.append(a);
 a.click();
 a.remove();
 toast(t('photoSaved'));
}

function downloadCertificate() {
 const canvas = document.createElement('canvas');
 canvas.width = 960;
 canvas.height = 620;
 const ctx = canvas.getContext('2d');
 if (!ctx) return;
 const grad = ctx.createLinearGradient(0, 0, 960, 620);
 grad.addColorStop(0, '#162d2b');
 grad.addColorStop(1, '#203b38');
 ctx.fillStyle = grad;
 ctx.fillRect(0, 0, 960, 620);
 ctx.strokeStyle = '#e6b768';
 ctx.lineWidth = 4;
 ctx.strokeRect(26, 26, 908, 568);
 ctx.strokeStyle = 'rgba(230, 183, 104, 0.45)';
 ctx.lineWidth = 1.5;
 ctx.strokeRect(38, 38, 884, 544);
 ctx.fillStyle = '#e6b768';
 ctx.textAlign = 'center';
 ctx.font = '700 16px "Be Vietnam Pro", system-ui, sans-serif';
 ctx.fillText(lang === 'vi' ? 'KỶ VẬT SỐ · PHỐ KÝ ỨC HÀ NỘI' : 'DIGITAL SOUVENIR · STREETS OF MEMORY HANOI', 480, 92);
 ctx.fillStyle = '#f7efd9';
 ctx.font = '700 40px "Be Vietnam Pro", system-ui, sans-serif';
 ctx.fillText((lang === 'vi' ? 'NGƯỜI GIỮ HỒN PHỐ' : 'KEEPER OF THE OLD QUARTER').normalize('NFC'), 480, 152);
 ctx.fillStyle = '#d8e4ce';
 ctx.font = '500 18px "Be Vietnam Pro", system-ui, sans-serif';
 ctx.fillText((lang === 'vi' ? 'Đã hoàn thành hành trình thu thập trọn vẹn 36 dấu nghề Phố cổ Hà Nội' : 'Completed the full 36 Craft Seals expedition across Hanoi Old Quarter').normalize('NFC'), 480, 198);
 // 36 miniature seals grid (9x4)
 const startX = 156, startY = 232, cellW = 72, cellH = 44;
 stations.forEach((st, idx) => {
  const col = idx % 9, row = Math.floor(idx / 9);
  const cx = startX + col * cellW, cy = startY + row * cellH;
  ctx.fillStyle = 'rgba(230, 183, 104, 0.14)';
  ctx.strokeStyle = '#e6b768';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(cx, cy, 62, 34, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f7efd9';
  ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(`✦ ${String(idx + 1).padStart(2, '0')}`, cx + 31, cy + 21);
 });
 ctx.fillStyle = '#e6b768';
 ctx.font = '700 28px "Playfair Display", Georgia, serif';
 ctx.fillText(`${score(state).toLocaleString(lang)} ${t('score')} · ${state.solved.length} / 36 ${t('seals')}`, 480, 462);
 const dateStr = new Date().toISOString().slice(0, 10);
 ctx.fillStyle = '#b9c8b9';
 ctx.font = '500 14px ui-monospace, SFMono-Regular, Consolas, monospace';
 ctx.fillText(`OpenStreetMap · 21.0340°N, 105.8500°E · ${dateStr}`, 480, 510);
 ctx.fillStyle = 'rgba(247, 239, 217, 0.65)';
 ctx.font = '400 12px "Be Vietnam Pro", system-ui, sans-serif';
 ctx.fillText(t('rewardText'), 480, 548);
 const a = document.createElement('a');
 a.href = canvas.toDataURL('image/png');
 a.download = 'pho-ky-uc-chung-nhan-36-pho.png';
 document.body.append(a);
 a.click();
 a.remove();
 toast(t('certificateSaved'));
}

function formatTelemetry(pos) {
 if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.z)) return '';
 const [lng, lat] = unproject(pos);
 const elev = Number.isFinite(pos.y) ? ` · ${pos.y >= 0 ? '+' : ''}${pos.y.toFixed(1)}m` : '';
 return `${lat.toFixed(4)}°N · ${lng.toFixed(4)}°E${elev}`;
}

function computeTargetDistance(pos) {
 if (!pos || target === null || target === undefined) return 0;
 if (Number.isFinite(pos.routeDist) && pos.routeDist > 0) return Math.round(pos.routeDist);
 const dest = stationPosition(target);
 const direct = Math.hypot(pos.x - dest.x, pos.z - dest.z);
 if (direct <= 22) return Math.round(direct);
 try {
  const rLen = routeLength(routeBetween(pos, dest));
  return Math.round(rLen > 0 ? rLen : direct);
 } catch {
  return Math.round(direct);
 }
}

function updateTelemetryDOM(pos) {
 if (!pos) return;
 lastTelemetryPos = pos;
 const coordEl = document.querySelector('#geo-telemetry-coords');
 if (coordEl) coordEl.textContent = formatTelemetry(pos);
 const streetEl = document.querySelector('#geo-telemetry-street');
 if (streetEl) {
  const streetName = pos.street || '';
  streetEl.textContent = streetName ? ` · ${streetName}` : '';
 }
}

function setModal(type, index = current) {
 if (type && !modal && document.activeElement && document.activeElement !== document.body) {
  lastFocusedElement = document.activeElement;
 }
 if (type === 'camera') {
  const st = stations[index];
  cameraPhoto = world?.capture(st ? field(st, 'name') : '') || '';
  currentPhotoData = cameraPhoto;
 }
 modal = type;
 current = index;
 wrong = false;
 wrongOption = null;
 shownHint = false;
 world?.setActive(started && !modal);
 render();
 if (modal === 'station' && current !== null && state.solved.includes(current)) {
  loadPhoto(current).then(data => { if (data) currentPhotoData = data; }).catch(() => {});
 }
 if (modal) {
  requestAnimationFrame(() => {
   const primary = document.querySelector('.panel .actions .primary, .panel .options button, .panel button:not(.close)');
   (primary || document.querySelector('.panel button'))?.focus();
  });
 } else if (lastFocusedElement && document.body.contains(lastFocusedElement)) {
  requestAnimationFrame(() => lastFocusedElement?.focus());
 }
}

function start() { if (!ready) return; started = true; world.setActive(true); world.setTarget(target); render(); if (!state.solved.length) toast(t('firstGoal')); }
function interact() { if (!started || modal || near === null) return; if (near === 36) { if (state.solved.length === 36) setModal('treasure'); else toast(t('locked')); } else setModal(state.checked.includes(near) ? 'station' : 'camera', near); }
let lastTick = performance.now();
setInterval(() => { const now = performance.now(), delta = Math.min((now - lastTick) / 1000, 2); lastTick = now; if (!started || document.hidden || !sprint || sprint.status !== 'active' || (modal && !['camera', 'station'].includes(modal))) return; sprint = tickChallenge(sprint, delta); const host = document.querySelector('#sprint-time'); if (host) host.textContent = Math.floor(sprint.remaining / 60) + ':' + String(Math.ceil(sprint.remaining % 60)).padStart(2, '0'); if (sprint.status === 'lost') { save(); setModal('sprint-result'); } else if (Math.floor(now / 1000) % 3 === 0) save(); }, 250);

function hud() {
 const count = state.solved.length;
 const activeSprintTargets = sprint?.status === 'active' ? sprint.targets : [];
 const stationNames = [...stations.map(s => escape(field(s, 'name'))), t('treasure')];
 const sprintListHTML = sprint?.status === 'active' ? `<div class="sprint-targets">${sprint.targets.map(idx => {
  const done = sprint.completed.includes(idx) || state.solved.includes(idx);
  const name = escape(field(stations[idx], 'name'));
  return `<button type="button" class="sprint-target-btn ${done ? 'done' : ''} ${target === idx ? 'current' : ''}" data-action="navigate" data-index="${idx}" ${done ? 'disabled' : ''}><span>${done ? '✓' : '⚡'}</span> ${name}</button>`;
 }).join('')}</div>` : '';
 const destPos = stationPosition(target ?? 0);
 const curPos = world ? world.getPosition() : lastTelemetryPos;
 const isAtTarget = near === target || (curPos && destPos && Math.hypot(curPos.x - destPos.x, curPos.z - destPos.z) <= 22);
 const distMeters = computeTargetDistance(curPos);
 const travelBtnHTML = travelling
  ? btn('stop-travel', t('stopTravel'), 'primary')
  : isAtTarget
   ? btn('travel', `✓ ${t('arrived')}`, 'arrived-btn', 'disabled')
   : btn('travel', t('travel'), 'primary');
 return `<header class="topbar"><div class="brand"><div class="brand-mark">街</div><div><strong>${t('title')}</strong><small>HANOI · OLD QUARTER</small></div></div><div class="stats"><div class="stat"><b>${String(count).padStart(2, '0')}<span style="font-size:12px;opacity:.6"> / 36</span></b><small>${t('seals')}</small></div><div class="stat"><b>${score(state).toLocaleString(lang)}</b><small>${t('score')}</small></div></div><nav class="toolbar">${btn('journal', icon('book'), 'icon', `aria-label="${t('journal')}" title="${t('journal')}"`)}${btn('sound', icon('sound'), 'icon', `aria-label="${t(sound ? 'volumeOff' : 'volumeOn')}" aria-pressed="${sound}"`)}${btn('help', icon('help'), 'icon', `aria-label="${t('help')}"`)}${btn('lang', lang === 'vi' ? 'EN' : 'VI', 'icon', `aria-label="${t('switchLang')}" title="${t('switchLang')}"`)}</nav></header>
 <div class="hud-left">
  <aside class="quest"><div class="quest-head"><div class="eyebrow">${t('mission')}</div>${btn('sprint', t(sprint?.status === 'active' ? 'sprintActive' : 'sprintQuick'), 'sprint-pill', `title="${t('sprint')}"`)}</div><h2>${t('objective')}</h2><p>${t(count === 36 ? 'finalGoal' : 'objectiveDetail')}</p><div class="progress"><span style="width:${count / 36 * 100}%"></span></div><footer><span>${t('progress')}</span><span>${count} / 36</span></footer></aside>
  <div class="destination"><div class="eyebrow">${t('target')}</div><p>${target === 36 ? t('treasure') : escape(field(stations[target ?? 0], 'name'))} <span id="distance">· ${distMeters}${t('distance')}</span></p><div class="geo-telemetry" aria-live="polite"><span id="geo-telemetry-coords">${formatTelemetry(lastTelemetryPos)}</span><span id="geo-telemetry-street">${lastTelemetryPos?.street ? ` · ${escape(lastTelemetryPos.street)}` : ''}</span></div></div>
  <div class="travel-controls">${travelBtnHTML}<small>${t('speedNote')}</small></div>
  <div class="sprint-hud ${sprint?.status === 'active' ? '' : 'hidden'}"><div class="sprint-hud-header"><strong>⚡ ${t('sprint')}</strong><span class="sprint-timer"><span id="sprint-time">${sprint ? Math.floor(sprint.remaining / 60) + ':' + String(Math.ceil(sprint.remaining % 60)).padStart(2, '0') : '5:00'}</span> · ${sprint?.completed.length ?? 0}/6</span></div>${sprintListHTML}</div>
 </div>
 <div class="map-controls">${btn('zoom-in', '+', 'icon', `aria-label="${t('zoomIn')}"`)}${btn('zoom-out', '−', 'icon', `aria-label="${t('zoomOut')}"`)}${btn('recenter', '◎', 'icon', `aria-label="${t('recenter')}"`)}${btn('overview', '⛶', 'icon', `aria-label="${t('overview')}"`)}</div>
 <div id="interaction" class="${modal !== null ? 'hidden' : ''}">${interactionHTML()}</div>
 <div class="bottom"><div><div class="controls">${t('controls')}</div><p class="save-status">● ${t(saveFailed ? 'saveError' : 'saved')}</p></div><aside class="mini-map"><small>${t('map')}</small>${mapSvg(state.solved, target, stationNames, false, activeSprintTargets, lang)}${btn('map', t('mapDetail'), 'map-open')}</aside></div>
 <div class="joystick" role="group" aria-label="${t('touch')}"><div class="joystick-knob"></div></div>`;
}
function interactionHTML() {
 if (near === null || modal !== null) return '';
 const chest = near === 36;
 const name = chest ? t('treasure') : field(stations[near], 'name');
 return `<div class="interaction"><small>${t('nearby')}</small><h3>${escape(name)}</h3>${btn('interact', `<span class="key">E</span>${t(chest ? 'claim' : state.checked.includes(near) ? 'open' : 'camera')}`, 'primary')}</div>`;
}
function welcome() { return `<section class="welcome"><div class="welcome-lang">${btn('lang', lang === 'vi' ? 'English ↗' : 'Tiếng Việt ↗', 'ghost', `aria-label="${t('switchLang')}"`)}</div><div class="welcome-content"><div class="eyebrow">${t('eyebrow')}</div><h1>${lang === 'vi' ? 'Phố <span>ký ức.</span>' : 'Streets of<br><span>Memory.</span>'}</h1><div class="subtitle">${t('subtitle')}</div><p class="intro">${t('intro')}</p><div class="steps">${[1, 2, 3].map(n => `<div><span class="step-number">0${n}</span><b>${t('step' + n)}</b></div>`).join('')}</div>${btn('start', `${t(ready ? (state.checked.length ? 'resume' : 'start') : 'loading')} &nbsp; →`, 'primary', ready ? '' : 'disabled')}<p class="note">${t('simulation')}</p></div><div class="welcome-badge"><b>36</b><small>${t('seals')}</small></div></section>`; }
function panelContent() {
 const s = stations[current];
 const activeSprintTargets = sprint?.status === 'active' ? sprint.targets : [];
 const stationNames = [...stations.map(st => escape(field(st, 'name'))), t('treasure')];
 if (modal === 'camera') return `<div class="eyebrow">${t('cameraTitle')}</div><h2>${escape(field(s, 'name'))}</h2><div class="camera-view"><img src="${cameraPhoto}" alt="${escape(field(s, 'name'))}" class="captured-scene"/></div><p>${t('cameraText')}</p><p style="font-size:10px;opacity:.7">${t('simulation')}</p><div class="actions">${btn('capture', t('capture'), 'primary')}${btn('download-photo', t('download'))}${btn('close', t('back'))}</div>`;
 if (modal === 'station') {
  const solved = state.solved.includes(current);
  const hasHint = state.hints.includes(current);
  const curPts = stationPoints(state, current);
  const hintLabel = hasHint ? t('hinted') : curPts <= 50 ? t('hintFloor') : curPts < 70 ? (lang === 'vi' ? `Gợi ý trạm kế · −${curPts - 50}đ (sàn 50đ)` : `Next-street hint · −${curPts - 50} pts (50pt floor)`) : t('hint');
  const culturalRiddle = field(s, 'hint');
  return `<div class="eyebrow">${String(current + 1).padStart(2, '0')} / 36 · ${t(solved ? 'done' : 'checked')}</div><h2>${escape(field(s, 'name'))}</h2>${solved ? `<div class="stamp"><small>${t('stamp')}</small><b>${curPts}</b><small>${t('earned')}</small></div>` : ''}<div class="story"><div class="eyebrow">${t('story')}</div><p>${escape(field(s, 'story'))}</p></div>${!solved ? `<div class="eyebrow">${t('question')}</div><div class="question">${escape(field(s, 'question'))}</div><div class="options">${optionOrders[current].map((original, i) => btn('answer', `<span>${String.fromCharCode(65 + i)}</span>${escape(s.options[original][lang])}`, wrong && wrongOption === original ? 'wrong-option' : '', `data-option="${original}"`)).join('')}</div>${wrong ? `<p class="feedback" role="alert">${t('wrong')}</p>` : ''}` : `<p>${t('solved')}</p><div class="photo-actions">${btn('photo', t('photo'))} ${btn('download-photo', t('download'))}</div>${shownHint || hasHint ? `<div class="story hint-box">${culturalRiddle ? `<div class="eyebrow">${t('culturalHint')}</div><p><strong>“${escape(culturalRiddle)}”</strong></p>` : ''}<div class="eyebrow" style="margin-top:8px">${t('geoHint')}</div><p>${escape(routeHint(current, stations, lang))}</p></div>` : ''}<div class="actions">${btn('hint', hintLabel)}${btn('next', t(state.solved.length === 36 ? 'treasure' : 'next'), 'primary')}</div>`}<div class="actions">${btn('close', t('back'), 'ghost')}</div>`;
 }
 if (modal === 'photo') return `<h2>${t('photo')} · ${escape(field(s, 'name'))}</h2><div id="album-photo"><p>${t('loading')}</p></div><div class="actions">${btn('download-photo', t('download'), 'primary')}${btn('close', t('back'))}</div>`;
 if (modal === 'sprint') return `<div class="eyebrow">${t('sprint')}</div><h2>${t('sprint')}</h2><p>${t('sprintIntro')}</p>${sprint?.status === 'active' ? `<div class="sprint-modal-list"><strong>${t('sprintTargets')} (${sprint.completed.length}/6)</strong><div class="sprint-targets">${sprint.targets.map(idx => { const done = sprint.completed.includes(idx) || state.solved.includes(idx); return `<button type="button" class="sprint-target-btn ${done ? 'done' : ''}" data-action="navigate" data-index="${idx}" ${done ? 'disabled' : ''}><span>${done ? '✓' : '⚡'}</span> ${escape(field(stations[idx], 'name'))}</button>`; }).join('')}</div></div>` : ''}<div class="actions">${btn(sprint?.status === 'active' ? 'end-sprint' : 'start-sprint', t(sprint?.status === 'active' ? 'sprintAbandon' : 'sprintStart'), 'primary')}${btn('close', t('back'))}</div>`;
 if (modal === 'sprint-result') return `<div class="eyebrow">${t('sprint')}</div><h2>${t(sprint?.status === 'won' ? 'sprintWin' : 'sprintLost')}</h2><p>${t(sprint?.status === 'won' ? 'sprintWonText' : 'sprintLostText')}</p><p>${sprint?.completed.length ?? 0}/6 · ${score(state)} ${t('score')}</p><div class="actions">${btn('sprint', t('sprint'), 'primary')}${btn('close', t('continue'))}</div>`;
 if (modal === 'map') {
  const currentTargetName = target === 36 ? t('treasure') : escape(field(stations[target ?? 0], 'name'));
  return `<div class="eyebrow">${t('mapDetail')}</div><h2>${t('mapTitle')}</h2><p>${t('mapText')}</p><div class="map-toolbar"><div class="map-info-bar"><span id="map-station-info">${currentTargetName}</span> · <code id="map-player-coords">${formatWgs84(lastTelemetryPos, 5)}</code></div><div class="map-zoom-btns">${btn('map-zoom-in', '+', '', `aria-label="${t('zoomIn')}"`)}${btn('map-zoom-out', '−', '', `aria-label="${t('zoomOut')}"`)}${btn('map-zoom-reset', t('resetView'))}</div></div>${mapSvg(state.solved, target, stationNames, true, activeSprintTargets, lang)}<p>${t('mapInfo')}</p><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a><p class="source-date">${t('sourceDate')}: ${escape(mapData.source.timestamp || mapData.source.fetchedAt || '')}</p>`;
 }
 if (modal === 'journal') return `<div class="eyebrow">${t('journal')}</div><h2>${t('mapTitle')}</h2><p>${t('mapText')}</p><div class="journal-bar"><div class="journal-tools" role="group" aria-label="${t('journal')}">${btn('filter-all', `${t('all')} (36)`, filter === 'all' ? 'active' : '')}${btn('filter-unfinished', `${t('unfinished')} (${36 - state.solved.length})`, filter === 'unfinished' ? 'active' : '')}${btn('sprint', `⚡ ${t(sprint?.status === 'active' ? 'sprintActive' : 'sprint')}`)}</div><div class="journal-utils">${btn('help', t('help'), 'ghost')}${btn('sound', t(sound ? 'volumeOff' : 'volumeOn'), 'ghost')}${btn('reset', t('reset'), 'ghost')}</div></div><div class="badge-row">${rewards(state).map(r => `<span>✦ ${rewardName(r)}</span>`).join('')}</div><div class="station-list">${stations.map((st, i) => {
  if (filter === 'unfinished' && state.solved.includes(i)) return '';
  const isSprintTarget = activeSprintTargets.includes(i) && !state.solved.includes(i);
  return btn('station-select', `<span class="station-num">${String(i + 1).padStart(2, '0')} ${state.solved.includes(i) ? '✦' : ''}${isSprintTarget ? ' ⚡' : ''}</span><b>${escape(field(st, 'name'))}</b><small>${t(state.solved.includes(i) ? 'done' : state.checked.includes(i) ? 'visited' : 'undiscovered')} · ${t(state.checked.includes(i) ? 'read' : 'navigate')}</small>`, `station-card ${state.solved.includes(i) ? 'solved' : ''} ${isSprintTarget ? 'sprint-card' : ''}`, `data-index="${i}"`);
 }).join('')}</div>`;
 if (modal === 'help' || modal === 'pause') return `<div class="eyebrow">${t('eyebrow')}</div><h2>${t(modal === 'pause' ? 'pause' : 'help')}</h2><div class="help-list">${[1, 2, 3].map(n => `<div><h3>0${n} — ${t('step' + n)}</h3><p>${t('detail' + n)}</p></div>`).join('')}</div><p>${t('simulation')}</p><div class="actions">${btn('close', t('back'), 'primary')}${btn('sound', t(sound ? 'volumeOff' : 'volumeOn'))}${btn('reset', t('reset'))}</div>`;
 if (modal === 'reset') return `<h2>${t('resetTitle')}</h2><p>${t('resetText')}</p><div class="actions">${btn('confirm-reset', t('confirmReset'), 'primary')}${btn('close', t('cancel'))}</div>`;
 if (modal === 'treasure') {
  const isClaimed = state.claimed.includes('final');
  return `<div class="success"><div class="eyebrow">${t('souvenir')}</div><div class="stamp">${icon('chest')}<b>36</b></div><h2>${t(isClaimed ? 'completeTitle' : 'treasure')}</h2><p>${t(isClaimed ? 'completeText' : 'finalGoal')}</p><p><strong>${score(state).toLocaleString(lang)} · ${t('score')}</strong></p><p>${t('rewardText')}</p><div class="actions" style="justify-content:center">${isClaimed ? `${btn('download-certificate', t('certificate'), 'primary')}${btn('close', t('continue'))}` : btn('claim', t('claim'), 'primary')}</div></div>`;
 }
 return '';
}
function render() {
 document.documentElement.lang = lang;
 app.innerHTML = `<div ${modal ? 'inert' : ''}>${started ? hud() : welcome()}</div>` + (modal ? `<div class="modal-shade"><section role="dialog" aria-modal="true" aria-label="${t(modal === 'journal' ? 'journal' : modal === 'help' ? 'help' : 'title')}" class="panel ${['journal', 'map'].includes(modal) ? 'journal-panel' : ''}">${btn('close', icon('close'), 'icon close', `aria-label="${t('close')}"`)}${panelContent()}</section></div>` : '');
 bindJoystick();
 if (world) moveMapPlayer(world.getPosition(), target);
 if (modal === 'map') bindLargeMap();
}
function navigate(index) { target = index; world.setTarget(index); beep('navigate'); setModal(null); world.recenter(); moveMapPlayer(world.getPosition(), target); }
app.addEventListener('click', async event => {
 const button = event.target.closest('[data-action]'); if (!button) return;
 const action = button.dataset.action, index = Number(button.dataset.index);
 switch (action) {
 case 'start': start(); break;
 case 'lang': lang = lang === 'vi' ? 'en' : 'vi'; try { localStorage.setItem('phoco3d-lang', lang); } catch {} world?.setLanguage(lang); render(); break;
 case 'sound': sound = !sound; beep('step'); render(); break;
 case 'journal': setModal('journal'); break;
 case 'map': setModal('map'); break;
 case 'map-zoom-in': zoomLargeMap(0.75); break;
 case 'map-zoom-out': zoomLargeMap(1.35); break;
 case 'map-zoom-reset': zoomLargeMap(0); break;
 case 'sprint': setModal('sprint'); break;
 case 'start-sprint': { const pos = world.getPosition(); const candidates = stations.map((_, i) => i).filter(i => !state.solved.includes(i)).sort((a, b) => { const pa = stationPosition(a), pb = stationPosition(b); return Math.hypot(pa.x - pos.x, pa.z - pos.z) - Math.hypot(pb.x - pos.x, pb.z - pos.z); }); sprint = startChallenge(candidates); if (!sprint) { toast(t('sprintUnavailable')); break; } save(); navigate(sprint.targets[0]); break; }
 case 'end-sprint': sprint = null; save(); setModal(null); break;
 case 'photo': {
  setModal('photo');
  try {
   const data = await loadPhoto(current);
   const host = document.querySelector('#album-photo');
   if (host) {
    host.textContent = '';
    if (data) {
     currentPhotoData = data;
     const img = new Image();
     img.src = data;
     img.alt = field(stations[current], 'name');
     img.className = 'travel-photo';
     host.append(img);
    } else host.textContent = t('photoMissing');
   }
  } catch {
   const host = document.querySelector('#album-photo');
   if (host) host.textContent = t('photoMissing');
  }
  break;
 }
 case 'download-photo': {
  if (currentPhotoData && currentPhotoData.startsWith('data:image/')) {
   downloadSouvenir(currentPhotoData, current);
  } else {
   try {
    const data = await loadPhoto(current);
    if (data) { currentPhotoData = data; downloadSouvenir(data, current); }
    else if (cameraPhoto) downloadSouvenir(cameraPhoto, current);
    else toast(t('photoMissing'));
   } catch {
    if (cameraPhoto) downloadSouvenir(cameraPhoto, current);
    else toast(t('photoMissing'));
   }
  }
  break;
 }
 case 'download-certificate': downloadCertificate(); break;
 case 'zoom-in': world.zoom(.75); break;
 case 'zoom-out': world.zoom(1.35); break;
 case 'recenter': world.recenter(); break;
 case 'overview': world.overview(); break;
 case 'travel': world.travelTo(target); beep('navigate'); render(); break;
 case 'stop-travel': world.stopTravel(); travelling = false; render(); break;
 case 'help': setModal('help'); break;
 case 'close': setModal(null); break;
 case 'interact': interact(); break;
 case 'capture': if (!cameraPhoto || !cameraPhoto.startsWith('data:image/png')) { toast(t('photoFailed')); break; } currentPhotoData = cameraPhoto; savePhoto(current, cameraPhoto).catch(() => toast(t('photoFailed'))); update(checkIn(state, current)); beep('shutter'); setModal('station'); { const flash = document.createElement('div'); flash.className = 'flash'; app.append(flash); setTimeout(() => flash.remove(), 500); } break;
 case 'answer': {
  const chosen = Number(button.dataset.option);
  const next = answer(state, current, chosen, stations);
  const success = next.solved.includes(current);
  update(next);
  wrong = !success;
  wrongOption = success ? null : chosen;
  if (!success) try { navigator.vibrate?.([40, 60, 40]); } catch {}
  beep(success ? 'success' : 'wrong');
  if (sprint?.status === 'won') setModal('sprint-result');
  else render();
  break;
 }
 case 'hint': update(useHint(state, current)); shownHint = true; render(); break;
 case 'next': navigate(state.solved.length === 36 ? 36 : sprint?.status === 'active' ? (sprint.targets.find(i => !sprint.completed.includes(i)) ?? (current + 1) % 36) : (current + 1) % 36); break;
 case 'navigate': navigate(index); break;
 case 'station-select': if (state.checked.includes(index)) setModal('station', index); else navigate(index); break;
 case 'filter-all': filter = 'all'; render(); break;
 case 'filter-unfinished': filter = 'unfinished'; render(); break;
 case 'reset': setModal('reset'); break;
 case 'confirm-reset': sprint = null; state = newGame(); save(); target = 0; world.setSolved([]); world.setChestOpen?.(false); world.setTarget(0); world.setPosition(stationPosition(0)); updateMapRoute([]); clearPhotos().catch(() => {}); try { localStorage.removeItem('phoco3d-geo-position-v2'); } catch {} setModal(null); toast(t('firstGoal')); break;
 case 'claim': update(claimChest(state)); world?.setChestOpen?.(true); beep('success'); render(); break;
 }
});
document.addEventListener('keydown', event => {
 if (['Enter', ' '].includes(event.key) && document.activeElement?.classList.contains('map-station')) { event.preventDefault(); document.activeElement.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
 if (event.key === 'Tab' && modal) { const controls = [...document.querySelectorAll('.panel button:not([disabled]), .panel [href], .panel [tabindex="0"]')]; const first = controls[0], last = controls.at(-1); if (!document.querySelector('.panel').contains(document.activeElement)) { event.preventDefault(); first?.focus(); } else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }
 if (event.key === 'Escape' && started) { event.preventDefault(); setModal(modal ? null : 'pause'); }
 if (event.key.toLowerCase() === 'm' && started && !event.repeat) { event.preventDefault(); setModal(modal === 'journal' ? null : 'journal'); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && started && !modal) setModal('pause'); });
function bindJoystick() {
 const stick = document.querySelector('.joystick'); if (!stick) return;
 let pointer = null;
 const move = event => { if (pointer !== event.pointerId) return; const rect = stick.getBoundingClientRect(); let x = (event.clientX - rect.left - rect.width / 2) / 34, z = (event.clientY - rect.top - rect.height / 2) / 34; const length = Math.hypot(x, z); if (length > 1) { x /= length; z /= length; } world?.setInput(x, z); stick.firstElementChild.style.transform = `translate(${x * 30}px,${z * 30}px)`; };
 stick.onpointerdown = event => { pointer = event.pointerId; stick.setPointerCapture(pointer); move(event); }; stick.onpointermove = move;
 const stop = () => { pointer = null; world?.setInput(0, 0); stick.firstElementChild.style.transform = ''; }; stick.onpointerup = stop; stick.onpointercancel = stop; stick.onlostpointercapture = stop;
}
const attribution = document.createElement('div'); attribution.className = 'attribution'; attribution.innerHTML = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a>'; document.body.append(attribution);
render();
try {
 world = createWorld(document.querySelector('#world'), stations, {
  onReady: () => { ready = true; render(); },
  onNear: index => {
   const prev = near;
   near = index;
   if (index !== null && index !== prev && started && !modal) beep('near');
   const host = document.querySelector('#interaction');
   if (host) { host.classList.toggle('hidden', modal !== null); host.innerHTML = interactionHTML(); }
   const travelBtn = document.querySelector('.travel-controls button');
   if (travelBtn && !travelling) {
    if (near === target) { travelBtn.textContent = `✓ ${t('arrived')}`; travelBtn.disabled = true; travelBtn.className = 'arrived-btn'; }
    else { travelBtn.textContent = t('travel'); travelBtn.disabled = false; travelBtn.className = 'primary'; }
   }
  },
  onInteract: interact,
  onSelectPoint: () => beep('step'),
  onTravel: value => { travelling = value; if (started && !modal) render(); },
  onError: code => toast(t(code === 'contextLost' ? 'contextLost' : 'noRoute')),
  onMove: position => {
   moveMapPlayer(position, target);
   updateTelemetryDOM(position);
   const host = document.querySelector('#distance');
   if (host && target !== null) {
    host.textContent = `· ${computeTargetDistance(position)}${t('distance')}`;
   }
   if (started && performance.now() - lastPositionSave > 1000) {
    lastPositionSave = performance.now();
    try { localStorage.setItem('phoco3d-geo-position-v2', JSON.stringify(position)); } catch {}
   }
  }
 });
 world.setSolved(state.solved); world.setChestOpen?.(state.claimed.includes('final')); world.setLanguage(lang); if (state.solved.length === 36) target = 36; world.setTarget(target);
 try { world.setPosition(JSON.parse(localStorage.getItem('phoco3d-geo-position-v2'))); } catch { /* Invalid location returns to the safe spawn. */ }
} catch (error) { console.error(error); app.innerHTML = `<div class="modal-shade"><section class="panel"><h2>${t('title')}</h2><p>${t('unsupported')}</p><button onclick="location.reload()">${t('retry')}</button></section></div>`; }
