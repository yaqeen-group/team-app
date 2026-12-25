/* ⚖️ Proof appeals: when a proof is marked fake (−5), the member sees the link and can explain within 24 h; admin accepts (points back) or rejects */
async function viewAppeals() {
  cleanupChannels();
  const adm = isAdmin() || (typeof isMgr === 'function' && isMgr());
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>⚖️ প্রুফ আপত্তি</h1></div><div class="pad" id="pab" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('home');
  await loadPeople();
  let q = sb.from('yg_proof_appeals').select('*').order('created_at', { ascending: false }).limit(100);
  if (!adm) q = q.eq('user_id', state.profile.id);
  const { data, error } = await q;
  const box = document.getElementById('pab'); if (!box) return;
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const rank = s => ({ answered: 0, open: 1, rejected: 2, accepted: 3 })[s] ?? 4;
  const list = (data || []).sort((a, b) => rank(a.status) - rank(b.status));
  if (!list.length) { box.innerHTML = '<div class="empty">কোনো প্রুফ আপত্তি নেই।</div>'; return; }
  const ST = { open: ['⏳ ব্যাখ্যার অপেক্ষায়', '#b45309'], answered: ['📝 ব্যাখ্যা দেওয়া হয়েছে — সিদ্ধান্ত বাকি', '#2563eb'], accepted: ['✅ গ্রহণ করা হয়েছে, −৫ ফেরত', '#166534'], rejected: ['❌ গ্রহণযোগ্য হয়নি, −৫ বহাল', '#B91C1C'] };
  const when = d => new Date(d).toLocaleString('bn-BD', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const lnk = u => u && !/^proof:/.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" style="color:#1D4ED8;word-break:break-all;font-size:13px">' + esc(u) + '</a>' : '<span class="mut" style="font-size:12.5px">লিংক নেই</span>';
  box.innerHTML = list.map(a => {
    const st = ST[a.status] || ST.open, mine = a.user_id === state.profile.id, late = Date.parse(a.due_at) < Date.now();
    let h = '<div class="card" style="margin-top:10px;border-left:4px solid ' + st[1] + '">'
      + (adm ? '<div style="font-size:12.5px;color:#475569">👤 <b>' + esc(personName(a.user_id)) + '</b></div>' : '')
      + '<div style="font-weight:700;margin-top:2px">' + esc(a.label || 'প্রুফ') + '</div>'
      + '<div style="margin-top:4px">🔗 ' + lnk(a.link) + '</div>'
      + '<div style="font-size:13px;margin-top:6px;color:#991b1b">কারণ: ' + esc(a.reason || '') + '</div>'
      + '<div style="font-size:12.5px;margin-top:6px;font-weight:700;color:' + st[1] + '">' + st[0] + '</div>';
    if (a.reply) h += '<div style="margin-top:8px;background:#EFF6FF;border-radius:10px;padding:8px 10px;font-size:13.5px;white-space:pre-wrap"><b>সদস্যের ব্যাখ্যা:</b>\n' + esc(a.reply) + (a.reply_link ? '\n🔗 ' : '') + '</div>' + (a.reply_link ? '<div style="margin-top:2px">' + lnk(a.reply_link) + '</div>' : '');
    if (a.decision_note) h += '<div style="margin-top:6px;font-size:13px"><b>সিদ্ধান্তের মন্তব্য:</b> ' + esc(a.decision_note) + '</div>';
    if (mine && !adm && (a.status === 'open' || a.status === 'answered')) {
      h += late ? '<div class="mut" style="font-size:12.5px;margin-top:8px">ব্যাখ্যা দেওয়ার সময় শেষ হয়ে গেছে (' + esc(when(a.due_at)) + ')।</div>'
        : '<label style="margin-top:8px">আপনার ব্যাখ্যা (শেষ সময়: ' + esc(when(a.due_at)) + ')</label><textarea class="in par" data-id="' + a.id + '" rows="3" maxlength="2000" placeholder="যেমন: লিংকটা ঠিক ছিল, পোস্টটা পরে ডিলিট হয়েছে…">' + esc(a.reply || '') + '</textarea>'
        + '<input class="in parl" data-id="' + a.id + '" placeholder="সঠিক লিংক থাকলে দিন (ঐচ্ছিক)" value="' + esc(a.reply_link || '') + '">'
        + '<button class="btn pas" data-id="' + a.id + '" style="margin-top:6px">📤 ব্যাখ্যা পাঠান</button>';
    }
    if (adm && (a.status === 'open' || a.status === 'answered')) {
      h += '<input class="in pan" data-id="' + a.id + '" placeholder="মন্তব্য (ঐচ্ছিক, সদস্য দেখবেন)" style="margin-top:8px">'
        + '<div class="two" style="margin-top:6px"><button class="btn ghost pad" data-id="' + a.id + '" data-ok="0">❌ ভুয়াই থাকবে</button><button class="btn pad" data-id="' + a.id + '" data-ok="1" style="background:#166534">✅ গ্রহণ — −৫ ফেরত</button></div>';
    }
    return h + '<div class="mut" style="font-size:11.5px;margin-top:6px">' + esc(when(a.created_at)) + '</div></div>';
  }).join('');
  box.querySelectorAll('.pas').forEach(b => b.onclick = async () => {
    const id = b.dataset.id, t = box.querySelector('.par[data-id="' + id + '"]').value, l = box.querySelector('.parl[data-id="' + id + '"]').value;
    b.disabled = true;
    const { error } = await sb.rpc('yg_pa_reply', { p_id: id, p_text: t, p_link: l });
    if (error) { b.disabled = false; return toast(friendlyError(error)); }
    toast('✅ ব্যাখ্যা পাঠানো হয়েছে'); viewAppeals();
  });
  box.querySelectorAll('.pad').forEach(b => b.onclick = async () => {
    const id = b.dataset.id, ok = b.dataset.ok === '1', n = (box.querySelector('.pan[data-id="' + id + '"]') || {}).value || '';
    if (!confirm(ok ? 'ব্যাখ্যা গ্রহণ করবেন? −৫ পয়েন্ট ফেরত যাবে।' : 'প্রুফ ভুয়াই থাকবে, −৫ বহাল থাকবে। নিশ্চিত?')) return;
    const { error } = await sb.rpc('yg_pa_decide', { p_id: id, p_accept: ok, p_note: n });
    if (error) return toast(friendlyError(error));
    toast(ok ? '✅ গ্রহণ করা হয়েছে' : 'সিদ্ধান্ত জানানো হয়েছে'); viewAppeals();
  });
}
(function () {
  const _vm = viewMenu;
  viewMenu = function () {
    const r = _vm.apply(this, arguments);
    (async () => {
      try {
        const adm = isAdmin() || (typeof isMgr === 'function' && isMgr());
        if (!adm) { const { count } = await sb.from('yg_proof_appeals').select('id', { count: 'exact', head: true }).eq('user_id', state.profile.id); if (!count) return; }
        let pend = 0;
        if (adm) { const { count } = await sb.from('yg_proof_appeals').select('id', { count: 'exact', head: true }).eq('status', 'answered'); pend = count || 0; }
        else { const { count } = await sb.from('yg_proof_appeals').select('id', { count: 'exact', head: true }).eq('user_id', state.profile.id).eq('status', 'open'); pend = count || 0; }
        const t = document.querySelector('.tiles'); if (!t || document.getElementById('m-pa')) return;
        t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-pa"><span class="ic">⚖️</span><b>প্রুফ আপত্তি' + (pend ? ' (' + pend + ')' : '') + '</b><small>' + (adm ? 'সদস্যদের ব্যাখ্যা দেখে সিদ্ধান্ত দিন' : 'ভুয়া ধরা প্রুফের ব্যাখ্যা দিন') + '</small></button>');
        document.getElementById('m-pa').onclick = () => viewAppeals();
      } catch (e) {}
    })();
    return r;
  };
  const _hdl = handleDeepLink;
  handleDeepLink = function (href) {
    let u; try { u = new URL(href || location.href, location.href); } catch (e) { return _hdl(href); }
    if (u.searchParams.has('pa')) { try { history.replaceState(null, '', location.pathname); } catch (e) {} return viewAppeals(); }
    return _hdl(href);
  };
})();
