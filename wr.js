/* 📊 Personal weekly report: built every Thursday night as a draft, admin reviews / adds a note, then it is sent to the member */
async function viewWeekly() {
  cleanupChannels();
  const adm = isAdmin();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>📊 সাপ্তাহিক রিপোর্ট</h1></div><div class="pad" id="wrb" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('home');
  await loadPeople();
  let q = sb.from('yg_weekly_report').select('*').neq('status', 'discarded').order('week_to', { ascending: false }).order('created_at').limit(60);
  if (!adm) q = q.eq('user_id', state.profile.id);
  const { data, error } = await q;
  const box = document.getElementById('wrb'); if (!box) return;
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const list = (data || []).sort((a, b) => (a.status === 'draft' ? 0 : 1) - (b.status === 'draft' ? 0 : 1));
  if (!list.length) { box.innerHTML = '<div class="empty">এখনো কোনো সাপ্তাহিক রিপোর্ট নেই। প্রতি বৃহস্পতিবার রাতে তৈরি হয়।</div>'; return; }
  const wk = r => fmtDate(r.week_from) + ' – ' + fmtDate(r.week_to);
  box.innerHTML = list.map(r => {
    const draft = r.status === 'draft';
    return '<div class="card" style="margin-top:10px;border-left:4px solid ' + (draft ? '#f59e0b' : '#16a34a') + '">'
      + (adm ? '<div style="font-size:13px;color:#475569">👤 <b>' + esc(personName(r.user_id)) + '</b> · ' + esc(wk(r)) + ' · ' + (draft ? '<b style="color:#b45309">⏳ অনুমোদনের অপেক্ষায়</b>' : '✅ পাঠানো হয়েছে' + (r.read_at ? ' · 👁️ পড়েছেন' : ' · এখনো পড়েননি')) + '</div>' : '<div style="font-size:13px;color:#475569">' + esc(wk(r)) + '</div>')
      + '<details ' + (draft || !adm ? 'open' : '') + ' style="margin-top:6px"><summary style="cursor:pointer;font-weight:600">রিপোর্ট দেখুন</summary><div style="white-space:pre-wrap;font-size:13.5px;line-height:1.6;margin-top:6px">' + esc(r.body) + '</div></details>'
      + (r.admin_note ? '<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#FFF7E6;font-size:13.5px;white-space:pre-wrap">📝 <b>ম্যানেজমেন্টের মন্তব্য:</b>\n' + esc(r.admin_note) + '</div>' : '')
      + (adm && draft ? '<label style="margin-top:8px">📝 আপনার মন্তব্য (ঐচ্ছিক)</label><textarea class="in wrn" data-id="' + r.id + '" maxlength="3000" style="min-height:60px" placeholder="যেমন: পেজ মেসেজে আরও মনোযোগ দিন"></textarea>'
        + '<div class="two" style="margin-top:8px"><button class="btn ghost wrd" data-id="' + r.id + '">বাদ দিন</button><button class="btn wrs" data-id="' + r.id + '">✅ পাঠান</button></div>' : '')
      + '</div>';
  }).join('');
  box.querySelectorAll('.wrs').forEach(b => b.onclick = async () => {
    const note = (box.querySelector('.wrn[data-id="' + b.dataset.id + '"]') || {}).value || '';
    b.disabled = true;
    const { error } = await sb.rpc('yg_wr_send', { p_id: b.dataset.id, p_note: note });
    if (error) { b.disabled = false; return toast(friendlyError(error)); }
    toast('✅ রিপোর্ট পাঠানো হয়েছে — সদস্য নোটিফিকেশন পাবেন'); viewWeekly();
  });
  box.querySelectorAll('.wrd').forEach(b => b.onclick = async () => {
    if (!confirm('এই রিপোর্টটি পাঠাবেন না?')) return;
    const { error } = await sb.rpc('yg_wr_discard', { p_id: b.dataset.id });
    if (error) return toast(friendlyError(error)); viewWeekly();
  });
  if (!adm) list.filter(r => !r.read_at).forEach(r => sb.rpc('yg_wr_read', { p_id: r.id }).then(() => {}));
}
(function () {
  const _vm = viewMenu;
  viewMenu = function () {
    const r = _vm.apply(this, arguments);
    setTimeout(() => {
      const t = document.querySelector('.tiles'); if (!t || document.getElementById('m-wr')) return;
      t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-wr"><span class="ic">📊</span><b>সাপ্তাহিক রিপোর্ট</b><small>' + (isAdmin() ? 'দেখুন, মন্তব্য দিন ও পাঠান' : 'আমার সাপ্তাহিক মূল্যায়ন') + '</small></button>');
      document.getElementById('m-wr').onclick = () => viewWeekly();
    }, 300);
    return r;
  };
  const _hdl = handleDeepLink;
  handleDeepLink = function (href) {
    let u; try { u = new URL(href || location.href, location.href); } catch (e) { return _hdl(href); }
    if (u.searchParams.has('wr')) { try { history.replaceState(null, '', location.pathname); } catch (e) {} return viewWeekly(); }
    return _hdl(href);
  };
})();
