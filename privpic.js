/* 🔒 Private profile photo: seen only by the member and Md. Habibullah — everyone else sees initials */
{
const PP_ADMIN = '424bc470-af82-41fd-967e-d21089592281';
window.ygPriv = window.ygPriv || {};
let ppLoaded = false;
async function ppLoad(rerender) {
  try {
    const { data } = await sb.from('yg_private_avatar').select('user_id,path');
    const rows = data || []; const m = {};
    if (rows.length) {
      const { data: su } = await sb.storage.from('privpic').createSignedUrls(rows.map(r => r.path), 86400);
      (su || []).forEach((x, i) => { if (x && x.signedUrl) m[rows[i].user_id] = x.signedUrl; });
    }
    const changed = JSON.stringify(Object.keys(m).sort()) !== JSON.stringify(Object.keys(window.ygPriv).sort());
    window.ygPriv = m; ppLoaded = true;
    if (rerender && changed && Object.keys(m).length && typeof go === 'function') { try { go(ui.tab || 'home'); } catch (e) {} }
  } catch (e) {}
}
const ppWait = setInterval(() => { if (typeof sb !== 'undefined' && typeof state !== 'undefined' && state.profile && state.profile.id) { clearInterval(ppWait); ppLoad(true); } }, 1500);

function ppBlock() {
  const p = state.profile; if (!p || document.getElementById('ppbox')) return;
  const anchor = document.querySelector('.pad .sec'); if (!anchor) return;
  const has = !!window.ygPriv[p.id];
  anchor.insertAdjacentHTML('beforebegin', '<div id="ppbox" class="card" style="margin-top:12px;font-size:13px"><b>🔒 প্রাইভেট প্রোফাইল ছবি</b><div class="mut" style="font-size:12px;margin-top:4px;line-height:1.5">এখানে ছবি দিলে শুধু আপনি এবং মোঃ হাবিবুল্লাহ দেখতে পারবেন। টিমের অন্য সবাই (ম্যানেজমেন্টসহ) শুধু নামের অক্ষর দেখবেন।</div>'
    + '<div class="two" style="margin-top:8px"><button class="btn sm" id="ppup" style="margin:0">' + (has ? '🔁 ছবি বদলান' : '📷 প্রাইভেট ছবি দিন') + '</button>' + (has ? '<button class="btn sm ghost" id="pprm" style="margin:0;color:var(--red)">ছবি সরান</button>' : '<span></span>') + '</div><input type="file" id="ppf" accept="image/*" hidden></div>');
  const f = document.getElementById('ppf');
  document.getElementById('ppup').onclick = () => f.click();
  f.onchange = async () => {
    const file = f.files[0]; f.value = ''; if (!file) return;
    if (!file.type.startsWith('image/')) return toast('একটা ছবি বেছে নিন');
    toast('ছবি আপলোড হচ্ছে…');
    let blob; try { blob = await squareImage(file); } catch (e) { return toast('এই ছবিটা খোলা যাচ্ছে না'); }
    const path = p.id + '/pic-' + Date.now() + '.jpg';
    const { error } = await sb.storage.from('privpic').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (error) return toast(friendlyError(error));
    const { data: old } = await sb.from('yg_private_avatar').select('path').eq('user_id', p.id).maybeSingle();
    const { error: e2 } = await sb.from('yg_private_avatar').upsert({ user_id: p.id, path, updated_at: new Date().toISOString() });
    if (e2) return toast(friendlyError(e2));
    if (old && old.path) sb.storage.from('privpic').remove([old.path]);
    if (p.avatar_url) { try { await removeOldAvatar(p.avatar_url); } catch (e) {} await sb.from('profiles').update({ avatar_url: null }).eq('id', p.id); }
    await ppLoad(false); await loadProfile(); await loadPeople(); toast('🔒 প্রাইভেট ছবি সেভ হয়েছে ✓'); renderProfile();
  };
  const rm = document.getElementById('pprm');
  if (rm) rm.onclick = async () => {
    if (!confirm('প্রাইভেট ছবি সরিয়ে দেবেন?')) return;
    const { data: old } = await sb.from('yg_private_avatar').select('path').eq('user_id', p.id).maybeSingle();
    await sb.from('yg_private_avatar').delete().eq('user_id', p.id);
    if (old && old.path) await sb.storage.from('privpic').remove([old.path]);
    await ppLoad(false); toast('সরানো হয়েছে'); renderProfile();
  };
}
new MutationObserver(() => { if (document.getElementById('chg') && document.getElementById('pf') && !document.getElementById('ppbox')) { try { ppBlock(); } catch (e) {} } }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
}
