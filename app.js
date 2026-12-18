'use strict';

// ---------- 小工具 ----------
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LB_PER_KG = 1 / 0.45359237;
// 重量保留到小數第二位（有些器材是 1.25、3.75、16.25 這種配重）
const round1 = (n) => Math.round(n * 100) / 100;
const fmtNum = (n) => (Number.isInteger(n) ? String(n) : String(round1(n)));

function convert(w, from, to) {
  if (from === to) return w;
  return from === 'kg' ? w * LB_PER_KG : w / LB_PER_KG;
}
function fmtDur(sec) {
  if (sec == null) return '—';
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
function fmtDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}（${WEEK[d.getDay()]}）`;
}
function fmtTime(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
// ===== 圖示 =====
// 線條圖示取自 Lucide（ISC 授權，https://lucide.dev）：24×24、2px 線寬、圓角端點，整套風格一致
const ICONS = {
  'timer': '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  'calendar-plus': '<path d="M16 18h6"/><path d="M16 2v3"/><path d="M19 15v6"/><path d="M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3"/><path d="M3 9h18"/><path d="M8 2v3"/>',
  'calendar-check': '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="m9 15 2 2 4-4"/>',
  'dumbbell': '<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>',
  'calendar-days': '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
  'clipboard-list': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  'settings': '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  'trophy': '<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>',
  'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  'play': '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'party-popper': '<path d="M10 2.015a3 3 0 0 1 .836 3.216"/><path d="M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2"/><path d="M15 2h.01"/><path d="M21 16h.01"/><path d="M22 11.764a3 3 0 0 0-4.246.247"/><path d="M22 7h.01"/><path d="M3.828 15.828 8.13 20.13"/><path d="m5.46 11.462 7.001 7"/><path d="M6 3h.01"/><path d="M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
};
const ic = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// 有氧：時間、斜度、速度、阻力、距離（有填的才顯示）
const CARDIO_FIELDS = [['min', '分鐘', 1], ['incline', '斜度', 0.5], ['speed', '速度', 0.1], ['level', '阻力', 1], ['km', '公里', 0.1]];
const fmtCardio = (s) => [s.min ? `${fmtNum(s.min)} 分鐘` : '', s.incline != null && s.incline !== '' ? `斜度 ${fmtNum(+s.incline)}` : '',
  s.speed ? `速度 ${fmtNum(+s.speed)}` : '', s.level ? `阻力 ${fmtNum(+s.level)}` : '', s.km ? `${fmtNum(+s.km)} 公里` : ''].filter(Boolean).join(' · ');
const fmtSet = (s) => s.kind === 'cardio' ? fmtCardio(s) + (s.hard || s.note ? `（${[s.hard ? '吃力' : '', s.note || ''].filter(Boolean).join(' · ')}）` : '') : (s.weight ? `${fmtNum(s.weight)}${s.unit}×${s.reps}` : `徒手×${s.reps}`)
  + ((s.note || s.hard) ? `（${[s.hard ? '吃力' : '', s.note || ''].filter(Boolean).join(' · ')}）` : '');

// ---------- 狀態 ----------
const state = {
  unit: 'kg',
  step: { kg: 2.5, lb: 5 }, // 重量滾輪每格的間距
  cal: { auto: false, mode: 'shortcut', name: '健身加入行事曆' }, // 行事曆連動設定
  exercises: [],        // 全部動作
  locations: [],        // 全部健身地點
  workouts: [],         // 全部訓練（含進行中）
  drafts: {},           // 每個動作目前輸入框裡的重量/次數 { entryId: { weight, reps } }
};
const locName = (id) => (id ? state.locations.find((l) => l.id === id)?.name ?? '（已刪除的地點）' : '');
const exName = (id) => state.exercises.find((e) => e.id === id)?.name ?? '（已刪除的動作）';
const activeWorkout = () => state.workouts.find((w) => !w.endedAt) || null;
const finishedWorkouts = () => state.workouts.filter((w) => w.endedAt).sort((a, b) => b.startedAt - a.startedAt);

async function loadAll() {
  state.unit = await DB.getSetting('unit', 'kg');
  state.step = await DB.getSetting('step', { kg: 2.5, lb: 5 });
  state.cal = { ...CAL_DEFAULT, ...(await DB.getSetting('cal', {})) };
  state.exercises = await DB.getAll('exercises');
  state.locations = await DB.getAll('locations');
  state.workouts = await DB.getAll('workouts');
}
async function saveWorkout(w) {
  w.updatedAt = Date.now();
  await DB.put('workouts', w);
  const i = state.workouts.findIndex((x) => x.id === w.id);
  if (i >= 0) state.workouts[i] = w; else state.workouts.push(w);
}
async function saveLocation(l) {
  l.updatedAt = Date.now();
  await DB.put('locations', l);
  const i = state.locations.findIndex((x) => x.id === l.id);
  if (i >= 0) state.locations[i] = l; else state.locations.push(l);
}
async function saveExercise(e) {
  e.updatedAt = Date.now();
  await DB.put('exercises', e);
  const i = state.exercises.findIndex((x) => x.id === e.id);
  if (i >= 0) state.exercises[i] = e; else state.exercises.push(e);
}

// ---------- 計算 ----------
const allSets = (w) => w.entries.flatMap((en) => en.sets);
function lastCompletedAt(w) {
  let t = 0;
  for (const s of allSets(w)) t = Math.max(t, s.completedAt);
  return t || null;
}
// 組間休息 = 這組「開始」時間 − 這場訓練中上一組「完成」時間（不分動作）。
// 沒按「開始」的組只能用完成時間代替，會多算到做這組的時間，所以標成約略值（restApprox）。
function recomputeRests(w) {
  if (w.imported) { for (const s of allSets(w)) { s.restSec = null; s.setSec = null; s.restApprox = false; } return; }
  const sets = allSets(w).sort((a, b) => a.completedAt - b.completedAt);
  sets.forEach((s, i) => {
    s.setSec = s.startedAt ? Math.round((s.completedAt - s.startedAt) / 1000) : null;
    if (i === 0) { s.restSec = null; s.restApprox = false; return; }
    const from = sets[i - 1].completedAt;
    s.restSec = Math.max(0, Math.round(((s.startedAt || s.completedAt) - from) / 1000));
    s.restApprox = !s.startedAt;
  });
}
function volume(w, unit) {
  return allSets(w).reduce((sum, s) => sum + convert(s.weight, s.unit, unit) * s.reps, 0);
}
function workoutDuration(w) {
  if (w.imported) return null; // 從備忘錄匯入的沒有結束時間
  const end = w.endedAt || Date.now();
  return (end - w.startedAt) / 1000;
}
// 每個動作的小計耗時 = 第 1 組「開始」到最後一組「完成」（含這個動作自己的組間休息）。
// 第 1 組沒按開始就只能從完成時間算，會少算第 1 組本身，標成約略值（approx）。
// 這個動作正在做（已按開始）時，live 為 true，畫面每秒跟著跳。
function entrySpan(w, en) {
  if (w.imported) return null;
  const sets = en.sets.filter((s) => s.completedAt).sort((a, b) => a.completedAt - b.completedAt);
  const live = !w.endedAt && w.pending?.entryId === en.id;
  if (!sets.length) return live ? { start: w.pending.t, sec: (Date.now() - w.pending.t) / 1000, approx: false, live } : null;
  const first = sets[0];
  const start = first.startedAt || first.completedAt;
  const end = live ? Date.now() : sets[sets.length - 1].completedAt;
  return { start, sec: (end - start) / 1000, approx: !first.startedAt, live };
}
function entrySpanTag(w, en) {
  const sp = entrySpan(w, en);
  if (!sp) return '';
  return `<span class="ex-time">${ic('timer')}${sp.approx ? '<span title="第 1 組沒按開始，從完成時間算起">~</span>' : ''}<b${sp.live ? ` data-since="${sp.start}"` : ''}>${fmtDur(sp.sec)}</b></span>`;
}
// 某動作上一次（不含目前這場）的組數。
// 優先找「同一個地點」的最近一次（不同健身房器材重量可能不同）；
// 同地點沒做過才退回其他地點的最近一次，並標記 otherLocation。
function previousSets(exerciseId, current) {
  const ws = state.workouts
    .filter((w) => w.id !== current.id && w.entries.some((en) => en.exerciseId === exerciseId && en.sets.length))
    .sort((a, b) => b.startedAt - a.startedAt);
  if (!ws.length) return null;
  const same = current.locationId ? ws.find((w) => w.locationId === current.locationId) : null;
  const pick = same || ws[0];
  return {
    workout: pick,
    otherLocation: !!current.locationId && !same,
    sets: pick.entries.filter((en) => en.exerciseId === exerciseId).flatMap((en) => en.sets),
  };
}
// 「上次」的顯示：第一行日期與地點，第二行重量×次數
function prevBlock(prev) {
  if (!prev) return '<div class="prev muted">上次：無紀錄</div>';
  const loc = prev.workout.locationId ? ` · ${ic('map-pin','pin')}${esc(locName(prev.workout.locationId))}` : '';
  return `<div class="prev muted">上次 ${fmtDate(prev.workout.startedAt)}${loc}${prev.otherLocation ? '<span class="warn">（此地點還沒做過，顯示其他地點）</span>' : ''}
    <div class="prev-sets">${prev.sets.map(fmtSet).join('、')}</div></div>`;
}
function draftFor(w, entry) {
  if (state.drafts[entry.id]) return state.drafts[entry.id];
  if (isCardio(entry.exerciseId)) {
    const src = entry.sets.at(-1) || previousSets(entry.exerciseId, w)?.sets.at(-1);
    const d = Object.fromEntries(CARDIO_FIELDS.map(([k]) => [k, src?.[k] ?? '']));
    return (state.drafts[entry.id] = d);
  }
  const last = entry.sets[entry.sets.length - 1];
  let d;
  const u = entryUnit(entry);
  if (last) d = { weight: round1(convert(last.weight, last.unit, u)), reps: last.reps };
  else if (entry.plan) d = { weight: round1(convert(entry.plan.weight, entry.plan.unit, u)), reps: entry.plan.reps };
  else {
    const prev = previousSets(entry.exerciseId, w);
    const s = prev?.sets[0];
    d = s ? { weight: round1(convert(s.weight, s.unit, u)), reps: s.reps } : { weight: '', reps: '' };
  }
  state.drafts[entry.id] = d;
  return d;
}
// 動作依最近使用排序
function exercisesByRecent() {
  const lastUsed = {};
  for (const w of state.workouts) for (const en of w.entries) {
    lastUsed[en.exerciseId] = Math.max(lastUsed[en.exerciseId] || 0, w.startedAt);
  }
  return [...state.exercises].sort((a, b) => (lastUsed[b.id] || 0) - (lastUsed[a.id] || 0) || a.name.localeCompare(b.name, 'zh-Hant'));
}

// ---------- 彈出視窗 ----------
// 底部面板：由下往上滑入；點背景或往下拖曳可以關閉（和 iOS 的 sheet 一樣）
let modalTimer = 0;
function openModal(html, onMount) {
  const root = $('#modal-root');
  clearTimeout(modalTimer);
  root.innerHTML = `<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true"><div class="grabber"></div>${html}</div></div>`;
  const bg = root.firstElementChild, sheet = bg.firstElementChild;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeModal(); });
  let y0 = null, dy = 0;
  sheet.addEventListener('touchstart', (e) => {
    if (sheet.scrollTop > 0 || e.target.closest('input,textarea,select,.wheel')) return;
    y0 = e.touches[0].clientY; dy = 0; sheet.style.transition = 'none';
  }, { passive: true });
  sheet.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    sheet.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  sheet.addEventListener('touchend', () => {
    if (y0 == null) return;
    y0 = null; sheet.style.transition = ''; sheet.style.transform = '';
    if (dy > 90) closeModal();
  });
  onMount?.(sheet);
}
function closeModal() {
  const root = $('#modal-root'), bg = root.firstElementChild;
  if (!bg || bg.classList.contains('closing')) return;
  if (reduceMotion()) { root.innerHTML = ''; return; }
  bg.classList.add('closing');
  modalTimer = setTimeout(() => { if (root.firstElementChild === bg) root.innerHTML = ''; }, 220);
}
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// 觸感：Android 等支援 Vibration API 的裝置會輕震一下；iPhone 的 Safari 不支援，會自動略過
const haptic = (ms = 10) => { try { navigator.vibrate?.(ms); } catch { /* 不支援 */ } };
function confirmBox(message, okText = '確定', danger = false) {
  return new Promise((resolve) => {
    openModal(`<p>${esc(message)}</p>
      <div class="row"><button class="grow" data-a="no">取消</button>
      <button class="grow ${danger ? '' : 'primary'}" style="${danger ? 'background:var(--danger)' : ''}" data-a="ok">${esc(okText)}</button></div>`, (m) => {
      m.addEventListener('click', (e) => {
        const a = e.target.closest('[data-a]')?.dataset.a;
        if (a) { closeModal(); resolve(a === 'ok'); }
      });
    });
  });
}
function toast(msg, icon) {
  const t = document.createElement('div');
  t.textContent = msg;
  if (icon) t.insertAdjacentHTML('afterbegin', ic(icon));
  t.className = 'toast';
  document.body.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, 1600);
}

// ---------- 路由 ----------
const app = $('#app');
function route() {
  // 網址格式：#train、#history、#workout-<id>、#exercises、#exercise-<id>、#prefs
  const raw = location.hash.slice(1);
  const dash = raw.indexOf('-');
  const page = dash < 0 ? raw : raw.slice(0, dash);
  const id = dash < 0 ? '' : raw.slice(dash + 1);
  const tab = { workout: 'history', history: 'history', exercises: 'exercises', exercise: 'exercises', prefs: 'settings' }[page] || 'home';
  document.querySelectorAll('#tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
  closeModal();
  if (page === 'history') return renderHistory();
  if (page === 'workout' && id) return renderWorkoutDetail(id);
  if (page === 'exercises') return renderExercises();
  if (page === 'exercise' && id) return renderExerciseDetail(id);
  if (page === 'prefs') return renderSettings();
  return activeWorkout() ? renderActive() : renderHome();
}
// 頁面切換動畫：進入詳細頁＝由右推入、返回＝往右退出、切換分頁＝淡入淡出。
// 支援 View Transitions 的瀏覽器（iOS 18 起的 Safari）用它做整頁轉場；不支援就只讓內容區做簡單動畫。
const pageDepth = (h) => (/^#(workout|exercise)-/.test(h) ? 2 : 1);
let lastHash = location.hash;
function navigate() {
  const from = lastHash, to = location.hash;
  lastHash = to;
  const dir = pageDepth(to) > pageDepth(from) ? 'push' : pageDepth(to) < pageDepth(from) ? 'pop' : 'fade';
  if (reduceMotion()) return route();
  if (document.startViewTransition) {
    document.documentElement.dataset.nav = dir;
    const vt = document.startViewTransition(() => { route(); window.scrollTo(0, 0); });
    // 快速連點時前一個轉場會被略過，這是正常情況，不要當成錯誤
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { delete document.documentElement.dataset.nav; });
    return;
  }
  route();
  window.scrollTo(0, 0);
  app.classList.remove('in-push', 'in-pop', 'in-fade');
  void app.offsetWidth;
  app.classList.add(`in-${dir}`);
}
window.addEventListener('hashchange', navigate);

// ---------- 首頁 ----------
function workoutSummaryLine(w, prCount = 0) {
  const names = [...new Set(w.entries.filter((en) => en.sets.length).map((en) => exName(en.exerciseId)))];
  const loc = w.locationId ? `${ic('map-pin','pin')}${esc(locName(w.locationId))} · ` : '';
  return `${loc}${names.length} 個動作 · ${allSets(w).length} 組 · ${w.imported ? '備忘錄匯入' : fmtDur(workoutDuration(w))}${prCount ? ` · <span class="nw">${ic('trophy','gold')}${prCount}</span>` : ''}<br><span class="muted">${esc(names.join('、'))}</span>`;
}
function renderHome() {
  app.onclick = null; app.oninput = null; app.onchange = null;
  const recent = finishedWorkouts().slice(0, 5);
  const prN = prCountMap();
  app.innerHTML = `
    <h1>健身紀錄</h1>
    <button class="primary big" id="start">${ic('play','solid')}開始訓練</button>
    ${window.DEMO && !state.workouts.length ? '<button class="big" id="seed" style="margin-top:10px">載入範例資料（測試用）</button>' : ''}
    <h2>最近訓練</h2>
    <div class="card">${recent.length ? recent.map((w) => `
      <a class="list-item" href="#workout-${w.id}"><div><b>${fmtDate(w.startedAt)}</b><br>${workoutSummaryLine(w, prN[w.id])}</div>${ic('chevron-right','chev')}</a>`).join('')
      : '<p class="muted">還沒有紀錄，按上面的按鈕開始第一次訓練吧。</p>'}</div>`;
  const seed = $('#seed');
  if (seed) seed.onclick = async () => { await loadSampleData(); route(); };
  $('#start').onclick = () => pickLocation(undefined, async (locationId) => {
    await saveWorkout({ id: uid(), startedAt: Date.now(), endedAt: null, locationId, note: '', entries: [] });
    route();
  });
}

// ---------- 訓練中 ----------
// 和目標比較：比目標重顯示 ↑、比目標輕顯示 ↓
function vsPlan(p, s) {
  if (!p) return '';
  const diff = convert(s.weight, s.unit, 'kg') - convert(p.weight, p.unit, 'kg');
  if (Math.abs(diff) < 0.05) return '';
  return diff > 0 ? ' <span class="up">↑</span>' : ' <span class="down">↓</span>';
}
const planText = (p) => `${ic('target')}目標 ${p.sets} 組 × ${fmtNum(p.weight)} ${p.unit} × ${p.reps} 下`;
// 輸入框變動時，即時更新還沒做的組
function updatePending(entryId) {
  const d = state.drafts[entryId];
  const u = entryUnit(entryById(entryId));
  document.querySelectorAll(`[data-pw="${entryId}"]`).forEach((td) => { td.textContent = `${d.weight} ${u}`; });
  document.querySelectorAll(`[data-pr="${entryId}"]`).forEach((td) => { td.textContent = d.reps; });
}
function setsTable(entry, editable) {
  // 進行中的訓練才顯示還沒做的目標組
  const p = editable && activeWorkout()?.entries.includes(entry) ? entry.plan : null;
  const pending = p ? Math.max(0, p.sets - entry.sets.length) : 0;
  const imported = state.workouts.find((w) => w.entries.includes(entry))?.imported; // 匯入的沒有每組時間
  if (!entry.sets.length && !pending) return '';
  if (isCardio(entry.exerciseId)) {
    return `<table class="sets"><tr><th>#</th><th>內容</th><th>組間休息</th></tr>
      ${entry.sets.map((s, i) => `<tr class="${editable ? 'tap' : ''}" data-set="${s.id}" data-entry="${entry.id}"><td>${i + 1}</td>
        <td>${esc(fmtCardio(s))}${s.hard ? ' <span class="tag-hard">吃力</span>' : ''}${s.note ? ` <span class="set-note muted">${esc(s.note)}</span>` : ''}</td>
        <td>${s.restSec == null ? '—' : fmtDur(s.restSec)}</td></tr>`).join('')}</table>`;
  }
  // 還沒做的組跟著目前輸入框的數值走：第一組調整重量後，後面的組自動沿用
  const d = pending ? state.drafts[entry.id] : null;
  const pendRows = Array.from({ length: pending }, (_, k) => `<tr class="pending"><td>${entry.sets.length + k + 1}</td>
    <td data-pw="${entry.id}">${esc(d?.weight ?? '')} ${entryUnit(entry)}</td><td data-pr="${entry.id}">${esc(d?.reps ?? '')}</td><td colspan="2">${k === 0 ? `${ic('play','solid')}下一組` : '待完成'}</td></tr>`).join('');
  return `<table class="sets"><tr><th>#</th><th>重量</th><th>次數</th><th>組間休息</th><th>做組／時間</th></tr>
    ${entry.sets.map((s, i) => `<tr class="${editable ? 'tap' : ''}" data-set="${s.id}" data-entry="${entry.id}">
      <td>${i + 1}</td><td>${s.weight ? `${fmtNum(s.weight)} ${s.unit}` : '徒手'}${vsPlan(entry.plan, s)}</td><td>${s.reps}</td>
      <td>${s.restSec == null ? '—' : `${s.restApprox ? '<span class="muted" title="沒按開始，含做這組的時間">~</span>' : ''}${fmtDur(s.restSec)}`}</td>
      <td class="muted">${s.hard ? '<span class="tag-hard">吃力</span>' : ''}${s.note ? `<span class="set-note">${esc(s.note)}</span>` : ''}${imported ? '' : `${s.setSec != null ? `做 ${fmtDur(s.setSec)}` : ''}<span class="done-at">${fmtTime(s.completedAt)} 完成</span>`}</td></tr>`).join('')}
    ${pendRows}
  </table>`;
}
// 有氧輸入：時間必填，其他有就填（跑步機填斜度、速度；飛輪填阻力…）
function cardioInputs(entryId, d) {
  return `<div class="cardio-grid">${CARDIO_FIELDS.map(([k, label]) => `<div><div class="stepper-label">${label}${k === 'min' ? '' : '<span class="muted">（選填）</span>'}</div>
    <div class="stepper"><button data-step="${k}" data-dir="-1" data-entry="${entryId}">−</button>
    <input type="text" inputmode="decimal" data-field="${k}" data-entry="${entryId}" value="${esc(d[k] ?? '')}">
    <button data-step="${k}" data-dir="1" data-entry="${entryId}">+</button></div></div>`).join('')}</div>`;
}
function stepper(kind, entryId, value, unitLabel) {
  const mode = kind === 'weight' ? 'decimal' : 'numeric';
  return `<div><div class="stepper-label">${kind === 'weight' ? `重量（${unitLabel}）` : '次數'}</div>
    <div class="stepper"><button data-step="${kind}" data-dir="-1" data-entry="${entryId}">−</button>
    <input type="text" inputmode="${mode}" data-field="${kind}" data-entry="${entryId}" value="${esc(value)}">
    <button data-step="${kind}" data-dir="1" data-entry="${entryId}">+</button></div></div>`;
}
// ---------- 重量滾輪 ----------
const WHEEL_ITEM = 56; // 每格寬度（px），要和 CSS 的 .wheel span 一致
const WHEEL_MAX = { kg: 300, lb: 660 };
const stepNow = (u = state.unit) => state.step[u];
const snap = (v, u) => round1(Math.round(v / stepNow(u)) * stepNow(u));
// 每個動作可以有自己的重量單位（不同機器可能是 kg 或磅）；沒設定就用預設單位
const entryUnit = (en) => en?.unit || state.unit;
const entryById = (id) => activeWorkout()?.entries.find((en) => en.id === id);
function weightWheel(entryId, value, unit) {
  const step = stepNow(unit);
  const n = Math.round(WHEEL_MAX[unit] / step);
  let items = '';
  for (let i = 0; i <= n; i++) {
    const v = round1(i * step);
    items += `<span data-v="${v}" class="${Number.isInteger(v / (step * 4)) ? 'major' : ''}">${fmtNum(v)}</span>`;
  }
  return `<div class="wheel-head"><span class="stepper-label">重量 <span class="muted">· 左右滑動，點數字可直接輸入</span></span>
      <span class="unit-toggle">${['kg', 'lb'].map((u) => `<button class="chip ${u === unit ? 'on' : ''}" data-eunit="${u}" data-entry="${entryId}">${u}</button>`).join('')}</span></div>
    <input type="text" inputmode="decimal" class="wheel-value" data-field="weight" data-entry="${entryId}" value="${esc(value)}">
    <div class="wheel" data-wheel="${entryId}" data-unit="${unit}">${items}</div>`;
}
// 把滾輪捲到某個重量（不觸發改值）
function scrollWheelTo(entryId, value, smooth) {
  const el = $(`[data-wheel="${entryId}"]`);
  if (!el) return;
  const idx = Math.round((parseFloat(value) || 0) / stepNow(el.dataset.unit));
  // 程式捲動途中經過的格子不算使用者選的，捲到目標前都忽略
  el._lock = idx;
  clearTimeout(el._lockTimer);
  el._lockTimer = setTimeout(() => { el._lock = null; }, 1200);
  el.scrollTo({ left: idx * WHEEL_ITEM, behavior: smooth ? 'smooth' : 'auto' });
  markWheel(el, idx);
}
function markWheel(el, idx) {
  el.querySelector('span.on')?.classList.remove('on');
  el.children[idx]?.classList.add('on');
}
function bindWheels() {
  document.querySelectorAll('[data-wheel]').forEach((el) => {
    const entryId = el.dataset.wheel;
    scrollWheelTo(entryId, state.drafts[entryId].weight, false);
    let raf = 0;
    el.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const idx = Math.max(0, Math.min(el.children.length - 1, Math.round(el.scrollLeft / WHEEL_ITEM)));
        markWheel(el, idx);
        if (el._lock != null) { if (idx === el._lock) el._lock = null; return; }
        const u = el.dataset.unit;
        const v = round1(idx * stepNow(u));
        const d = state.drafts[entryId];
        // 手動輸入的非整格數值（例如 62.3），只要使用者沒有真的滑到別格就保留
        if (snap(parseFloat(d.weight) || 0, u) === v) return;
        d.weight = v;
        updatePending(entryId);
        $(`input[data-field="weight"][data-entry="${entryId}"]`).value = v;
      });
    }, { passive: true });
    // 電腦上用滑鼠拖曳也能滑動滾輪（手機用手指本來就可以）
    let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      drag = { x: e.clientX, left: el.scrollLeft, moved: false };
      el.style.scrollSnapType = 'none';
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) > 3) drag.moved = true;
      el.scrollLeft = drag.left - (e.clientX - drag.x);
    });
    const pick = (sp) => {
      state.drafts[entryId].weight = Number(sp.dataset.v);
      updatePending(entryId);
      $(`input[data-field="weight"][data-entry="${entryId}"]`).value = sp.dataset.v;
      scrollWheelTo(entryId, sp.dataset.v, true);
    };
    el.addEventListener('pointerup', (e) => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      el.style.scrollSnapType = '';
      el._suppressClick = true; // 滑鼠的點選在這裡處理，不走 click
      if (!moved) {
        const sp = document.elementFromPoint(e.clientX, e.clientY)?.closest('span[data-v]');
        if (sp && el.contains(sp)) return pick(sp);
      }
      const idx = Math.round(el.scrollLeft / WHEEL_ITEM);
      el.scrollTo({ left: idx * WHEEL_ITEM, behavior: 'smooth' });
    });
    el.addEventListener('click', (e) => {
      if (el._suppressClick) { el._suppressClick = false; return; }
      const sp = e.target.closest('span[data-v]');
      if (sp) pick(sp);
    });
  });
}

function renderActive() {
  const w = activeWorkout();
  const last = lastCompletedAt(w);
  app.innerHTML = `
    <div class="row between"><h1>訓練中 <span class="muted" data-since="${w.startedAt}">${fmtDur(workoutDuration(w))}</span></h1>
      <button class="end" id="finish">結束</button></div>
    <button class="chip" id="loc" style="margin:-6px 0 18px">${ic('map-pin')}${w.locationId ? esc(locName(w.locationId)) : '未指定地點'}${ic('chevron-right','chev')}</button>
    ${(() => {
      // 黏在頂端的計時列：主計時（這組／休息）＋ 總時間，往下滑時也看得到總時間
      const total = `<small>總時間 <span data-since="${w.startedAt}">${fmtDur(workoutDuration(w))}</span></small>`;
      if (w.pending) return `<div class="rest-banner working"><span class="rb-l">${esc(exName(entryById(w.pending.entryId)?.exerciseId))} 這組進行中${total}</span><b data-since="${w.pending.t}">${fmtDur((Date.now() - w.pending.t) / 1000)}</b></div>`;
      if (last) return `<div class="rest-banner"><span class="rb-l">休息中${total}</span><b data-since="${last}">${fmtDur((Date.now() - last) / 1000)}</b></div>`;
      return '';
    })()}
    ${w.entries.map((en) => {
      const d = draftFor(w, en);
      const prev = previousSets(en.exerciseId, w);
      const p = en.plan;
      const doneAll = p && en.sets.length >= p.sets;
      return `<div class="card" data-card="${en.id}">
        <div class="row between"><b>${esc(exName(en.exerciseId))}</b>
          ${en.sets.length ? entrySpanTag(w, en) : w.pending?.entryId === en.id ? entrySpanTag(w, en) : `<button class="ghost" data-remove-entry="${en.id}">移除</button>`}</div>
        ${p ? `<div class="plan-line tap" data-edit-plan="${en.id}" title="點一下修改目標">${planText(p)} · 已完成 ${Math.min(en.sets.length, p.sets)}/${p.sets}${doneAll ? ic('circle-check','ok') : ''}</div>` : ''}
        ${prevBlock(prev)}
        ${setsTable(en, true)}
        ${isCardio(en.exerciseId) ? cardioInputs(en.id, d) : `${weightWheel(en.id, d.weight, entryUnit(en))}
        <div class="inputs">${stepper('reps', en.id, d.reps)}</div>`}
        ${(() => {
          const n = en.sets.length + 1;
          const of = p && !doneAll ? `（共 ${p.sets} 組）` : '';
          if (isCardio(en.exerciseId)) {
            if (w.pending?.entryId === en.id) {
              return `<button class="primary big" data-complete="${en.id}">${ic('check')}完成，記錄這次有氧</button>
                <div class="row between sub"><span class="muted">已計時 <b data-since="${w.pending.t}">${fmtDur((Date.now() - w.pending.t) / 1000)}</b>（沒填時間會用這個）</span>
                <button class="ghost" data-cancel-start="1">取消開始</button></div>`;
            }
            return `<button class="go big" data-start="${en.id}">${ic('play', 'solid')}開始計時</button>
              <div class="row between sub"><span class="muted">做完再按完成；也可以直接填時間</span>
              <button class="ghost" data-complete="${en.id}">直接記錄</button></div>`;
          }
          if (w.pending?.entryId === en.id) {
            return `<button class="primary big" data-complete="${en.id}">${ic('check')}完成第 ${n} 組${of}</button>
              <div class="row between sub"><span class="muted">按下開始後已過 <b data-since="${w.pending.t}">${fmtDur((Date.now() - w.pending.t) / 1000)}</b></span>
              <button class="ghost" data-cancel-start="1">取消開始</button></div>`;
          }
          return `<button class="${doneAll ? '' : 'go'} big" data-start="${en.id}">${ic(doneAll ? 'plus' : 'play', doneAll ? '' : 'solid')}${doneAll ? '加做' : '開始'}第 ${n} 組${of}</button>
            <div class="row between sub"><span class="muted">開始做時按，休息才準</span>
            <button class="ghost" data-complete="${en.id}">直接記錄完成</button></div>`;
        })()}
      </div>`;
    }).join('')}
    <button class="big" id="add-ex">${ic('plus')}新增動作</button>`;

  // 選了動作就直接加入；單位沿用這個動作上次（同地點優先）用的單位。目標可之後在卡片上「設定目標」
  $('#add-ex').onclick = () => pickExercise(async (exId) => {
    const prev = previousSets(exId, w);
    w.entries.push({ id: uid(), exerciseId: exId, unit: prev?.sets[0]?.unit || state.unit, plan: null, sets: [] });
    await saveWorkout(w);
    renderActive();
    window.scrollTo(0, document.body.scrollHeight);
  });
  $('#finish').onclick = () => finishWorkout(w);
  $('#loc').onclick = () => pickLocation(w.locationId || null, async (locationId) => {
    w.locationId = locationId;
    // 換地點後，還沒開始做的動作改用新地點的「上次」重新帶入
    for (const en of w.entries) if (!en.sets.length) delete state.drafts[en.id];
    await saveWorkout(w); renderActive();
  });

  bindWheels();
  app.oninput = (e) => {
    const f = e.target.dataset.field;
    if (f) { state.drafts[e.target.dataset.entry][f] = e.target.value; updatePending(e.target.dataset.entry); }
  };
  // 直接輸入重量後，滾輪跟著移到最接近的格子
  app.onchange = (e) => {
    if (e.target.dataset.field === 'weight') scrollWheelTo(e.target.dataset.entry, e.target.value, true);
  };
  app.onclick = async (e) => {
    const step = e.target.closest('[data-step]');
    if (step) {
      const { entry, dir } = step.dataset;
      const kind = step.dataset.step;
      const d = state.drafts[entry];
      const inc = kind === 'weight' ? stepNow() : CARDIO_FIELDS.find(([k]) => k === kind)?.[2] ?? 1;
      const cur = parseFloat(d[kind]) || 0;
      d[kind] = Math.max(0, round1(cur + inc * Number(dir)));
      updatePending(entry);
      $(`input[data-field="${kind}"][data-entry="${entry}"]`).value = d[kind];
      return;
    }
    const eu = e.target.closest('[data-eunit]');
    if (eu) {
      const en = entryById(eu.dataset.entry);
      const from = entryUnit(en), to = eu.dataset.eunit;
      if (from === to) return;
      const d = state.drafts[en.id];
      if (d.weight !== '') d.weight = round1(convert(parseFloat(d.weight) || 0, from, to));
      en.unit = to;
      await saveWorkout(w);
      return renderActive();
    }
    const st = e.target.closest('[data-start]');
    if (st) {
      w.pending = { entryId: st.dataset.start, t: Date.now() };
      haptic(8);
      await saveWorkout(w);
      return renderActive();
    }
    if (e.target.closest('[data-cancel-start]')) {
      w.pending = null; await saveWorkout(w); return renderActive();
    }
    const done = e.target.closest('[data-complete]');
    if (done) return completeSet(w, done.dataset.complete);
    const ep = e.target.closest('[data-edit-plan]');
    if (ep) {
      const en = w.entries.find((x) => x.id === ep.dataset.editPlan);
      return setupPlan(w, en, en.exerciseId, async (plan, unit) => {
        en.plan = plan;
        if (unit && unit !== entryUnit(en)) { en.unit = unit; delete state.drafts[en.id]; }
        if (!en.sets.length) delete state.drafts[en.id]; // 還沒開始做，輸入框改用新目標
        await saveWorkout(w); renderActive();
      });
    }
    const rm = e.target.closest('[data-remove-entry]');
    if (rm) {
      w.entries = w.entries.filter((en) => en.id !== rm.dataset.removeEntry);
      await saveWorkout(w);
      return renderActive();
    }
    const row = e.target.closest('tr[data-set]');
    if (row) return editSet(w, row.dataset.entry, row.dataset.set, renderActive);
  };
}
async function completeSet(w, entryId) {
  const d = state.drafts[entryId];
  const entry0 = w.entries.find((en) => en.id === entryId);
  if (isCardio(entry0.exerciseId)) {
    const num = (v) => (String(v).trim() === '' ? null : parseFloat(String(v).replace(',', '.')));
    const startedAt = w.pending?.entryId === entryId ? w.pending.t : null;
    let min = num(d.min);
    // 有按「開始」又沒填時間 → 用實際經過的時間
    if (!(min > 0) && startedAt) min = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    if (!(min > 0)) return toast('請輸入時間（分鐘）');
    const set = { id: uid(), kind: 'cardio', weight: 0, reps: 0, unit: entryUnit(entry0), min: round1(min), startedAt, completedAt: Date.now() };
    for (const [k] of CARDIO_FIELDS.slice(1)) { const v = num(d[k]); if (v != null && v >= 0) set[k] = round1(v); }
    entry0.sets.push(set);
    w.pending = null; recomputeRests(w);
    d.min = set.min;
    await saveWorkout(w); renderActive(); haptic(15);
    document.querySelector(`tr[data-set="${set.id}"]`)?.classList.add('just');
    return toast('已記錄', 'check');
  }
  const weight = parseFloat(String(d.weight).replace(',', '.'));
  const reps = parseInt(d.reps, 10);
  if (!(weight >= 0) || !(reps > 0)) return toast('請輸入重量和次數（徒手動作重量填 0）');
  const now = Date.now();
  const entry = w.entries.find((en) => en.id === entryId);
  // 有按「開始這組」就用開始時間算休息；沒按就退回用完成時間（會包含做這組的時間，標成約略值）
  const startedAt = w.pending?.entryId === entryId ? w.pending.t : null;
  entry.sets.push({ id: uid(), weight: round1(weight), unit: entryUnit(entry), reps, startedAt, completedAt: now });
  w.pending = null;
  recomputeRests(w);
  d.weight = round1(weight); d.reps = reps;
  await saveWorkout(w);
  renderActive();
  haptic(15);
  const newId = entry.sets[entry.sets.length - 1].id;
  document.querySelector(`tr[data-set="${newId}"]`)?.classList.add('just');
  toast('已記錄', 'check');
}
function editSet(w, entryId, setId, rerender) {
  const entry = w.entries.find((en) => en.id === entryId);
  const s = entry.sets.find((x) => x.id === setId);
  if (s.kind === 'cardio') {
    return openModal(`<h2>編輯有氧</h2>
      <div class="cardio-grid">${CARDIO_FIELDS.map(([k, label]) => `<div><div class="stepper-label">${label}</div><input type="text" inputmode="decimal" id="ec-${k}" value="${esc(s[k] ?? '')}"></div>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="danger" id="edel">刪除</button><span class="grow"></span>
        <button id="ecancel">取消</button><button class="primary" id="esave">儲存</button></div>`, (m) => {
      $('#ecancel', m).onclick = closeModal;
      $('#esave', m).onclick = async () => {
        const vals = Object.fromEntries(CARDIO_FIELDS.map(([k]) => [k, $(`#ec-${k}`, m).value.trim()]));
        const min = parseFloat(vals.min);
        if (!(min > 0)) return toast('請輸入時間（分鐘）');
        for (const [k] of CARDIO_FIELDS) { if (vals[k] === '') delete s[k]; else { const v = parseFloat(vals[k].replace(',', '.')); if (v >= 0) s[k] = round1(v); } }
        await saveWorkout(w); closeModal(); rerender();
      };
      $('#edel', m).onclick = async () => {
        entry.sets = entry.sets.filter((x) => x.id !== setId);
        recomputeRests(w); delete state.drafts[entryId];
        await saveWorkout(w); closeModal(); rerender();
      };
    });
  }
  openModal(`<h2>編輯這組</h2>
    <div class="inputs">
      <div><div class="stepper-label">重量（${s.unit}）</div><input type="text" inputmode="decimal" id="ew" value="${s.weight}"></div>
      <div><div class="stepper-label">次數</div><input type="text" inputmode="numeric" id="er" value="${s.reps}"></div></div>
    <div class="row"><button class="danger" id="edel">刪除這組</button><span class="grow"></span>
      <button id="ecancel">取消</button><button class="primary" id="esave">儲存</button></div>`, (m) => {
    $('#ecancel', m).onclick = closeModal;
    $('#esave', m).onclick = async () => {
      const weight = parseFloat($('#ew', m).value.replace(',', '.'));
      const reps = parseInt($('#er', m).value, 10);
      if (!(weight >= 0) || !(reps > 0)) return toast('數值不正確');
      s.weight = round1(weight); s.reps = reps;
      await saveWorkout(w); closeModal(); rerender();
    };
    $('#edel', m).onclick = async () => {
      entry.sets = entry.sets.filter((x) => x.id !== setId);
      recomputeRests(w);
      delete state.drafts[entryId];
      await saveWorkout(w); closeModal(); rerender();
    };
  });
}
function pickExercise(onPick) {
  openModal(`<h2>選擇動作</h2>
    <input type="search" id="q" placeholder="搜尋或輸入新動作名稱" autocomplete="off">
    <div id="ex-list" style="margin-top:8px"></div>`, (m) => {
    const q = $('#q', m), list = $('#ex-list', m);
    const draw = () => {
      const term = q.value.trim();
      const items = exercisesByRecent().filter((e) => e.name.toLowerCase().includes(term.toLowerCase()));
      const exact = state.exercises.some((e) => e.name === term);
      list.innerHTML = (term && !exact ? `<button class="primary" style="width:100%;margin-bottom:8px" data-new="1">${ic('plus')}新增「${esc(term)}」</button>` : '')
        + (items.length ? items.map((e) => `<a class="list-item" href="javascript:void 0" data-id="${e.id}">${esc(e.name)}${ic('chevron-right','chev')}</a>`).join('')
          : (term ? '' : '<p class="muted">還沒有動作，在上面輸入名稱新增。</p>'));
    };
    q.oninput = draw;
    list.onclick = async (e) => {
      if (e.target.closest('[data-new]')) {
        const ex = { id: uid(), name: q.value.trim(), createdAt: Date.now() };
        await saveExercise(ex);
        closeModal(); return onPick(ex.id);
      }
      const a = e.target.closest('[data-id]');
      if (a) { e.preventDefault(); closeModal(); onPick(a.dataset.id); }
    };
    draw();
  });
}
// 地點依最近使用排序
function locationsByRecent() {
  const lastUsed = {};
  for (const w of state.workouts) if (w.locationId) lastUsed[w.locationId] = Math.max(lastUsed[w.locationId] || 0, w.startedAt);
  return [...state.locations].sort((a, b) => (lastUsed[b.id] || 0) - (lastUsed[a.id] || 0) || a.name.localeCompare(b.name, 'zh-Hant'));
}
// current：undefined = 開始新訓練；null 或 id = 修改既有訓練的地點
function pickLocation(current, onPick) {
  const isNew = current === undefined;
  openModal(`<h2>${isNew ? '在哪裡練？' : '修改地點'}</h2>
    <div id="loc-list"></div>
    <div class="row" style="margin-top:10px"><input type="text" id="newloc" placeholder="新增地點，例如：公司附近健身房" autocomplete="off">
      <button class="primary" id="addloc" style="flex:none;white-space:nowrap">新增</button></div>
    <button class="ghost" style="width:100%;margin-top:8px" data-loc="">${isNew ? '不指定地點，直接開始' : '不指定地點'}</button>`, (m) => {
    $('#loc-list', m).innerHTML = locationsByRecent().map((l) => `<a class="list-item" href="javascript:void 0" data-loc="${l.id}">
      <span>${ic('map-pin','pin')}${esc(l.name)}</span><span class="muted">${l.id === current ? `目前${ic('check')}` : ic('chevron-right','chev')}</span></a>`).join('')
      || '<p class="muted">還沒有地點，在下面輸入名稱新增。</p>';
    const add = async () => {
      const name = $('#newloc', m).value.trim();
      if (!name) return toast('請輸入地點名稱');
      let l = state.locations.find((x) => x.name === name);
      if (!l) { l = { id: uid(), name, createdAt: Date.now() }; await saveLocation(l); }
      closeModal(); onPick(l.id);
    };
    $('#addloc', m).onclick = add;
    $('#newloc', m).onkeydown = (e) => { if (e.key === 'Enter') add(); };
    m.addEventListener('click', (e) => {
      const a = e.target.closest('[data-loc]');
      if (!a) return;
      e.preventDefault(); closeModal(); onPick(a.dataset.loc || null);
    });
  });
}

// 設定動作目標：組數、重量、次數。entry 為 null 表示新增動作
function setupPlan(w, entry, exId, onDone) {
  const prev = previousSets(exId, w);
  // 單位預設：這個動作目前的單位 → 上次（同地點優先）用的單位 → 預設單位
  let unit = entry ? entryUnit(entry) : prev?.sets[0]?.unit || state.unit;
  const base = entry?.plan
    ? { sets: entry.plan.sets, weight: round1(convert(entry.plan.weight, entry.plan.unit, unit)), reps: entry.plan.reps }
    : prev
      ? { sets: prev.sets.length, weight: round1(convert(prev.sets[0].weight, prev.sets[0].unit, unit)), reps: prev.sets[0].reps }
      : { sets: 3, weight: '', reps: 10 };
  const v = { ...base };
  const field = (k, label, mode) => `<div><div class="stepper-label">${label}</div><div class="stepper">
    <button data-pstep="${k}" data-dir="-1">−</button><input type="text" inputmode="${mode}" id="p-${k}" value="${esc(v[k])}">
    <button data-pstep="${k}" data-dir="1">+</button></div></div>`;
  openModal(`<h2>${esc(exName(exId))}：設定目標</h2>
    ${prev ? prevBlock(prev) : '<p class="muted">第一次做這個動作</p>'}
    <div class="plan-grid">${field('sets', '組數', 'numeric')}
      <div><div class="row between"><span class="stepper-label">重量</span><span class="unit-toggle">${['kg', 'lb'].map((u) => `<button class="chip ${u === unit ? 'on' : ''}" data-punit="${u}">${u === 'kg' ? '公斤 kg' : '磅 lb'}</button>`).join('')}</span></div>
      ${field('weight', '', 'decimal').replace('<div><div class="stepper-label"></div>', '<div>')}</div>
      ${field('reps', '每組次數', 'numeric')}</div>
    <div class="row" style="margin-top:14px">${entry ? '' : '<button class="ghost" id="p-skip">不設目標</button>'}<span class="grow"></span>
      <button id="p-cancel">取消</button><button class="primary" id="p-ok">${entry ? '儲存' : '設定好了'}</button></div>`, (m) => {
    m.addEventListener('click', (e) => {
      const pu = e.target.closest('[data-punit]');
      if (pu && pu.dataset.punit !== unit) {
        const wv = parseFloat($('#p-weight', m).value);
        if (wv >= 0) $('#p-weight', m).value = round1(convert(wv, unit, pu.dataset.punit));
        unit = pu.dataset.punit;
        m.querySelectorAll('[data-punit]').forEach((b) => b.classList.toggle('on', b.dataset.punit === unit));
        return;
      }
      const b = e.target.closest('[data-pstep]');
      if (!b) return;
      const k = b.dataset.pstep;
      const inc = k === 'weight' ? stepNow(unit) : 1;
      const cur = parseFloat($(`#p-${k}`, m).value) || 0;
      $(`#p-${k}`, m).value = Math.max(k === 'weight' ? 0 : 1, round1(cur + inc * Number(b.dataset.dir)));
    });
    $('#p-cancel', m).onclick = closeModal;
    const skip = $('#p-skip', m);
    if (skip) skip.onclick = () => { closeModal(); onDone(null, unit); };
    $('#p-ok', m).onclick = () => {
      const sets = parseInt($('#p-sets', m).value, 10);
      const weight = parseFloat($('#p-weight', m).value.replace(',', '.'));
      const reps = parseInt($('#p-reps', m).value, 10);
      if (!(sets > 0) || !(weight >= 0) || !(reps > 0)) return toast('請填好組數、重量和次數（徒手重量填 0）');
      closeModal();
      onDone({ sets, weight: round1(weight), unit, reps }, unit);
    };
  });
}

async function finishWorkout(w) {
  const n = allSets(w).length;
  if (!n) {
    if (await confirmBox('這次還沒有記錄任何一組，要放棄這次訓練嗎？', '放棄', true)) {
      await DB.del('workouts', w.id);
      state.workouts = state.workouts.filter((x) => x.id !== w.id);
      route();
    }
    return;
  }
  if (!(await confirmBox('結束這次訓練？'))) return;
  w.endedAt = Date.now();
  await saveWorkout(w);
  state.drafts = {};
  const rests = allSets(w).map((s) => s.restSec).filter((r) => r != null);
  const avgRest = rests.length ? rests.reduce((a, b) => a + b, 0) / rests.length : null;
  openModal(`<h2>${ic('party-popper','gold')}訓練完成</h2>
    <div class="stats">
      <div class="stat"><span class="muted">總時間</span><b>${fmtDur(workoutDuration(w))}</b></div>
      <div class="stat"><span class="muted">總組數</span><b>${n}</b></div>
      <div class="stat"><span class="muted">總訓練量</span><b>${Math.round(volume(w, state.unit)).toLocaleString()} ${state.unit}</b></div>
      <div class="stat"><span class="muted">平均組間休息</span><b>${avgRest == null ? '—' : fmtDur(avgRest)}</b></div>
    </div>
    ${(() => {
      const mine = computePRs().filter((p) => p.w.id === w.id);
      return mine.length ? `<div class="card" style="margin:12px 0 0;background:var(--bg)"><b>${ic('trophy','gold')}破紀錄！</b>
        ${mine.map((p) => `<div style="margin-top:6px">${esc(exName(p.exerciseId))} <b>${fmtSet(p.set)}</b> <span class="muted">（前紀錄 ${fmtSet(p.prev)}）</span></div>`).join('')}</div>` : '';
    })()}
    ${state.cal.auto ? `<p class="muted" style="margin:14px 0 0;text-align:center">${ic('calendar-plus')}按「好」會同時加入行事曆</p>`
      : `<button class="big" style="margin-top:14px" id="cal">${calBtnLabel(w)}</button>`}
    <button class="primary big" style="margin-top:10px" id="ok">好</button>`, (m) => {
    const cb = $('#cal', m);
    if (cb) cb.onclick = () => { addToCalendar(w); cb.innerHTML = calBtnLabel(w); };
    $('#ok', m).onclick = () => { if (state.cal.auto) addToCalendar(w); closeModal(); location.hash = '#train'; route(); };
  });
}

// ---------- 行事曆 ----------
// 網頁 App 無法直接寫入 iOS 行事曆（沒有 EventKit 權限），所以走兩條路：
// 1. iPhone：呼叫使用者自己建立的「捷徑」，由捷徑的「加入新行程」寫入行事曆（Apple 官方 URL scheme）
// 2. 其他裝置：下載 .ics 檔，用系統行事曆開啟
const CAL_DEFAULT = { auto: false, mode: 'shortcut', name: '健身加入行事曆' };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const p2 = (n) => String(n).padStart(2, '0');
const localStamp = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
// 行事曆只放「地點 健身」＋時間（使用者指定，不放動作明細）
function calendarEvent(w) {
  return { title: w.locationId ? `${locName(w.locationId)} 健身` : '健身', start: localStamp(w.startedAt), end: localStamp(w.endedAt || Date.now()) };
}
function icsFor(w) {
  const ev = calendarEvent(w);
  const utc = (ts) => new Date(ts).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escI = (t) => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => `\\${c}`);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fitness-tracker//zh-Hant', 'BEGIN:VEVENT',
    `UID:${w.id}@fitness-tracker`, `DTSTAMP:${utc(Date.now())}`, `DTSTART:${utc(w.startedAt)}`, `DTEND:${utc(w.endedAt || Date.now())}`,
    `SUMMARY:${escI(ev.title)}`,
    'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
}
// 必須在使用者點擊的當下同步呼叫（iOS 只允許使用者手勢觸發開啟其他 App）
function addToCalendar(w) {
  const cal = state.cal;
  if (cal.mode === 'shortcut' && isIOS()) {
    const url = `shortcuts://run-shortcut?name=${encodeURIComponent(cal.name)}&input=text&text=${encodeURIComponent(JSON.stringify(calendarEvent(w)))}`;
    w.calAt = Date.now(); saveWorkout(w);
    if (window.DEMO) { console.log('[calendar]', url); return toast('測試版不會真的開啟捷徑'); }
    location.href = url;
    return;
  }
  if (window.DEMO) return toast('測試版無法下載檔案，正式版才能加入行事曆');
  const blob = new Blob([icsFor(w)], { type: 'text/calendar' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `workout-${localStamp(w.startedAt).slice(0, 10)}.ics`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  w.calAt = Date.now(); saveWorkout(w);
}
const calBtnLabel = (w) => (w.calAt ? `${ic('calendar-check')}已加入行事曆 · 再加一次` : `${ic('calendar-plus')}加入行事曆`);

// ---------- 部位 ----------
const MUSCLES = ['胸', '背', '腿', '肩', '手臂', '核心', '有氧', '其他'];
// 依動作名稱自動判斷部位（使用者可以在動作頁改）；順序有意義：先比對較明確的關鍵字
const MUSCLE_GUESS = [
  ['有氧', ['跑步', '飛輪', '划船機', '橢圓', '腳踏車', '單車', '登山機', '爬樓梯', '樓梯機', '有氧', '快走', '慢跑', '跳繩', '游泳']],
  ['腿', ['深蹲', '腿推', '腿屈', '腿伸', '弓箭步', '分腿', '臀', '小腿', '腿']],
  ['背', ['硬舉', '划船', '引體', '下拉', '背', '聳肩']],
  ['胸', ['臥推', '胸', '飛鳥', '夾胸', '伏地挺身', '撐體']],
  ['肩', ['肩推', '推舉', '側平舉', '前平舉', '後三角', '肩', '面拉']],
  ['手臂', ['彎舉', '二頭', '三頭', '臂', '屈伸', '錘式']],
  ['核心', ['捲腹', '棒式', '腹', '核心', '舉腿', '俄羅斯轉體']],
];
function guessMuscle(name) {
  for (const [m, keys] of MUSCLE_GUESS) if (keys.some((k) => name.includes(k))) return m;
  return '其他';
}
const muscleOf = (ex) => (ex ? ex.muscle || guessMuscle(ex.name) : '其他');
// 部位選「有氧」的動作改用時間／斜度／速度記錄
const isCardio = (exId) => muscleOf(state.exercises.find((e) => e.id === exId)) === '有氧';
function muscleCard(ws) {
  if (hist.ex) return ''; // 已篩選單一動作時，部位分布沒有意義
  const [a, b] = periodRange(hist.period);
  const count = Object.fromEntries(MUSCLES.map((m) => [m, 0]));
  for (const w of ws) if (w.startedAt >= a && w.startedAt < b) {
    for (const en of w.entries) count[muscleOf(state.exercises.find((e) => e.id === en.exerciseId))] += en.sets.length;
  }
  const total = Object.values(count).reduce((x, y) => x + y, 0);
  const max = Math.max(1, ...Object.values(count));
  const label = hist.period === 'week' ? '本週' : '本月';
  return `<div class="card"><div class="row between"><b>${label}部位分布</b><span class="muted">共 ${total} 組</span></div>
    ${total ? `<div class="bars">${MUSCLES.filter((m) => m !== '其他' || count[m]).map((m) => `<div class="bar-row">
      <span class="bl">${m}</span><span class="bt"><i style="width:${(count[m] / max) * 100}%"></i></span><span class="bv">${count[m]} 組</span></div>`).join('')}</div>
      <p class="muted" style="margin:8px 0 0;font-size:13px">每個動作算一個主要部位，可在「動作」頁修改</p>`
      : `<p class="muted">${label}還沒有訓練。</p>`}</div>`;
}

// ---------- 個人紀錄（PR） ----------
// 依時間順序走過所有已完成的訓練，同一動作「在同一地點」比以前更重（或同重量做更多下）就算破紀錄。
// 每個動作在每個地點的第一次只當作基準，不算 PR。
function computePRs() {
  const best = {}; // key: 動作|地點 → { kg, reps }
  const prs = [];
  const ws = state.workouts.filter((w) => w.endedAt).sort((a, b) => a.startedAt - b.startedAt);
  for (const w of ws) {
    for (const en of w.entries) {
      if (!en.sets.length || en.sets[0].kind === 'cardio') continue; // 有氧不算重量紀錄
      const top = en.sets.reduce((a, b) => {
        const ka = convert(a.weight, a.unit, 'kg'), kb = convert(b.weight, b.unit, 'kg');
        return kb > ka + 1e-9 || (Math.abs(kb - ka) < 1e-9 && b.reps > a.reps) ? b : a;
      });
      const kg = convert(top.weight, top.unit, 'kg');
      const key = `${en.exerciseId}|${w.locationId || ''}`;
      const old = best[key];
      if (!old) { best[key] = { kg, reps: top.reps, set: top }; continue; }
      if (kg > old.kg + 1e-9 || (Math.abs(kg - old.kg) < 1e-9 && top.reps > old.reps)) {
        prs.push({ w, exerciseId: en.exerciseId, locationId: w.locationId || '', set: top, prev: old.set });
        best[key] = { kg, reps: top.reps, set: top };
      }
    }
  }
  return prs.reverse(); // 新的在前
}
function prCountMap() {
  const m = {};
  for (const p of computePRs()) m[p.w.id] = (m[p.w.id] || 0) + 1;
  return m;
}
function prCard(prs) {
  if (!prs.length) return '';
  const shown = hist.prAll ? prs : prs.slice(0, 5);
  return `<div class="card"><div class="row between"><b>${ic('trophy','gold')}個人紀錄</b><span class="muted">${prs.length} 次破紀錄</span></div>
    <p class="muted" style="margin:4px 0 6px;font-size:13px">同一地點、同一動作比以前更重（或同重量做更多下）</p>
    ${shown.map((p) => `<a class="list-item pr" href="#workout-${p.w.id}"><div>
      <b>${esc(exName(p.exerciseId))} ${fmtSet(p.set)}</b>
      <br><span class="muted">${fmtDate(p.w.startedAt)}${p.locationId ? ` · ${ic('map-pin','pin')}${esc(locName(p.locationId))}` : ''} · 前紀錄 ${fmtSet(p.prev)}</span></div>${ic('chevron-right','chev')}</a>`).join('')}
    ${prs.length > 5 ? `<button class="ghost" id="pr-more" style="width:100%">${hist.prAll ? '收合' : `看全部 ${prs.length} 筆`}</button>` : ''}</div>`;
}

// ---------- 歷史 ----------
// 歷史頁的畫面狀態（只存在記憶體）
const hist = { period: 'week', month: null, day: null, loc: '', ex: '', range: 'month', prAll: false };
// 地點顏色：依地點建立順序固定配色（顏色跟著地點走，不會因篩選改變）
const LOC_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'];
function locColor(id) {
  if (!id) return '#9ca3af';
  const i = [...state.locations].sort((a, b) => a.createdAt - b.createdAt).findIndex((l) => l.id === id);
  return i < 0 ? '#9ca3af' : LOC_COLORS[i % LOC_COLORS.length];
}
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// 週一為一週的開始
function periodRange(period, offset = 0) {
  const now = new Date();
  if (period === 'week') {
    const s = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + offset * 7);
    return [s.getTime(), new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7).getTime()];
  }
  const s = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return [s.getTime(), new Date(s.getFullYear(), s.getMonth() + 1, 1).getTime()];
}
function periodStats(ws) {
  // 有篩選動作時，組數、訓練量、休息只算那個動作的組
  const setsOf = (w) => (hist.ex ? w.entries.filter((en) => en.exerciseId === hist.ex).flatMap((en) => en.sets) : allSets(w));
  const rests = ws.flatMap((w) => setsOf(w).map((s) => s.restSec)).filter((r) => r != null);
  return {
    count: ws.length,
    sets: ws.reduce((n, w) => n + setsOf(w).length, 0),
    volume: Math.round(ws.reduce((n, w) => n + setsOf(w).reduce((v, s) => v + convert(s.weight, s.unit, state.unit) * s.reps, 0), 0)),
    dur: (() => { const ds = ws.map(workoutDuration).filter((d) => d != null); return ds.length ? ds.reduce((n, d) => n + d, 0) / ds.length : null; })(),
    rest: rests.length ? rests.reduce((a, b) => a + b, 0) / rests.length : null,
  };
}
// good: 'up' 表示增加是好事（綠↑）；null 表示中性（灰色）
function delta(cur, prev, fmt, good) {
  const vs = `比上${hist.period === 'week' ? '週' : '月'}`;
  if (cur == null || prev == null) return `<span class="dl">${vs}：無資料</span>`;
  const d = cur - prev;
  if (Math.abs(d) < 0.5) return `<span class="dl">${vs}：持平</span>`;
  const cls = good === 'up' ? (d > 0 ? 'up' : 'down') : '';
  return `<span class="dl ${cls}">${vs} ${d > 0 ? '↑' : '↓'} ${fmt(Math.abs(d))}</span>`;
}
function summaryCard(ws) {
  const label = hist.period === 'week' ? '週' : '月';
  const [a, b] = periodRange(hist.period), [pa, pb] = periodRange(hist.period, -1);
  const cur = periodStats(ws.filter((w) => w.startedAt >= a && w.startedAt < b));
  const prev = periodStats(ws.filter((w) => w.startedAt >= pa && w.startedAt < pb));
  const n = (v) => Math.round(v).toLocaleString();
  const stat = (name, val, d) => `<div class="stat"><span class="muted">${name}</span><b>${val}</b>${d}</div>`;
  return `<div class="card">
    <div class="row between"><b>本${label}摘要</b>
      <span class="row"><button class="chip ${hist.period === 'week' ? 'on' : ''}" data-period="week">本週</button>
      <button class="chip ${hist.period === 'month' ? 'on' : ''}" data-period="month">本月</button></span></div>
    <p class="muted" style="margin:4px 0 10px;font-size:13px">和上${label}「整${label}」相比，所以${label}初數字偏低是正常的</p>
    <div class="stats">
      ${stat('訓練次數', cur.count, delta(cur.count, prev.count, n, 'up'))}
      ${stat('總組數', cur.sets, delta(cur.sets, prev.sets, n, 'up'))}
      ${stat(`總訓練量（${state.unit}）`, n(cur.volume), delta(cur.volume, prev.volume, n, 'up'))}
      ${stat('平均訓練時間', cur.dur == null ? '—' : fmtDur(cur.dur), delta(cur.dur, prev.dur, fmtDur, null))}
      ${stat('平均組間休息', cur.rest == null ? '—' : fmtDur(cur.rest), delta(cur.rest, prev.rest, fmtDur, null))}
    </div></div>`;
}
function calendarCard(ws) {
  const m = hist.month;
  const y = m.getFullYear(), mo = m.getMonth();
  const first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const byDay = {};
  for (const w of ws) (byDay[dayKey(w.startedAt)] ||= []).push(w);
  const today = dayKey(Date.now());
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const k = `${y}-${mo + 1}-${d}`, list = byDay[k] || [];
    const dots = list.slice(0, 3).map((w) => `<i style="background:${locColor(w.locationId)}"></i>`).join('');
    cells += `<button class="day ${list.length ? 'has' : ''} ${k === today ? 'today' : ''} ${hist.day === k ? 'sel' : ''}" data-day="${k}" ${list.length ? '' : 'disabled'}
      aria-label="${mo + 1}月${d}日${list.length ? `，${list.length} 次訓練` : ''}"><span>${d}</span><span class="dots">${dots}</span></button>`;
  }
  const usedLocs = [...new Set(ws.filter((w) => w.startedAt >= first.getTime() && w.startedAt < new Date(y, mo + 1, 1).getTime()).map((w) => w.locationId || ''))];
  const legend = usedLocs.map((id) => `<span class="lg"><i style="background:${locColor(id)}"></i>${esc(id ? locName(id) : '未指定地點')}</span>`).join('');
  const monthCount = Object.keys(byDay).filter((k) => k.startsWith(`${y}-${mo + 1}-`)).length;
  return `<div class="card">
    <div class="row between"><button class="ghost" data-mon="-1" aria-label="上個月">${ic('chevron-left')}</button>
      <b>${y} 年 ${mo + 1} 月 <span class="muted">· 練了 ${monthCount} 天</span></b>
      <button class="ghost" data-mon="1" aria-label="下個月">${ic('chevron-right')}</button></div>
    <div class="cal">${['一', '二', '三', '四', '五', '六', '日'].map((d) => `<span class="wd">${d}</span>`).join('')}${cells}</div>
    ${legend ? `<div class="legend">${legend}</div>` : ''}</div>`;
}
function renderHistory() {
  app.onclick = null; app.oninput = null; app.onchange = null;
  if (!hist.month) { const n = new Date(); hist.month = new Date(n.getFullYear(), n.getMonth(), 1); }
  const all = finishedWorkouts();
  const prN = prCountMap();
  // 篩選：地點（'none' = 未指定地點）、動作
  const ws = all.filter((w) => (!hist.loc || (hist.loc === 'none' ? !w.locationId : w.locationId === hist.loc))
    && (!hist.ex || w.entries.some((en) => en.exerciseId === hist.ex && en.sets.length)));
  const y = hist.month.getFullYear(), mo = hist.month.getMonth();
  const list = hist.day
    ? ws.filter((w) => dayKey(w.startedAt) === hist.day)
    : hist.range === 'all' ? ws
      : ws.filter((w) => w.startedAt >= hist.month.getTime() && w.startedAt < new Date(y, mo + 1, 1).getTime());
  const [, dm, dd] = (hist.day || '').split('-');
  const usedLoc = new Set(all.map((w) => w.locationId || 'none'));
  const usedEx = new Set(all.flatMap((w) => w.entries.filter((en) => en.sets.length).map((en) => en.exerciseId)));
  const filtered = hist.loc || hist.ex;
  app.innerHTML = `<h1>歷史紀錄</h1>
    ${all.length ? `<div class="card filters">
      <div class="loc-tabs" style="margin-top:0">
        <button class="chip ${hist.loc ? '' : 'on'}" data-floc="">全部地點</button>
        ${[...state.locations].filter((l) => usedLoc.has(l.id)).map((l) => `<button class="chip ${hist.loc === l.id ? 'on' : ''}" data-floc="${l.id}"><i class="sw" style="background:${locColor(l.id)}"></i>${esc(l.name)}</button>`).join('')}
        ${usedLoc.has('none') ? `<button class="chip ${hist.loc === 'none' ? 'on' : ''}" data-floc="none">未指定地點</button>` : ''}
      </div>
      <div class="row" style="margin-top:10px"><select id="fex" aria-label="依動作篩選">
        <option value="">全部動作</option>
        ${[...state.exercises].filter((e) => usedEx.has(e.id)).sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant')).map((e) => `<option value="${e.id}" ${hist.ex === e.id ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
      </select>${filtered ? '<button class="ghost" id="fclear">清除篩選</button>' : ''}</div>
      ${filtered ? '<p class="muted" style="margin:8px 0 0;font-size:13px">摘要、月曆和清單都只計算符合篩選的訓練；選了動作時，組數、訓練量和休息只算該動作</p>' : ''}
    </div>` : ''}
    ${summaryCard(ws)}
    ${muscleCard(ws)}
    ${calendarCard(ws)}
    ${prCard(computePRs().filter((p) => (!hist.loc || (hist.loc === 'none' ? !p.locationId : p.locationId === hist.loc)) && (!hist.ex || p.exerciseId === hist.ex)))}
    <div class="row between"><h2>${hist.day ? `${dm}/${dd} 的訓練` : hist.range === 'all' ? '全部訓練' : `${mo + 1} 月的訓練`}（${list.length}）</h2>
      ${hist.day ? '<button class="ghost" id="all-month">看整個月</button>'
        : `<button class="ghost" id="range">${hist.range === 'all' ? '只看這個月' : '看全部時間'}</button>`}</div>
    <div class="card">${list.length ? list.map((w) => `<a class="list-item" href="#workout-${w.id}">
      <div><b>${fmtDate(w.startedAt)}</b> <span class="muted">${fmtTime(w.startedAt)}</span><br>${workoutSummaryLine(w, prN[w.id])}</div>${ic('chevron-right','chev')}</a>`).join('')
      : `<p class="muted">${ws.length ? '這段時間沒有訓練紀錄。' : '還沒有完成的訓練。'}</p>`}</div>`;
  app.onclick = (e) => {
    const p = e.target.closest('[data-period]');
    if (p) { hist.period = p.dataset.period; return renderHistory(); }
    const mb = e.target.closest('[data-mon]');
    if (mb) { hist.month = new Date(y, mo + Number(mb.dataset.mon), 1); hist.day = null; return renderHistory(); }
    const d = e.target.closest('[data-day]');
    if (d) { hist.day = hist.day === d.dataset.day ? null : d.dataset.day; return renderHistory(); }
    if (e.target.closest('#all-month')) { hist.day = null; return renderHistory(); }
    if (e.target.closest('#pr-more')) { hist.prAll = !hist.prAll; return renderHistory(); }
    if (e.target.closest('#range')) { hist.range = hist.range === 'all' ? 'month' : 'all'; return renderHistory(); }
    const fl = e.target.closest('[data-floc]');
    if (fl) { hist.loc = fl.dataset.floc; hist.day = null; return renderHistory(); }
    if (e.target.closest('#fclear')) { hist.loc = ''; hist.ex = ''; hist.day = null; return renderHistory(); }
  };
  app.onchange = (e) => {
    if (e.target.id === 'fex') { hist.ex = e.target.value; hist.day = null; renderHistory(); }
  };
}
function renderWorkoutDetail(id) {
  const w = state.workouts.find((x) => x.id === id);
  if (!w) { app.innerHTML = '<p>找不到這筆紀錄。</p><a href="#history">回歷史紀錄</a>'; return; }
  app.innerHTML = `<a class="back" href="#history">${ic('chevron-left')}歷史紀錄</a>
    <h1>${fmtDate(w.startedAt)}</h1>
    <button class="chip" id="loc">${ic('map-pin')}${w.locationId ? esc(locName(w.locationId)) : '未指定地點'}${ic('chevron-right','chev')}</button>
    <p class="muted">${w.imported ? `${fmtTime(w.startedAt)} · 從備忘錄匯入` : `${fmtTime(w.startedAt)}–${w.endedAt ? fmtTime(w.endedAt) : '進行中'} · ${fmtDur(workoutDuration(w))}`} · ${allSets(w).length} 組 · 總訓練量 ${Math.round(volume(w, state.unit)).toLocaleString()} ${state.unit}</p>
    ${w.entries.filter((en) => en.sets.length).map((en) => `<div class="card"><div class="row between"><a href="#exercise-${en.exerciseId}"><b>${esc(exName(en.exerciseId))}</b></a>${entrySpanTag(w, en)}</div>
      ${en.plan ? `<div class="plan-line">${planText(en.plan)} · 實際 ${en.sets.length} 組</div>` : ''}${setsTable(en, true)}</div>`).join('')}
    ${w.endedAt ? `<button class="primary big" id="again" style="margin-bottom:12px">${ic('rotate-ccw')}再練一次（同樣動作與目標）</button>` : ''}
    ${w.endedAt ? `<button class="big" id="cal" style="margin-bottom:12px">${calBtnLabel(w)}</button>` : ''}
    <p class="muted">點任一組可以修改或刪除。</p>
    <button class="danger" id="del">刪除這次訓練</button>`;
  app.oninput = null; app.onchange = null;
  app.onclick = (e) => {
    const row = e.target.closest('tr[data-set]');
    if (row) editSet(w, row.dataset.entry, row.dataset.set, () => renderWorkoutDetail(id));
  };
  $('#loc').onclick = () => pickLocation(w.locationId || null, async (locationId) => {
    w.locationId = locationId; await saveWorkout(w); renderWorkoutDetail(id);
  });
  const again = $('#again');
  if (again) again.onclick = () => repeatWorkout(w);
  const cb = $('#cal');
  if (cb) cb.onclick = () => { addToCalendar(w); cb.innerHTML = calBtnLabel(w); };
  $('#del').onclick = async () => {
    if (!(await confirmBox('確定要刪除這次訓練？刪除後無法復原。', '刪除', true))) return;
    await DB.del('workouts', id);
    state.workouts = state.workouts.filter((x) => x.id !== id);
    location.hash = '#history';
  };
}

// 以某次訓練為範本開新訓練：同地點、同動作，目標＝當次實際做的（組數、最重一組的重量與次數）
async function repeatWorkout(src) {
  if (activeWorkout()) return toast('目前有進行中的訓練，請先結束它');
  const items = src.entries.filter((en) => en.sets.length).map((en) => {
    if (en.sets[0].kind === 'cardio') return { exerciseId: en.exerciseId, plan: null, cardio: fmtCardio(en.sets.at(-1)) };
    const top = en.sets.reduce((a, b) => (convert(b.weight, b.unit, 'kg') > convert(a.weight, a.unit, 'kg') ? b : a));
    const plan = en.plan || { sets: en.sets.length, weight: top.weight, unit: top.unit, reps: top.reps };
    return { exerciseId: en.exerciseId, plan };
  });
  const ok = await confirmBox(`用這次的內容開始新訓練？\n${items.map((it) => `${exName(it.exerciseId)}：${it.cardio || `${it.plan.sets} 組 × ${fmtNum(it.plan.weight)} ${it.plan.unit} × ${it.plan.reps} 下`}`).join('\n')}`, '開始訓練');
  if (!ok) return;
  await saveWorkout({ id: uid(), startedAt: Date.now(), endedAt: null, locationId: src.locationId || null, note: '',
    entries: items.map((it) => ({ id: uid(), exerciseId: it.exerciseId, plan: it.plan ? { ...it.plan } : null, sets: [] })) });
  state.drafts = {};
  location.hash = '#train';
}

// ---------- 動作 ----------
function renderExercises() {
  app.onclick = null; app.oninput = null; app.onchange = null;
  const counts = {};
  for (const w of state.workouts) for (const en of w.entries) if (en.sets.length) counts[en.exerciseId] = (counts[en.exerciseId] || 0) + 1;
  const list = [...state.exercises].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant'));
  const groups = MUSCLES.map((m) => [m, list.filter((e) => muscleOf(e) === m)]).filter(([, l]) => l.length);
  app.innerHTML = `<h1>動作</h1>
    ${list.length ? groups.map(([m, l]) => `<h2>${m}</h2><div class="card">${l.map((e) => `<a class="list-item" href="#exercise-${e.id}">
      <span>${esc(e.name)}</span><span class="muted">${counts[e.id] || 0} 次訓練${ic('chevron-right','chev')}</span></a>`).join('')}</div>`).join('')
      : '<div class="card"><p class="muted">開始訓練時新增的動作會出現在這裡。</p></div>'}`;
}
function renderExerciseDetail(id) {
  const ex = state.exercises.find((e) => e.id === id);
  if (!ex) { app.innerHTML = '<p>找不到這個動作。</p><a href="#exercises">回動作列表</a>'; return; }
  app.onclick = null; app.oninput = null; app.onchange = null;
  const sessions = state.workouts
    .map((w) => ({ w, sets: w.entries.filter((en) => en.exerciseId === id).flatMap((en) => en.sets) }))
    .filter((x) => x.sets.length)
    .sort((a, b) => b.w.startedAt - a.w.startedAt);
  // 依地點分組（未指定地點自成一組），最近練過的地點排第一
  const cardio = isCardio(id);
  const totalMin = (sets) => sets.reduce((n, x) => n + (x.min || 0), 0);
  const heavier = cardio ? (a, b) => ((b.min || 0) > (a.min || 0) ? b : a) : (a, b) => {
    const ka = convert(a.weight, a.unit, 'kg'), kb = convert(b.weight, b.unit, 'kg');
    return kb > ka || (kb === ka && b.reps > a.reps) ? b : a;
  };
  const groups = [];
  for (const x of sessions) {
    const key = x.w.locationId || '';
    let g = groups.find((y) => y.key === key);
    if (!g) groups.push(g = { key, name: key ? locName(key) : '未指定地點', sessions: [] });
    g.sessions.push(x);
  }
  for (const g of groups) g.best = g.sessions.flatMap((x) => x.sets).reduce(heavier);
  const slide = (g, i) => `<div class="slide" data-slide="${i}">
      <div class="row between"><b>${ic('map-pin','pin')}${esc(g.name)}</b><span class="muted">${g.sessions.length} 次</span></div>
      <div class="muted" style="margin-top:4px">${cardio ? '最長一次' : '最重紀錄'} <b class="best">${fmtSet(g.best)}</b>（${fmtDate(g.best.completedAt)}）</div>
      <div class="fig" id="trend-${i}"><svg></svg><div class="tip" hidden></div></div>
      ${g.sessions.length < 2 ? '<p class="muted">在這裡再多練幾次，就會看到趨勢線。</p>' : ''}
    </div>`;
  app.innerHTML = `<a class="back" href="#exercises">${ic('chevron-left')}動作</a>
    <div class="row between"><h1>${esc(ex.name)}</h1><button class="ghost" id="rename">改名</button></div>
    <div class="muscle-pick"><span class="muted">部位</span>${MUSCLES.map((m) => `<button class="chip ${muscleOf(ex) === m ? 'on' : ''}" data-muscle="${m}">${m}</button>`).join('')}
      ${ex.muscle ? '' : '<span class="muted" style="font-size:13px">（依名稱自動判斷，點選可修改）</span>'}</div>
    ${groups.length ? `<div class="card"><b>${cardio ? '時間趨勢' : '重量趨勢'}</b><span class="muted">${cardio ? '（每次訓練的總分鐘數）' : `（每次訓練最重的一組，${state.unit}）`}</span>
      ${groups.length > 1 ? `<div class="loc-tabs" id="loc-tabs">${groups.map((g, i) => `<button class="chip ${i ? '' : 'on'}" data-go="${i}">${esc(g.name)}</button>`).join('')}</div>
        <p class="muted" style="margin:4px 0 0;font-size:13px">左右滑動切換地點</p>` : ''}
      <div class="carousel" id="carousel">${groups.map(slide).join('')}</div></div>` : ''}
    <div class="card">${sessions.length ? sessions.map(({ w, sets }) => `<a class="list-item" href="#workout-${w.id}">
      <div><b>${fmtDate(w.startedAt)}</b>${w.locationId ? ` <span class="muted">${ic('map-pin','pin')}${esc(locName(w.locationId))}</span>` : ''}<br><span class="muted">${sets.map(fmtSet).join('、')}</span></div>${ic('chevron-right','chev')}</a>`).join('')
      : '<p class="muted">還沒有這個動作的紀錄。</p>'}</div>
    ${sessions.length ? '' : '<button class="danger" id="del">刪除這個動作</button>'}`;
  app.onclick = async (e) => {
    const mb = e.target.closest('[data-muscle]');
    if (mb) { ex.muscle = mb.dataset.muscle; await saveExercise(ex); renderExerciseDetail(id); }
  };
  groups.forEach((g, i) => {
    // 每次訓練取最重的一組，換算成目前單位
    const pts = g.sessions.map(({ w, sets }) => {
      if (cardio) { const v = totalMin(sets); return { t: w.startedAt, v, set: sets[0], label: `${fmtNum(v)} 分鐘` }; }
      const top = sets.reduce(heavier);
      return { t: w.startedAt, v: round1(convert(top.weight, top.unit, state.unit)), set: top };
    }).reverse();
    drawTrend($(`#trend-${i}`), pts);
  });
  const car = $('#carousel'), tabs = $('#loc-tabs');
  if (car && tabs) {
    tabs.onclick = (e) => {
      const b = e.target.closest('[data-go]');
      if (b) car.scrollTo({ left: Number(b.dataset.go) * car.clientWidth, behavior: 'smooth' });
    };
    car.addEventListener('scroll', () => {
      const i = Math.round(car.scrollLeft / car.clientWidth);
      tabs.querySelectorAll('[data-go]').forEach((b) => b.classList.toggle('on', Number(b.dataset.go) === i));
    }, { passive: true });
  }
  $('#rename').onclick = () => openModal(`<h2>改名</h2><input type="text" id="nn" value="${esc(ex.name)}">
    <div class="row" style="margin-top:10px"><button class="grow" id="c">取消</button><button class="grow primary" id="s">儲存</button></div>`, (m) => {
    $('#c', m).onclick = closeModal;
    $('#s', m).onclick = async () => {
      const name = $('#nn', m).value.trim();
      if (!name) return;
      ex.name = name; await saveExercise(ex); closeModal(); renderExerciseDetail(id);
    };
  });
  const del = $('#del');
  if (del) del.onclick = async () => {
    if (!(await confirmBox(`刪除「${ex.name}」？`, '刪除', true))) return;
    await DB.del('exercises', id);
    state.exercises = state.exercises.filter((e) => e.id !== id);
    // 也從進行中的訓練移除尚未記錄的這個動作
    const w = activeWorkout();
    if (w && w.entries.some((en) => en.exerciseId === id)) {
      w.entries = w.entries.filter((en) => en.exerciseId !== id || en.sets.length);
      await saveWorkout(w);
    }
    location.hash = '#exercises';
  };
}

// ---------- 重量趨勢圖 ----------
function niceStep(range) {
  for (const s of [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100]) if (range / s <= 4) return s;
  return 200;
}
function drawTrend(fig, pts) {
  const svg = fig.querySelector('svg'), tip = fig.querySelector('.tip');
  const shortDate = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight;
    if (!W) return;
    const m = { l: 40, r: 16, t: 22, b: 26 };
    let lo = Math.min(...pts.map((p) => p.v)), hi = Math.max(...pts.map((p) => p.v));
    if (hi - lo < 1) { lo -= 2.5; hi += 2.5; }
    const step = niceStep(hi - lo);
    lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.ceil(hi / step) * step;
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
    const x = (t) => (t1 === t0 ? (m.l + W - m.r) / 2 : m.l + ((t - t0) / (t1 - t0)) * (W - m.l - m.r));
    const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
    let g = '';
    for (let v = lo; v <= hi + 1e-9; v += step) {
      g += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/>
        <text class="ax" x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${fmtNum(round1(v))}</text>`;
    }
    g += `<text class="ax" x="${x(t0)}" y="${H - 6}" text-anchor="${t1 === t0 ? 'middle' : 'start'}">${shortDate(t0)}</text>`;
    if (t1 !== t0) g += `<text class="ax" x="${x(t1)}" y="${H - 6}" text-anchor="end">${shortDate(t1)}</text>`;
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
    g += `<path class="line" d="${path}"/>`;
    g += pts.map((p, i) => `<circle class="dot" data-i="${i}" cx="${x(p.t)}" cy="${y(p.v)}" r="4.5"/>`).join('');
    const last = pts[pts.length - 1];
    // 最後一點標數值：點太靠上就放到點下方，避免被切掉
    const ly = y(last.v) - 12 < 12 ? y(last.v) + 22 : y(last.v) - 12;
    g += `<text class="lbl" x="${t1 === t0 ? x(last.t) : x(last.t) - 8}" y="${ly}" text-anchor="${t1 === t0 ? 'middle' : 'end'}">${fmtNum(last.v)}</text>`;
    g += `<line class="cross" id="cross" y1="${m.t}" y2="${H - m.b}" style="display:none"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = g;
    svg._x = x; svg._y = y;
  };
  const show = (e) => {
    const r = svg.getBoundingClientRect();
    const px = e.clientX - r.left;
    let best = 0;
    pts.forEach((p, i) => { if (Math.abs(svg._x(p.t) - px) < Math.abs(svg._x(pts[best].t) - px)) best = i; });
    const p = pts[best], cx = svg._x(p.t), cy = svg._y(p.v);
    svg.querySelectorAll('.dot.on').forEach((d) => d.classList.remove('on'));
    svg.querySelector(`.dot[data-i="${best}"]`)?.classList.add('on');
    const cross = svg.querySelector('#cross');
    cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.style.display = '';
    tip.textContent = '';
    const b = document.createElement('b'); b.textContent = p.label || `${fmtNum(p.v)} ${state.unit} × ${p.set.reps}`;
    tip.append(fmtDate(p.t), document.createElement('br'), b);
    tip.hidden = false;
    const tw = tip.offsetWidth;
    tip.style.left = `${Math.max(0, Math.min(r.width - tw, cx - tw / 2))}px`;
    tip.style.top = `${Math.max(0, cy - tip.offsetHeight - 14)}px`;
  };
  const hide = () => { tip.hidden = true; const c = svg.querySelector('#cross'); if (c) c.style.display = 'none'; svg.querySelectorAll('.dot.on').forEach((d) => d.classList.remove('on')); };
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerdown', show);
  // 手機上手指離開螢幕也會觸發 pointerleave，所以只有滑鼠移出才隱藏；觸控則是點圖外面才隱藏
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
  const outside = (e) => {
    if (!svg.isConnected) return document.removeEventListener('pointerdown', outside); // 換頁後清掉
    if (!svg.contains(e.target)) hide();
  };
  document.addEventListener('pointerdown', outside);
  const ro = new ResizeObserver(draw);
  ro.observe(fig);
  draw();
}

// ---------- 設定 ----------
async function renderSettings() {
  app.onclick = null; app.oninput = null; app.onchange = null;
  let persisted = null;
  try { persisted = await navigator.storage?.persisted?.(); } catch { /* 不支援 */ }
  if (!location.hash.startsWith('#prefs')) return; // 等待期間已切到別頁，不要蓋掉
  app.innerHTML = `<h1>設定</h1>
    <div class="card"><b>預設重量單位</b><p class="muted">新增動作時預設用這個單位，每個動作也可以單獨切換 kg／磅；統計和趨勢圖會換算成這個單位顯示。</p>
      <div class="row"><button class="chip ${state.unit === 'kg' ? 'on' : ''}" data-unit="kg">公斤 kg</button>
      <button class="chip ${state.unit === 'lb' ? 'on' : ''}" data-unit="lb">磅 lb</button></div>
      <p class="muted" style="margin-top:14px">重量滾輪每格間距（${state.unit}）</p>
      <div class="row">${(state.unit === 'kg' ? [0.5, 1, 2.5, 5] : [1, 2.5, 5, 10]).map((v) => `<button class="chip ${stepNow() === v ? 'on' : ''}" data-wstep="${v}">${v}</button>`).join('')}</div></div>
    <div class="card"><b>健身地點</b>
      ${state.locations.length ? [...state.locations].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant')).map((l) => {
        const n = state.workouts.filter((w) => w.endedAt && w.locationId === l.id).length;
        return `<div class="list-item"><span>${ic('map-pin','pin')}${esc(l.name)} <span class="muted">${n} 次訓練</span></span>
          <span><button class="ghost" data-rename-loc="${l.id}">改名</button>${n || state.workouts.some((w) => w.locationId === l.id) ? '' : `<button class="ghost" style="color:var(--danger)" data-del-loc="${l.id}">刪除</button>`}</span></div>`;
      }).join('') : '<p class="muted">開始訓練時新增的地點會出現在這裡。</p>'}</div>
    <div class="card"><b>${ic('calendar-plus')}行事曆</b>
      <p class="muted">結束訓練或在訓練紀錄頁，可以把這次訓練加入行事曆，內容是「地點 健身」和訓練的起訖時間。${isIOS() ? 'iPhone 需要先建立一個「捷徑」，只要設定一次。' : '這台裝置會下載 .ics 檔，用行事曆開啟即可。'}</p>
      <label class="switch-row"><span>結束訓練時自動加入</span><input type="checkbox" id="cal-auto" ${state.cal.auto ? 'checked' : ''}></label>
      ${isIOS() || window.DEMO ? `<p class="muted" style="margin:10px 0 4px">捷徑名稱（要和捷徑 App 裡的名稱一模一樣）</p>
      <input type="text" id="cal-name" value="${esc(state.cal.name)}" autocomplete="off">
      <details class="howto"><summary>如何建立捷徑（約 3 分鐘，共 5 個動作）</summary><ol>
        <li>打開「捷徑」App，按右上角 <b>＋</b>，把捷徑命名為「<b>${esc(state.cal.name)}</b>」。</li>
        <li>搜尋動作「<b>辭典</b>」，加入「<b>從輸入取得辭典</b>」（輸入選「捷徑輸入」）。</li>
        <li>搜尋「<b>取得辭典值</b>」，加入 3 次，分別設定：取得「值」、鍵 <code>title</code>／<code>start</code>／<code>end</code>，來源都選「辭典」。<br>
          <span class="muted">注意：不要去改變數的「變數名稱」，那會讓所有欄位一起改名。</span></li>
        <li>搜尋「<b>行程</b>」，加入「<b>加入新行程</b>」，點藍色箭頭展開所有欄位，每一格用「選取變數」點對應的方塊：<br>
          ・標題 → 第 1 個「取得辭典值」（title）<br>
          ・開始日期 → 第 2 個（start）　・結束日期 → 第 3 個（end）<br>
          ・行事曆：直接選你想放的行事曆（建議另外建一個「健身」行事曆）</li>
        <li>完成後，回到這裡打開任一筆訓練紀錄，按「加入行事曆」測試。第一次執行時捷徑會詢問行事曆權限，選「允許」。</li>
      </ol><p class="muted">原理：App 會用 Apple 官方的捷徑網址（shortcuts://run-shortcut）把這次訓練的資料交給捷徑，由捷徑寫入行事曆。執行完可以點左上角「◀ 返回」回到 App。</p></details>` : ''}</div>
    <div class="card"><b>備份</b><p class="muted">資料只存在這台裝置上。建議定期匯出備份；換裝置時，在新裝置匯入同一個檔案即可。</p>
      <div class="row"><button class="grow" id="export">匯出備份</button><button class="grow" id="import">匯入備份</button></div>
      <button class="big" id="memo-import" style="margin-top:10px">${ic('clipboard-list')}從備忘錄匯入舊紀錄</button>
      <input type="file" id="file" accept="application/json,.json" hidden></div>
    <div class="card"><b>資料狀態</b><p class="muted">${state.workouts.filter((w) => w.endedAt).length} 次訓練、${state.exercises.length} 個動作。<br>
      ${DB.memoryMode ? '<b style="color:var(--danger)">目前是暫存模式：重新整理後資料會消失。</b><br>' : ''}瀏覽器長期保存：${persisted === true ? '已啟用' : persisted === false ? '未啟用（建議把網頁「加入主畫面」使用）' : '無法判斷'}</p></div>
    <button class="big" id="check-update" style="margin-bottom:8px">檢查更新</button>
    <p class="muted" style="text-align:center">健身紀錄 v1.3<br><span style="font-size:12px">${esc(safeTopInfo())}</span></p>`;
  app.onclick = async (e) => {
    const u = e.target.closest('[data-unit]');
    if (u) {
      state.unit = u.dataset.unit; state.drafts = {};
      await DB.setSetting('unit', state.unit); renderSettings();
      return;
    }
    const ws = e.target.closest('[data-wstep]');
    if (ws) {
      state.step = { ...state.step, [state.unit]: Number(ws.dataset.wstep) };
      await DB.setSetting('step', state.step); renderSettings();
      return;
    }
    const rn = e.target.closest('[data-rename-loc]');
    if (rn) {
      const l = state.locations.find((x) => x.id === rn.dataset.renameLoc);
      return openModal(`<h2>地點改名</h2><input type="text" id="nn" value="${esc(l.name)}">
        <div class="row" style="margin-top:10px"><button class="grow" id="c">取消</button><button class="grow primary" id="s">儲存</button></div>`, (m) => {
        $('#c', m).onclick = closeModal;
        $('#s', m).onclick = async () => {
          const name = $('#nn', m).value.trim();
          if (!name) return;
          l.name = name; await saveLocation(l); closeModal(); renderSettings();
        };
      });
    }
    const dl = e.target.closest('[data-del-loc]');
    if (dl) {
      const l = state.locations.find((x) => x.id === dl.dataset.delLoc);
      if (!(await confirmBox(`刪除地點「${l.name}」？`, '刪除', true))) return;
      await DB.del('locations', l.id);
      state.locations = state.locations.filter((x) => x.id !== l.id);
      renderSettings();
    }
  };
  $('#cal-auto').onchange = async (e) => { state.cal.auto = e.target.checked; await DB.setSetting('cal', state.cal); toast(state.cal.auto ? '已開啟：結束訓練時自動加入行事曆' : '已關閉自動加入'); };
  const cn = $('#cal-name');
  if (cn) cn.onchange = async () => { state.cal.name = cn.value.trim() || CAL_DEFAULT.name; await DB.setSetting('cal', state.cal); renderSettings(); };
  $('#export').onclick = exportData;
  $('#check-update').onclick = forceUpdate;
  $('#memo-import').onclick = openMemoImport;
  $('#import').onclick = () => $('#file').click();
  $('#file').onchange = (e) => { const f = e.target.files[0]; if (f) importData(f); e.target.value = ''; };
}
// ---------- 從備忘錄匯入 ----------
// 支援的格式（一行一筆，空白可有可無）：
//   2026.12.14 艾美 17:50        ← 日期（. / - 皆可）＋地點（可省略）＋開始時間（可省略）
//   機械肩推 35kg 7下*3           ← 動作 重量單位 次數下*組數（kg／公斤／lb／磅；*、x、× 皆可；「組」可加可不加）
//   繩索側平舉 3.75kg 左 8-10下*2 ← 重量後的文字當備註；次數是範圍時記較小的數字
//   伏地挺身 徒手 15下*3          ← 徒手（或重量 0）
const MEMO_HEAD = /^(\d{4})\s*[./\-年]\s*(\d{1,2})\s*[./\-月]\s*(\d{1,2})\s*日?\s*(.*?)\s*(?:(\d{1,2})[:：](\d{2}))?\s*$/;
const MEMO_SET = /^(.+?)\s*(\d+(?:\.\d+)?)\s*(kg|公斤|lbs?|磅)\s*(.*?)\s*(\d+)(?:\s*[-~～]\s*(\d+))?\s*下\s*(?:[*xX×＊]\s*(\d+)\s*組?)?\s*$/i;
// 沒寫重量（例如「捲腹向上 10-12下 *2」）或寫「徒手」→ 徒手動作
const MEMO_BW = /^(.+?)\s*(?:徒手)?\s*(\d+)(?:\s*[-~～]\s*(\d+))?\s*下\s*(?:[*xX×＊]\s*(\d+)\s*組?)?\s*$/i;
// ❌ 代表這個動作做得很吃力（位置不限，前後都可以）
const MEMO_HARD = /[❌✖❎]️?/g;
function parseMemo(text) {
  const workouts = [], bad = [];
  let cur = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const h = line.match(MEMO_HEAD);
    if (h) {
      const [, y, mo, d, loc, hh, mm] = h;
      const t = new Date(+y, +mo - 1, +d, hh != null ? +hh : 12, hh != null ? +mm : 0).getTime();
      cur = { startedAt: t, hasTime: hh != null, location: loc.trim(), items: [] };
      workouts.push(cur);
      return;
    }
    const hard = MEMO_HARD.test(line);
    const body = line.replace(MEMO_HARD, ' ').replace(/\s+/g, ' ').trim();
    let item = null;
    // 有氧：「跑步機 斜度12 速度4.5 13分鐘」（順序不限；也可寫 阻力／等級、公里）
    const cMin = body.match(/(\d+(?:\.\d+)?)\s*(?:分鐘|分|min)/i);
    if (cMin && !/\d\s*下/.test(body) && cur) {
      const num = (re) => { const x = body.match(re); return x ? +x[1] : undefined; };
      const name = (body.match(/^(.+?)\s*(?=斜度|坡度|速度|阻力|等級|\d)/) || [])[1];
      if (name) {
        const c = { min: +cMin[1], incline: num(/(?:斜度|坡度)\s*[:：]?\s*(\d+(?:\.\d+)?)/), speed: num(/速度\s*[:：]?\s*(\d+(?:\.\d+)?)/),
          level: num(/(?:阻力|等級)\s*[:：]?\s*(\d+(?:\.\d+)?)/), km: num(/(\d+(?:\.\d+)?)\s*(?:公里|km)/i) };
        for (const k of Object.keys(c)) if (c[k] === undefined) delete c[k];
        cur.items.push({ name: name.trim(), kind: 'cardio', ...c, weight: 0, reps: 0, unit: state.unit, sets: 1, note: '', hard });
        return;
      }
    }
    const m = body.match(MEMO_SET);
    if (m) {
      const [, name, w, u, note, r1, r2, n] = m;
      item = { name, weight: +w, unit: /lb|磅/i.test(u) ? 'lb' : 'kg', r1, r2, n, note: note.trim() };
    } else {
      const b = body.match(MEMO_BW);
      if (b) { const [, name, r1, r2, n] = b; item = { name, weight: 0, unit: state.unit, r1, r2, n, note: '' }; }
    }
    if (!item || !cur) { bad.push({ line: i + 1, text: line, why: cur ? '看不懂這行' : '前面沒有日期' }); return; }
    const reps = +item.r1, sets = item.n ? +item.n : 1;
    const note = [item.note, item.r2 ? `${item.r1}-${item.r2}下` : ''].filter(Boolean).join(' · ');
    if (!reps || sets > 50) { bad.push({ line: i + 1, text: line, why: '次數或組數不合理' }); return; }
    cur.items.push({ name: item.name.trim(), weight: item.weight, unit: item.unit, reps, sets, note, hard });
  });
  return { workouts: workouts.filter((w) => w.items.length), empty: workouts.filter((w) => !w.items.length).length, bad };
}
const memoKey = (w) => `${new Date(w.startedAt).toDateString()}|${w.location}`;
// 同一天、同地點已經匯入過 → 用新貼的內容取代（方便修正後重貼）；App 裡實際記錄的訓練不會被動到
async function importMemo(parsed) {
  let added = 0, replaced = 0, newEx = 0, newLoc = 0;
  for (const pw of parsed.workouts) {
    const key = memoKey(pw);
    const old = state.workouts.find((w) => w.importKey === key);
    if (old) { await DB.del('workouts', old.id); state.workouts = state.workouts.filter((w) => w !== old); replaced++; } else added++;
    let locationId = null;
    if (pw.location) {
      let l = state.locations.find((x) => x.name === pw.location);
      if (!l) { l = { id: uid(), name: pw.location, createdAt: Date.now() }; await saveLocation(l); newLoc++; }
      locationId = l.id;
    }
    const w = { id: uid(), startedAt: pw.startedAt, endedAt: pw.startedAt, locationId, note: '', entries: [], imported: true, importKey: key };
    let k = 0;
    for (const it of pw.items) {
      let ex = state.exercises.find((e) => e.name === it.name);
      if (!ex) { ex = { id: uid(), name: it.name, createdAt: Date.now() }; await saveExercise(ex); newEx++; }
      if (it.kind === 'cardio' && muscleOf(ex) !== '有氧' && !ex.muscle) { ex.muscle = '有氧'; await saveExercise(ex); }
      // 同一個動作連續出現（例如 25kg 一組、35kg 三組）併在同一張卡；中間隔了別的動作就另開一張，保留原本順序
      let en = w.entries.at(-1);
      if (!en || en.exerciseId !== ex.id) { en = { id: uid(), exerciseId: ex.id, unit: it.unit, plan: null, sets: [] }; w.entries.push(en); }
      for (let j = 0; j < it.sets; j++) {
        const cardio = it.kind === 'cardio' ? Object.fromEntries(['kind', ...CARDIO_FIELDS.map(([f]) => f)].filter((f) => it[f] != null).map((f) => [f, it[f]])) : {};
        en.sets.push({ id: uid(), ...cardio, weight: it.weight, unit: it.unit, reps: it.reps, startedAt: null, completedAt: pw.startedAt + (++k) * 1000,
          restSec: null, setSec: null, restApprox: false, ...(it.note ? { note: it.note } : {}), ...(it.hard ? { hard: true } : {}) });
      }
    }
    await saveWorkout(w);
  }
  return { added, replaced, newEx, newLoc };
}
function openMemoImport() {
  openModal(`<h2>從備忘錄匯入</h2>
    <p class="muted" style="margin-top:0">把備忘錄的內容整段貼上，一次可以貼很多天。每一天用「日期 地點 時間」開頭，例如：<br>
      <code>2026.12.14 艾美 17:50</code><br><code>機械肩推 35kg 7下*3</code><br><code>捲腹向上 10-12下*2 ❌</code><br><code>跑步機 斜度12 速度4.5 13分鐘</code><br>沒寫重量會當成徒手；有 ❌ 的會標成「吃力」；寫分鐘的會當成有氧。</p>
    <textarea id="memo" rows="9" placeholder="在這裡貼上…"></textarea>
    <div id="memo-preview"></div>
    <div class="row" style="margin-top:10px"><button class="grow" id="m-cancel">取消</button><button class="grow primary" id="m-go" disabled>匯入</button></div>`, (m) => {
    const ta = $('#memo', m), pv = $('#memo-preview', m), go = $('#m-go', m);
    let parsed = null;
    const refresh = () => {
      parsed = parseMemo(ta.value);
      const dup = new Set(state.workouts.filter((w) => w.importKey).map((w) => w.importKey));
      const nSets = (pw) => pw.items.reduce((a, it) => a + it.sets, 0);
      const fresh = parsed.workouts;
      pv.innerHTML = !ta.value.trim() ? '' : `
        ${parsed.workouts.map((pw) => `<div class="memo-w"><b>${fmtDate(pw.startedAt)}</b>
          <span class="muted">${pw.hasTime ? fmtTime(pw.startedAt) : '（沒寫時間）'}${pw.location ? ` · ${ic('map-pin','pin')}${esc(pw.location)}` : ''} · ${nSets(pw)} 組${dup.has(memoKey(pw)) ? ' · <b>已匯入過，會用這次的內容取代</b>' : ''}</span>
          <div class="memo-items">${pw.items.map((it) => `${esc(it.name)} <span class="muted">${fmtSet(it)}${it.sets > 1 ? ` ×${it.sets}組` : ''}</span>`).join('<br>')}</div></div>`).join('')}
        ${parsed.bad.length ? `<div class="memo-bad"><b>${parsed.bad.length} 行看不懂，不會匯入：</b>${parsed.bad.map((b) => `<br>第 ${b.line} 行「${esc(b.text)}」：${b.why}`).join('')}</div>` : ''}`;
      go.disabled = !fresh.length;
      go.textContent = fresh.length ? `匯入 ${fresh.length} 次訓練` : '匯入';
    };
    ta.oninput = refresh;
    $('#m-cancel', m).onclick = closeModal;
    go.onclick = async () => {
      go.disabled = true;
      const r = await importMemo(parsed);
      closeModal();
      toast([r.added ? `新增 ${r.added} 次訓練` : '', r.replaced ? `更新 ${r.replaced} 次訓練` : '', r.newEx ? `${r.newEx} 個新動作` : '', r.newLoc ? `${r.newLoc} 個新地點` : ''].filter(Boolean).join('、') || '沒有可匯入的內容');
      route();
    };
    setTimeout(() => ta.focus(), 300);
  });
}

function exportData() {
  if (window.DEMO) return toast('測試版無法下載檔案，正式版才能匯出');
  const data = { app: 'fitness-tracker', version: 2, exportedAt: new Date().toISOString(),
    exercises: state.exercises, locations: state.locations, workouts: state.workouts.filter((w) => w.endedAt) }; // 進行中的訓練不匯出
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const d = new Date();
  const name = `fitness-backup-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  // iPhone 主畫面 App 用分享選單（可存到「檔案」、AirDrop、傳訊息），比下載連結可靠
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    return navigator.share({ files: [file], title: name }).catch((err) => { if (err?.name !== 'AbortError') toast('分享失敗，請再試一次'); });
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// 匯入：以 id 合併，同一筆資料保留 updatedAt 較新的版本
async function importData(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { return toast('檔案格式不正確'); }
  if (data?.app !== 'fitness-tracker' || !Array.isArray(data.exercises) || !Array.isArray(data.workouts)) return toast('這不是本 App 的備份檔');
  let added = 0, updated = 0;
  const merge = async (store, list, incoming) => {
    for (const item of incoming) {
      if (!item?.id) continue;
      const cur = list.find((x) => x.id === item.id);
      if (!cur) { await DB.put(store, item); list.push(item); added++; }
      else if ((item.updatedAt || 0) > (cur.updatedAt || 0)) {
        await DB.put(store, item); list[list.indexOf(cur)] = item; updated++;
      }
    }
  };
  await merge('exercises', state.exercises, data.exercises);
  if (Array.isArray(data.locations)) await merge('locations', state.locations, data.locations);
  await merge('workouts', state.workouts, data.workouts);
  toast(`匯入完成：新增 ${added} 筆、更新 ${updated} 筆`);
  renderSettings();
}

// ---------- 範例資料（只在測試版使用） ----------
async function loadSampleData() {
  const names = ['臥推', '深蹲', '槓鈴划船', '肩推', '硬舉', '引體向上'];
  const ex = {};
  for (const n of names) { const e = { id: uid(), name: n, createdAt: Date.now() }; await saveExercise(e); ex[n] = e.id; }
  const locs = [];
  for (const n of ['World Gym 信義店', '公司健身房']) { const l = { id: uid(), name: n, createdAt: Date.now() }; await saveLocation(l); locs.push(l.id); }
  // 約 5 週、每週 2～3 次的範例，重量逐步增加
  const A = (k) => [['臥推', [[57.5 + k * 2.5, 8], [60 + k * 2.5, 8], [60 + k * 2.5, 7]]], ['槓鈴划船', [[45 + k * 2.5, 10], [47.5 + k * 2.5, 10], [47.5 + k * 2.5, 9]]], ['引體向上', [[0, 6 + k], [0, 5 + k]]]];
  const B = (k) => [['深蹲', [[75 + k * 2.5, 6], [80 + k * 2.5, 5], [80 + k * 2.5, 5]]], ['硬舉', [[95 + k * 5, 5], [105 + k * 5, 3]]]];
  const C = (k) => [['臥推', [[50 + k * 2.5, 10], [52.5 + k * 2.5, 8], [52.5 + k * 2.5, 8]]], ['肩推', [[30 + k * 1, 8], [32.5 + k * 1, 8], [32.5 + k * 1, 6]]]];
  const plans = [];
  for (let wk = 4; wk >= 0; wk--) {
    const k = 4 - wk;
    plans.push({ daysAgo: wk * 7 + 6, loc: 0, items: A(k) });
    plans.push({ daysAgo: wk * 7 + 4, loc: 1, items: B(k) });
    if (wk % 2 === 0) plans.push({ daysAgo: wk * 7 + 2, loc: 1, items: C(k) });
  }
  for (const p of plans) {
    const start = new Date(); start.setDate(start.getDate() - p.daysAgo); start.setHours(19, 30, 0, 0);
    let t = start.getTime() + 5 * 60000;
    const w = { id: uid(), startedAt: start.getTime(), endedAt: 0, locationId: locs[p.loc], note: '', entries: [] };
    for (const [n, sets] of p.items) {
      const en = { id: uid(), exerciseId: ex[n], sets: [] };
      for (const [weight, reps] of sets) {
        t += (90 + Math.round(Math.random() * 60)) * 1000;
        en.sets.push({ id: uid(), weight, unit: 'kg', reps, startedAt: t - (30 + reps * 3) * 1000, completedAt: t, restSec: null });
      }
      w.entries.push(en);
      t += 120000;
    }
    recomputeRests(w);
    w.endedAt = t + 60000;
    await saveWorkout(w);
  }
}

// ---------- 計時顯示（每秒更新，不重畫整頁，避免打斷輸入） ----------
setInterval(() => {
  document.querySelectorAll('[data-since]').forEach((el) => { el.textContent = fmtDur((Date.now() - Number(el.dataset.since)) / 1000); });
}, 1000);

// ---------- 自動更新 ----------
// 主畫面 App 很少整頁重新載入，所以：每次回到 App 都檢查一次新版；
// 新版 service worker 接手後自動重新載入一次，畫面就會是新版。資料存在 IndexedDB，重新載入不會不見。
let swReg = null;
function setupUpdates() {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { swReg = r; r.update().catch(() => {}); }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return; // 第一次安裝不用重新載入
    if (activeWorkout()?.pending) return; // 正在做組時不打斷，下次開啟就是新版
    reloaded = true; location.reload();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') swReg?.update().catch(() => {});
  });
}
// 設定頁的「檢查更新」：清掉離線快取、更新 service worker 後重新載入
async function forceUpdate() {
  toast('正在檢查更新…');
  try {
    await swReg?.update();
    for (const k of await caches.keys()) await caches.delete(k);
  } catch { /* 離線時略過 */ }
  location.reload();
}

// ---------- 頂端安全區（動態島／瀏海）----------
// iOS 26.1 之後，從主畫面打開的 App 有時 env(safe-area-inset-top) 會回傳 0（WebKit bug 301994），
// 導致內容和計時列跑到動態島底下。做法：用隱藏元素量出 env() 的實際值；
// 如果是 iPhone 主畫面 App、直向、量到的值太小，就改用依螢幕高度推估的狀態列高度。
const safeTop = { env: 0, used: 0, standalone: false };
function isStandalone() {
  return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
}
function probeSafeTop() {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none';
  document.body.appendChild(el);
  const env = el.offsetHeight;
  el.remove();
  const iPhone = /iPhone|iPod/.test(navigator.userAgent);
  const portrait = innerHeight > innerWidth;
  const standalone = isStandalone();
  let used = env;
  if (iPhone && standalone && portrait && env < 20) {
    // 有動態島的機型（14 Pro 之後）螢幕高 852 以上，狀態列約 59～62pt；瀏海機型約 47pt
    const h = Math.max(screen.height, screen.width);
    used = h >= 852 ? 62 : h >= 812 ? 50 : 20;
  }
  Object.assign(safeTop, { env, used, standalone });
  document.documentElement.style.setProperty('--safe-t', `${used}px`);
}
function safeTopInfo() {
  return `頂端安全區 ${safeTop.used}px（系統回報 ${safeTop.env}px · ${safeTop.standalone ? '主畫面 App' : '瀏覽器'} · 螢幕 ${screen.width}×${screen.height}）`;
}
probeSafeTop();
// 冷啟動時 env() 有時晚一點才有值，多量幾次；轉向、尺寸改變也重量
[100, 500, 1500].forEach((ms) => setTimeout(probeSafeTop, ms));
addEventListener('resize', probeSafeTop);
addEventListener('orientationchange', () => setTimeout(probeSafeTop, 300));

// ---------- 啟動 ----------
(async () => {
  await loadAll();
  route();
  try { if (!window.DEMO && 'serviceWorker' in navigator && location.protocol !== 'file:') setupUpdates(); } catch { /* 不支援 */ }
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch { /* 不支援 */ }
})();
