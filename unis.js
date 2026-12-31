/* 🎓 University info: the team checks each university's official site and keeps intakes, deadlines, offers up to date here */
const UNI_SITE = 'https://mytravelmateofficial.com/universities/';
const uniBn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const uniToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
const uniDays = d => Math.round((new Date(d + 'T00:00:00') - new Date(uniToday() + 'T00:00:00')) / 864e5);
const uniAge = t => t ? Math.floor((Date.now() - new Date(t).getTime()) / 864e5) : null;
const uniUrl = u => /^https?:\/\//i.test(u || '') ? u : (u ? 'https://' + u : '');
(function () {
  const st = document.createElement('style');
  st.textContent = `.unf{display:flex;gap:6px;overflow-x:auto;padding:4px 0 8px;scrollbar-width:none}.unf::-webkit-scrollbar{display:none}
  .unf button{flex:none;border:1.5px solid #E2E8F0;background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;font-weight:600;color:#334155;cursor:pointer}
  .unf button.on{background:#0B2A6F;border-color:#0B2A6F;color:#fff}
  .uns{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 4px}
  .uns div{background:#fff;border-radius:12px;padding:8px 4px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.06)}
  .uns b{display:block;font-size:18px;color:#0B2A6F}.uns span{font-size:11px;color:#64748B}
  .unc{display:block;width:100%;text-align:left;font:inherit;color:inherit;border:0;cursor:pointer;margin-top:8px}
  .unc .h{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
  .unc .h b{font-size:15px}.unc .k{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap}
  .unc .k.pub{background:#DCFCE7;color:#166534}.unc .k.pri{background:#E0E7FF;color:#3730A3}
  .unc .ln{font-size:12.5px;color:#475569;margin-top:3px}
  .unc .tg{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
  .unc .tg span{font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:8px;background:#F1F5F9;color:#334155}
  #mgwrap .mg-g .tile b{white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:clip!important;word-break:break-word;min-height:2.5em}
  .unc .tg .of{background:#FEF3C7;color:#92400E}.unc .tg .dl{background:#FEE2E2;color:#B91C1C}.unc .tg .old{background:#FEE2E2;color:#B91C1C}.unc .tg .ok{background:#DCFCE7;color:#166534}`;
  document.head.appendChild(st);
})();

let uniFilter = 'all', uniQ = '';
async function viewUnis() {
  cleanupChannels();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>🎓 ইউনিভার্সিটি তথ্য</h1></div><div class="pad" id="unb" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('menu');
  const box = document.getElementById('unb');
  const { data, error } = await sb.from('yg_unis').select('*').order('short');
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const list = data || [];
  const stale = u => !u.checked_at || uniAge(u.checked_at) > 30;
  const soon = u => u.deadline && uniDays(u.deadline) >= 0 && uniDays(u.deadline) <= 30;
  const n = { all: list.length, stale: list.filter(stale).length, offer: list.filter(u => u.has_offer).length, soon: list.filter(soon).length };
  const F = [['all', 'সব'], ['stale', '⚠️ যাচাই দরকার'], ['offer', '🎁 অফার আছে'], ['soon', '⏳ ডেডলাইন কাছে'], ['public', 'Public'], ['private', 'Private']];
  box.innerHTML = '<div class="uns"><div><b>' + uniBn(n.all) + '</b><span>মোট</span></div><div><b style="color:#B91C1C">' + uniBn(n.stale) + '</b><span>যাচাই দরকার</span></div><div><b style="color:#92400E">' + uniBn(n.offer) + '</b><span>অফার আছে</span></div><div><b style="color:#B91C1C">' + uniBn(n.soon) + '</b><span>৩০ দিনে ডেডলাইন</span></div></div>'
    + '<input class="in" id="unq" placeholder="🔍 ইউনিভার্সিটি খুঁজুন" value="' + esc(uniQ) + '" style="margin-top:6px">'
    + '<div class="unf">' + F.map(f => '<button data-f="' + f[0] + '" class="' + (uniFilter === f[0] ? 'on' : '') + '">' + f[1] + '</button>').join('') + '</div>'
    + '<div class="mut" style="font-size:12px">প্রতিটা ইউনিভার্সিটির অফিসিয়াল ওয়েবসাইট দেখে তথ্য আপডেট করুন। ৩০ দিনের বেশি পুরনো তথ্য লাল দেখাবে।</div>'
    + (isAdmin() ? '<button class="btn ghost sm" id="unadd" style="margin-top:8px">➕ নতুন ইউনিভার্সিটি</button>' : '')
    + '<div id="unl"></div>';
  const draw = () => {
    const q = uniQ.toLowerCase();
    let L = list.filter(u => !q || (u.name + ' ' + (u.short || '')).toLowerCase().includes(q));
    if (uniFilter === 'stale') L = L.filter(stale);
    else if (uniFilter === 'offer') L = L.filter(u => u.has_offer);
    else if (uniFilter === 'soon') L = L.filter(soon).sort((a, b) => a.deadline.localeCompare(b.deadline));
    else if (uniFilter === 'public' || uniFilter === 'private') L = L.filter(u => u.kind === uniFilter);
    document.getElementById('unl').innerHTML = L.length ? L.map(u => {
      const age = uniAge(u.checked_at), tg = [];
      if (u.next_intake) tg.push('<span>📅 ভর্তি: ' + esc(uniBn(u.next_intake)) + '</span>');
      else if (u.intakes) tg.push('<span>📅 ' + esc(u.intakes) + '</span>');
      if (u.deadline) { const d = uniDays(u.deadline); tg.push('<span class="' + (d >= 0 && d <= 30 ? 'dl' : '') + '">⏳ শেষ তারিখ ' + esc(uniBn(u.deadline)) + (d >= 0 ? ' (' + uniBn(d) + ' দিন)' : ' (পার হয়েছে)') + '</span>'); }
      if (u.has_offer) tg.push('<span class="of">🎁 অফার</span>');
      tg.push(age === null ? '<span class="old">এখনো যাচাই হয়নি</span>' : '<span class="' + (age > 30 ? 'old' : 'ok') + '">✔ ' + (age === 0 ? 'আজ' : uniBn(age) + ' দিন আগে') + (u.checked_by ? ' · ' + esc(personName(u.checked_by)) : '') + '</span>');
      return '<button class="card unc" data-id="' + u.id + '"><div class="h"><b>' + esc(u.short || '') + ' — ' + esc(u.name) + '</b><span class="k ' + (u.kind === 'public' ? 'pub' : 'pri') + '">' + (u.kind === 'public' ? 'Public' : 'Private') + '</span></div>'
        + (u.offers ? '<div class="ln">🎁 ' + esc(u.offers).slice(0, 90) + '</div>' : '')
        + '<div class="tg">' + tg.join('') + '</div></button>';
    }).join('') : '<div class="empty">কিছু পাওয়া যায়নি।</div>';
    document.querySelectorAll('.unc').forEach(b => b.onclick = () => uniForm(list.find(u => u.id === b.dataset.id)));
  };
  draw();
  document.getElementById('unq').oninput = e => { uniQ = e.target.value; draw(); };
  box.querySelectorAll('.unf button').forEach(b => b.onclick = () => { uniFilter = b.dataset.f; box.querySelectorAll('.unf button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  const ad = document.getElementById('unadd'); if (ad) ad.onclick = () => uniForm(null);
}

function uniForm(u) {
  const v = k => esc(u && u[k] != null ? u[k] : '');
  const inp = (id, lab, ph, type) => '<label>' + lab + '</label><input class="in" id="' + id + '" type="' + (type || 'text') + '" value="' + v(id) + '" placeholder="' + (ph || '') + '">';
  const ta = (id, lab, ph) => '<label>' + lab + '</label><textarea class="in" id="' + id + '" rows="2" placeholder="' + (ph || '') + '">' + v(id) + '</textarea>';
  const age = u ? uniAge(u.checked_at) : null;
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>' + (u ? esc(u.short || u.name) : '➕ নতুন ইউনিভার্সিটি') + '</h1></div><div class="pad" style="padding-top:8px">'
    + (u ? '<div class="card"><b>' + esc(u.name) + '</b><div class="mut" style="font-size:12.5px;margin-top:4px">' + (age === null ? 'এখনো যাচাই হয়নি' : 'শেষ যাচাই: ' + (age === 0 ? 'আজ' : uniBn(age) + ' দিন আগে') + (u.checked_by ? ' · ' + esc(personName(u.checked_by)) : '')) + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + (u.website ? '<a class="btn sm" href="' + esc(uniUrl(u.website)) + '" target="_blank" rel="noopener">🌐 অফিসিয়াল ওয়েবসাইট</a>' : '') + (u.slug ? '<a class="btn ghost sm" href="' + UNI_SITE + esc(u.slug) + '/" target="_blank" rel="noopener">📄 আমাদের ওয়েবসাইটের পেজ</a>' : '') + '<button class="btn ghost sm" id="untp">📝 পোস্টের টপিক কপি</button></div></div>' : '')
    + (!u || isAdmin() ? inp('name', 'ইউনিভার্সিটির পুরো নাম *') + inp('short', 'সংক্ষিপ্ত নাম', 'যেমন UPM') + '<label>ধরন</label><select class="in" id="kind"><option value="private"' + (!u || u.kind !== 'public' ? ' selected' : '') + '>Private</option><option value="public"' + (u && u.kind === 'public' ? ' selected' : '') + '>Public</option></select>' : '')
    + inp('website', 'অফিসিয়াল ওয়েবসাইট', 'www.example.edu.my')
    + inp('intakes', 'ভর্তির মাস (ইনটেক)', 'যেমন: জানুয়ারি, মে, সেপ্টেম্বর')
    + inp('next_intake', 'পরের ভর্তি শুরু', '', 'date')
    + inp('deadline', 'আবেদনের শেষ তারিখ', '', 'date')
    + ta('offers', '🎁 চলমান অফার / ছাড়', 'যেমন: টিউশন ফিতে ২০% ছাড়, আবেদন ফি মওকুফ')
    + '<label class="check" style="margin-top:6px"><input type="checkbox" id="has_offer"' + (u && u.has_offer ? ' checked' : '') + '> এখন অফার চলছে</label>'
    + ta('scholarship', '🎓 স্কলারশিপ', 'কোন স্কলারশিপ, কত %, কারা পাবে')
    + ta('programs_new', '🆕 নতুন বিষয় / প্রোগ্রাম', '')
    + inp('tuition', '💰 টিউশন ফি (আনুমানিক)', 'যেমন: ব্যাচেলর RM 15,000–20,000 / বছর')
    + inp('ielts', '📝 ইংরেজির শর্ত', 'যেমন: IELTS 5.5 / MUET / ছাড়াও ভর্তি')
    + ta('notes', 'অন্যান্য নোট', '')
    + inp('source_url', '🔗 তথ্যের লিংক (যে পেজ দেখে আপডেট করলেন) *', 'https://...')
    + '<button class="btn" id="unsv" style="margin-top:14px">✅ যাচাই করে সেভ করুন</button>'
    + (u && isAdmin() ? '<button class="btn ghost" id="undel" style="margin-top:8px;color:#B91C1C">🗑️ মুছে ফেলুন</button>' : '')
    + '<div id="unlog"></div></div>';
  document.getElementById('bk').onclick = () => viewUnis();
  const g = id => { const e = document.getElementById(id); return e ? e.value.trim() : undefined; };
  const tp = document.getElementById('untp');
  if (tp) tp.onclick = async () => {
    const parts = [u.short + ' (' + u.name + ')'];
    if (u.next_intake || u.intakes) parts.push('ভর্তি: ' + (u.next_intake || u.intakes));
    if (u.deadline) parts.push('আবেদনের শেষ তারিখ: ' + u.deadline);
    if (u.offers) parts.push('অফার: ' + u.offers);
    if (u.scholarship) parts.push('স্কলারশিপ: ' + u.scholarship);
    if (u.programs_new) parts.push('নতুন বিষয়: ' + u.programs_new);
    if (u.source_url) parts.push('তথ্যসূত্র: ' + u.source_url);
    const t = '📌 পোস্টের টপিক — ' + parts.join('\n');
    try { await navigator.clipboard.writeText(t); toast('📋 টপিক কপি হয়েছে'); } catch (e) { prompt('কপি করুন:', t); }
  };
  document.getElementById('unsv').onclick = async () => {
    const src = g('source_url');
    if (!/^https?:\/\/\S+\.\S+/i.test(src || '')) return toast('যে পেজ দেখে তথ্য দিলেন, তার লিংক দিন (https://...)');
    const row = { website: g('website') || null, intakes: g('intakes') || null, next_intake: g('next_intake') || null, deadline: g('deadline') || null, offers: g('offers') || null, has_offer: document.getElementById('has_offer').checked, scholarship: g('scholarship') || null, programs_new: g('programs_new') || null, tuition: g('tuition') || null, ielts: g('ielts') || null, notes: g('notes') || null, source_url: src, checked_at: new Date().toISOString(), checked_by: state.profile.id, updated_at: new Date().toISOString() };
    if (!u || isAdmin()) { if ((g('name') || '').length < 3) return toast('ইউনিভার্সিটির নাম লিখুন'); row.name = g('name'); row.short = g('short') || null; row.kind = g('kind'); }
    const b = document.getElementById('unsv'); b.disabled = true;
    const res = u ? await sb.from('yg_unis').update(row).eq('id', u.id).select('id').single() : await sb.from('yg_unis').insert(row).select('id').single();
    if (res.error) { b.disabled = false; return toast(friendlyError(res.error)); }
    const ch = {}; if (u) Object.keys(row).forEach(k => { if (!['checked_at', 'checked_by', 'updated_at'].includes(k) && String(row[k] ?? '') !== String(u[k] ?? '')) ch[k] = row[k]; });
    sb.from('yg_uni_log').insert({ uni_id: res.data.id, user_id: state.profile.id, changes: u ? ch : { created: true } }).then(() => {});
    toast('✅ সেভ হয়েছে'); viewUnis();
  };
  const del = document.getElementById('undel');
  if (del) del.onclick = async () => {
    if (!confirm('এই ইউনিভার্সিটি তালিকা থেকে মুছে ফেলবেন? এটা ফেরানো যাবে না।')) return;
    const { error } = await sb.from('yg_unis').delete().eq('id', u.id);
    if (error) return toast(friendlyError(error));
    toast('মুছে ফেলা হয়েছে'); viewUnis();
  };
  if (u) sb.from('yg_uni_log').select('user_id,changes,created_at').eq('uni_id', u.id).order('created_at', { ascending: false }).limit(5).then(({ data }) => {
    const el = document.getElementById('unlog'); if (!el || !(data || []).length) return;
    el.innerHTML = '<div class="mut" style="font-size:12.5px;margin-top:16px;font-weight:700">সাম্প্রতিক আপডেট</div>' + data.map(l => '<div class="mut" style="font-size:12px;margin-top:4px">• ' + esc(personName(l.user_id)) + ' · ' + esc(fmtDate(l.created_at)) + (l.changes && Object.keys(l.changes).length ? ' · ' + esc(Object.keys(l.changes).filter(k => k !== 'source_url').join(', ') || 'যাচাই') : ' · শুধু যাচাই') + '</div>').join('');
  });
}

(function () {
  const _vm = viewMenu;
  viewMenu = function () {
    const r = _vm.apply(this, arguments);
    (async () => {
      try {
        const t = document.querySelector('.tiles'); if (!t || document.getElementById('m-un')) return;
        const { data } = await sb.from('yg_unis').select('checked_at');
        const need = (data || []).filter(u => !u.checked_at || uniAge(u.checked_at) > 30).length;
        if (document.getElementById('m-un')) return;
        t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-un"><span class="ic">🎓</span><b>ইউনিভার্সিটি তথ্য' + (need ? ' (' + uniBn(need) + ')' : '') + '</b><small>ভর্তি, ডেডলাইন, অফার</small></button>');
        document.getElementById('m-un').onclick = () => viewUnis();
      } catch (e) {}
    })();
    return r;
  };
  const _hdl = handleDeepLink;
  handleDeepLink = function (href) {
    let u; try { u = new URL(href || location.href, location.href); } catch (e) { return _hdl(href); }
    if (u.searchParams.has('uni')) { try { history.replaceState(null, '', location.pathname); } catch (e) {} return viewUnis(); }
    return _hdl(href);
  };
})();

/* home Quick Access: University tile in place of "More" (See All → still opens the full menu) */
(function () {
  function put() {
    const g = document.getElementById('xqg'); if (!g || document.getElementById('xq-un')) return !!g;
    const mo = document.getElementById('xq-mo');
    const ic = '<span style="width:54px;height:54px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:28px;background:linear-gradient(135deg,#DBEAFE,#C7D2FE)">🎓</span>';
    const html = '<button class="x-t x-tap" id="xq-un">' + ic + '<span class="l">University</span></button>';
    if (mo) { mo.insertAdjacentHTML('beforebegin', html); mo.style.display = 'none'; } else g.insertAdjacentHTML('beforeend', html);
    document.getElementById('xq-un').onclick = () => viewUnis();
    return true;
  }
  const _vh = viewHome;
  viewHome = async function () {
    const r = await _vh.apply(this, arguments);
    let k = 0; const iv = setInterval(() => { if (++k > 20 || (ui.tab === 'home' && put() && document.getElementById('xq-un'))) clearInterval(iv); }, 400);
    return r;
  };
})();
