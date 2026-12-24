/* ✉️ Page messages: before every 10 pages the member submits the message they will send; admin approves → those 10 pages open.
   A message can't be reused (similar text is blocked) — repeated identical messages get Facebook accounts blocked. */
{
const boss = () => (typeof isMgr === 'function' && isMgr()) || !!(state.profile && state.profile.observer);
const bn = n => Number(n).toLocaleString('bn-BD');
const CUTOFF = Date.parse('2026-12-19T00:00:00+06:00');
const isPage = t => /(পেজে মার্কেটিং|ইনভাইট)/.test(t || '');
const when = t => { try { return new Date(t).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
const CSS = '<style id="pmcss">.pm{margin-top:14px;border:1.5px solid #c7d2fe;border-radius:14px;padding:10px 12px;background:#f8faff}.pm h4{margin:0 0 6px;font-size:14px;color:#1e3a8a}.pm-b{font-size:12.5px;padding:7px 9px;border-radius:10px;margin-top:6px;line-height:1.5}.pm-ok{background:#f0fdf4;color:#166534}.pm-wait{background:#fffbeb;color:#92400e}.pm-no{background:#fef2f2;color:#991b1b}.pm-lock{background:#f1f5f9;color:#475569}.pm-b q{display:block;color:#334155;font-style:italic;margin-top:3px;white-space:pre-wrap}.pm textarea{width:100%;margin-top:6px}.ck-i.pmlock{opacity:.55}.pm-a{display:flex;gap:6px;margin-top:6px}.pm-a button{flex:1;border-radius:10px;padding:7px;font-weight:700;font-size:12.5px}</style>';
const meta = {};
/* same schedule as the server: batches spread from 8 AM, at most every 2 hours, last one by 10 PM */
const slotAt = (due, nb, b) => { const d = new Date(due).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }); const gap = nb <= 1 ? 0 : Math.min(120, Math.floor(840 / (nb - 1) / 30) * 30); return new Date(Date.parse(d + 'T08:00:00+06:00') + b * gap * 60000); };
const hm = t => t.toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' });

async function taskMeta(id) {
  if (meta[id]) return meta[id];
  const { data } = await sb.from('tasks').select('id,title,created_at,assigned_to,due_date').eq('id', id).single();
  return (meta[id] = data || {});
}

async function decide(m, ok, after) {
  let note = null;
  if (!ok) { note = prompt('কেন বাতিল করছেন? (সদস্য দেখবেন)'); if (!note || !note.trim()) return; }
  const { error } = await sb.rpc('yg_page_msg_decide', { p_id: m.id, p_ok: ok, p_note: note });
  if (error) return toast(friendlyError(error));
  toast(ok ? '✅ অনুমোদিত — নির্ধারিত সময়ে ১০টা পেজ খুলবে' : '❌ বাতিল করা হয়েছে'); if (after) after();
}

const paceKind = t => /(পেজে মার্কেটিং|ইনভাইট)/.test(t || '') ? 'page' : /কমেন্ট/.test(t || '') ? 'comment' : /গ্রুপ পোস্ট/.test(t || '') ? 'group' : null;
async function paceSlots(taskId) { try { const { data } = await sb.rpc('yg_pace_slots', { p_task: taskId }); return data || []; } catch (e) { return []; } }
window.ygCkAfter = async function (taskId, t, items, box, can) {
  const tm = await taskMeta(taskId);
  const pk = paceKind(tm.title);
  if (!pk || Date.parse(tm.created_at) < CUTOFF) return;
  if (!document.getElementById('pmcss')) document.head.insertAdjacentHTML('beforeend', CSS);
  const slots = await paceSlots(taskId);
  const sorted0 = [...items].sort((a, b) => a.pos - b.pos);
  /* lock icons on parts that are not open yet */
  sorted0.forEach((it, k) => { const sl = slots.find(x => k + 1 >= x.pos_from && k + 1 <= x.pos_to); if (!sl || it.done || Date.now() >= Date.parse(sl.open_at)) return; const el = box && box.querySelector('[data-ck="' + it.id + '"]'); if (!el) return; el.classList.add('pmlock'); const bx = el.querySelector('.ck-b'); if (bx) bx.textContent = '⏰'; });
  if (pk !== 'page') {
    const now = Date.now();
    let h = '<div class="pm" id="pmbox"><h4>⏰ সময়সূচি — সারাদিনে ভাগ করে</h4><div class="mut" style="font-size:11.5px;line-height:1.5">একবারে সব করলে ফেসবুক আইডি লক হয়। প্রতিটা অংশ নির্দিষ্ট সময়ে খুলবে; শেষ সময়ের পর ৩০ মিনিট সুযোগ, তারপর শেষ না করা পর্যন্ত প্রতি ১০ মিনিটে −১ পয়েন্ট।' + (pk === 'group' ? ' পরপর দুইটা গ্রুপ পোস্টের মাঝে কমপক্ষে ৩ মিনিট বিরতি লাগবে।' : '') + '</div>';
    slots.forEach(sl => {
      const part = sorted0.slice(sl.pos_from - 1, sl.pos_to), done = part.every(x => x.done), o = Date.parse(sl.open_at), d = Date.parse(sl.due_at);
      const cls = done ? 'pm-ok' : now < o ? 'pm-lock' : now > d + 30 * 60000 ? 'pm-no' : 'pm-wait';
      const st = done ? '✅ সম্পন্ন' : now < o ? '🔒 খুলবে ' + hm(new Date(o)) : now > d + 30 * 60000 ? '⚠️ সময় পার — পয়েন্ট কাটছে' : '⏳ এখন করুন — শেষ ' + hm(new Date(d));
      h += '<div class="pm-b ' + cls + '">' + (pk === 'comment' ? 'কমেন্ট ' + bn((sl.pos_from - 1) * 10 + 1) + '–' + bn(sl.pos_to * 10) : 'পোস্ট ' + bn(sl.pos_from) + '–' + bn(sl.pos_to)) + ' · ' + hm(new Date(o)) + ' – ' + hm(new Date(d)) + ' · ' + st + '</div>';
    });
    h += '</div>';
    const old0 = document.getElementById('pmbox'); if (old0) old0.remove();
    if (box) box.insertAdjacentHTML('beforebegin', h);
    return;
  }
  const { data: ms } = await sb.from('yg_page_msgs').select('*').eq('task_id', taskId).order('created_at');
  const msgs = ms || [], nb = Math.ceil(items.length / 10);
  const ok = {}, pend = {}, rej = {};
  msgs.forEach(m => { if (m.status === 'approved') ok[m.batch] = m; else if (m.status === 'pending') pend[m.batch] = m; else rej[m.batch] = m; });
  const imgs = await pmImgs(msgs);
  const sorted = [...items].sort((a, b) => a.pos - b.pos);
  /* lock icons on the pages of batches without an approved message */
  sorted.forEach((it, k) => {
    const b = Math.floor(k / 10); if (ok[b] || it.done) return;
    const el = box && box.querySelector('[data-ck="' + it.id + '"]'); if (!el) return;
    el.classList.add('pmlock'); const bx = el.querySelector('.ck-b'); if (bx) bx.textContent = '🔒';
  });
  const mine = tm.assigned_to === state.profile.id;
  const pause = (await sb.from('yg_page_pause').select('task_id').eq('task_id', taskId).maybeSingle()).data;
  const hrAgo = new Date(Date.now() - 3600e3).toISOString();
  const { data: myT } = await sb.from('tasks').select('id,title').eq('assigned_to', tm.assigned_to).gte('due_date', new Date(Date.now() - 864e5).toISOString()).limit(50);
  const pIds = (myT || []).filter(x => paceKind(x.title) === 'page').map(x => x.id);
  const { data: rec } = pIds.length ? await sb.from('yg_task_items').select('done_at').in('task_id', pIds).eq('done', true).gte('done_at', hrAgo) : { data: [] };
  const inHr = (rec || []).length, doneN = items.filter(x => x.done).length;
  const br = (ui.people && ui.people[tm.assigned_to]) || {};
  let h = '<div class="pm" id="pmbox"><h4>✉️ পেজে মেসেজ — সারাদিনে নিজের সুবিধামতো</h4><div class="mut" style="font-size:11.5px;line-height:1.55">সকাল ৮টা থেকে রাত ১১টার মধ্যে যখন খুশি পাঠান। ফেসবুক আইডি নিরাপদ রাখতে <b>ঘণ্টায় সর্বোচ্চ ১২টা পেজ</b>, আর দুইটা পেজের মাঝে কমপক্ষে ২ মিনিট। প্রতি ১০টা পেজের মেসেজ ও পোস্টার আগে অনুমোদন নিতে হবে (চাইলে সকালেই সব জমা দিন)। রাত ১১টার পরেও যতটা পেজ বাকি থাকবে, প্রতিটায় −১।</div>'
    + '<div class="pm-b ' + (pause ? 'pm-no' : 'pm-ok') + '" style="background-color:#fff;border:1px solid #e2e8f0">' + (pause ? '⏸️ ফেসবুক সতর্কতার কারণে আজ থামানো হয়েছে — বাকি পেজের জন্য পয়েন্ট কাটবে না' : '📊 আজ পাঠানো: <b>' + bn(doneN) + '/' + bn(items.length) + '</b> · গত ১ ঘণ্টায়: <b>' + bn(inHr) + '/১২</b>' + (inHr >= 12 ? ' — একটু বিরতি দিন' : '')) + '</div>';
  for (let b = 0; b < nb; b++) {
    const at = new Date(), open = true;
    const r = 'পেজ ' + bn(b * 10 + 1) + '–' + bn(Math.min((b + 1) * 10, items.length));
    const m = ok[b] || pend[b];
    const pic = m && imgs[m.image_path] ? '<a href="' + esc(imgs[m.image_path]) + '" target="_blank" rel="noopener"><img src="' + esc(imgs[m.image_path]) + '" style="display:block;max-width:160px;max-height:160px;border-radius:8px;margin-top:5px;border:1px solid #e2e8f0"></a>' : '';
    if (ok[b]) h += '<div class="pm-b pm-ok">✅ ' + r + ' — অনুমোদিত<q>' + esc(ok[b].body) + '</q>' + pic + '</div>';
    else if (pend[b]) h += '<div class="pm-b pm-wait" data-pm="' + pend[b].id + '">⏳ ' + r + ' — অনুমোদনের অপেক্ষায় (' + when(pend[b].created_at) + ')<q>' + esc(pend[b].body) + '</q>' + pic + (boss() ? '<div class="pm-a"><button class="pm-y" style="background:#dcfce7;color:#166534">✅ অনুমোদন</button><button class="pm-n" style="background:#fee2e2;color:#991b1b">❌ বাতিল</button></div>' : '') + '</div>';
    else {
      h += '<div class="pm-b ' + (rej[b] ? 'pm-no' : 'pm-lock') + '">🔒 ' + r + ' — ' + (rej[b] ? 'মেসেজ বাতিল হয়েছে: ' + esc(rej[b].admin_note || '') + ' — নতুন করে দিন' : 'মেসেজ জমা দেওয়া হয়নি')
        + (mine ? '<button class="btn sm pm-w" data-b="' + b + '" style="margin:6px 0 0;padding:6px 10px">✏️ মেসেজ ও পোস্টার জমা দিন</button><div class="pm-f" data-f="' + b + '" style="display:none"><textarea class="in" rows="4" placeholder="পুরো মেসেজটা লিখুন (আগের মেসেজ থেকে আলাদা)"></textarea><label style="display:block;font-size:12px;font-weight:700;margin-top:6px">🖼️ যে পোস্টার পাঠাবেন</label><input type="file" accept="image/*" class="in" style="margin-top:4px"><button class="btn pm-s" style="margin-top:6px">অনুমোদনের জন্য পাঠান</button></div>' : '') + '</div>';
    }
  }
  if (mine && !pause && doneN < items.length) h += '<button class="btn ghost" id="pmpause" style="margin-top:8px;color:#b45309">⚠️ ফেসবুক সতর্কতা দিয়েছে — আজ থামাতে চাই</button>';
  h += '</div>';
  const old = document.getElementById('pmbox'); if (old) old.remove();
  if (box) box.insertAdjacentHTML('beforebegin', h);
  const pb = document.getElementById('pmbox'); if (!pb) return;
  const refresh = () => viewTask(taskId);
  const pp = document.getElementById('pmpause');
  if (pp) pp.onclick = async () => {
    const note = prompt('ফেসবুক কী সতর্কতা দিয়েছে? (সংক্ষেপে লিখুন — ম্যানেজমেন্ট দেখবেন)'); if (note === null) return;
    const { error } = await sb.rpc('yg_page_pause_set', { p_task: taskId, p_note: note }); if (error) return toast(friendlyError(error));
    toast('⏸️ আজকের জন্য থামানো হয়েছে — ম্যানেজমেন্টকে জানানো হয়েছে'); refresh();
  };
  pb.querySelectorAll('[data-pm]').forEach(el => { const m = msgs.find(x => x.id === el.dataset.pm); const y = el.querySelector('.pm-y'), n = el.querySelector('.pm-n'); if (y) y.onclick = () => decide(m, true, refresh); if (n) n.onclick = () => decide(m, false, refresh); });
  pb.querySelectorAll('.pm-w').forEach(w => w.onclick = () => { const f = pb.querySelector('[data-f="' + w.dataset.b + '"]'); f.style.display = f.style.display === 'none' ? 'block' : 'none'; });
  pb.querySelectorAll('.pm-f').forEach(f => {
    const go = f.querySelector('.pm-s');
    go.onclick = async () => {
      const v = f.querySelector('textarea').value.trim(), file = f.querySelector('input[type=file]').files[0], b = +f.dataset.f;
      if (v.length < 40) return toast('মেসেজ কমপক্ষে ৪০ অক্ষরের হতে হবে');
      if (!file || !/^image\//.test(file.type)) return toast('মেসেজের সাথে যে পোস্টার পাঠাবেন, সেটার ছবি দিন');
      if (file.size > 10 * 1024 * 1024) return toast('ছবি ১০ MB-এর কম হতে হবে');
      go.disabled = true; go.textContent = 'পাঠানো হচ্ছে…';
      const reset = () => { go.disabled = false; go.textContent = 'অনুমোদনের জন্য পাঠান'; };
      const path = state.profile.id + '/pm/' + taskId + '-' + b + '-' + Date.now() + '.' + ((file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg');
      const { error: ue } = await sb.storage.from('proofs').upload(path, file, { contentType: file.type, upsert: false });
      if (ue) { reset(); return toast(friendlyError(ue)); }
      const { data: rs, error } = await sb.rpc('yg_page_msg_submit', { p_task: taskId, p_body: v, p_batch: b, p_image: path });
      if (error) { reset(); return toast(friendlyError(error)); }
      if (rs && rs.blocked) { reset(); return alert(rs.msg); }
      toast('✉️ পাঠানো হয়েছে — অনুমোদন হলে নির্ধারিত সময়ে পেজগুলো খুলবে'); refresh();
    };
  });
};
async function pmImgs(list) {
  const ps = [...new Set(list.map(m => m.image_path).filter(Boolean))]; if (!ps.length) return {};
  try { if (window.ygSign) return await window.ygSign(ps); const { data } = await sb.storage.from('proofs').createSignedUrls(ps, 3600); const o = {}; (data || []).forEach(x => { if (x.signedUrl) o[x.path] = x.signedUrl; }); return o; } catch (e) { return {}; }
}

/* admin: all pending messages in one place */
async function view() {
  if (!boss()) return;
  cleanupChannels(); await loadPeople();
  if (!document.getElementById('pmcss')) document.head.insertAdjacentHTML('beforeend', CSS);
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>✉️ মেসেজ অনুমোদন</h1></div><div class="pad" style="padding-top:6px"><div class="mut" style="font-size:12.5px;line-height:1.55">সদস্যরা সারাদিনের মেসেজ ও পোস্টার আগেই জমা দিতে পারেন — একসাথে দেখে অনুমোদন দিন। অনুমোদিত ১০টা পেজ নির্ধারিত সময়ে খুলবে।</div><div id="pmb"><div class="cen"><div class="spin dark"></div></div></div></div>';
  document.getElementById('bk').onclick = () => go('admin');
  const since = new Date(Date.now() - 2 * 864e5).toISOString();
  const [{ data: pend }, { data: done }] = await Promise.all([
    sb.from('yg_page_msgs').select('*').eq('status', 'pending').order('created_at'),
    sb.from('yg_page_msgs').select('*').neq('status', 'pending').gte('decided_at', since).order('decided_at', { ascending: false }).limit(30)
  ]);
  const nm = u => esc((ui.people[u] || {}).full_name || 'সদস্য');
  const imgs = await pmImgs([...(pend || []), ...(done || [])]);
  const card = (m, act) => '<div class="pm-b ' + (m.status === 'approved' ? 'pm-ok' : m.status === 'rejected' ? 'pm-no' : 'pm-wait') + '" data-pm="' + m.id + '" style="background-color:#fff;border:1px solid #e2e8f0"><b>' + nm(m.user_id) + '</b> · পেজ ' + bn(m.batch * 10 + 1) + '–' + bn(m.batch * 10 + 10) + ' · ' + when(m.created_at) + '<q>' + esc(m.body) + '</q>' + (imgs[m.image_path] ? '<a href="' + esc(imgs[m.image_path]) + '" target="_blank" rel="noopener"><img src="' + esc(imgs[m.image_path]) + '" style="display:block;max-width:200px;max-height:200px;border-radius:8px;margin-top:5px;border:1px solid #e2e8f0"></a>' : (m.image_path ? '' : '<div style="margin-top:3px;color:#b45309">পোস্টার নেই</div>'))
    + (m.admin_note ? '<div style="margin-top:3px">নোট: ' + esc(m.admin_note) + '</div>' : '') + (act ? '<div class="pm-a"><button class="pm-y" style="background:#dcfce7;color:#166534">✅ অনুমোদন</button><button class="pm-n" style="background:#fee2e2;color:#991b1b">❌ বাতিল</button></div>' : '') + '</div>';
  const box = document.getElementById('pmb'); if (!box) return;
  box.innerHTML = '<div class="sec">⏳ অপেক্ষায় — ' + bn((pend || []).length) + '</div>' + ((pend || []).length > 1 ? '<button class="btn" id="pmall" style="margin:6px 0 4px;background:#16a34a">✅ সবগুলো অনুমোদন দিন (' + bn(pend.length) + ')</button>' : '') + ((pend || []).map(m => card(m, true)).join('') || '<div class="empty">কোনো মেসেজ অপেক্ষায় নেই 👍</div>')
    + '<div class="sec" style="margin-top:14px">সাম্প্রতিক সিদ্ধান্ত</div>' + ((done || []).map(m => card(m, false)).join('') || '<div class="empty">—</div>');
  const all = document.getElementById('pmall');
  if (all) all.onclick = async () => {
    if (!confirm('অপেক্ষায় থাকা ' + bn(pend.length) + 'টা মেসেজ (পোস্টারসহ) একসাথে অনুমোদন দেবেন?')) return;
    all.disabled = true; all.textContent = 'অনুমোদন হচ্ছে…'; let bad = 0;
    for (const m of pend) { const { error } = await sb.rpc('yg_page_msg_decide', { p_id: m.id, p_ok: true, p_note: null }); if (error) bad++; }
    toast(bad ? bad + 'টা অনুমোদন করা যায়নি' : '✅ সবগুলো অনুমোদিত'); view();
  };
  box.querySelectorAll('[data-pm]').forEach(el => { const m = (pend || []).find(x => x.id === el.dataset.pm); if (!m) return; el.querySelector('.pm-y').onclick = () => decide(m, true, view); el.querySelector('.pm-n').onclick = () => decide(m, false, view); });
}
window.ygPageMsgs = view;

const _hdl = handleDeepLink;
handleDeepLink = function (href) {
  try { const u = new URL(href || location.href, location.href); if (u.searchParams.get('pm')) { if (location.search) history.replaceState(null, '', location.pathname); if (boss()) return view(); } } catch (e) {}
  return _hdl.apply(this, arguments);
};
}
