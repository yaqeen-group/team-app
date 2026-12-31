/* 📘 SOP library: official procedure PDFs everyone can read; only admin uploads */
const sopBn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
async function viewSops() {
  cleanupChannels();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>📘 SOP</h1></div><div class="pad" id="spb" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('menu');
  const box = document.getElementById('spb');
  const { data, error } = await sb.from('yg_sops').select('*').order('code');
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const list = data || [];
  box.innerHTML = '<div class="mut" style="font-size:12.5px">অফিসের সব স্ট্যান্ডার্ড অপারেটিং প্রসিডিউর (SOP) এখানে। কাজের আগে সংশ্লিষ্ট SOP পড়ে নিন।</div>'
    + (isAdmin() ? '<button class="btn" id="spnew" style="margin-top:10px">➕ নতুন SOP আপলোড</button>' : '')
    + (list.length ? list.map(s => '<div class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center">'
      + '<span style="flex:none;width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,#FEE2E2,#FECACA);display:flex;align-items:center;justify-content:center;font-size:22px">📄</span>'
      + '<div style="flex:1;min-width:0"><b style="font-size:15px;display:block">' + esc(s.title) + '</b><span class="mut" style="font-size:12px">' + [s.code, s.version ? 'সংস্করণ ' + s.version : '', fmtDate(s.created_at)].filter(Boolean).map(esc).join(' · ') + '</span>'
      + (s.note ? '<div class="mut" style="font-size:12px;margin-top:2px">' + esc(s.note) + '</div>' : '') + '</div>'
      + '<div style="display:flex;flex-direction:column;gap:6px"><button class="btn sm spopen" data-p="' + esc(s.file_path) + '">পড়ুন</button>'
      + (isAdmin() ? '<button class="btn ghost sm spdel" data-id="' + s.id + '" data-p="' + esc(s.file_path) + '" style="color:#B91C1C">মুছুন</button>' : '') + '</div></div>').join('')
      : '<div class="empty">এখনো কোনো SOP আপলোড হয়নি।</div>');
  box.querySelectorAll('.spopen').forEach(b => b.onclick = async () => {
    const w = window.open('', '_blank');
    const { data, error } = await sb.storage.from('sops').createSignedUrl(b.dataset.p, 3600);
    if (error || !data) { if (w) w.close(); return toast('ফাইল খোলা যায়নি'); }
    if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
  });
  box.querySelectorAll('.spdel').forEach(b => b.onclick = async () => {
    if (!confirm('এই SOP মুছে ফেলবেন? এটা ফেরানো যাবে না।')) return;
    await sb.storage.from('sops').remove([b.dataset.p]);
    const { error } = await sb.from('yg_sops').delete().eq('id', b.dataset.id);
    if (error) return toast(friendlyError(error));
    toast('মুছে ফেলা হয়েছে'); viewSops();
  });
  const nb = document.getElementById('spnew');
  if (nb) nb.onclick = () => sheet('<h3>নতুন SOP আপলোড</h3><label>SOP নং</label><input class="in" id="spc" placeholder="MTM-SOP-02"><label>শিরোনাম *</label><input class="in" id="spt" placeholder="যেমন: লিড ফলো-আপ নির্দেশিকা"><label>সংস্করণ</label><input class="in" id="spv" placeholder="১.০"><label>ছোট নোট (ঐচ্ছিক)</label><input class="in" id="spn"><label>PDF ফাইল *</label><input class="in" id="spf" type="file" accept="application/pdf"><button class="btn" id="spsv" style="margin-top:12px">⬆️ আপলোড করুন</button>', (el, close) => {
    el.querySelector('#spsv').onclick = async () => {
      const f = el.querySelector('#spf').files[0], t = el.querySelector('#spt').value.trim();
      if (t.length < 3) return toast('শিরোনাম লিখুন');
      if (!f || f.type !== 'application/pdf') return toast('PDF ফাইল দিন');
      if (f.size > 20 * 1024 * 1024) return toast('ফাইল ২০ MB-এর কম হতে হবে');
      const b = el.querySelector('#spsv'); b.disabled = true; b.textContent = 'আপলোড হচ্ছে...';
      const path = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.pdf';
      const up = await sb.storage.from('sops').upload(path, f, { contentType: 'application/pdf' });
      if (up.error) { b.disabled = false; b.textContent = '⬆️ আপলোড করুন'; return toast(friendlyError(up.error)); }
      const { error } = await sb.from('yg_sops').insert({ code: el.querySelector('#spc').value.trim() || null, title: t, version: el.querySelector('#spv').value.trim() || null, note: el.querySelector('#spn').value.trim() || null, file_path: path });
      if (error) { await sb.storage.from('sops').remove([path]); b.disabled = false; return toast(friendlyError(error)); }
      close(); toast('✅ SOP আপলোড হয়েছে'); viewSops();
    };
  });
}
(function () {
  const _vm = viewMenu;
  viewMenu = function () {
    const r = _vm.apply(this, arguments);
    setTimeout(() => {
      const t = document.querySelector('.tiles'); if (!t || document.getElementById('m-sop')) return;
      t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-sop"><span class="ic">📘</span><b>SOP</b><small>অফিসের নিয়ম ও নির্দেশিকা</small></button>');
      document.getElementById('m-sop').onclick = () => viewSops();
    }, 50);
    return r;
  };
  const _hdl = handleDeepLink;
  handleDeepLink = function (href) {
    let u; try { u = new URL(href || location.href, location.href); } catch (e) { return _hdl(href); }
    if (u.searchParams.has('sop')) { try { history.replaceState(null, '', location.pathname); } catch (e) {} return viewSops(); }
    return _hdl(href);
  };
})();
