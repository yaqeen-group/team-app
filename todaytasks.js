/* 📅 Admin → Tasks → "আজ": today's tasks for every member, tap a member to see their list + progress */
{
const tdBoss = () => (typeof isMgr === 'function' && isMgr()) || !!(state.profile && state.profile.observer);
const tdDay = (o = 0) => new Date(Date.now() + 6 * 36e5 + o * 864e5).toISOString().slice(0, 10);
const tdBn = n => Number(n || 0).toLocaleString('bn-BD');
const tdTime = t => { try { return new Date(t).toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
let tdWho = '', tdInit = false, tdSel = '';
const tdAdd = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const TD_CSS = '<style id="tdcss">.td-ppl{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px}.td-p{flex:0 0 auto;width:92px;background:#fff;border-radius:16px;padding:10px 6px;text-align:center;box-shadow:0 4px 14px rgba(11,42,111,.08);border:2px solid transparent;cursor:pointer}.td-p.on{border-color:#1D4ED8;background:#EFF6FF}.td-p .av{margin:0 auto}.td-p b{display:block;font-size:12.5px;margin-top:6px;color:#0B2A6F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.td-p small{display:block;font-size:11.5px;color:#475569;margin-top:2px}.td-bar{height:6px;border-radius:6px;background:#E2E8F0;overflow:hidden;margin-top:6px}.td-bar i{display:block;height:100%;border-radius:6px}.td-all{display:flex;align-items:center;justify-content:center;font-size:26px;width:44px;height:44px;border-radius:50%;background:#E0E7FF;margin:0 auto}.td-c{width:100%;text-align:left;margin-top:8px}.td-c h4{margin:4px 0 0;font-size:14.5px}.td-row{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#475569;margin-top:6px;gap:8px}.td-st{font-weight:700}.td-h{font-size:13px;font-weight:700;color:#0B2A6F;margin:14px 2px 2px}</style>';
const tdCol = p => p >= 100 ? '#16a34a' : p >= 50 ? '#f59e0b' : '#dc2626';

async function tdRender() {
  const el = document.getElementById('tl'); if (!el) return;
  if (!document.getElementById('tdcss')) document.head.insertAdjacentHTML('beforeend', TD_CSS);
  el.innerHTML = '<div class="cen"><div class="spin dark"></div></div>';
  try { if (!ui.people || !Object.keys(ui.people).length) await loadPeople(); } catch (e) {}
  const today = tdDay(), day = tdSel && tdSel < today ? tdSel : today, isToday = day === today;
  const from = day + 'T00:00:00+06:00', to = tdAdd(day, 1) + 'T00:00:00+06:00';
  const [{ data: ts, error }, { data: old }] = await Promise.all([
    sb.from('tasks').select('id,title,status,assigned_to,due_date,priority,completed_at').gte('due_date', from).lt('due_date', to).order('due_date', { ascending: true }).limit(300),
    sb.from('tasks').select('id,assigned_to').neq('status', 'completed').lt('due_date', from).limit(500)
  ]);
  if (!document.getElementById('tl')) return;
  if (error) { el.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const list = ts || [], ids = list.map(t => t.id);
  const { data: its } = ids.length ? await sb.from('yg_task_items').select('task_id,done').in('task_id', ids).limit(5000) : { data: [] };
  const IT = {}; (its || []).forEach(i => { const x = IT[i.task_id] = IT[i.task_id] || [0, 0]; x[1]++; if (i.done) x[0]++; });
  const prog = t => IT[t.id] ? IT[t.id] : [t.status === 'completed' ? 1 : 0, 1];
  const ppl = Object.values(ui.people || {}).filter(p => p.status === 'active' && !p.observer)
    .map(p => { const mine = list.filter(t => t.assigned_to === p.id); let d = 0, n = 0; mine.forEach(t => { const [a, b] = prog(t); d += a; n += b; }); return { p, mine, d, n, doneT: mine.filter(t => t.status === 'completed').length, late: (old || []).filter(o => o.assigned_to === p.id).length }; })
    .sort((a, b) => b.mine.length - a.mine.length || a.p.full_name.localeCompare(b.p.full_name));
  if (tdWho && !ppl.some(x => x.p.id === tdWho)) tdWho = '';
  const tot = list.length, totDone = list.filter(t => t.status === 'completed').length;
  const dLbl = new Date(day + 'T00:00:00Z').toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', weekday: 'short', timeZone: 'UTC' });
  let h = '<div style="display:flex;gap:8px;align-items:center;margin:0 0 10px"><button class="btn ghost" id="tdprev" style="margin:0;width:auto;padding:8px 12px">‹</button><input class="in" type="date" id="tddt" value="' + day + '" max="' + today + '" style="margin:0;flex:1"><button class="btn ghost" id="tdnext" style="margin:0;width:auto;padding:8px 12px"' + (isToday ? ' disabled' : '') + '>›</button></div>'
    + '<div class="card" style="margin-top:0"><b>📅 ' + (isToday ? 'আজকের টাস্ক' : esc(dLbl) + '-এর টাস্ক') + ' — ' + tdBn(tot) + 'টা</b><div class="mut" style="font-size:12.5px;margin-top:4px">সম্পন্ন ' + tdBn(totDone) + ' · বাকি ' + tdBn(tot - totDone) + ' — কারো ছবিতে চাপ দিলে শুধু তার টাস্ক দেখাবে</div></div>';
  h += '<div class="td-ppl"><button class="td-p' + (tdWho ? '' : ' on') + '" data-who=""><div class="td-all">👥</div><b>সবাই</b><small>' + tdBn(totDone) + '/' + tdBn(tot) + ' টাস্ক</small></button>'
    + ppl.map(x => { const pc = x.n ? Math.round(x.d / x.n * 100) : 0; return '<button class="td-p' + (tdWho === x.p.id ? ' on' : '') + '" data-who="' + x.p.id + '">' + avatar(x.p.full_name, x.p.id, 44) + '<b>' + esc((x.p.full_name.split(/\s+/).find(w => !/^(md\.?|mohammad|muhammad|mohammed)$/i.test(w)) || x.p.full_name)) + '</b><small>' + tdBn(x.doneT) + '/' + tdBn(x.mine.length) + ' টাস্ক</small><div class="td-bar"><i style="width:' + (x.mine.length ? Math.max(4, pc) : 0) + '%;background:' + tdCol(pc) + '"></i></div><small>' + (x.mine.length ? tdBn(pc) + '% কাজ' : 'টাস্ক নেই') + '</small></button>'; }).join('') + '</div>';
  const show = tdWho ? ppl.filter(x => x.p.id === tdWho) : ppl.filter(x => x.mine.length);
  if (!show.length || !show.some(x => x.mine.length)) h += '<div class="empty">' + (isToday ? 'আজকের' : 'এই দিনের') + ' জন্য কোনো টাস্ক নেই</div>';
  show.forEach(x => {
    if (!x.mine.length) return;
    const pc = x.n ? Math.round(x.d / x.n * 100) : 0;
    h += '<div class="td-h">👤 ' + esc(x.p.full_name) + ' — ' + tdBn(x.doneT) + '/' + tdBn(x.mine.length) + ' টাস্ক সম্পন্ন · মোট কাজ ' + tdBn(pc) + '%' + (x.late ? ' · <span style="color:#dc2626">আগের বাকি ' + tdBn(x.late) + 'টা</span>' : '') + '</div>';
    h += x.mine.map(t => {
      const [a, b] = prog(t), p2 = Math.round(a / b * 100), dn = t.status === 'completed', od = !dn && new Date(t.due_date) < new Date();
      return '<button class="card td-c" data-task="' + t.id + '"><h4>' + esc(t.title) + '</h4><div class="td-row"><span>' + (IT[t.id] ? '☑️ ' + tdBn(a) + '/' + tdBn(b) + ' ঘর' : '') + ' · ⏰ ' + tdTime(t.due_date) + '</span><span class="td-st" style="color:' + (dn ? '#16a34a' : od ? '#dc2626' : '#f59e0b') + '">' + (dn ? '✅ সম্পন্ন' : od ? '⚠️ সময় পার' : '⏳ চলছে') + '</span></div><div class="td-bar"><i style="width:' + Math.max(dn ? 100 : 3, p2) + '%;background:' + tdCol(dn ? 100 : p2) + '"></i></div></button>';
    }).join('');
  });
  el.innerHTML = h;
  el.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { tdWho = b.dataset.who; tdRender(); });
  document.getElementById('tdprev').onclick = () => { tdSel = tdAdd(day, -1); tdRender(); };
  document.getElementById('tdnext').onclick = () => { if (!isToday) { tdSel = tdAdd(day, 1); tdRender(); } };
  document.getElementById('tddt').onchange = e => { if (e.target.value) { tdSel = e.target.value; tdRender(); } };
  el.querySelectorAll('[data-task]').forEach(b => b.onclick = () => viewTask(b.dataset.task));
}

const _vtTD = viewTasks;
viewTasks = async function () {
  if (!tdBoss()) return _vtTD.apply(this, arguments);
  if (!tdInit) { tdInit = true; if (taskFilter === 'all' || taskFilter === 'mine') taskFilter = 'today'; }
  const r = await _vtTD.apply(this, arguments);
  const ch = document.querySelector('.chips');
  if (ch && !ch.querySelector('[data-f="today"]')) {
    ch.insertAdjacentHTML('afterbegin', '<button class="chip' + (taskFilter === 'today' ? ' on' : '') + '" data-f="today">📅 আজ</button>');
    if (taskFilter === 'today') ch.querySelectorAll('.chip:not([data-f="today"])').forEach(c => c.classList.remove('on'));
    ch.querySelector('[data-f="today"]').onclick = () => { taskFilter = 'today'; viewTasks(); };
  }
  if (taskFilter === 'today') await tdRender();
  return r;
};
}
