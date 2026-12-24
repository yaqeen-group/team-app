/* 📰 Daily notice (admin): one click → the day's activity as an A4 notice (print → Save as PDF) */
{
const boss = () => (typeof isMgr === 'function' && isMgr()) || !!(state.profile && state.profile.observer);
const bn = n => Number(n || 0).toLocaleString('bn-BD');
const addDay = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dLong = d => new Date(d + 'T06:00:00Z').toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const tm = t => { try { return new Date(t).toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
const LS = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const LSset = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const DEF_WARN = 'প্রতিটি লিংক জমার আগে নিজে খুলে দেখুন — ভুল বা ভুয়া প্রুফ রিজেক্ট হবে এবং −৫ পয়েন্ট কাটা হবে।\nনির্ধারিত সময়ের মধ্যে পোস্ট ও টাস্ক শেষ করুন; দেরি হলে নিয়ম অনুযায়ী পয়েন্ট কাটা হবে।\nঅফিস ছাড়ার আগে জানান এবং ছুটির আবেদন আগেই অ্যাপে দিন।';
const DEF_MOT = 'প্রতিদিনের ছোট ছোট সঠিক কাজই একদিন বড় সাফল্য এনে দেয়। সততা, সময় আর সঠিক কাজ — এই তিনটি ধরে রাখুন। আগামীকাল আরও ভালো হোক, ইনশাআল্লাহ।';
let dnDay = null;

async function collect(day) {
  await loadPeople();
  const from = day + 'T00:00:00+06:00', to = addDay(day, 1) + 'T00:00:00+06:00';
  const people = Object.values(ui.people).filter(p => p.status === 'active' && !p.observer && p.role !== 'admin').sort((a, b) => a.full_name.localeCompare(b.full_name));
  const q = await Promise.all([
    sb.from('tasks').select('id,title,status,assigned_to,due_date,completed_at').gte('due_date', from).lt('due_date', to).limit(1000),
    sb.from('yg_discipline').select('user_id,points,kind,reason,waived').eq('day', day).limit(1000),
    sb.from('yg_meeting_att').select('user_id,meeting,status,late_min,note').eq('day', day),
    sb.from('yg_post_checks').select('user_id,score,ai_unavailable').gte('created_at', from).lt('created_at', to).limit(1000),
    sb.from('daily_reports').select('user_id').eq('report_date', day),
    sb.from('yg_target_logs').select('user_id,target_id,value').eq('log_date', day),
    sb.from('yg_targets').select('id,label,unit,daily').eq('active', true),
    sb.from('leave_requests').select('user_id,scope,reason,start_date,end_date').eq('status', 'approved').or('scope.is.null,scope.neq.reduce').lte('start_date', day).gte('end_date', day),
    sb.from('yg_item_rejects').select('user_id,reason').gte('created_at', from).lt('created_at', to),
    sb.from('yg_proof_flags').select('user_id,reason').gte('created_at', from).lt('created_at', to)
  ]);
  const [tk, dc, mt, pc, rp, tl, tg, lv, rj, fl] = q.map(r => r.data || []);
  const tids = tk.map(t => t.id);
  let items = [];
  for (let i = 0; i < tids.length; i += 150) { const { data } = await sb.from('yg_task_items').select('task_id,done').in('task_id', tids.slice(i, i + 150)); items = items.concat(data || []); }
  const IT = {}; items.forEach(i => { const x = IT[i.task_id] = IT[i.task_id] || [0, 0]; x[0]++; if (i.done) x[1]++; });
  const TG = {}; tg.forEach(t => TG[t.id] = t);
  return people.map(p => {
    const u = p.id, mine = tk.filter(t => t.assigned_to === u);
    const done = mine.filter(t => t.status === 'completed'), onTime = done.filter(t => t.completed_at && t.due_date && t.completed_at <= t.due_date);
    const waived = mine.filter(t => /মওকুফ/.test(t.title || ''));
    const disc = dc.filter(d => d.user_id === u && !d.waived);
    const m = k => { const r = mt.find(x => x.user_id === u && x.meeting === k); return r ? (r.status === 'ok' ? (r.late_min > 0 ? 'দেরি ' + bn(r.late_min) + ' মি.' : 'উপস্থিত') : ({ absent: 'অনুপস্থিত', late: 'দেরি' + (r.late_min > 0 ? ' ' + bn(r.late_min) + ' মি.' : ''), sick: 'অসুস্থ', issue: 'সমস্যা' + (r.note ? ' (' + r.note + ')' : ''), leave: 'ছুটি' })[r.status] || r.status) : '—'; };
    const ai = pc.filter(c => c.user_id === u && !c.ai_unavailable), aiPass = ai.filter(c => c.score >= 7);
    const tgt = tl.filter(l => l.user_id === u && TG[l.target_id]).map(l => TG[l.target_id].label + ' ' + bn(l.value) + (TG[l.target_id].daily ? '/' + bn(TG[l.target_id].daily) : ''));
    return {
      name: p.full_name, total: mine.length - waived.length, done: done.length - waived.filter(t => t.status === 'completed').length, onTime: onTime.length,
      did: done.filter(t => !/মওকুফ/.test(t.title || '')).map(t => { const x = IT[t.id]; return (t.title || '').replace(/^\S+\s/, '') + (x ? ' (' + bn(x[1]) + '/' + bn(x[0]) + ')' : '') + (t.completed_at && t.due_date && t.completed_at > t.due_date ? ' — দেরিতে' : ''); }),
      late: done.length - onTime.length, kinds: disc.filter(d => d.points < 0).map(d => d.kind),
      open: mine.filter(t => t.status !== 'completed' && !/মওকুফ/.test(t.title || '')).map(t => { const x = IT[t.id]; return (t.title || '').replace(/^\S+\s/, '') + (x ? ' (' + bn(x[1]) + '/' + bn(x[0]) + ')' : ''); }),
      mm: m('morning'), mn: m('night'), report: rp.some(r => r.user_id === u),
      ai: ai.length, aiPass: aiPass.length, aiAvg: ai.length ? (ai.reduce((s, c) => s + (Number(c.score) || 0), 0) / ai.length).toFixed(1) : null,
      pts: disc.reduce((s, d) => s + (d.points || 0), 0), minus: disc.filter(d => d.points < 0).map(d => d.reason + ' (' + bn(d.points) + ')'), plus: disc.filter(d => d.points > 0).map(d => d.reason),
      tgt, leave: lv.find(l => l.user_id === u), rej: rj.filter(r => r.user_id === u).map(r => r.reason), flags: fl.filter(f => f.user_id === u).length
    };
  });
}

function noticeHTML(day, rows, notes) {
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  const li = a => a.length ? '<ol>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' : '';
  const logo = new URL('mtm-logo.png', location.href).href;
  const per = rows.map(r => {
    const good = [], bad = [];
    if (r.leave) good.push('ছুটিতে ছিলেন (' + (r.leave.scope === 'full' || !r.leave.scope ? 'পুরো দিন' : ({ morning: 'সকালের মিটিং', night: 'রাতের মিটিং', hours: 'কয়েক ঘণ্টা', remote: 'অফিসে না এসে অনলাইনে কাজ' })[r.leave.scope] || r.leave.scope) + ')');
    if (r.total) (r.done === r.total ? good : bad).push('টাস্ক: ' + bn(r.total) + 'টির মধ্যে ' + bn(r.done) + 'টি সম্পন্ন' + (r.done ? ', সময়মতো ' + bn(r.onTime) + 'টি' : ''));
    r.open.forEach(t => bad.push('অসম্পূর্ণ: ' + t));
    if (r.ai) good.push('AI ব্যানার চেক: ' + bn(r.ai) + 'টি, পাস ' + bn(r.aiPass) + 'টি, গড় ' + bn(r.aiAvg));
    (r.report ? good : bad).push(r.report ? 'ডেইলি রিপোর্ট জমা দিয়েছেন' : 'ডেইলি রিপোর্ট জমা দেননি');
    if (r.tgt.length) good.push('টার্গেট: ' + r.tgt.join(', ')); else if (!r.leave) bad.push('দৈনিক টার্গেট আপডেট করেননি');
    r.plus.forEach(x => good.push(x));
    r.minus.forEach(x => bad.push(x));
    r.rej.forEach(x => bad.push('রিজেক্ট হয়েছে: ' + x));
    if (r.flags) bad.push('সিস্টেমে সন্দেহজনক প্রুফ: ' + bn(r.flags) + 'টি');
    const todo = [], k = r.kinds, has = x => k.includes(x);
    if (!r.leave) {
      if (r.open.length) todo.push('অসম্পূর্ণ ' + bn(r.open.length) + 'টি টাস্ক আগামীকাল সকালের মধ্যে শেষ করুন।');
      if (r.late || has('late_task')) todo.push('কাজ সারাদিনে ভাগ করে নিন, যাতে ডেডলাইনের আগে শেষ হয়।');
      if (has('post_late')) todo.push('পোস্ট নির্ধারিত সময়ের ৩০ মিনিটের মধ্যে দিন — আগের রাতে ব্যানার ও ক্যাপশন তৈরি রাখুন।');
      if (r.rej.length || r.flags || has('manual')) todo.push('প্রতিটি লিংক জমার আগে নিজে খুলে মিলিয়ে নিন — ভুল লিংক রিজেক্ট হবে।');
      if (r.ai && r.aiPass < r.ai) todo.push('ব্যানার জমার আগে ভাষা, বানান ও লেখা কাটা গেছে কিনা দেখে নিন — প্রথম চেকেই পাস করার চেষ্টা করুন।');
      if (!r.report) todo.push('প্রতিদিন রাতে ডেইলি রিপোর্ট জমা দিন।');
      if (!r.tgt.length) todo.push('রাতের মিটিংয়ের আগে দৈনিক টার্গেট আপডেট করুন — অর্জন না হলেও ০ লিখুন।');
      if (/অনুপস্থিত|দেরি/.test(r.mm + r.mn) || has('meet_absent') || has('meet_late')) todo.push('মিটিংয়ে সময়মতো যোগ দিন; না পারলে আগেই অ্যাপে জানান।');
      if (has('checkout_missing')) todo.push('শিফট শেষে সময়মতো চেক-আউট করুন।');
    }
    const did = r.did.length ? '<div class="d"><b>আজ যা করেছেন</b>' + li(r.did) + '</div>' : '';
    const imp = todo.length ? '<div class="i"><b>উন্নতির জন্য করণীয়</b>' + li(todo) + '</div>' : (r.leave ? '' : '<div class="g"><b>চমৎকার!</b> আজ কোনো ঘাটতি পাওয়া যায়নি — এভাবেই চালিয়ে যান।</div>');
    return '<div class="mem"><h3>' + esc(r.name) + '</h3>' + did + (good.length ? '<div class="g"><b>ভালো দিক</b>' + li(good) + '</div>' : '') + (bad.length ? '<div class="b"><b>ঘাটতি ও ভুল</b>' + li(bad) + '</div>' : '') + imp + '</div>';
  }).join('');
  const tbl = '<table><tr><th>সদস্য</th><th>টাস্ক</th><th>সকাল</th><th>রাত</th><th>রিপোর্ট</th><th>AI পাস</th><th>পয়েন্ট</th></tr>'
    + rows.map(r => '<tr><td>' + esc(r.name) + '</td><td>' + (r.total ? bn(r.done) + '/' + bn(r.total) : '—') + '</td><td>' + r.mm + '</td><td>' + r.mn + '</td><td>' + (r.report ? 'হ্যাঁ' : 'না') + '</td><td>' + (r.ai ? bn(r.aiPass) + '/' + bn(r.ai) : '—') + '</td><td class="' + (r.pts < 0 ? 'neg' : '') + '">' + (r.pts > 0 ? '+' : '') + bn(r.pts) + '</td></tr>').join('') + '</table>';
  return '<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MY TRAVELMATE দৈনিক নোটিশ ' + day + '</title>'
    + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap">'
    + '<style>@page{size:A4;margin:14mm 14mm 16mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"Hind Siliguri",sans-serif;color:#1b2236;font-size:11.5pt;line-height:1.55;margin:0;background:#fff}'
    + '.bar{position:sticky;top:0;background:#0B2A6F;color:#fff;padding:10px;text-align:center}.bar button{font:inherit;font-weight:700;background:#F2B705;color:#3a2a00;border:0;border-radius:10px;padding:9px 18px;margin:0 4px}'
    + '.pg{max-width:190mm;margin:0 auto;padding:10px}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #0B2A6F;padding-bottom:8px}.hd img{height:48px}.hd .r{text-align:right;font-size:10pt;color:#475569}'
    + 'h1{text-align:center;color:#0B2A6F;font-size:18pt;margin:12px 0 2px}.sub{text-align:center;color:#475569;margin-bottom:10px}h2{color:#0B2A6F;font-size:13pt;border-left:5px solid #0B2A6F;padding-left:8px;margin:14px 0 6px}'
    + 'table{width:100%;border-collapse:collapse;font-size:10.5pt}th{background:#0B2A6F;color:#fff;padding:5px}td{border:1px solid #cbd5e1;padding:4px 6px;text-align:center}td:first-child{text-align:left;font-weight:600}.neg{color:#B91C1C;font-weight:700}'
    + '.mem{border:1px solid #dbe3f0;border-radius:8px;padding:6px 10px;margin:8px 0;break-inside:avoid}.mem h3{margin:0 0 3px;color:#0B2A6F;font-size:12pt}.g{border-left:4px solid #16a34a;padding-left:8px;margin:4px 0}.b{border-left:4px solid #dc2626;padding-left:8px;margin:4px 0}.d{border-left:4px solid #64748b;padding-left:8px;margin:4px 0}.i{border-left:4px solid #2563eb;padding-left:8px;margin:4px 0;background:#f5f8ff}ol{margin:2px 0 2px 18px;padding:0}'
    + '.box{border-radius:8px;padding:8px 12px;margin:8px 0;break-inside:avoid}.up{background:#eff6ff;border-left:5px solid #2563eb}.wr{background:#fef2f2;border-left:5px solid #dc2626}.mo{background:#fffbeb;border:1.5px dashed #0B2A6F;font-style:italic}'
    + '.sign{margin-top:22px;text-align:right}.sign b{font-size:13pt}@media print{.bar{display:none}.pg{padding:0}}</style></head><body>'
    + '<div class="bar"><button onclick="print()">📄 PDF সেভ / প্রিন্ট</button><button onclick="close()">✕ বন্ধ</button></div><div class="pg">'
    + '<div class="hd"><img src="' + logo + '" alt="MY TRAVELMATE"><div class="r">তারিখ: ' + dLong(day) + '<br>তৈরি: ' + tm(new Date()) + '</div></div>'
    + '<h1>দৈনিক কার্যক্রম নোটিশ</h1><div class="sub">' + dLong(day) + ' — সারাদিনের কাজের হিসাব (অ্যাপের রেকর্ড থেকে)</div>'
    + (lines(notes.up).length ? '<h2>আজকের আপডেট ও ঘোষণা</h2><div class="box up">' + li(lines(notes.up)) + '</div>' : '')
    + '<h2>এক নজরে</h2>' + tbl + '<h2>সদস্যভিত্তিক বিবরণ</h2>' + per
    + (lines(notes.warn).length ? '<h2>সতর্কতা</h2><div class="box wr">' + li(lines(notes.warn)) + '</div>' : '')
    + (String(notes.mot || '').trim() ? '<div class="box mo">' + esc(notes.mot.trim()).replace(/\n/g, '<br>') + '</div>' : '')
    + '<div class="sign"><b>টিম ম্যানেজমেন্ট</b><br>MY TRAVELMATE</div></div></body></html>';
}

async function view(day) {
  if (!boss()) return;
  cleanupChannels();
  dnDay = day || dnDay || todayDhaka();
  const kUp = 'yg_dn_up_' + dnDay;
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>📰 দৈনিক নোটিশ</h1></div><div class="pad" style="padding-top:6px">'
    + '<div class="mut" style="font-size:12.5px;line-height:1.55">দিনের সব হিসাব (টাস্ক, মিটিং, রিপোর্ট, AI চেক, টার্গেট, পয়েন্ট, রিজেক্ট) অ্যাপ নিজে বসাবে। নিচের ঘরগুলোতে আপনার কথা লিখুন, তারপর "নোটিশ তৈরি" চাপুন → PDF সেভ করে গ্রুপে দিন।</div>'
    + '<div style="display:flex;gap:8px;align-items:center;margin-top:10px"><button class="btn ghost" id="dnp" style="margin:0;width:auto;padding:8px 12px">‹</button><input class="in" type="date" id="dnd" value="' + dnDay + '" style="margin:0;flex:1"><button class="btn ghost" id="dnn" style="margin:0;width:auto;padding:8px 12px">›</button></div>'
    + '<label>আজকের আপডেট ও ঘোষণা (প্রতি লাইনে একটি)</label><textarea class="in" id="dnu" rows="4" placeholder="যেমন: আগামীকাল সকাল ৯:১৫-এ মিটিং">' + esc(LS(kUp)) + '</textarea>'
    + '<label>সতর্কতা (প্রতি লাইনে একটি)</label><textarea class="in" id="dnw" rows="4">' + esc(LS('yg_dn_warn') || DEF_WARN) + '</textarea>'
    + '<label>মোটিভেশন</label><textarea class="in" id="dnm" rows="3">' + esc(LS('yg_dn_mot') || DEF_MOT) + '</textarea>'
    + '<button class="btn" id="dngo">📄 নোটিশ তৈরি করুন</button><div class="mut" style="font-size:11.5px;margin-top:6px">সতর্কতা ও মোটিভেশন পরের বারের জন্য মনে রাখা হবে। নোটিশ নতুন ট্যাবে খুলবে — সেখানে "PDF সেভ" চাপুন (প্রিন্টারে "Save as PDF" বেছে নিন)।</div></div>';
  document.getElementById('bk').onclick = () => go('admin');
  document.getElementById('dnp').onclick = () => view(addDay(dnDay, -1));
  document.getElementById('dnn').onclick = () => { if (dnDay < todayDhaka()) view(addDay(dnDay, 1)); };
  document.getElementById('dnd').onchange = e => e.target.value && view(e.target.value);
  const bt = document.getElementById('dngo');
  bt.onclick = async () => {
    const notes = { up: document.getElementById('dnu').value, warn: document.getElementById('dnw').value, mot: document.getElementById('dnm').value };
    LSset(kUp, notes.up); LSset('yg_dn_warn', notes.warn); LSset('yg_dn_mot', notes.mot);
    const w = window.open('', '_blank');
    bt.disabled = true; bt.textContent = 'তৈরি হচ্ছে…';
    try {
      const rows = await collect(dnDay);
      const html = noticeHTML(dnDay, rows, notes);
      if (w) { w.document.open(); w.document.write(html); w.document.close(); if (window.ygLang && ygLang() === 'en' && window.ygTrDoc) { try { w.document.documentElement.lang = 'en'; await ygTrDoc(w.document.body); } catch (e) {} } }
      else { const u = URL.createObjectURL(new Blob([html], { type: 'text/html' })); location.href = u; }
    } catch (e) { if (w) w.close(); toast('নোটিশ তৈরি করা যায়নি: ' + friendlyError(e)); }
    bt.disabled = false; bt.textContent = '📄 নোটিশ তৈরি করুন';
  };
}
window.ygDailyNotice = view;
}
