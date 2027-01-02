/* ✨ AI post check: banner + caption review before posting (Gemini via Edge Function post-check) */
{
const PC_CSS = '<style id="pccss">'
+ '.pc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:0 12px 10px 46px;background:#fff}'
+ '.pc-row button{border-radius:14px;padding:5px 11px;font-size:12px;font-weight:700;background:linear-gradient(135deg,#EEF2FF,#F5F3FF);color:#4338CA;border:1px solid #C7D2FE}'
+ '.pc-row small{font-size:11.5px;font-weight:700}.pc-ok{color:#15803D}.pc-fix{color:#B45309}.pc-redo{color:#B91C1C}'
+ '.pc-prev{margin-top:8px;max-height:180px;border-radius:12px;display:block;max-width:100%;border:1px solid #e2e8f0}'
+ '.pc-res{margin-top:14px}.pc-score{display:flex;align-items:center;gap:14px;padding:14px;border-radius:18px;color:#fff}'
+ '.pc-score b{font-size:34px;line-height:1}.pc-score span{font-size:14px;font-weight:600;line-height:1.5}'
+ '.pc-score.ok{background:linear-gradient(135deg,#15803D,#22C55E)}.pc-score.fix{background:linear-gradient(135deg,#B45309,#F59E0B)}.pc-score.redo{background:linear-gradient(135deg,#B91C1C,#F43F5E)}'
+ '.pc-sec{margin-top:12px;font-size:13px;font-weight:800;color:#0B2A6F}.pc-li{margin-top:6px;padding:8px 10px;border-radius:10px;font-size:13.2px;line-height:1.55;background:#F8FAFC}'
+ '.pc-li.high{background:#FEF2F2;border-left:3px solid #DC2626}.pc-li.medium{background:#FFFBEB;border-left:3px solid #F59E0B}.pc-li.low{background:#F1F5F9;border-left:3px solid #94A3B8}.pc-li.good{background:#F0FDF4;border-left:3px solid #16A34A}'
+ '.pc-cap{white-space:pre-wrap;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:12px;padding:10px;font-size:13.5px;line-height:1.6;margin-top:6px}'
+ '.pc-t{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid #e8eef6;border-radius:14px;margin-top:8px;background:#fff;width:100%;text-align:left}'
+ '.pc-t b{font-size:13.5px;color:#0B2A6F}.pc-t small{display:block;color:#64748b;font-size:12px;margin-top:2px}.pc-t .sc{font-size:18px;font-weight:800}'
+ '</style>';
const css = () => { if (!document.getElementById('pccss')) document.head.insertAdjacentHTML('beforeend', PC_CSS); };
const VL = { ok: ['✅', 'পোস্ট করা যাবে (৭+)'], fix: ['⛔', 'পোস্ট করা যাবে না — ঠিক করে আবার চেক করুন'], redo: ['❌', 'পোস্ট করা যাবে না — নতুন করে বানাতে হবে'] };
const bn = n => Number(n).toLocaleString('bn-BD');
const cleanTopic = l => String(l || '').replace(/^[^·]*·\s*/, '').trim() || String(l || '');
const pureTopic = l => cleanTopic(l).replace(/\s*→\s*👥.*$/, '').trim();
async function copyTxt(t) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove(); }
  toast('📋 টপিক কপি হয়েছে — ChatGPT-তে পেস্ট করে পোস্ট বানান');
}
const isPostItem = i => (i.pos == null || i.pos < 200) && !/রিঅ্যাক্ট/.test(i.label || '') && !/tiktok/i.test(i.label || '');

async function shrink(file) {
  try {
    const img = await createImageBitmap(file); const m = 1024, s = Math.min(1, m / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', 0.82));
  } catch (e) { return file; }
}
const PASS = 7;
function resultHtml(r) {
  if (r.ai_unavailable) return '<div class="pc-res"><div class="pc-li medium" style="font-size:13.5px"><b>🟡 AI এখন ব্যস্ত বা আজকের লিমিট শেষ।</b><br>আপনার ব্যানার জমা হয়েছে — ম্যানেজমেন্ট পরে নিজে দেখে নেবেন। এখন পোস্ট করে লিংক দিতে পারবেন।<br><span class="mut">ব্যানার ভালোভাবে বানানোর দায়িত্ব আপনার — ম্যানেজমেন্টের রিভিউতে মান খারাপ পাওয়া গেলে ব্যবস্থা নেওয়া হতে পারে।</span></div></div>';
  r.verdict = Number(r.score) >= PASS ? 'ok' : (Number(r.score) >= 4 ? 'fix' : 'redo');
  const v = VL[r.verdict] || VL.fix;
  const li = (a, cls) => (a || []).map(x => '<div class="pc-li ' + (cls || x.severity || 'low') + '">' + (x.where ? (x.where === 'banner' ? '🖼️ ' : '✍️ ') : '') + esc(typeof x === 'string' ? x : x.text) + '</div>').join('');
  return '<div class="pc-res"><div class="pc-score ' + r.verdict + '"><b>' + bn(r.score) + '/১০</b><span>' + v[0] + ' ' + v[1] + '<br>' + esc(r.summary || '') + '</span></div>'
    + (r.verdict !== 'ok' ? '<div class="pc-li high" style="margin-top:8px"><b>⛔ নিয়ম: ৭/১০-এর নিচে স্কোর হলে পোস্ট করা যাবে না।</b> নিচের পরামর্শ মতো ঠিক করে আবার চেক করুন — ৭ বা তার বেশি পেলে তবেই পোস্ট করুন। এই অবস্থায় টাস্কে লিংক জমা হবে না।</div>' : '<div class="pc-li good" style="margin-top:8px">✅ ৭+ পেয়েছেন — পোস্ট করতে পারেন। ছোটখাটো পরামর্শ থাকলে ঠিক করে নিলে আরও ভালো।</div>')
    + '<div class="mut" style="font-size:12px;margin-top:6px">' + (r.banner_match === false ? '🖼️ ব্যানার টপিকের সাথে মিলছে না · ' : r.banner_match ? '🖼️ ব্যানার টপিকের সাথে মিলছে · ' : '') + (r.caption_match === false ? '✍️ ক্যাপশন টপিকের সাথে মিলছে না' : '✍️ ক্যাপশন টপিকের সাথে মিলছে') + '</div>'
    + (r.issues && r.issues.length ? '<div class="pc-sec">⚠️ যা ঠিক করতে হবে</div>' + li(r.issues) : '')
    + (r.spelling && r.spelling.length ? '<div class="pc-sec">🔤 বানান</div>' + r.spelling.map(s => '<div class="pc-li medium"><s>' + esc(s.wrong) + '</s> → <b>' + esc(s.right) + '</b></div>').join('') : '')
    + (r.banner_tips && r.banner_tips.length ? '<div class="pc-sec">🎨 ব্যানারের জন্য পরামর্শ</div>' + li(r.banner_tips, 'low') : '')
    + (r.good && r.good.length ? '<div class="pc-sec">👍 যা ভালো হয়েছে</div>' + li(r.good, 'good') : '')
    + (r.improved_caption ? '<div class="pc-sec">✍️ সাজেস্ট করা ক্যাপশন</div><div class="pc-cap" id="pccap">' + esc(r.improved_caption) + '</div><button class="btn ghost" id="pccp" style="margin-top:8px">📋 ক্যাপশন কপি করুন</button>' : '')
    + '<div class="mut" style="font-size:11px;margin-top:10px">AI-এর পরামর্শ — ১০০% নিখুঁত না। দাম/ভাড়া সবসময় আসল পোর্টাল থেকে মিলিয়ে নিন।</div></div>';
}
function bindCopy(el, r) { const b = el.querySelector('#pccp'); if (b) b.onclick = async () => { try { await navigator.clipboard.writeText(r.improved_caption); toast('কপি হয়েছে ✓'); } catch (e) { toast('কপি করা যায়নি'); } }; }

function checkSheet(o) {
  css(); o = o || {};
  sheet('<h3>✨ পোস্টের আগে AI চেক</h3><p class="mut" style="margin:0">ব্যানার আর ক্যাপশন দিন — AI দেখে বলবে সব ঠিক আছে কিনা, কী বদলাতে হবে।</p>'
    + '<label>টপিক</label>' + (o.topic ? '<div class="pc-li" style="margin-top:4px"><b>' + esc(o.topic) + '</b> <button type="button" id="pccpy" style="border-radius:12px;padding:3px 10px;font-size:12px;font-weight:700;background:#EEF2FF;color:#4338CA;border:1px solid #C7D2FE">📋 কপি</button></div>' : '<input class="in" id="pctp" maxlength="300" placeholder="পোস্টের টপিক লিখুন">')
    + '<label>ব্যানার / পোস্টার</label><input class="in" id="pcimg" type="file" accept="image/*"><img id="pcpv" class="pc-prev" hidden>'
    + '<label>ক্যাপশন</label><textarea class="in" id="pccp0" maxlength="4000" style="min-height:110px" placeholder="যে ক্যাপশন দেবেন সেটা এখানে পেস্ট করুন"></textarea>'
    + '<button class="btn" id="pcgo">✨ চেক করুন</button><div id="pcout"></div>', (el) => {
    const fi = el.querySelector('#pcimg'), pv = el.querySelector('#pcpv');
    const cpy = el.querySelector('#pccpy'); if (cpy) cpy.onclick = () => copyTxt(String(o.topic).replace(/\s*→\s*👥.*$/, '').trim());
    fi.onchange = () => { const f = fi.files[0]; if (f) { pv.src = URL.createObjectURL(f); pv.hidden = false; } };
    el.querySelector('#pcgo').onclick = async () => {
      const topic = o.topic || (el.querySelector('#pctp').value || '').trim(), caption = el.querySelector('#pccp0').value.trim(), f = fi.files[0];
      if (!topic) return toast('টপিক লিখুন');
      if (o.item_id && !f) return toast('ব্যানারের ছবি দিন — ছবি ছাড়া চেক হবে না');
      if (!f && caption.length < 10) return toast('ব্যানার অথবা ক্যাপশন দিন');
      const btn = el.querySelector('#pcgo'), out = el.querySelector('#pcout'); btn.disabled = true; btn.textContent = '⏳ AI দেখছে… (১০–২০ সেকেন্ড)'; out.innerHTML = '';
      try {
        let path = null;
        if (f) { const b = await shrink(f); path = state.profile.id + '/check-' + Date.now() + '.jpg';
          const { error: ue } = await sb.storage.from('proofs').upload(path, b, { contentType: 'image/jpeg' }); if (ue) throw ue; }
        const { data, error } = await sb.functions.invoke('post-check', { body: { topic, caption, image_path: path, task_id: o.task_id || null, item_id: o.item_id || null, title: o.title || '' } });
        if (error) { let m = ''; try { const j = await error.context.json(); m = j.error === 'NO_KEY' ? 'AI চেক এখনো চালু হয়নি (অ্যাডমিন key বসাননি)' : j.error; } catch (e) {} throw new Error(m || 'চেক করা যায়নি, একটু পরে আবার চেষ্টা করুন'); }
        out.innerHTML = resultHtml(data); bindCopy(out, data);
        btn.textContent = '🔁 ঠিক করে আবার চেক করুন'; o.onDone && o.onDone(data);
        setTimeout(() => out.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      } catch (e) { toast(e.message || friendlyError(e)); btn.textContent = '✨ চেক করুন'; }
      btn.disabled = false;
    };
  });
}
window.ygPostCheck = checkSheet;

/* checklist decoration: a "✨ চেক" row under each post item */
let pcCache = null;
async function decorate(taskId) {
  const box = document.getElementById('ckbox'); if (!box || box.dataset.pc) return; box.dataset.pc = '1';
  if (!pcCache || pcCache.task !== taskId) {
    const { data: t } = await sb.from('tasks').select('id,title,assigned_to').eq('id', taskId).single();
    if (!t || !/ফেসবুক পোস্ট|শিফা/.test(t.title)) { pcCache = { task: taskId, skip: true, info: !!(t && /তথ্যভিত্তিক/.test(t.title)), title: t ? t.title : '' }; }
    else {
    const { data: items } = await sb.from('yg_task_items').select('id,label,need_link,done,pos').eq('task_id', taskId).order('pos');
    const ids = (items || []).map(i => i.id);
    const { data: ch } = ids.length ? await sb.from('yg_post_checks').select('id,item_id,user_id,score,verdict,created_at,admin_note,admin_verdict,topic,caption,image_path,result,ai_unavailable').in('item_id', ids).order('created_at', { ascending: false }) : { data: [] };
    const last = {}; (ch || []).forEach(c => { if (!last[c.item_id]) last[c.item_id] = c; });
    pcCache = { task: taskId, t, items: items || [], last };
    }
  }
  if (pcCache.skip && pcCache.info && document.body.contains(box) && !box.querySelector('.pc-infonote')) box.insertAdjacentHTML('afterbegin', '<div class="pc-infonote" style="background:#FEF9C3;border:1px solid #FDE047;color:#713F12;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.55;margin-bottom:10px">⚠️ <b>সতর্কতা:</b> এই পোস্টগুলোতে অ্যাপের AI চেক লাগবে না। তবে যেখানে ব্যানার বানাচ্ছেন (ChatGPT/Gemini ইত্যাদি), সেখান থেকেই ব্যানারটার ১০-এর মধ্যে রেটিং নিন — <b>৭ বা তার বেশি</b> হলে তবেই পোস্ট করুন। একই লিংক দুইবার দেওয়া যাবে না; ম্যানেজমেন্ট যেকোনো সময় র‍্যান্ডম চেক করবেন।</div>');
  if (pcCache.skip && /পোস্ট/.test(pcCache.title || '') && document.body.contains(box)) {
    /* topic copy for post tasks without the AI check (Halal Safaar, MY TRAVELMATE, Shifa, group posts) */
    if (!pcCache.items) { const { data: its } = await sb.from('yg_task_items').select('id,label,done,pos').eq('task_id', taskId).order('pos'); pcCache.items = its || []; }
    css();
    pcCache.items.filter(isPostItem).forEach(i => {
      const b = box.querySelector('[data-ck="' + i.id + '"]'); if (!b || (b.nextElementSibling && b.nextElementSibling.classList.contains('pc-row'))) return;
      if (!pureTopic(i.label)) return;
      b.insertAdjacentHTML('afterend', '<div class="pc-row"><button data-tc="' + i.id + '" style="background:#fff;color:#0B2A6F;border-color:#CBD5E1">📋 টপিক কপি</button></div>');
    });
    box.querySelectorAll('[data-tc]').forEach(btn => btn.onclick = e => { e.stopPropagation(); const it = pcCache.items.find(x => x.id === btn.dataset.tc); if (it) copyTxt(pureTopic(it.label)); });
  }
  if (pcCache.skip || !document.body.contains(box)) return;
  css();
  const mine = pcCache.t.assigned_to === state.profile.id;
  pcCache.items.filter(isPostItem).forEach(i => {
    const b = box.querySelector('[data-ck="' + i.id + '"]'); if (!b) return;
    const c = pcCache.last[i.id], done = b.classList.contains('on'); if (c) c.verdict = Number(c.score) >= PASS ? 'ok' : (Number(c.score) >= 4 ? 'fix' : 'redo');
    const passed = c && (Number(c.score) >= PASS || c.ai_unavailable || c.admin_verdict === 'approved');
    if (!c && (!mine || done)) { if (isMgr() && done && i.need_link) b.insertAdjacentHTML('afterend', '<div class="pc-row"><small class="pc-fix">⚪ AI চেক করা হয়নি</small></div>'); return; }
    if (mine && !done && !passed) {
      b.style.opacity = '.6';
      b.onclick = e => { e.stopPropagation(); e.preventDefault(); toast('🔒 আগে AI চেক করুন — ৭ বা তার বেশি পেলে তবেই টিক/লিংক দেওয়া যাবে'); const bb = box.querySelector('[data-pc="' + i.id + '"]'); if (bb) bb.click(); };
    }
    b.insertAdjacentHTML('afterend', '<div class="pc-row">' + (mine && !done ? '<button data-tc="' + i.id + '" style="background:#fff;color:#0B2A6F;border-color:#CBD5E1">📋 টপিক কপি</button><button data-pc="' + i.id + '">' + (passed ? '✨ আবার চেক' : '✨ আগে AI চেক করুন') + '</button>' : '')
      + (mine && !done && !passed ? '<small class="pc-redo">🔒 ৭+ না পেলে লিংক দেওয়া যাবে না</small>' : '')
      + (c && c.admin_verdict === 'approved' && Number(c.score) < PASS ? '<small class="pc-ok">✅ ম্যানেজমেন্ট অ্যাপ্রুভ করেছে' + (mine && !done ? ' — এখন পোস্ট করে লিংক দিন' : '') + '</small>' + (boss() && c.result ? ' <button data-pv="' + i.id + '" style="background:#fff">বিস্তারিত</button>' : '') : c && c.ai_unavailable ? '<small class="pc-fix">🟡 AI লিমিট শেষ — অ্যাডমিন রিভিউ' + (mine && !done ? ' · এখন লিংক দিতে পারবেন' : '') + '</small>' : c ? '<small class="pc-' + c.verdict + '">' + VL[c.verdict][0] + ' শেষ চেক: ' + bn(c.score) + '/১০' + (passed && mine && !done ? ' — এখন পোস্ট করে লিংক দিন' : '') + '</small>' + (c.result ? ' <button data-pv="' + i.id + '" style="background:#fff">' + (c.admin_note ? '📝 মন্তব্য দেখুন' : 'বিস্তারিত') + '</button>' : '') : '') + '</div>');
  });
  box.querySelectorAll('[data-tc]').forEach(btn => btn.onclick = e => { e.stopPropagation(); const it = pcCache.items.find(x => x.id === btn.dataset.tc); if (it) copyTxt(pureTopic(it.label)); });
  box.querySelectorAll('[data-pv]').forEach(btn => btn.onclick = e => { e.stopPropagation(); const c = pcCache.last[btn.dataset.pv]; if (c) detail(c); });
  box.querySelectorAll('[data-pc]').forEach(btn => btn.onclick = e => {
    e.stopPropagation(); const it = pcCache.items.find(x => x.id === btn.dataset.pc);
    checkSheet({ topic: cleanTopic(it.label), item_id: it.id, task_id: taskId, title: pcCache.t.title, onDone: r => { pcCache.last[it.id] = { score: r.score, verdict: r.verdict, result: r, ai_unavailable: !!r.ai_unavailable }; const bx = document.getElementById('ckbox'); if (bx) { bx.querySelectorAll('.pc-row').forEach(x => x.remove()); delete bx.dataset.pc; decorate(taskId); } } });
  });
}
let pcTimer = null;
const _vtPc = viewTask;
viewTask = async function (id) {
  const r = await _vtPc(id); pcCache = null;
  clearInterval(pcTimer);
  pcTimer = setInterval(() => { const b = document.getElementById('ckbox'); if (!b) { if (!document.getElementById('ss')) clearInterval(pcTimer); return; } if (!b.dataset.pc) decorate(id); }, 800);
  return r;
};

const boss = () => isAdmin() || !!(state.profile && state.profile.observer);
async function detail(c) {
  css(); await loadPeople(); let img = '';
  const nm = id => esc((ui.people[id] || {}).full_name || 'সদস্য');
  if (c.image_path) { try { const data = { signedUrl: (await window.ygSign([c.image_path]))[c.image_path] }; if (data.signedUrl) img = '<div class="pc-sec">🖼️ মেম্বারের ব্যানার</div><a href="' + data.signedUrl + '" target="_blank" rel="noopener"><img class="pc-prev" style="max-height:340px;width:100%;object-fit:contain;background:#f8fafc" src="' + data.signedUrl + '"></a><div class="mut" style="font-size:11px">ছবিতে চাপ দিলে বড় করে দেখা যাবে</div>'; } catch (e) {} }
  sheet('<h3>' + (c.user_id ? nm(c.user_id) : '✨ AI চেক') + '</h3><div class="pc-li"><b>' + esc(c.topic || '') + '</b></div>' + img
    + (c.caption ? '<div class="pc-sec">ক্যাপশন (মেম্বারের)</div><div class="pc-cap">' + esc(c.caption) + '</div>' : '') + resultHtml(c.result || c)
    + (c.admin_note ? '<div class="pc-sec">📝 অ্যাডমিনের মন্তব্য</div><div class="pc-li good">' + esc(c.admin_note) + '</div>' : '')
    + (boss() && c.id && (c.ai_unavailable || c.admin_verdict || Number(c.score) < PASS) ? '<div class="pc-sec">' + (c.ai_unavailable ? '🟡 AI চেক হয়নি — আপনি ব্যানার দেখে সিদ্ধান্ত দিন' : '🛡️ AI-এর রেটিং ভুল মনে হলে আপনি সিদ্ধান্ত দিন — অ্যাপ্রুভ করলে মেম্বার পোস্ট করে লিংক দিতে পারবেন') + '</div>' + (c.admin_verdict ? '<div class="pc-li ' + (c.admin_verdict === 'approved' ? 'good' : 'high') + '"><b>' + (c.admin_verdict === 'approved' ? '✅ অ্যাপ্রুভ করা হয়েছে' : '❌ বাতিল করা হয়েছে') + '</b></div>' : '') + '<div style="display:flex;gap:8px;margin-top:8px"><button class="btn" id="pcap" style="margin:0;background:#16a34a">✅ অ্যাপ্রুভ</button><button class="btn" id="pcrj" style="margin:0;background:#dc2626">❌ বাতিল (ঠিক করতে বলুন)</button></div><div class="mut" style="font-size:12px;margin-top:4px">বাতিল করলে নিচের ঘরে কী ঠিক করতে হবে লিখুন — মেম্বারের কাছে নোটিফিকেশন যাবে, আর আবার চেক না করা পর্যন্ত লিংক দিতে পারবে না।</div>' : '')
    + (boss() && c.id ? '<div class="pc-sec">📝 আপনার মন্তব্য / আরও যা ঠিক করতে হবে</div><textarea class="in" id="pcnt" maxlength="1000" style="min-height:70px" placeholder="AI-এর বাইরে আর কী বদলাতে হবে লিখুন — মেম্বারের কাছে নোটিফিকেশন যাবে">' + esc(c.admin_note || '') + '</textarea><button class="btn" id="pcns">📨 মেম্বারকে পাঠান</button>' : ''),
  (el2, close) => { bindCopy(el2, c.result || {});
    const rv = async ok => { const nt = (el2.querySelector('#pcnt') || {}).value || ''; if (!ok && nt.trim().length < 2) return toast('কী ঠিক করতে হবে, নিচের মন্তব্যের ঘরে লিখুন'); const { error } = await sb.rpc('yg_post_check_review', { p_id: c.id, p_ok: ok, p_note: nt.trim() || null }); if (error) return toast(friendlyError(error)); c.admin_verdict = ok ? 'approved' : 'rejected'; if (!ok) c.ai_unavailable = false; toast(ok ? '✅ অ্যাপ্রুভ করা হয়েছে' : '❌ বাতিল করা হয়েছে — মেম্বারকে জানানো হয়েছে'); close(); };
    const ap = el2.querySelector('#pcap'), rj = el2.querySelector('#pcrj'); if (ap) ap.onclick = () => rv(true); if (rj) rj.onclick = () => rv(false);
    const b = el2.querySelector('#pcns'); if (b) b.onclick = async () => {
    const v = el2.querySelector('#pcnt').value.trim(); if (v.length < 2) return toast('মন্তব্য লিখুন');
    b.disabled = true; const { error } = await sb.rpc('yg_post_check_note', { p_id: c.id, p_note: v }); b.disabled = false;
    if (error) return toast(friendlyError(error)); c.admin_note = v; toast('✅ মেম্বারকে পাঠানো হয়েছে'); close(); }; });
}

/* admin report: today's checks + done post items without a check */
async function report() {
  css(); await loadPeople();
  const from = new Date(); from.setHours(0, 0, 0, 0);
  sheet('<h3>📋 পোস্ট চেক রিপোর্ট (আজ)</h3><div id="pcrp"><div class="cen"><div class="spin dark"></div></div></div>', async el => {
    const box = el.querySelector('#pcrp');
    const { data: ch, error } = await sb.from('yg_post_checks').select('*').gte('created_at', from.toISOString()).order('score', { ascending: true }).limit(300);
    if (error) { box.innerHTML = '<div class="empty">' + esc(friendlyError(error)) + '</div>'; return; }
    const { data: done } = await sb.from('yg_task_items').select('id,label,task_id,done_at').eq('need_link', true).eq('done', true).gte('done_at', from.toISOString()).limit(500);
    const checked = new Set((ch || []).map(c => c.item_id).filter(Boolean));
    const tids = [...new Set((done || []).map(d => d.task_id))];
    const { data: ts } = tids.length ? await sb.from('tasks').select('id,title,assigned_to').in('id', tids) : { data: [] };
    const tm = {}; (ts || []).forEach(t => tm[t.id] = t);
    const miss = (done || []).filter(d => !checked.has(d.id) && tm[d.task_id] && /ফেসবুক পোস্ট|শিফা/.test(tm[d.task_id].title));
    const per = {}; (ch || []).filter(c => !c.ai_unavailable && !c.admin_verdict).forEach(c => { const p = per[c.user_id] = per[c.user_id] || { n: 0, s: 0 }; p.n++; p.s += c.score; });
    const nm = id => esc((ui.people[id] || {}).full_name || 'সদস্য');
    const pend = (ch || []).map((c, i) => [c, i]).filter(([c]) => c.ai_unavailable && !c.admin_verdict);
    box.innerHTML = (pend.length ? '<div class="pc-sec" style="color:#B45309">🟡 আপনার রিভিউ বাকি (' + bn(pend.length) + ') — চাপ দিয়ে অ্যাপ্রুভ বা বাতিল করুন</div>' + pend.map(([c, i]) => '<button class="pc-t" data-x="' + i + '" style="border-color:#F59E0B"><span style="flex:1;min-width:0"><b>' + nm(c.user_id) + '</b><small>' + esc(c.topic || '') + '</small></span><span class="sc pc-fix">🟡</span></button>').join('') : '') + '<div class="pc-sec">👥 সদস্য অনুযায়ী</div>' + (Object.keys(per).length ? Object.entries(per).map(([u, p]) => '<div class="pc-li">' + nm(u) + ' — ' + bn(p.n) + 'টা চেক · গড় স্কোর <b>' + (p.s / p.n).toFixed(1) + '</b></div>').join('') : '<div class="empty">আজ কেউ চেক করেনি</div>')
      + '<div class="pc-sec">🧾 সব চেক (কম স্কোর আগে)</div>' + (ch || []).map((c, i) => '<button class="pc-t" data-x="' + i + '">' + (c.image_path ? '<img data-th="' + esc(c.image_path) + '" style="width:46px;height:46px;border-radius:8px;object-fit:cover;flex:0 0 46px;background:#eef2f7">' : '<span style="width:46px;height:46px;border-radius:8px;flex:0 0 46px;background:#f1f5f9;display:flex;align-items:center;justify-content:center">✍️</span>') + '<span style="flex:1;min-width:0"><b>' + nm(c.user_id) + '</b><small>' + esc(c.topic || '') + (c.admin_note ? ' · 📝' : '') + (c.admin_verdict === 'approved' ? ' · ✅ অ্যাপ্রুভড' : c.admin_verdict === 'rejected' ? ' · ❌ বাতিল' : c.ai_unavailable ? ' · 🟡 রিভিউ বাকি' : '') + '</small></span><span class="sc pc-' + (c.admin_verdict === 'approved' ? 'ok' : c.admin_verdict === 'rejected' ? 'redo' : c.ai_unavailable ? 'fix' : Number(c.score) >= PASS ? 'ok' : 'redo') + '">' + (c.admin_verdict === 'approved' ? '✅' : c.admin_verdict === 'rejected' ? '❌' : c.ai_unavailable ? '🟡' : bn(c.score)) + '</span></button>').join('')
      + '<div class="pc-sec">⚪ চেক ছাড়াই পোস্ট করেছে (' + bn(miss.length) + ')</div>' + (miss.length ? miss.map(d => '<div class="pc-li low">' + nm(tm[d.task_id].assigned_to) + ' — ' + esc(cleanTopic(d.label)) + '</div>').join('') : '<div class="mut" style="font-size:12.5px;margin-top:6px">সবাই চেক করে পোস্ট দিয়েছে 👍</div>');
    box.querySelectorAll('[data-x]').forEach(b => b.onclick = () => detail(ch[+b.dataset.x]));
    const ths = [...box.querySelectorAll('[data-th]')];
    /* thumbnails load only when scrolled into view, and the same link is reused for days so the phone keeps them in its cache (saves data) */
    if (ths.length) {
      const io = new IntersectionObserver(async es => {
        const vis = es.filter(e => e.isIntersecting).map(e => e.target); if (!vis.length) return;
        vis.forEach(i => io.unobserve(i));
        const mp = await window.ygSign(vis.map(i => i.dataset.th));
        vis.forEach(i => { if (mp[i.dataset.th]) { i.loading = 'lazy'; i.src = mp[i.dataset.th]; } });
      }, { rootMargin: '200px' });
      ths.forEach(i => io.observe(i));
    }
  });
}
window.ygPostReport = report;
/* signed links for proof images, cached for 6 days (same link = the phone's cache works, so images aren't downloaded again) */
window.ygSign = async function (paths, bucket) {
  bucket = bucket || 'proofs'; const K = 'yg_su_' + bucket, now = Date.now(), out = {};
  let m = {}; try { m = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) {}
  const need = [];
  [...new Set(paths.filter(Boolean))].forEach(p => { const x = m[p]; if (x && x.e > now + 3600e3) out[p] = x.u; else need.push(p); });
  if (need.length) {
    try {
      const { data } = await sb.storage.from(bucket).createSignedUrls(need, 7 * 86400);
      (data || []).forEach(x => { if (x && x.signedUrl) { out[x.path] = x.signedUrl; m[x.path] = { u: x.signedUrl, e: now + 6 * 86400e3 }; } });
      const ks = Object.keys(m).filter(k => m[k].e > now); if (ks.length > 1500) ks.sort((a, b) => m[a].e - m[b].e).slice(0, ks.length - 1200).forEach(k => delete m[k]);
      Object.keys(m).forEach(k => { if (m[k].e <= now) delete m[k]; });
      try { localStorage.setItem(K, JSON.stringify(m)); } catch (e) { try { localStorage.removeItem(K); } catch (e2) {} }
    } catch (e) {}
  }
  return out;
};
async function openCheck(id) {
  for (let i = 0; i < 20 && !(state.profile && state.profile.id); i++) await new Promise(r => setTimeout(r, 300));
  const { data, error } = await sb.from('yg_post_checks').select('*').eq('id', id).maybeSingle();
  if (error || !data) return toast('চেকটা খুঁজে পাওয়া যায়নি');
  detail(data);
}
if (typeof handleDeepLink === 'function') {
  const _hdl = handleDeepLink;
  handleDeepLink = function (href) {
    try { const u = new URL(href || location.href); const iss = u.searchParams.get('iss'); if (iss) { if (location.search) history.replaceState(null, '', location.pathname); setTimeout(() => { if (iss === 'a' && window.issueDashboard) issueDashboard(); else if (window.reportSheet) reportSheet(); }, 400); return; } const pc = u.searchParams.get('pc'); if (pc) { if (location.search) history.replaceState(null, '', location.pathname); setTimeout(() => openCheck(pc), 400); return; } } catch (e) {}
    return _hdl.apply(this, arguments);
  };
}
try { const q0 = new URLSearchParams(location.search), is0 = q0.get('iss'); if (is0) { history.replaceState(null, '', location.pathname); setTimeout(() => { if (is0 === 'a' && window.issueDashboard) issueDashboard(); else if (window.reportSheet) reportSheet(); }, 2500); } } catch (e) {}
try { const pc0 = new URLSearchParams(location.search).get('pc'); if (pc0) { history.replaceState(null, '', location.pathname); setTimeout(() => openCheck(pc0), 2500); } } catch (e) {}

const _vmPc = viewMenu;
viewMenu = function () {
  const r = _vmPc(); const t = document.querySelector('.tiles');
  if (t && !document.getElementById('m-pchk')) {
    t.insertAdjacentHTML('beforeend', '<button class="tile" id="m-pchk"><span class="ic" style="background:linear-gradient(140deg,#8B5CF6,#4F46E5);font-size:26px">✨</span><b>পোস্ট চেক</b><small>ব্যানার+ক্যাপশন AI যাচাই</small></button>'
      + (boss() ? '<button class="tile" id="m-pchks"><span class="ic" style="background:linear-gradient(140deg,#0EA5E9,#0369A1);font-size:26px">📋</span><b>পোস্ট চেক রিপোর্ট</b><small>আজ কে কেমন করল</small></button>' : ''));
    document.getElementById('m-pchk').onclick = () => checkSheet({});
    const d = document.getElementById('m-pchks'); if (d) d.onclick = report;
  }
  return r;
};
}
