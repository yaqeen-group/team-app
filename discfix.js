/* 🧾 Discipline: clear admin buttons to cut / add points with a reason (member is notified) */
{
const _vd = viewDiscipline;
viewDiscipline = async function (uid, month) {
  const r = await _vd.apply(this, arguments);
  try {
    if (typeof isAdmin !== 'function' || !isAdmin()) return r;
    const id = uid || state.profile.id; if (id === state.profile.id) return r;
    const box = document.getElementById('dcb'); if (!box || document.getElementById('xdcact')) return r;
    const pn = (ui.people[id] && ui.people[id].full_name) || 'সদস্য';
    const first = box.firstElementChild;
    const html = '<div id="xdcact" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">'
      + '<button class="x-tap" data-sg="-1" style="border-radius:14px;padding:12px;background:#FEF2F2;color:#B91C1C;font-weight:800;font-size:14px;border:1.5px solid #FECACA">➖ পয়েন্ট কাটুন</button>'
      + '<button class="x-tap" data-sg="1" style="border-radius:14px;padding:12px;background:#F0FDF4;color:#166534;font-weight:800;font-size:14px;border:1.5px solid #BBF7D0">➕ পয়েন্ট যোগ করুন</button></div>'
      + '<div class="mut" style="font-size:11.5px;margin-top:5px">কাটা পয়েন্ট মাফ করতে নিচের তালিকায় সেই এন্ট্রির পাশের মাফ বাটন চাপুন।</div>';
    if (first) first.insertAdjacentHTML('afterend', html); else box.insertAdjacentHTML('afterbegin', html);
    box.querySelectorAll('#xdcact [data-sg]').forEach(b => b.onclick = () => {
      const sg = +b.dataset.sg;
      sheet('<h3>' + (sg < 0 ? '➖ পয়েন্ট কাটুন' : '➕ পয়েন্ট যোগ করুন') + ' — ' + esc(pn) + '</h3>'
        + '<label>কত পয়েন্ট</label><div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px">' + [1, 2, 5, 10, 20].map(n => '<button class="chip" data-n="' + n + '" style="border-radius:12px;padding:6px 12px;background:#EEF2FF;color:#3730A3;font-weight:700">' + n + '</button>').join('') + '</div>'
        + '<input class="in" id="xdp" type="number" min="1" max="100" step="1" inputmode="numeric" placeholder="যেমন 5" style="margin-top:0">'
        + '<label>কারণ (সদস্য নোটিফিকেশনে দেখবেন) *</label><textarea class="in" id="xdr" maxlength="300" placeholder="' + (sg < 0 ? 'যেমন: গতকালের টাস্ক কমপ্লিট করেননি' : 'যেমন: অতিরিক্ত ভালো কাজের জন্য') + '"></textarea>'
        + '<button class="btn" id="xdok" style="' + (sg < 0 ? 'background:#DC2626' : 'background:#16A34A') + '">' + (sg < 0 ? 'পয়েন্ট কাটুন ও জানান' : 'পয়েন্ট যোগ করুন ও জানান') + '</button>', (el, close) => {
        const inp = el.querySelector('#xdp');
        el.querySelectorAll('[data-n]').forEach(c => c.onclick = () => { inp.value = c.dataset.n; });
        el.querySelector('#xdok').onclick = async ev => {
          const n = Math.abs(parseInt(inp.value, 10) || 0), rs = el.querySelector('#xdr').value.trim();
          if (!n || n > 100) return toast('পয়েন্ট দিন (১–১০০)'); if (rs.length < 3) return toast('কারণ লিখুন');
          ev.currentTarget.disabled = true;
          const { error } = await sb.rpc('yg_disc_manual', { p_uid: id, p_pts: sg * n, p_reason: rs });
          if (error) { ev.currentTarget.disabled = false; return toast(friendlyError(error)); }
          close(); toast((sg < 0 ? '−' : '+') + n + ' সেভ হয়েছে, ' + pn + '-কে জানানো হয়েছে ✓'); viewDiscipline(id, month);
        };
      });
    });
  } catch (e) {}
  return r;
};
}
