/* 🔍 Proof check (admin): ⚠️ auto-flagged suspicious links + 3 random links per member per day to open and verify */
{
const boss = () => (typeof isMgr === 'function' && isMgr()) || !!(state.profile && state.profile.observer);
const bn = n => Number(n).toLocaleString('bn-BD');
const addDay = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const when = t => { try { return new Date(t).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const CSS = '<style id="pfcss">.pf-c{background:#fff;border-radius:14px;padding:11px 12px;margin-top:8px;box-shadow:0 4px 14px rgba(11,42,111,.07)}.pf-c b{color:#0B2A6F}.pf-r{font-size:12.5px;color:#B91C1C;font-weight:700;margin-top:4px}.pf-l{display:block;margin-top:6px;font-size:12.5px;color:#1D4ED8;word-break:break-all}.pf-a{display:flex;gap:6px;margin-top:8px}.pf-a button{flex:1;border-radius:10px;padding:8px 6px;font-size:12.5px;font-weight:700}.pf-ok{background:#F0FDF4;color:#166534}.pf-no{background:#FEF2F2;color:#B91C1C}.pf-done{font-size:12px;font-weight:700;margin-top:6px}.pf-m{font-size:11.5px;color:#64748b;margin-top:2px}</style>';
let pfDay = null;

async function mark(kind, row, verdict, el) {
  const uid = row.uid, nm = (ui.people[uid] || {}).full_name || 'সদস্য';
  if (verdict === 'fake' && row.done && window.ygRejectItem) {
    return ygRejectItem({ id: row.iid, label: row.label, link: row.link }, async () => {
      if (kind === 'rnd') await sb.from('yg_proof_reviews').upsert({ item_id: row.iid, user_id: uid, day: row.day, verdict: 'fake', reviewed_by: state.profile.id, reviewed_at: new Date().toISOString() }, { onConflict: 'item_id' });
      const a = el.querySelector('.pf-a'); if (a) a.outerHTML = '<div class="pf-done" style="color:#B91C1C">❌ রিজেক্ট (ঘর খুলেছে, −৫)</div>';
    });
  }
  if (verdict === 'fake' && !confirm(nm + '-এর এই প্রুফ ভুয়া ধরা হবে আর −৫ পয়েন্ট কাটা হবে। নিশ্চিত?')) return;
  el.querySelectorAll('button').forEach(b => b.disabled = true);
  let e;
  if (kind === 'flag') ({ error: e } = await sb.from('yg_proof_flags').update({ resolved: true, verdict, resolved_by: state.profile.id, resolved_at: new Date().toISOString() }).eq('id', row.fid));
  else ({ error: e } = await sb.from('yg_proof_reviews').upsert({ item_id: row.iid, user_id: uid, day: row.day, verdict, reviewed_by: state.profile.id, reviewed_at: new Date().toISOString() }, { onConflict: 'item_id' }));
  if (e) { el.querySelectorAll('button').forEach(b => b.disabled = false); return toast(friendlyError(e)); }
  if (verdict === 'fake') {
    const { error: e2 } = await sb.rpc('yg_disc_proof', { p_uid: uid, p_item: row.iid || null, p_reason: 'ভুয়া/ভুল প্রুফ লিংক — "' + String(row.label || '').slice(0, 60) + '"' });
    if (e2) toast('মার্ক হয়েছে, কিন্তু পয়েন্ট কাটা যায়নি: ' + friendlyError(e2)); else toast('❌ ভুয়া মার্ক হয়েছে, −৫ কাটা হয়েছে');
  } else toast('✅ ঠিক আছে মার্ক হয়েছে');
  el.querySelector('.pf-a').outerHTML = '<div class="pf-done" style="color:' + (verdict === 'ok' ? '#166534' : '#B91C1C') + '">' + (verdict === 'ok' ? '✅ ঠিক আছে' : '❌ ভুয়া (−৫)') + '</div>';
}
const card = (kind, r) => '<div class="pf-c" data-k="' + kind + '" data-id="' + (r.fid || r.iid) + '"><b>' + esc((ui.people[r.uid] || {}).full_name || 'সদস্য') + '</b><div class="pf-m">' + esc(r.task || '') + '</div><div style="font-size:13px;margin-top:3px">' + esc(r.label || '') + '</div>'
  + (r.reason ? '<div class="pf-r">⚠️ ' + esc(r.reason) + '</div>' : '') + '<a class="pf-l" href="' + esc(r.link) + '" target="_blank" rel="noopener">🔗 ' + esc(r.link) + '</a><div class="pf-m">জমা: ' + when(r.at) + '</div>'
  + (r.verdict ? '<div class="pf-done" style="color:' + (r.verdict === 'ok' ? '#166534' : '#B91C1C') + '">' + (r.verdict === 'ok' ? '✅ ঠিক আছে' : '❌ ভুয়া') + '</div>' : '<div class="pf-a"><button class="pf-ok">✅ ঠিক আছে</button><button class="pf-no">' + (r.done ? '❌ রিজেক্ট (−৫)' : '❌ ভুয়া (−৫)') + '</button></div>') + '</div>';
const row1 = r => '<div class="pf-c" data-k="all" data-id="' + r.iid + '" style="padding:8px 10px"><div style="font-size:12.5px"><b style="font-size:12.5px">' + esc(r.label || '') + '</b> <span class="pf-m">· ' + esc(r.task || '') + ' · ' + when(r.at) + '</span></div><a class="pf-l" style="margin-top:3px" href="' + esc(r.link) + '" target="_blank" rel="noopener">🔗 ' + esc(r.link) + '</a>'
  + (r.verdict === 'fake' ? '<div class="pf-done" style="color:#B91C1C">❌ রিজেক্ট</div>' : '<div class="pf-a" style="margin-top:6px"><button class="pf-no">❌ রিজেক্ট (−৫)</button></div>') + '</div>';

async function view(day) {
  if (!boss()) return;
  cleanupChannels(); await loadPeople();
  if (!document.getElementById('pfcss')) document.head.insertAdjacentHTML('beforeend', CSS);
  pfDay = day || pfDay || addDay(todayDhaka(), -1);
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>🔍 প্রুফ চেক</h1></div><div class="pad" style="padding-top:6px"><div class="mut" style="font-size:12.5px;line-height:1.55">লিংক খুলে দেখুন পোস্টটা সত্যিই আছে কিনা। ভুয়া হলে ❌ চাপলে −৫ কাটবে আর রেকর্ড থাকবে।</div><div id="pfb"><div class="cen"><div class="spin dark"></div></div></div></div>';
  document.getElementById('bk').onclick = () => go('admin');
  const from = pfDay + 'T00:00:00+06:00', to = addDay(pfDay, 1) + 'T00:00:00+06:00';
  const [{ data: fl }, { data: its }] = await Promise.all([
    sb.from('yg_proof_flags').select('*').eq('resolved', false).order('created_at', { ascending: false }).limit(100),
    sb.from('yg_task_items').select('id,label,link,done_at,task_id').eq('done', true).not('link', 'is', null).gte('done_at', from).lt('done_at', to).limit(1000)
  ]);
  const tids = [...new Set([...(fl || []).map(f => f.task_id), ...(its || []).map(i => i.task_id)].filter(Boolean))];
  const { data: tk } = tids.length ? await sb.from('tasks').select('id,title,assigned_to').in('id', tids) : { data: [] };
  const T = {}; (tk || []).forEach(t => T[t.id] = t);
  const fItems = (fl || []).length ? (await sb.from('yg_task_items').select('id,label,done').in('id', fl.map(f => f.item_id))).data || [] : [];
  const FL = {}, FD = {}; fItems.forEach(i => { FL[i.id] = i.label; FD[i.id] = i.done; });
  const ids = (its || []).map(i => i.id);
  const { data: rv } = ids.length ? await sb.from('yg_proof_reviews').select('item_id,verdict').in('item_id', ids) : { data: [] };
  const RV = {}; (rv || []).forEach(r => RV[r.item_id] = r.verdict);
  const by = {}; (its || []).forEach(i => { const t = T[i.task_id]; if (!t || !t.assigned_to) return; (by[t.assigned_to] = by[t.assigned_to] || []).push({ iid: i.id, uid: t.assigned_to, task: t.title, label: i.label, link: i.link, at: i.done_at, day: pfDay, verdict: RV[i.id], done: true }); });
  const pick = Object.keys(by).flatMap(u => by[u].sort((a, b) => hash(a.iid + pfDay) - hash(b.iid + pfDay)).slice(0, 3));
  const flags = (fl || []).map(f => ({ fid: f.id, iid: f.item_id, uid: f.user_id, task: (T[f.task_id] || {}).title, label: FL[f.item_id], link: f.link, at: f.created_at, reason: f.reason, done: !!FD[f.item_id] }));
  const box = document.getElementById('pfb'); if (!box) return;
  box.innerHTML = '<div class="sec">⚠️ সন্দেহজনক (সিস্টেম নিজে ধরেছে) — ' + bn(flags.length) + '</div>' + (flags.map(f => card('flag', f)).join('') || '<div class="empty">কোনো সন্দেহজনক প্রুফ নেই 👍</div>')
    + '<div class="sec" style="margin-top:16px">🎲 দৈবচয়ন চেক — প্রতি জনের ৩টা লিংক</div><div class="rd-nav" style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="btn ghost" id="pfp" style="margin:0;width:auto;padding:8px 12px">‹</button><input class="in" type="date" id="pfd" value="' + pfDay + '" style="margin:0;flex:1"><button class="btn ghost" id="pfn" style="margin:0;width:auto;padding:8px 12px">›</button></div>'
    + '<div class="mut" style="font-size:12px;margin-top:4px">এই দিনে মোট ' + bn((its || []).length) + 'টা লিংক জমা হয়েছে</div>'
    + (pick.map(r => card('rnd', r)).join('') || '<div class="empty">এই দিনে কোনো লিংক জমা হয়নি</div>')
    + '<div class="sec" style="margin-top:16px">📋 এই দিনের সব লিংক — যেকোনোটা রিজেক্ট করতে পারবেন</div><div class="mut" style="font-size:12px;margin-top:2px">রিজেক্ট করলে ঘর আবার খুলবে, −৫ কাটবে, সদস্য কারণসহ নোটিফিকেশন পাবেন, আর একই লিংক আবার দেওয়া যাবে না।</div>'
    + Object.keys(by).map(u => '<details style="margin-top:8px"><summary style="font-weight:700;color:#0B2A6F;cursor:pointer;padding:8px 2px">' + esc((ui.people[u] || {}).full_name || 'সদস্য') + ' — ' + bn(by[u].length) + 'টা লিংক</summary>' + by[u].sort((a, b) => String(a.at).localeCompare(String(b.at))).map(row1).join('') + '</details>').join('');
  document.getElementById('pfp').onclick = () => view(addDay(pfDay, -1));
  document.getElementById('pfn').onclick = () => { if (pfDay < todayDhaka()) view(addDay(pfDay, 1)); };
  document.getElementById('pfd').onchange = e => e.target.value && view(e.target.value);
  const all = { flag: flags, rnd: pick, all: Object.values(by).flat() };
  box.querySelectorAll('.pf-c').forEach(el => {
    const row = all[el.dataset.k].find(r => (el.dataset.k === 'all' ? r.iid : (r.fid || r.iid)) === el.dataset.id); if (!row) return;
    const ok = el.querySelector('.pf-ok'), no = el.querySelector('.pf-no');
    if (ok) ok.onclick = () => mark(el.dataset.k, row, 'ok', el);
    if (no) no.onclick = () => mark(el.dataset.k, row, 'fake', el);
  });
  recent(box).catch(e => console.warn('recent', e));
}
/* 🕘 recent decisions (7 days): any verdict can be undone — the item goes back for checking, a −5 is refunded */
async function recent(box) {
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const [{ data: rf }, { data: rr }, { data: rj }] = await Promise.all([
    sb.from('yg_proof_flags').select('item_id,user_id,link,verdict,resolved_at').eq('resolved', true).gte('resolved_at', since).order('resolved_at', { ascending: false }).limit(150),
    sb.from('yg_proof_reviews').select('item_id,user_id,verdict,reviewed_at').gte('reviewed_at', since).limit(150),
    sb.from('yg_item_rejects').select('item_id,user_id,link,reason,created_at').gte('created_at', since).limit(150)
  ]);
  const M = {};
  (rf || []).forEach(f => { M[f.item_id] = { iid: f.item_id, uid: f.user_id, link: f.link, verdict: f.verdict, at: f.resolved_at }; });
  (rr || []).forEach(r => { const o = M[r.item_id] || (M[r.item_id] = { iid: r.item_id, uid: r.user_id, at: r.reviewed_at }); o.verdict = o.verdict === 'fake' ? 'fake' : r.verdict; if (r.reviewed_at > (o.at || '')) o.at = r.reviewed_at; });
  (rj || []).forEach(r => { const o = M[r.item_id] || (M[r.item_id] = { iid: r.item_id, uid: r.user_id, at: r.created_at }); o.verdict = 'fake'; o.link = o.link || r.link; o.reason = r.reason; if (r.created_at > (o.at || '')) o.at = r.created_at; });
  const rows = Object.values(M).filter(r => r.iid).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (!rows.length) return;
  const { data: its } = await sb.from('yg_task_items').select('id,label,link').in('id', rows.map(r => r.iid));
  const L = {}; (its || []).forEach(i => L[i.id] = i);
  box.insertAdjacentHTML('beforeend', '<div class="sec" style="margin-top:18px">🕘 সাম্প্রতিক সিদ্ধান্ত (৭ দিন) — ভুল হলে বদলান</div><div class="mut" style="font-size:12px;margin-top:2px">“↩️ বাতিল” চাপলে প্রুফটা আবার যাচাইয়ের তালিকায় ফিরবে। ভুয়া ধরা থাকলে −৫ ফেরত যাবে আর সদস্যকে জানানো হবে।</div>'
    + rows.map(r => { const it = L[r.iid] || {}, lk = r.link || it.link || ''; return '<div class="pf-c" style="padding:8px 10px" data-rc="' + r.iid + '"><div style="font-size:12.5px"><b>' + esc((ui.people[r.uid] || {}).full_name || 'সদস্য') + '</b> · ' + esc(it.label || '') + ' <span class="pf-m">· ' + when(r.at) + '</span></div>'
      + (lk && !/^proof:/.test(lk) ? '<a class="pf-l" style="margin-top:3px" href="' + esc(lk) + '" target="_blank" rel="noopener">🔗 ' + esc(lk) + '</a>' : '')
      + '<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><span class="pf-done" style="margin:0;flex:1;color:' + (r.verdict === 'fake' ? '#B91C1C' : '#166534') + '">' + (r.verdict === 'fake' ? '❌ ভুয়া ধরা হয়েছে' : '✅ ঠিক আছে ধরা হয়েছে') + '</span><button class="pf-undo" style="border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:6px 12px;font-weight:700;cursor:pointer">↩️ বাতিল</button></div></div>'; }).join(''));
  box.querySelectorAll('[data-rc] .pf-undo').forEach(b => b.onclick = async () => {
    const id = b.closest('[data-rc]').dataset.rc;
    if (!confirm('এই সিদ্ধান্ত বাতিল করবেন? প্রুফটা আবার যাচাইয়ের জন্য ফিরবে।')) return;
    b.disabled = true;
    const { data, error } = await sb.rpc('yg_proof_reopen', { p_item: id });
    if (error) { b.disabled = false; return toast(friendlyError(error)); }
    toast(data && data.refunded ? '↩️ বাতিল হয়েছে — −৫ ফেরত গেছে' : '↩️ বাতিল হয়েছে — আবার যাচাই করুন'); view(pfDay);
  });
}
window.ygProofCheck = view;

const _hdl = handleDeepLink;
handleDeepLink = function (href) {
  try { const u = new URL(href || location.href, location.href); if (u.searchParams.get('pf')) { if (location.search) history.replaceState(null, '', location.pathname); if (boss()) return view(); } } catch (e) {}
  return _hdl.apply(this, arguments);
};
}
