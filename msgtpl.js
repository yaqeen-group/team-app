/* 💬 Menu → "মেসেজ টেমপ্লেট": ready client replies (বাংলা / English) — copy or send to WhatsApp in one tap; admin adds / edits */
{
const MT_CSS = '<style id="mtcss">.mt-step{font-size:13px;font-weight:700;color:#0B2A6F;margin:16px 2px 4px}.mt-card{background:#fff;border-radius:16px;padding:12px;margin-top:8px;box-shadow:0 4px 14px rgba(11,42,111,.07)}.mt-hd{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:#475569}.mt-code{background:#EEF2FF;color:#3730A3;border-radius:8px;padding:2px 7px;font-weight:700;font-family:monospace}.mt-lang{background:#F1F5F9;border-radius:8px;padding:2px 7px}.mt-body{white-space:pre-wrap;font-size:13.5px;line-height:1.6;margin-top:8px;color:#0f1d3a}.mt-body .ph{background:#FEF3C7;color:#92400E;border-radius:4px;padding:0 2px}.mt-act{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}.mt-act button{flex:1;min-width:90px;border:0;border-radius:12px;padding:9px 8px;font-weight:700;font-size:13px;cursor:pointer}.mt-cp{background:#0B2A6F;color:#fff}.mt-wa{background:#25D366;color:#fff}.mt-ed{background:#F1F5F9;color:#0f1d3a;flex:0 0 auto!important;min-width:44px!important}.mt-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px}.mt-note{background:#FFF7ED;border:1px solid #FED7AA;color:#7C2D12;border-radius:12px;padding:9px 11px;font-size:12.5px;line-height:1.55}</style>';
let mtCat = '', mtLang = 'bn', mtQ = '';
const mtEsc = s => esc(s).replace(/\[[^\]\n]{1,60}\]/g, m => '<span class="ph">' + m + '</span>');

async function viewMsgTemplates() {
  cleanupChannels();
  if (!document.getElementById('mtcss')) document.head.insertAdjacentHTML('beforeend', MT_CSS);
  const adm = isAdmin();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>💬 মেসেজ টেমপ্লেট</h1>' + '</div><div class="pad" id="mtb" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('menu');
  const { data, error } = await sb.from('yg_msg_templates').select('*').eq('active', true).order('sort').order('created_at');
  const box = document.getElementById('mtb'); if (!box) return;
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const all = data || [];
  const cats = [...new Set(all.map(x => x.category))];
  if (!cats.includes(mtCat)) mtCat = cats[0] || '';
  const draw = () => {
    const q = mtQ.trim().toLowerCase();
    const list = all.filter(x => x.category === mtCat && x.lang === mtLang && (!q || (x.step + ' ' + (x.code || '') + ' ' + x.body).toLowerCase().includes(q)));
    let h = (adm ? '<button class="btn" id="mtnew" style="margin-top:0;margin-bottom:10px">➕ নতুন মেসেজ যোগ করুন</button>' : '') + '<div class="mt-note">ক্লায়েন্ট যে ভাষায় লিখেছেন সেই ভাষার মেসেজ দিন। <b>হলুদ [ ] জায়গাগুলো অবশ্যই পূরণ করে</b> পাঠাবেন। মহিলা ক্লায়েন্টের ক্ষেত্রে "স্যার"-এর বদলে "ম্যাম" লিখবেন। দাম, সিট বা সময় নিয়ে নিশ্চয়তা দেবেন না।</div>';
    if (cats.length > 1) h += '<div class="mt-tabs" style="margin-top:10px">' + cats.map(c => '<button class="chip' + (c === mtCat ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>';
    h += '<div class="mt-tabs" style="margin-top:8px"><button class="chip' + (mtLang === 'bn' ? ' on' : '') + '" data-lang="bn">বাংলা</button><button class="chip' + (mtLang === 'en' ? ' on' : '') + '" data-lang="en">English</button></div>';
    h += '<input class="in" id="mtq" placeholder="🔎 খুঁজুন (যেমন: পেমেন্ট, follow up, /t7)" value="' + esc(mtQ) + '" style="margin-top:4px">';
    if (!all.length) h += '<div class="empty">এখনো কোনো মেসেজ টেমপ্লেট নেই' + (adm ? ' — উপরের বাটন চেপে যোগ করুন' : '') + '</div>';
    else if (!list.length) h += '<div class="empty">কিছু পাওয়া যায়নি</div>';
    let last = '';
    list.forEach(x => {
      if (x.step !== last) { h += '<div class="mt-step" data-noi18n="1">' + esc(x.step) + '</div>'; last = x.step; }
      h += '<div class="mt-card"><div class="mt-hd">' + (x.code ? '<span class="mt-code">' + esc(x.code) + '</span>' : '') + (x.note ? '<span class="mt-lang">' + esc(x.note) + '</span>' : '') + '</div>'
        + '<div class="mt-body" data-noi18n="1">' + mtEsc(x.body) + '</div>'
        + '<div class="mt-act"><button class="mt-cp" data-cp="' + x.id + '">📋 কপি</button><button class="mt-wa" data-wa="' + x.id + '">WhatsApp-এ পাঠান</button>' + (adm ? '<button class="mt-ed" data-ed="' + x.id + '" title="এডিট">✏️</button>' : '') + '</div></div>';
    });
    box.innerHTML = h;
    const nb = box.querySelector('#mtnew'); if (nb) nb.onclick = () => mtEdit(null, cats);
    box.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { mtCat = b.dataset.cat; draw(); });
    box.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { mtLang = b.dataset.lang; draw(); });
    const qi = box.querySelector('#mtq'); qi.oninput = () => { mtQ = qi.value; const p = qi.selectionStart; draw(); const n = document.getElementById('mtq'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (e) {} } };
    const byId = id => all.find(x => x.id === id);
    box.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { const x = byId(b.dataset.cp); try { await navigator.clipboard.writeText(x.body); toast('কপি হয়েছে ✓ — [ ] জায়গাগুলো পূরণ করতে ভুলবেন না'); } catch (e) { toast('কপি করা যায়নি'); } });
    box.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => { const x = byId(b.dataset.wa); window.open('https://wa.me/?text=' + encodeURIComponent(x.body), '_blank'); });
    box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => mtEdit(byId(b.dataset.ed), cats));
  };
  draw();
}

function mtEdit(x, cats) {
  const v = x || { category: mtCat || '✈️ এয়ার টিকেট', step: '', code: '', lang: mtLang, note: '', body: '', sort: 100 };
  sheet('<h3>' + (x ? '✏️ মেসেজ এডিট' : '➕ নতুন মেসেজ') + '</h3>'
    + '<label>বিভাগ</label><input class="in" id="mtc" list="mtcl" value="' + esc(v.category) + '"><datalist id="mtcl">' + (cats || []).map(c => '<option value="' + esc(c) + '">').join('') + '</datalist>'
    + '<label>ধাপ / শিরোনাম</label><input class="in" id="mts" value="' + esc(v.step) + '" placeholder="যেমন: ধাপ ৪ – ভাড়ার অপশন পাঠানো">'
    + '<div class="two"><div><label>শর্টকোড (ঐচ্ছিক)</label><input class="in" id="mtk" value="' + esc(v.code || '') + '" placeholder="/t4b"></div><div><label>ভাষা</label><select class="in" id="mtl"><option value="bn"' + (v.lang === 'bn' ? ' selected' : '') + '>বাংলা</option><option value="en"' + (v.lang === 'en' ? ' selected' : '') + '>English</option></select></div></div>'
    + '<label>নোট (ঐচ্ছিক, যেমন: কখন পাঠাবেন)</label><input class="in" id="mtn" value="' + esc(v.note || '') + '">'
    + '<label>মেসেজ</label><textarea class="in" id="mtx" rows="8">' + esc(v.body) + '</textarea>'
    + '<label>ক্রম (ছোট সংখ্যা আগে)</label><input class="in" id="mto" type="number" value="' + (v.sort || 0) + '">'
    + '<button class="btn" id="mtsave">সেভ করুন</button>' + (x ? '<button class="btn ghost" id="mtdel" style="color:#dc2626">🗑️ মুছে ফেলুন</button>' : ''), (el, close) => {
    el.querySelector('#mtsave').onclick = async () => {
      const row = { category: el.querySelector('#mtc').value.trim(), step: el.querySelector('#mts').value.trim(), code: el.querySelector('#mtk').value.trim() || null, lang: el.querySelector('#mtl').value, note: el.querySelector('#mtn').value.trim() || null, body: el.querySelector('#mtx').value.trim(), sort: parseInt(el.querySelector('#mto').value, 10) || 0 };
      if (!row.category || !row.step || row.body.length < 3) return toast('বিভাগ, ধাপ ও মেসেজ লিখুন');
      const { error } = x ? await sb.from('yg_msg_templates').update(row).eq('id', x.id) : await sb.from('yg_msg_templates').insert(row);
      if (error) return toast(friendlyError(error));
      close(); toast('সেভ হয়েছে ✓'); mtCat = row.category; mtLang = row.lang; viewMsgTemplates();
    };
    const d = el.querySelector('#mtdel'); if (d) d.onclick = async () => {
      if (!confirm('এই মেসেজ টেমপ্লেটটি মুছে ফেলবেন?')) return;
      const { error } = await sb.from('yg_msg_templates').update({ active: false }).eq('id', x.id);
      if (error) return toast(friendlyError(error));
      close(); toast('মুছে ফেলা হয়েছে'); viewMsgTemplates();
    };
  });
}
window.viewMsgTemplates = viewMsgTemplates;

/* menu tile */
const _vmMt = viewMenu;
viewMenu = function () {
  const r = _vmMt(); const t = document.querySelector('.tiles');
  if (t && !document.getElementById('m-tpl')) {
    t.insertAdjacentHTML('afterbegin', '<button class="tile" id="m-tpl"><span class="ic">📨</span><b>মেসেজ টেমপ্লেট</b><small>রেডি রিপ্লাই</small></button>');
    document.getElementById('m-tpl').onclick = () => viewMsgTemplates();
  }
  return r;
};
}
