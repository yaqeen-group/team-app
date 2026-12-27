/* 💼 Jobs & applications: admin posts a circular (with its own form), applicants apply on the website (careers/), admin reviews here */
const JOB_SITE = 'https://mytravelmateofficial.com/join-our-team/';
function jobLink(id) { return JOB_SITE + '?job=' + id; }
function jobAdm() { return isAdmin(); }
function jobCanView() { return isAdmin() || !!(state.profile && (state.profile.role === 'manager' || state.profile.observer)); }
(function () {
  const st = document.createElement('style');
  st.textContent = 'select.jbs{-webkit-appearance:none;appearance:none;height:42px;line-height:normal;color:#1E293B;padding:0 38px 0 12px!important;margin:0!important;font-size:14px;font-weight:600;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27 viewBox=%270 0 12 8%27%3E%3Cpath d=%27M1 1.5l5 5 5-5%27 fill=%27none%27 stroke=%27%23475569%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") no-repeat right 14px center/12px 8px!important;flex:1 1 auto!important;width:auto!important;min-width:0;cursor:pointer}.jbsv{flex:0 0 auto!important;width:auto!important;padding:0 18px!important;height:42px;white-space:nowrap}';
  document.head.appendChild(st);
})();
const jbBn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);

async function viewJobs() {
  cleanupChannels();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>💼 চাকরি ও আবেদন</h1></div><div class="pad" id="jbb" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('menu');
  const box = document.getElementById('jbb');
  const [{ data: jobs, error }, { data: apps }] = await Promise.all([
    sb.from('yg_jobs').select('*').order('created_at', { ascending: false }),
    sb.from('yg_job_apps').select('job_id,status')
  ]);
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const cnt = {};
  (apps || []).forEach(a => { const c = cnt[a.job_id] = cnt[a.job_id] || { all: 0 }; c.all++; c[a.status] = (c[a.status] || 0) + 1; });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  let h = (jobAdm() ? '<button class="btn" id="jbnew">➕ নতুন সার্কুলার</button>' : '')
    + '<div class="mut" style="font-size:12.5px;margin-top:8px">ওয়েবসাইটের ক্যারিয়ার পেজ: <a href="' + JOB_SITE + '" target="_blank" rel="noopener" style="color:#1D4ED8">' + JOB_SITE + '</a></div>';
  if (!(jobs || []).length) h += '<div class="empty">এখনো কোনো সার্কুলার নেই।</div>';
  h += (jobs || []).map(j => {
    const c = cnt[j.id] || { all: 0 }, expired = j.deadline && j.deadline < today;
    const st = j.status === 'open' && !expired ? ['🟢 চালু', '#166534'] : j.status === 'draft' ? ['📝 খসড়া', '#64748B'] : ['🔴 বন্ধ', '#B91C1C'];
    return '<div class="card" style="margin-top:10px">'
      + '<div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:16px">' + esc(j.title) + '</b><span style="font-size:12.5px;font-weight:700;color:' + st[1] + ';white-space:nowrap">' + st[0] + (expired && j.status === 'open' ? ' (তারিখ শেষ)' : '') + '</span></div>'
      + '<div class="mut" style="font-size:12.5px;margin-top:2px">' + [j.dept, j.location, j.deadline ? 'শেষ তারিখ ' + jbBn(j.deadline) : ''].filter(Boolean).map(esc).join(' · ') + '</div>'
      + '<div style="font-size:13px;margin-top:6px">📥 মোট আবেদন <b>' + jbBn(c.all) + '</b>' + (c.applied ? ' · নতুন ' + jbBn(c.applied) : '') + (c.shortlisted ? ' · শর্টলিস্ট ' + jbBn(c.shortlisted) : '') + (c.interview ? ' · ইন্টারভিউ ' + jbBn(c.interview) : '') + (c.selected ? ' · নির্বাচিত ' + jbBn(c.selected) : '') + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'
      + '<button class="btn sm jbapps" data-id="' + j.id + '">👥 আবেদন দেখুন</button>'
      + '<button class="btn ghost sm jbcopy" data-id="' + j.id + '">🔗 লিংক কপি</button>'
      + (jobAdm() ? '<button class="btn ghost sm jbedit" data-id="' + j.id + '">✏️ এডিট</button><button class="btn ghost sm jbtog" data-id="' + j.id + '" data-s="' + (j.status === 'open' ? 'closed' : 'open') + '">' + (j.status === 'open' ? '⏸️ বন্ধ করুন' : '▶️ চালু করুন') + '</button>' : '')
      + '</div></div>';
  }).join('');
  box.innerHTML = h;
  const nb = document.getElementById('jbnew'); if (nb) nb.onclick = () => jobForm(null);
  box.querySelectorAll('.jbapps').forEach(b => b.onclick = () => viewJobApps(b.dataset.id));
  box.querySelectorAll('.jbedit').forEach(b => b.onclick = () => jobForm((jobs || []).find(j => j.id === b.dataset.id)));
  box.querySelectorAll('.jbcopy').forEach(b => b.onclick = async () => {
    const u = jobLink(b.dataset.id) + '&src=facebook';
    try { await navigator.clipboard.writeText(u); toast('🔗 লিংক কপি হয়েছে'); } catch (e) { prompt('লিংক কপি করুন:', u); }
  });
  box.querySelectorAll('.jbtog').forEach(b => b.onclick = async () => {
    const { error } = await sb.from('yg_jobs').update({ status: b.dataset.s, updated_at: new Date().toISOString() }).eq('id', b.dataset.id);
    if (error) return toast(friendlyError(error));
    toast(b.dataset.s === 'open' ? '▶️ সার্কুলার চালু হয়েছে' : '⏸️ সার্কুলার বন্ধ হয়েছে'); viewJobs();
  });
}

function jobForm(j) {
  const F = window.YG_JOB_FIELDS || [];
  const sel = {}; (j ? j.fields : [{ key: 'email', req: false }, { key: 'address', req: true }, { key: 'education', req: true }, { key: 'experience', req: true }, { key: 'photo', req: true }, { key: 'cv', req: true }]).forEach(f => sel[f.key] = f);
  const qtxt = j ? (j.questions || []).map(q => (q.req ? '* ' : '') + q.q).join('\n') : '';
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>' + (j ? '✏️ সার্কুলার এডিট' : '➕ নতুন সার্কুলার') + '</h1></div><div class="pad" style="padding-top:8px">'
    + '<label>পদের নাম *</label><input class="in" id="jt" maxlength="120" value="' + esc(j ? j.title : '') + '" placeholder="যেমন: Digital Marketing Executive">'
    + '<div class="two"><div><label>বিভাগ</label><input class="in" id="jd" value="' + esc(j ? j.dept || '' : '') + '" placeholder="যেমন: মার্কেটিং"></div><div><label>কর্মস্থল</label><input class="in" id="jl" value="' + esc(j ? j.location || '' : '') + '" placeholder="যেমন: পাকুল্লা অফিস / রিমোট"></div></div>'
    + '<div class="two"><div><label>কাজের ধরন</label><input class="in" id="jy" value="' + esc(j ? j.job_type || '' : '') + '" placeholder="ফুল-টাইম / পার্ট-টাইম"></div><div><label>শেষ তারিখ</label><input class="in" id="jdl" type="date" value="' + esc(j ? j.deadline || '' : '') + '"></div></div>'
    + '<label>অফিস/কাজের জায়গার ছবির লিংক (ঐচ্ছিক)</label><input class="in" id="jimg" value="' + esc(j ? j.image_url || '' : '') + '" placeholder="https://…jpg">'
    + '<div class="two"><div><label>Google Maps লিংক (ঐচ্ছিক)</label><input class="in" id="jmap" value="' + esc(j ? j.map_url || '' : '') + '" placeholder="https://maps.app.goo.gl/…"></div><div><label>ম্যাপে দেখানোর জায়গা (ঐচ্ছিক)</label><input class="in" id="jmq" value="' + esc(j ? j.map_q || '' : '') + '" placeholder="যেমন: 24.1411,90.0200 বা পুরো ঠিকানা"></div></div>'
    + '<label>বেতন (ঐচ্ছিক — শুধু যা সত্যি দেওয়া হবে)</label><input class="in" id="js" value="' + esc(j ? j.salary_text || '' : '') + '" placeholder="যেমন: আলোচনা সাপেক্ষে">'
    + '<label>কাজের বিবরণ</label><textarea class="in" id="jds" rows="5">' + esc(j ? j.description || '' : '') + '</textarea>'
    + '<label>যোগ্যতা ও শর্ত</label><textarea class="in" id="jrq" rows="4">' + esc(j ? j.requirements || '' : '') + '</textarea>'
    + '<label style="margin-top:14px">ফর্মে কী কী চাইবেন? (নাম ও মোবাইল সবসময় থাকবে)</label>'
    + '<div class="card" style="padding:8px 12px">' + F.map(f => '<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #F1F5F9"><input type="checkbox" class="jf" data-k="' + f.key + '"' + (sel[f.key] ? ' checked' : '') + '><span style="flex:1;font-size:14px">' + esc(f.label) + (f.type === 'file' ? ' 📎' : '') + '</span><label style="margin:0;font-size:12.5px;font-weight:500;display:flex;gap:4px;align-items:center"><input type="checkbox" class="jr" data-k="' + f.key + '"' + (sel[f.key] && sel[f.key].req ? ' checked' : '') + '> আবশ্যক</label></div>').join('') + '</div>'
    + '<div class="mut" style="font-size:12px">NID/পাসপোর্ট প্রথম ধাপে না চাওয়াই ভালো — শর্টলিস্ট হলে আলাদা করে নেবেন।</div>'
    + '<label style="margin-top:14px">বাছাইয়ের প্রশ্ন / মিনি টাস্ক (প্রতি লাইনে একটা; আবশ্যক হলে শুরুতে *)</label><textarea class="in" id="jq" rows="4" placeholder="* একটা ভিসা সার্ভিসের ফেসবুক পোস্টের ক্যাপশন লিখুন\nআগে কোনো ট্রাভেল এজেন্সিতে কাজ করেছেন?">' + esc(qtxt) + '</textarea>'
    + '<label>অবস্থা</label><select class="in" id="jst"><option value="open"' + (!j || j.status === 'open' ? ' selected' : '') + '>🟢 চালু (ওয়েবসাইটে দেখাবে)</option><option value="draft"' + (j && j.status === 'draft' ? ' selected' : '') + '>📝 খসড়া</option><option value="closed"' + (j && j.status === 'closed' ? ' selected' : '') + '>🔴 বন্ধ</option></select>'
    + '<button class="btn" id="jsv" style="margin-top:14px">💾 সেভ করুন</button>'
    + (j ? '<button class="btn ghost" id="jdel" style="margin-top:8px;color:#B91C1C">🗑️ সার্কুলার মুছে ফেলুন</button>' : '')
    + '</div>';
  document.getElementById('bk').onclick = () => viewJobs();
  document.querySelectorAll('.jr').forEach(r => r.onchange = () => { if (r.checked) document.querySelector('.jf[data-k="' + r.dataset.k + '"]').checked = true; });
  document.getElementById('jsv').onclick = async () => {
    const g = id => document.getElementById(id).value.trim();
    if (g('jt').length < 3) return toast('পদের নাম লিখুন');
    const fields = [...document.querySelectorAll('.jf')].filter(c => c.checked).map(c => ({ key: c.dataset.k, req: document.querySelector('.jr[data-k="' + c.dataset.k + '"]').checked }));
    const questions = g('jq').split('\n').map(s => s.trim()).filter(Boolean).map(s => ({ q: s.replace(/^\*\s*/, ''), req: /^\*/.test(s) }));
    const row = { title: g('jt'), dept: g('jd') || null, location: g('jl') || null, job_type: g('jy') || null, deadline: g('jdl') || null, salary_text: g('js') || null, description: g('jds') || null, requirements: g('jrq') || null, image_url: g('jimg') || null, map_url: g('jmap') || null, map_q: g('jmq') || null, fields, questions, status: g('jst'), updated_at: new Date().toISOString() };
    const b = document.getElementById('jsv'); b.disabled = true;
    const { error } = j ? await sb.from('yg_jobs').update(row).eq('id', j.id) : await sb.from('yg_jobs').insert(row);
    if (error) { b.disabled = false; return toast(friendlyError(error)); }
    toast('✅ সেভ হয়েছে'); viewJobs();
  };
  const del = document.getElementById('jdel');
  if (del) del.onclick = async () => {
    if (!confirm('এই সার্কুলার আর এর সব আবেদন স্থায়ীভাবে মুছে যাবে, ফেরত আনা যাবে না। নিশ্চিত? (শুধু বন্ধ করতে চাইলে "বন্ধ" অবস্থা বেছে নিন)')) return;
    const { error } = await sb.from('yg_jobs').delete().eq('id', j.id);
    if (error) return toast(friendlyError(error));
    toast('মুছে ফেলা হয়েছে'); viewJobs();
  };
}

async function viewJobApps(jobId, filter, keep) {
  filter = filter || 'all';
  if (!keep || !document.getElementById('jab')) {
    cleanupChannels();
    $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>👥 আবেদন</h1></div><div class="pad" id="jab" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
    document.getElementById('bk').onclick = () => viewJobs();
  }
  const box = document.getElementById('jab');
  const [{ data: j }, { data: apps, error }] = await Promise.all([
    sb.from('yg_jobs').select('*').eq('id', jobId).maybeSingle(),
    sb.from('yg_job_apps').select('*').eq('job_id', jobId).order('created_at', { ascending: false })
  ]);
  if (error || !j) { box.innerHTML = '<div class="msg err">' + esc(error ? friendlyError(error) : 'সার্কুলার পাওয়া যায়নি') + '</div>'; return; }
  const ST = window.YG_JOB_STATUS, FM = Object.fromEntries((window.YG_JOB_FIELDS || []).map(f => [f.key, f]));
  const all = apps || [], n = s => all.filter(a => s === 'all' || a.status === s).length;
  const tabs = [['all', 'সব'], ['applied', 'নতুন'], ['shortlisted', 'শর্টলিস্ট'], ['interview', 'ইন্টারভিউ'], ['selected', 'নির্বাচিত'], ['rejected', 'বাদ']];
  const list = all.filter(a => filter === 'all' || a.status === filter);
  const when = d => new Date(d).toLocaleString('bn-BD', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  let h = '<b style="font-size:16px">' + esc(j.title) + '</b>'
    + '<div style="display:flex;gap:6px;overflow-x:auto;margin:10px 0 4px;padding-bottom:4px">' + tabs.map(t => '<button class="btn sm ' + (filter === t[0] ? '' : 'ghost') + ' jbt" data-f="' + t[0] + '" style="white-space:nowrap">' + t[1] + ' ' + jbBn(n(t[0])) + '</button>').join('') + '</div>';
  if (!list.length) h += '<div class="empty">এই তালিকায় কোনো আবেদন নেই।</div>';
  h += list.map(a => {
    const s = ST[a.status] || ST.applied, d = a.data || {};
    let x = '<div class="card" style="margin-top:10px;border-left:4px solid ' + s[1] + '">'
      + '<div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(a.name) + '</b><span class="mut" style="font-size:12px">' + esc(a.code) + '</span></div>'
      + '<div style="font-size:13px;margin-top:2px">📞 <a href="tel:' + esc(a.phone) + '">' + esc(a.phone) + '</a> · <a href="https://wa.me/88' + esc(a.phone) + '" target="_blank" rel="noopener">WhatsApp</a>' + (a.email ? ' · ✉️ ' + esc(a.email) : '') + '</div>'
      + '<div style="font-size:12.5px;font-weight:700;color:' + s[1] + ';margin-top:4px">' + s[0] + '</div>'
      + '<details style="margin-top:6px"' + (keep && keep.open === a.id ? ' open' : '') + '><summary style="cursor:pointer;font-size:13.5px;color:#1D4ED8">বিস্তারিত দেখুন</summary><div style="font-size:13.5px;margin-top:6px">';
    Object.keys(d).forEach(k => { x += '<div style="margin-top:4px"><b>' + esc(FM[k] ? FM[k].label : (k === 'heard' ? 'কোথা থেকে জেনেছেন' : k)) + ':</b> <span style="white-space:pre-wrap">' + (/^https?:\/\//.test(d[k]) ? '<a href="' + esc(d[k]) + '" target="_blank" rel="noopener">' + esc(d[k]) + '</a>' : esc(d[k])) + '</span></div>'; });
    (a.answers || []).forEach(q => { x += '<div style="margin-top:6px;background:#F8FAFC;border-radius:8px;padding:6px 8px"><b>❓ ' + esc(q.q) + '</b><div style="white-space:pre-wrap">' + esc(q.a || '—') + '</div></div>'; });
    const fk = Object.keys(a.files || {});
    if (fk.length) x += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + fk.map(k => '<button class="btn ghost sm jbf" data-p="' + esc(a.files[k]) + '">📎 ' + esc(FM[k] ? FM[k].label : k) + '</button>').join('') + '</div>';
    if (a.source) x += '<div class="mut" style="font-size:12px;margin-top:6px">লিংকের উৎস: ' + esc(a.source) + '</div>';
    x += '</div></details>';
    if (jobAdm()) x += '<div class="two" style="margin-top:8px"><select class="in jbs" data-id="' + a.id + '">' + Object.keys(ST).map(k => '<option value="' + k + '"' + (a.status === k ? ' selected' : '') + '>' + ST[k][0] + '</option>').join('') + '</select><button class="btn sm jbsv" data-id="' + a.id + '">💾 সেভ</button></div>'
      + '<input class="in jbpn" data-id="' + a.id + '" placeholder="প্রার্থীর জন্য বার্তা (ওয়েবসাইটে স্ট্যাটাসের সাথে দেখাবে, ঐচ্ছিক)" value="' + esc(a.public_note || '') + '">'
      + '<input class="in jban" data-id="' + a.id + '" placeholder="নিজের নোট (শুধু অ্যাডমিন দেখবে)" value="' + esc(a.admin_note || '') + '">';
    else if (a.admin_note) x += '<div style="font-size:13px;margin-top:6px">📝 ' + esc(a.admin_note) + '</div>';
    return x + '<div class="mut" style="font-size:11.5px;margin-top:6px">আবেদন: ' + esc(when(a.created_at)) + '</div></div>';
  }).join('');
  box.innerHTML = h;
  if (keep && keep.y != null) window.scrollTo(0, keep.y);
  box.querySelectorAll('.jbt').forEach(b => b.onclick = () => viewJobApps(jobId, b.dataset.f));
  box.querySelectorAll('.jbf').forEach(b => b.onclick = async () => {
    const w = window.open('', '_blank');
    const { data, error } = await sb.storage.from('job-files').createSignedUrl(b.dataset.p, 600);
    if (error || !data) { if (w) w.close(); return toast('ফাইল খোলা যায়নি'); }
    if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
  });
  box.querySelectorAll('.jbsv').forEach(b => b.onclick = async () => {
    const id = b.dataset.id, q = s => box.querySelector(s + '[data-id="' + id + '"]').value.trim();
    b.disabled = true;
    const { error } = await sb.from('yg_job_apps').update({ status: q('.jbs'), public_note: q('.jbpn') || null, admin_note: q('.jban') || null, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) { b.disabled = false; return toast(friendlyError(error)); }
    toast('✅ সেভ হয়েছে');
    const card = b.closest('.card'), det = card && card.querySelector('details');
    viewJobApps(jobId, filter, { y: window.scrollY, open: det && det.open ? id : null });
  });
}

(function () {
  const _vm = viewMenu;
  viewMenu = function () {
    const r = _vm.apply(this, arguments);
    (async () => {
      try {
        if (!jobCanView()) return;
        const { count } = await sb.from('yg_job_apps').select('id', { count: 'exact', head: true }).eq('status', 'applied');
        const t = document.querySelector('.tiles'); if (!t || document.getElementById('m-jb')) return;
        t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-jb"><span class="ic">💼</span><b>চাকরি ও আবেদন' + (count ? ' (' + jbBn(count) + ')' : '') + '</b><small>সার্কুলার পোস্ট ও আবেদন দেখা</small></button>');
        document.getElementById('m-jb').onclick = () => viewJobs();
      } catch (e) {}
    })();
    return r;
  };
  const _hdl = handleDeepLink;
  handleDeepLink = function (href) {
    let u; try { u = new URL(href || location.href, location.href); } catch (e) { return _hdl(href); }
    if (u.searchParams.has('jb')) { const id = u.searchParams.get('jb'); try { history.replaceState(null, '', location.pathname); } catch (e) {} return id ? viewJobApps(id) : viewJobs(); }
    return _hdl(href);
  };
})();
