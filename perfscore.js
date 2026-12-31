/* 📊 Monthly performance score → salary statement (fixed part + performance part) */
{
const admin = () => typeof isAdmin === 'function' && isAdmin();
const boss = () => (typeof isMgr === 'function' && isMgr()) || !!(state.profile && state.profile.observer);
const bn = (n, d) => Number(n || 0).toLocaleString('bn-BD', { maximumFractionDigits: d == null ? 1 : d });
const tk = n => '৳' + bn(n, 0);
const mAdd = (m, k) => { const x = new Date(m + 'T00:00:00Z'); x.setUTCMonth(x.getUTCMonth() + k); return x.toISOString().slice(0, 10); };
const mName = m => new Date(m + 'T06:00:00Z').toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' });
const thisMonth = () => todayDhaka().slice(0, 8) + '01';
const SLABS = [[90, 100], [80, 90], [70, 75], [60, 50], [0, 25]];
const CSS = '<style id="pscss">.ps-c{background:#fff;border-radius:16px;padding:12px 14px;margin-top:10px;box-shadow:0 4px 14px rgba(11,42,111,.07)}.ps-row{display:flex;justify-content:space-between;align-items:center;gap:8px}.ps-big{font-size:28px;font-weight:800;color:#0B2A6F}.ps-bar{height:8px;background:#e8edf3;border-radius:6px;margin-top:6px;overflow:hidden}.ps-bar i{display:block;height:100%;border-radius:6px}.ps-k{margin-top:10px}.ps-k b{font-size:13.5px}.ps-k small{display:block;color:#64748b;font-size:11.5px;line-height:1.45;margin-top:2px}.ps-tag{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:#fef3c7;color:#92400e}.ps-sal td{padding:5px 2px;font-size:13px}.ps-sal td:last-child{text-align:right;font-weight:700}</style>';
let psMonth = null;
const col = (v, max) => { const r = v / max; return r >= .85 ? '#16a34a' : r >= .65 ? '#2563eb' : r >= .45 ? '#f59e0b' : '#dc2626'; };

function parts(s) {
  return [
    ['সততা', s.integrity, 30, 'ভুয়া/রিজেক্ট হওয়া প্রুফ ' + bn(s.proofs, 0) + 'টি (প্রতিটি −৫)' + (s.integ ? ', সততা লঙ্ঘন ' + bn(s.integ, 0) + 'টি (প্রতিটি −১০)' : '')],
    ['শৃঙ্খলা পয়েন্ট', s.discipline, 25, 'এই মাসের নিট শৃঙ্খলা পয়েন্ট ' + (s.net > 0 ? '+' : '') + bn(s.net, 0) + ' (মাফ হওয়া বাদে; প্রতি −৮ পয়েন্টে স্কোর −১)'],
    ['কাজ সম্পন্ন ও সময়মতো', s.work, 20, 'টাস্ক ' + bn(s.tasks, 0) + 'টির মধ্যে সম্পন্ন ' + bn(s.done, 0) + 'টি, সময়মতো ' + bn(s.on_time, 0) + 'টি'],
    ['মিটিং উপস্থিতি', s.meet, 10, 'মিটিং ' + bn(s.meetings, 0) + 'টির মধ্যে উপস্থিত ' + bn(s.meet_ok) + ' (দেরি = অর্ধেক)'],
    ['টার্গেট অর্জন', s.target, 10, s.has_targets ? 'দৈনিক লক্ষ্যের তুলনায় গড় অর্জন ' + bn(s.target * 10, 0) + '%' : 'টার্গেট নির্ধারিত নেই — পূর্ণ নম্বর'],
    ['রিপোর্ট ও আপডেট', s.report, 5, s.daily_report ? 'ডেইলি রিপোর্ট ' + bn(s.report_days, 0) + '/' + bn(s.work_days, 0) + ' দিন' + (s.has_targets ? ', টার্গেট আপডেট ' + bn(s.update_days, 0) + '/' + bn(s.work_days, 0) + ' দিন' : '') : 'প্রযোজ্য নয়']
  ];
}
const tips = s => parts(s).map(p => [p[0], p[1] / p[2]]).sort((a, b) => a[1] - b[1]).filter(p => p[1] < .8).slice(0, 2).map(p => ({
  'সততা': 'প্রতিটি লিংক/প্রুফ জমার আগে নিজে খুলে মিলিয়ে নিন — ভুয়া প্রুফ সবচেয়ে বেশি নম্বর কাটে।',
  'শৃঙ্খলা পয়েন্ট': 'দেরি, মিটিং মিস ও শোকজ এড়িয়ে চলুন — প্রতিটি কাটা পয়েন্ট স্কোর কমায়।',
  'কাজ সম্পন্ন ও সময়মতো': 'প্রতিদিনের টাস্ক ডেডলাইনের আগে শেষ করুন; কাজ সারাদিনে ভাগ করে নিন।',
  'মিটিং উপস্থিতি': 'সকাল ও রাতের মিটিংয়ে সময়মতো যোগ দিন; না পারলে আগেই ছুটির আবেদন দিন।',
  'টার্গেট অর্জন': 'প্রতিদিনের লক্ষ্য মাথায় রেখে লিড ফলো-আপ করুন; অর্জন সঠিকভাবে লিখুন।',
  'রিপোর্ট ও আপডেট': 'প্রতিদিন রাতে ডেইলি রিপোর্ট ও টার্গেট আপডেট দিন।'
})[p[0]]);

function stmtHTML(s, full) {
  const P = parts(s);
  return '<div class="ps-c"><div class="ps-row"><div><b style="font-size:16px">' + esc(s.name) + '</b><div class="mut" style="font-size:12px">' + mName(s.from) + ' · ' + bn(s.work_days, 0) + ' কর্মদিবস' + (s.leave_days ? ' (ছুটি ' + bn(s.leave_days, 0) + ' দিন বাদে)' : '') + '</div></div><div style="text-align:right"><div class="ps-big">' + bn(s.total) + '%</div><div class="mut" style="font-size:11px">মাসিক স্কোর</div></div></div>'
    + (s.trial ? '<div style="margin-top:6px"><span class="ps-tag">পরীক্ষামূলক মাস — বেতনে প্রভাব নেই</span></div>' : '')
    + (full ? P.map(p => '<div class="ps-k"><div class="ps-row"><b>' + p[0] + '</b><b style="color:' + col(p[1], p[2]) + '">' + bn(p[1]) + ' / ' + bn(p[2], 0) + '</b></div><div class="ps-bar"><i style="width:' + Math.round(p[1] / p[2] * 100) + '%;background:' + col(p[1], p[2]) + '"></i></div><small>' + p[3] + '</small></div>').join('')
      + '<div class="ps-k"><b>পারফরমেন্স অংশ: ' + bn(s.slab, 0) + '%</b><small>৯০+ = ১০০% · ৮০–৮৯ = ৯০% · ৭০–৭৯ = ৭৫% · ৬০–৬৯ = ৫০% · ৬০-এর নিচে = ২৫%</small></div>'
      + (s.base ? '<table class="ps-sal" style="width:100%;margin-top:8px;border-top:1px solid #e2e8f0"><tr><td>মূল বেতন</td><td>' + tk(s.base) + '</td></tr><tr><td>স্থির অংশ (' + bn(s.fixed_pct, 0) + '%)</td><td>' + tk(s.fixed_amt) + '</td></tr><tr><td>পারফরমেন্স অংশ (' + bn(100 - s.fixed_pct, 0) + '% × ' + bn(s.slab, 0) + '%)</td><td>' + tk(s.perf_amt) + '</td></tr><tr><td><b>' + (s.trial ? 'হিসাব অনুযায়ী (এ মাসে প্রযোজ্য নয়)' : 'প্রাপ্য বেতন') + '</b></td><td style="color:#0B2A6F">' + tk(s.payable) + '</td></tr></table>' : '<div class="mut" style="font-size:12px;margin-top:8px">মূল বেতন এখনো সেট করা হয়নি।</div>')
      + (tips(s).length ? '<div class="ps-k"><b>উন্নতির জন্য</b>' + tips(s).map(t => '<small>• ' + t + '</small>').join('') + '</div>' : '<div class="ps-k"><b style="color:#16a34a">চমৎকার! সব জায়গায় ভালো করছেন।</b></div>')
      : '<div class="ps-row" style="margin-top:6px"><span class="mut" style="font-size:12px">পারফরমেন্স অংশ ' + bn(s.slab, 0) + '%' + (s.base ? ' · প্রাপ্য ' + tk(s.payable) : '') + '</span><span style="font-size:12px;color:#2563eb;font-weight:700">বিস্তারিত ›</span></div>')
    + '</div>';
}

const RULES = [
  ['সততা', 30, 'শুরুতে পূর্ণ ৩০। প্রতিটি ভুয়া বা ম্যানেজমেন্ট-রিজেক্ট হওয়া প্রুফে −৫, প্রতিটি সততা লঙ্ঘনে (যেমন কাস্টমারকে ভুল তথ্য, মিথ্যা রিপোর্ট) −১০।'],
  ['শৃঙ্খলা পয়েন্ট', 25, 'মাসের নিট শৃঙ্খলা পয়েন্ট থেকে হিসাব (মাফ হওয়া বাদে)। প্রতি −৮ পয়েন্টে স্কোর থেকে ১ কাটে; ভালো কাজের + পয়েন্ট কাটা অংশ পূরণ করে।'],
  ['কাজ সম্পন্ন ও সময়মতো', 20, 'মাসের সব টাস্কের মধ্যে কতগুলো সম্পন্ন (১২) আর কতগুলো ডেডলাইনের আগে (৮)। ছুটির কারণে মওকুফ টাস্ক হিসাবের বাইরে।'],
  ['মিটিং উপস্থিতি', 10, 'সকাল ও রাতের মিটিংয়ে উপস্থিতির হার। দেরি করলে অর্ধেক; ছুটি বা অসুস্থতার দিন হিসাবের বাইরে।'],
  ['টার্গেট অর্জন', 10, 'দৈনিক লক্ষ্যের তুলনায় মাসে মোট কতটা অর্জন হয়েছে তার গড়। টার্গেট পূরণ না হলেও এখানে শুধু ১০ নম্বরের প্রভাব।'],
  ['রিপোর্ট ও আপডেট', 5, 'কর্মদিবসের কত দিন ডেইলি রিপোর্ট (৩) আর দৈনিক টার্গেট আপডেট (২) দিয়েছেন।']
];
function rulesHTML(score) {
  const cur = score == null ? -1 : SLABS.findIndex(x => score >= x[0]);
  const range = ['৯০% – ১০০%', '৮০% – ৮৯%', '৭০% – ৭৯%', '৬০% – ৬৯%', '৬০%-এর নিচে'];
  return '<div class="ps-c"><b style="font-size:15px">📘 মাসিক স্কোর কীভাবে হিসাব হয়</b><div class="mut" style="font-size:12px;line-height:1.55;margin-top:4px">৬টি বিষয়ে মোট ১০০ নম্বর — তাই স্কোরটাই আপনার শতাংশ (%)। স্কোর প্রতিদিন অ্যাপের রেকর্ড থেকে নিজে আপডেট হয়; চলতি মাসের হিসাব আজ পর্যন্ত। অনুমোদিত পুরো দিনের ছুটি কর্মদিবস থেকে বাদ যায়।</div>'
    + '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:12.5px">' + RULES.map(r => '<tr style="border-top:1px solid #eef1f5"><td style="padding:6px 4px;vertical-align:top;width:30%"><b>' + r[0] + '</b></td><td style="padding:6px 4px;vertical-align:top;width:12%;text-align:center;font-weight:800;color:#0B2A6F">' + bn(r[1], 0) + '</td><td style="padding:6px 4px;color:#475569;line-height:1.45">' + r[2] + '</td></tr>').join('') + '<tr style="border-top:2px solid #0B2A6F"><td style="padding:6px 4px"><b>মোট</b></td><td style="text-align:center;font-weight:800;color:#0B2A6F">১০০</td><td></td></tr></table></div>'
    + '<div class="ps-c"><b style="font-size:15px">💰 স্কোর অনুযায়ী বেতন</b><div class="mut" style="font-size:12px;line-height:1.55;margin-top:4px">বেতনের ৭৫% স্থির অংশ — স্কোর যা-ই হোক, পুরোটা পাবেন। বাকি ২৫% পারফরমেন্স অংশ — মাসিক স্কোর অনুযায়ী নিচের হারে পাবেন।</div>'
    + '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:13px"><tr style="background:#0B2A6F;color:#fff"><th style="padding:6px;text-align:left">মাসিক স্কোর</th><th style="padding:6px">পারফরমেন্স অংশ</th><th style="padding:6px">মোট বেতন</th></tr>'
    + SLABS.map((x, k) => '<tr style="border-top:1px solid #eef1f5;' + (k === cur ? 'background:#ecfdf5;font-weight:800' : '') + '"><td style="padding:6px">' + range[k] + (k === cur ? ' ← আপনি' : '') + '</td><td style="padding:6px;text-align:center">' + bn(x[1], 0) + '%</td><td style="padding:6px;text-align:center">' + bn(75 + 25 * x[1] / 100, 2) + '%</td></tr>').join('')
    + '</table><div class="mut" style="font-size:11.5px;line-height:1.5;margin-top:6px">উদাহরণ: বেতন ১০,০০০ টাকা ও স্কোর ৮৫% হলে — স্থির ৭,৫০০ + পারফরমেন্স ২,৫০০-এর ৯০% = ২,২৫০ → মোট ৯,৭৫০ টাকা। ৯০%+ স্কোরে পুরো বেতন, সাথে মাসের সেরার স্বীকৃতি। কোনো পয়েন্ট ভুল মনে হলে Appeal থেকে আবেদন করুন।</div></div>';
}

function printStmt(s) {
  const P = parts(s), w = window.open('', '_blank'); if (!w) return toast('পপ-আপ খোলা যায়নি');
  const logo = new URL('mtm-logo.png', location.href).href;
  w.document.write('<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>Performance ' + esc(s.name) + ' ' + s.from.slice(0, 7) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap"><style>@page{size:A4;margin:16mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}body{font-family:"Hind Siliguri",sans-serif;color:#1b2236;font-size:11.5pt;margin:0}.bar{background:#0B2A6F;text-align:center;padding:10px}.bar button{font:inherit;font-weight:700;background:#F2B705;border:0;border-radius:10px;padding:8px 16px}.pg{max-width:180mm;margin:0 auto;padding:10px}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #0B2A6F;padding-bottom:8px}.hd img{height:46px}h1{text-align:center;color:#0B2A6F;font-size:17pt;margin:12px 0 4px}table{width:100%;border-collapse:collapse;margin-top:8px}th{background:#0B2A6F;color:#fff;padding:6px;text-align:left}td{border:1px solid #cbd5e1;padding:5px 7px}.r{text-align:right}.tot td{font-weight:700;background:#eff6ff}.note{background:#fffbeb;border-left:5px solid #f59e0b;padding:8px 12px;margin-top:10px}.sign{margin-top:26px;text-align:right}@media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">📄 PDF সেভ / প্রিন্ট</button></div><div class="pg">'
    + '<div class="hd"><img src="' + logo + '"><div style="text-align:right;font-size:10pt;color:#475569">' + mName(s.from) + '<br>হিসাব: ' + s.from + ' থেকে ' + s.to + '</div></div><h1>মাসিক পারফরমেন্স স্টেটমেন্ট</h1><div style="text-align:center"><b>' + esc(s.name) + '</b> · কর্মদিবস ' + bn(s.work_days, 0) + (s.leave_days ? ' (ছুটি ' + bn(s.leave_days, 0) + ' দিন বাদে)' : '') + '</div>'
    + '<table><tr><th>বিষয়</th><th class="r">প্রাপ্ত / পূর্ণ</th><th>বিবরণ</th></tr>' + P.map(p => '<tr><td>' + p[0] + '</td><td class="r">' + bn(p[1]) + ' / ' + bn(p[2], 0) + '</td><td>' + p[3] + '</td></tr>').join('') + '<tr class="tot"><td>মোট স্কোর</td><td class="r">' + bn(s.total) + '%</td><td>পারফরমেন্স অংশ: ' + bn(s.slab, 0) + '%</td></tr></table>'
    + (s.base ? '<table><tr><th>বেতন</th><th class="r">টাকা</th></tr><tr><td>মূল বেতন</td><td class="r">' + tk(s.base) + '</td></tr><tr><td>স্থির অংশ (' + bn(s.fixed_pct, 0) + '%)</td><td class="r">' + tk(s.fixed_amt) + '</td></tr><tr><td>পারফরমেন্স অংশ (' + bn(100 - s.fixed_pct, 0) + '% × ' + bn(s.slab, 0) + '%)</td><td class="r">' + tk(s.perf_amt) + '</td></tr><tr class="tot"><td>' + (s.trial ? 'হিসাব অনুযায়ী (পরীক্ষামূলক মাস — প্রযোজ্য নয়)' : 'প্রাপ্য বেতন') + '</td><td class="r">' + tk(s.payable) + '</td></tr></table>' : '')
    + '<div class="note">স্কোরের স্তর: ৯০+ = ১০০% · ৮০–৮৯ = ৯০% · ৭০–৭৯ = ৭৫% · ৬০–৬৯ = ৫০% · ৬০-এর নিচে = ২৫%। কোনো পয়েন্ট নিয়ে আপত্তি থাকলে অ্যাপের Appeal থেকে আবেদন করুন।' + (tips(s).length ? '<br><b>উন্নতির জন্য:</b> ' + tips(s).join(' ') : '') + '</div>'
    + '<div class="sign"><b>টিম ম্যানেজমেন্ট</b><br>MY TRAVELMATE</div></div></body></html>');
  w.document.close();
  if (window.ygLang && ygLang() === 'en' && window.ygTrDoc) { try { w.document.documentElement.lang = 'en'; ygTrDoc(w.document.body); } catch (e) {} }
}

async function load(month) {
  const { data, error } = await sb.rpc('yg_month_score', { p_month: month });
  if (error) throw error; return data || [];
}

async function view(month, uid) {
  cleanupChannels();
  if (!document.getElementById('pscss')) document.head.insertAdjacentHTML('beforeend', CSS);
  psMonth = month || psMonth || thisMonth();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>📊 মাসিক পারফরমেন্স</h1></div><div class="pad" style="padding-top:6px"><div style="display:flex;gap:8px;align-items:center"><button class="btn ghost" id="psp" style="margin:0;width:auto;padding:8px 12px">‹</button><div style="flex:1;text-align:center;font-weight:700">' + mName(psMonth) + '</div><button class="btn ghost" id="psn" style="margin:0;width:auto;padding:8px 12px">›</button></div><div id="psb"><div class="cen"><div class="spin dark"></div></div></div></div>';
  document.getElementById('bk').onclick = () => uid && boss() ? view(psMonth) : go(boss() ? 'admin' : 'menu');
  document.getElementById('psp').onclick = () => view(mAdd(psMonth, -1), uid);
  document.getElementById('psn').onclick = () => { if (psMonth < thisMonth()) view(mAdd(psMonth, 1), uid); };
  const box = document.getElementById('psb');
  let rows; try { rows = await load(psMonth); } catch (e) { box.innerHTML = '<div class="empty">' + esc(friendlyError(e)) + '</div>'; return; }
  if (!rows.length) { box.innerHTML = '<div class="empty">এই মাসের কোনো হিসাব নেই</div>'; return; }
  if (!boss()) { const s = rows[0]; box.innerHTML = stmtHTML(s, true) + '<button class="btn ghost" id="psprint">📄 স্টেটমেন্ট PDF</button>' + rulesHTML(s.total); document.getElementById('psprint').onclick = () => printStmt(s); return; }
  if (uid) {
    const s = rows.find(r => r.uid === uid); if (!s) { box.innerHTML = '<div class="empty">পাওয়া যায়নি</div>'; return; }
    box.innerHTML = stmtHTML(s, true) + '<button class="btn ghost" id="psprint">📄 স্টেটমেন্ট PDF</button>' + rulesHTML(s.total)
      + (admin() ? '<div class="ps-c"><b>বেতন সেটিং</b><label>মূল বেতন (টাকা)</label><input class="in" id="psbase" type="number" min="0" value="' + (s.base || '') + '"><label>স্থির অংশ</label><select class="in" id="psfix">' + [70, 75, 80].map(v => '<option value="' + v + '"' + (Number(s.fixed_pct) === v ? ' selected' : '') + '>' + bn(v, 0) + '% স্থির · ' + bn(100 - v, 0) + '% পারফরমেন্স</option>').join('') + '</select><button class="btn" id="pssave">সংরক্ষণ</button></div>'
        + '<div class="ps-c"><b>⚠️ সততা লঙ্ঘন যোগ করুন</b><div class="mut" style="font-size:12px">যেমন কাস্টমারকে ভুল তথ্য দেওয়া, মিথ্যা রিপোর্ট। প্রতিটিতে −১০ (সততা অংশ থেকে)।</div><textarea class="in" id="psint" rows="2" placeholder="কী হয়েছে, কবে"></textarea><button class="btn ghost" id="psintb" style="color:#B91C1C">−১০ যোগ করুন</button></div>' : '');
    document.getElementById('psprint').onclick = () => printStmt(s);
    const sv = document.getElementById('pssave');
    if (sv) sv.onclick = async () => { const b = Number(document.getElementById('psbase').value || 0), f = Number(document.getElementById('psfix').value); const { error } = await sb.from('yg_salary').upsert({ user_id: uid, base: b, fixed_pct: f, updated_at: new Date().toISOString(), updated_by: state.profile.id }); if (error) return toast(friendlyError(error)); toast('সংরক্ষণ হয়েছে'); view(psMonth, uid); };
    const ib = document.getElementById('psintb');
    if (ib) ib.onclick = async () => { const r = document.getElementById('psint').value.trim(); if (r.length < 5) return toast('কারণ লিখুন'); if (!confirm(s.name + '-এর সততা অংশ থেকে −১০ কাটা হবে। নিশ্চিত?')) return; const { error } = await sb.rpc('yg_disc_integrity', { p_uid: uid, p_reason: r }); if (error) return toast(friendlyError(error)); toast('যোগ হয়েছে'); view(psMonth, uid); };
    return;
  }
  const trial = rows[0].trial;
  box.innerHTML = (admin() ? '<div class="ps-c ps-row"><div><b>পরীক্ষামূলক মাস</b><div class="mut" style="font-size:11.5px">চালু থাকলে স্কোর দেখা যাবে, বেতনে প্রভাব পড়বে না</div></div><input type="checkbox" id="pstrial"' + (trial ? ' checked' : '') + ' style="width:22px;height:22px"></div>' : '')
    + rows.map(s => '<div data-u="' + s.uid + '" style="cursor:pointer">' + stmtHTML(s, false) + '</div>').join('')
    + rulesHTML(null);
  box.querySelectorAll('[data-u]').forEach(el => el.onclick = () => view(psMonth, el.dataset.u));
  const tr = document.getElementById('pstrial');
  if (tr) tr.onchange = async () => { const { error } = await sb.from('yg_pay_months').upsert({ month: psMonth, trial: tr.checked, updated_at: new Date().toISOString(), updated_by: state.profile.id }); if (error) { toast(friendlyError(error)); tr.checked = !tr.checked; } else { toast(tr.checked ? 'পরীক্ষামূলক চালু' : 'এই মাসের স্কোর বেতনে প্রযোজ্য'); view(psMonth); } };
}
window.ygPerf = view;

/* member menu tile */
const _vmPs = viewMenu;
viewMenu = function () {
  const r = _vmPs(); const t = document.querySelector('.tiles');
  if (t && !document.getElementById('m-perf') && !boss()) {
    t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-perf"><span class="ic">📊</span><b>মাসিক স্কোর</b><small>পারফরমেন্স ও বেতন</small></button>');
    document.getElementById('m-perf').onclick = () => view();
  }
  return r;
};
}
