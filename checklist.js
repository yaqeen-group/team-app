/* ☑️ task checklists: one task, many tickable items (link proof), live progress */
{
const CK_CSS = '<style id="ckcss">.ck{margin-top:14px;border:1px solid #e3e8ef;border-radius:14px;overflow:hidden}.ck-h{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#f4f7fb;font-size:14px}.ck-bar{height:6px;background:#e8edf3}.ck-bar i{display:block;height:100%;background:#16a34a}.ck-i{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-top:1px solid #eef1f5;cursor:pointer;background:#fff;width:100%;text-align:left;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit}.ck-b{flex:0 0 24px;height:24px;border-radius:7px;border:2px solid #9aa7b5;display:flex;align-items:center;justify-content:center;font-size:15px;color:#fff;margin-top:1px}.ck-i.on .ck-b{background:#16a34a;border-color:#16a34a}.ck-i.late .ck-b{border-color:#dc2626}.ck-t{flex:1;font-size:13.5px;line-height:1.45}.ck-i.on .ck-t b{text-decoration:line-through;opacity:.65}.ck-m{display:block;font-size:11.5px;color:#64748b;margin-top:2px}.ck-i.late .ck-m{color:#dc2626}.ck-m a{color:#2563eb}.ckb{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:#eef2ff;color:#1e40af}.ckb.full{background:#dcfce7;color:#166534}</style>';
const ckTime = ts => new Date(ts).toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' });
const ckN = n => Number(n).toLocaleString('bn-BD');
let ckTimer = null;
async function ckShrink(file) {
  const u = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', 0.66));
  } catch (e) { return file; } finally { URL.revokeObjectURL(u); }
}

async function ckRender(taskId, t) {
  const { data: items, error } = await sb.from('yg_task_items').select('*').eq('task_id', taskId).order('pos');
  if (error || !items || !items.length) return;
  const anchor = document.getElementById('ss');
  if (!anchor) return;
  if (!document.getElementById('ckcss')) document.head.insertAdjacentHTML('beforeend', CK_CSS);
  const can = t.assigned_to === state.profile.id || isMgr();
  const d = items.filter(i => i.done).length, n = items.length, now = Date.now();
  const html = '<div class="ck" id="ckbox"><div class="ck-h"><b>☑️ চেকলিস্ট</b><b style="color:' + (d === n ? '#16a34a' : '#0f2a5c') + '">' + ckN(d) + '/' + ckN(n) + ' সম্পন্ন</b></div><div class="ck-bar"><i style="width:' + Math.round(d / n * 100) + '%"></i></div>'
    + items.map(i => {
      const late = !i.done && i.due_at && Date.parse(i.due_at) < now;
      const meta = (i.due_at ? '⏰ ' + ckTime(i.due_at) + (late ? ' — সময় পার হয়ে গেছে' : '') : '')
        + (i.done ? (i.due_at ? ' · ' : '') + '✅ ' + ckTime(i.done_at) + (i.photo ? ' · <a href="#" data-pf="' + esc(i.photo.slice(6)) + '" data-lnk="1">ছবি দেখুন ↗</a>' : '') + (i.link ? (/^proof:/.test(i.link) ? ' · <a href="#" data-pf="' + esc(i.link.slice(6)) + '" data-lnk="1">ছবি দেখুন ↗</a>' : ' · <a href="' + esc(i.link) + '" target="_blank" rel="noopener" data-lnk="1">লিংক দেখুন ↗</a>') : '') : '');
      return '<button class="ck-i' + (i.done ? ' on' : '') + (late ? ' late' : '') + '" data-ck="' + i.id + '"' + (can ? '' : ' disabled') + '><span class="ck-b">' + (i.done ? '✓' : '') + '</span><span class="ck-t"><b>' + esc(i.label) + '</b>' + (meta ? '<span class="ck-m">' + meta + '</span>' : '') + '</span></button>';
    }).join('')
    + (can && d < n ? '<div class="mut" style="font-size:11.5px;padding:8px 12px;border-top:1px solid #eef1f5">' + (items.some(i => i.need_photo && i.need_link) ? 'কাজ শেষে ঘরে চাপ দিন, লিংক ও স্ক্রিনশট দুটোই দিয়ে টিক দিন। ' : items.some(i => i.need_photo) ? 'কাজ শেষে ঘরে চাপ দিন, স্ক্রিনশট দিয়ে টিক দিন। ' : items.some(i => i.need_link) ? 'কাজ করার পর ঘরে চাপ দিন, লিংক দিয়ে টিক দিন। ' : 'কাজ শেষ হলে ঘরে চাপ দিয়ে টিক দিন। ') + 'সব ঘরে টিক হলে টাস্ক নিজে থেকেই সম্পন্ন হবে।</div>' : '')
    + '</div>';
  const old = document.getElementById('ckbox');
  if (old) old.outerHTML = html;
  else { const lab = anchor.previousElementSibling && anchor.previousElementSibling.tagName === 'LABEL' ? anchor.previousElementSibling : anchor; lab.insertAdjacentHTML('beforebegin', html); }
  const box = document.getElementById('ckbox');
  if (window.ygCkAfter) { try { ygCkAfter(taskId, t, items, box, can); } catch (e) {} }
  box.querySelectorAll('[data-lnk]').forEach(a => a.onclick = e => e.stopPropagation());
  box.querySelectorAll('[data-pf]').forEach(a => a.onclick = async e => { e.preventDefault(); e.stopPropagation(); const w = window.open('', '_blank'); const { data } = await sb.storage.from('proofs').createSignedUrl(a.dataset.pf, 3600); if (data && data.signedUrl) { if (w) w.location = data.signedUrl; else location.href = data.signedUrl; } else { if (w) w.close(); toast('ছবিটা খোলা যায়নি'); } });
  if (!can) return;
  const tick = async (id, done, link, photo) => {
    const { data: rs, error: e } = await sb.rpc('yg_item_tick', photo ? { p_item: id, p_done: done, p_link: link || null, p_photo: photo } : { p_item: id, p_done: done, p_link: link || null });
    if (e) return toast(friendlyError(e));
    if (rs && rs.blocked) { alert('⛔ ' + (rs.msg || 'একই লিংক আগে দেওয়া হয়েছে — নতুন লিংক দিন।')); return viewTask(taskId); }
    toast(done ? 'টিক দেওয়া হয়েছে ✓' : 'টিক তুলে নেওয়া হয়েছে');
    viewTask(taskId);
  };
  box.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => {
    const it = items.find(x => x.id === b.dataset.ck); if (!it) return;
    if (it.done) { if (isMgr() && t.assigned_to !== state.profile.id) return ygRejectItem(it, () => viewTask(taskId), () => tick(it.id, false)); if (confirm('এই ঘরের টিক তুলে নেবেন?')) tick(it.id, false); return; }
    if (it.need_photo && it.need_link) return sheet('<h3>🔗📷 ' + esc(it.label) + '</h3><label>পেজের লিংক দিন</label><input class="in" id="cklk2" type="url" inputmode="url" placeholder="https://facebook.com/..." autocomplete="off"><label>স্ক্রিনশট বেছে নিন</label><input class="in" id="ckph2" type="file" accept="image/*"><div class="mut" style="font-size:12px;margin-top:6px">যে পেজে পাঠিয়েছেন তার লিংক আর পাঠানো মেসেজের স্ক্রিনশট — দুটোই লাগবে।</div><button class="btn" id="ckpok2">লিংক ও স্ক্রিনশট দিয়ে টিক দিন</button>', (el, close) => {
      const bt = el.querySelector('#ckpok2');
      bt.onclick = async () => {
        const v = el.querySelector('#cklk2').value.trim(), f = el.querySelector('#ckph2').files[0];
        if (!/^https?:\/\/\S+\.\S+/i.test(v)) return toast('সঠিক লিংক দিন (https:// দিয়ে শুরু)');
        if (!f) return toast('স্ক্রিনশট দিন');
        if (!/^image\//.test(f.type)) return toast('শুধু ছবি (স্ক্রিনশট) দেওয়া যাবে');
        bt.disabled = true; bt.textContent = 'আপলোড হচ্ছে…';
        try {
          const blob = await ckShrink(f), path = state.profile.id + '/ck-' + it.id + '-' + Date.now() + '.jpg';
          const { error: ue } = await sb.storage.from('proofs').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
          if (ue) throw ue;
          close(); tick(it.id, true, v, 'proof:' + path);
        } catch (e) { bt.disabled = false; bt.textContent = 'লিংক ও স্ক্রিনশট দিয়ে টিক দিন'; toast(friendlyError(e)); }
      };
    });
    if (it.need_photo) return sheet('<h3>📷 ' + esc(it.label) + '</h3><label>স্ক্রিনশট বেছে নিন</label><input class="in" id="ckph" type="file" accept="image/*"><div class="mut" style="font-size:12px;margin-top:6px">যেখানে ওই কাজটা দেখা যায় এমন একটা স্ক্রিনশট দিন।</div><button class="btn" id="ckpok">স্ক্রিনশট দিয়ে টিক দিন</button>', (el, close) => {
      const bt = el.querySelector('#ckpok');
      bt.onclick = async () => {
        const f = el.querySelector('#ckph').files[0]; if (!f) return toast('স্ক্রিনশট দিন');
        if (!/^image\//.test(f.type)) return toast('শুধু ছবি (স্ক্রিনশট) দেওয়া যাবে');
        bt.disabled = true; bt.textContent = 'আপলোড হচ্ছে…';
        try {
          const blob = await ckShrink(f), path = state.profile.id + '/ck-' + it.id + '-' + Date.now() + '.jpg';
          const { error: ue } = await sb.storage.from('proofs').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
          if (ue) throw ue;
          close(); tick(it.id, true, 'proof:' + path);
        } catch (e) { bt.disabled = false; bt.textContent = 'স্ক্রিনশট দিয়ে টিক দিন'; toast(friendlyError(e)); }
      };
    });
    if (!it.need_link) return tick(it.id, true);
    sheet('<h3>✅ ' + esc(it.label) + '</h3><label>লিংক দিন</label><input class="in" id="cklk" type="url" inputmode="url" placeholder="https://facebook.com/..." autocomplete="off"><div class="mut" style="font-size:12px;margin-top:6px">পোস্ট বা যে পেজে পাঠিয়েছেন, তার লিংক কপি করে এখানে দিন।</div><button class="btn" id="ckok">টিক দিন</button>', (el, close) => {
      const inp = el.querySelector('#cklk'); setTimeout(() => inp.focus(), 200);
      el.querySelector('#ckok').onclick = () => {
        const v = inp.value.trim();
        if (!/^https?:\/\/\S+\.\S+/i.test(v)) return toast('সঠিক লিংক দিন (https:// দিয়ে শুরু)');
        close(); tick(it.id, true, v);
      };
    });
  });
}

/* ❌ admin reject: the item opens again, −5, the member is told why; the rejected link can't be sent again */
const RJ_REASONS = ['লিংক খুললে পোস্ট পাওয়া যায়নি', 'ভুল বা অন্য পেজের লিংক', 'কাজ আসলে করা হয়নি', 'আগের/পুরোনো পোস্টের লিংক', 'স্ক্রিনশট আর লিংক মেলে না'];
window.ygRejectItem = function (it, after, untick) {
  const lk = it.link && !/^proof:/.test(it.link) ? it.link : '';
  sheet('<h3>❌ রিজেক্ট করবেন?</h3><div style="font-size:13px;margin-bottom:6px"><b>' + esc(it.label || '') + '</b>' + (lk ? '<br><a href="' + esc(lk) + '" target="_blank" rel="noopener" style="color:#2563eb;word-break:break-all;font-size:12px">' + esc(lk) + '</a>' : '') + '</div>'
    + '<div id="rjc" style="display:flex;flex-wrap:wrap;gap:6px">' + RJ_REASONS.map(r => '<button type="button" class="chip" style="border:1px solid #fecaca;background:#fef2f2;color:#991b1b;border-radius:999px;padding:5px 10px;font-size:12px">' + esc(r) + '</button>').join('') + '</div>'
    + '<label>কারণ (সদস্য এটা দেখবেন)</label><textarea class="in" id="rjr" rows="2" placeholder="কেন রিজেক্ট করছেন"></textarea>'
    + '<button class="btn" id="rjgo" style="background:#B91C1C">❌ রিজেক্ট করুন — ঘর খুলবে, −৫</button>'
    + (untick ? '<button class="btn ghost" id="rjun">শুধু টিক তুলে নিন (শাস্তি ছাড়া)</button>' : ''), (el, close) => {
    const r = el.querySelector('#rjr');
    el.querySelectorAll('#rjc button').forEach(b => b.onclick = () => { r.value = b.textContent; });
    if (untick) el.querySelector('#rjun').onclick = () => { close(); untick(); };
    const bt = el.querySelector('#rjgo');
    bt.onclick = async () => {
      const why = r.value.trim(); if (why.length < 3) return toast('কারণ লিখুন');
      bt.disabled = true; bt.textContent = 'রিজেক্ট হচ্ছে…';
      const { error } = await sb.rpc('yg_item_reject', { p_item: it.id || it.iid, p_reason: why, p_penalty: true });
      if (error) { bt.disabled = false; bt.textContent = '❌ রিজেক্ট করুন — ঘর খুলবে, −৫'; return toast(friendlyError(error)); }
      close(); toast('❌ রিজেক্ট হয়েছে — ঘর খুলেছে, −৫ কাটা হয়েছে, সদস্যকে জানানো হয়েছে'); if (after) after(true);
    };
  });
};

/* task detail: add the checklist; refresh every 20 s while open so admins see ticks live */
const _vtCk = viewTask;
viewTask = async function (id) {
  const r = await _vtCk(id);
  try {
    const { data: t } = await sb.from('tasks').select('id,assigned_to,created_by,status').eq('id', id).single();
    if (t) {
      await ckRender(id, t);
      clearInterval(ckTimer);
      ckTimer = setInterval(() => {
        if (!document.getElementById('ckbox') || !document.getElementById('ss')) { clearInterval(ckTimer); return; }
        if (document.querySelector('.sheet')) return;
        ckRender(id, t);
      }, 20000);
    }
  } catch (e) {}
  return r;
};

/* task lists: progress badge on every card that has a checklist */
let ckBusy = false;
new MutationObserver(() => {
  if (ckBusy) return;
  const cards = [...document.querySelectorAll('[data-task]:not([data-ckd])')];
  if (!cards.length || typeof sb === 'undefined') return;
  ckBusy = true;
  cards.forEach(c => c.setAttribute('data-ckd', '1'));
  const ids = [...new Set(cards.map(c => c.dataset.task))];
  sb.from('yg_task_items').select('task_id,done').in('task_id', ids).then(({ data }) => {
    ckBusy = false;
    const m = {}; (data || []).forEach(x => { m[x.task_id] = m[x.task_id] || [0, 0]; m[x.task_id][1]++; if (x.done) m[x.task_id][0]++; });
    cards.forEach(c => {
      const s = m[c.dataset.task]; if (!s || c.querySelector('.ckb')) return;
      const host = c.querySelector('.stt') || c.querySelector('small') || c;
      host.insertAdjacentHTML('afterend', '<span class="ckb' + (s[0] === s[1] ? ' full' : '') + '">☑️ ' + ckN(s[0]) + '/' + ckN(s[1]) + '</span>');
    });
    if (!document.getElementById('ckcss')) document.head.insertAdjacentHTML('beforeend', CK_CSS);
  }, () => { ckBusy = false; });
}).observe(document.body, { childList: true, subtree: true });
}
