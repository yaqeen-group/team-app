/* Team Board must-read popup: when the app opens and the person has unread Team Board posts, show them first. */
(function () {
  const TB = '91f05bd7-f8cb-4f57-9317-f51b8eb3efb9';
  const st = document.createElement('style');
  st.textContent = `.tbp{position:fixed;inset:0;z-index:99000;background:rgba(15,23,42,.62);display:flex;align-items:flex-end;justify-content:center;animation:tbpIn .25s ease}
  @keyframes tbpIn{from{opacity:0}to{opacity:1}}
  .tbp .bx{width:min(100%,560px);max-height:92vh;max-height:88dvh;background:#F1F5F9;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -10px 40px rgba(0,0,0,.3);animation:tbpUp .3s ease}
  @media(min-width:700px){.tbp{align-items:center}.tbp .bx{border-radius:22px;max-height:86vh}}
  @keyframes tbpUp{from{transform:translateY(40px)}to{transform:none}}
  .tbp .hd{display:flex;align-items:center;gap:10px;padding:14px 16px;background:linear-gradient(120deg,#B91C1C,#DC2626);color:#fff}
  .tbp .hd .x{margin-left:auto;flex:none;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.22);color:#fff;font-size:20px;cursor:pointer}
  .tbp .hd img{width:40px;height:40px;border-radius:12px;background:#fff;object-fit:contain;padding:3px}
  .tbp .hd b{display:block;font-size:16px}.tbp .hd small{display:block;font-size:12.5px;opacity:.9}
  .tbp .ls{flex:1;overflow-y:auto;padding:10px 6px 14px}
  .tbp .ls .bw.ann{margin:8px 0}
  .tbp .pm{width:min(94%,430px);margin:8px auto;background:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 2px 10px rgba(0,0,0,.07);font-size:14px;line-height:1.5}
  .tbp .pm .w{font-size:12px;font-weight:700;color:#B91C1C;margin-bottom:4px}.tbp .pm .tm{font-size:11.5px;opacity:.6;text-align:right;margin-top:4px}
  .tbp .dy{text-align:center;font-size:12px;opacity:.6;margin:10px 0 2px}
  .tbp .ft{padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E2E8F0;display:flex;flex-direction:column;gap:8px}
  .tbp .ok{border:0;border-radius:14px;padding:14px;font:inherit;font-weight:700;font-size:16px;background:#16A34A;color:#fff;cursor:pointer}
  .tbp .ok:disabled{background:#94A3B8;cursor:default}
  .tbp .hint{font-size:12px;text-align:center;opacity:.7}`;
  document.head.appendChild(st);
  const bn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  let busy = false, lastShown = 0;

  async function check() {
    if (busy || document.querySelector('.tbp') || typeof state === 'undefined' || !state.profile || typeof sb === 'undefined') return;
    if (Date.now() - lastShown < 60000) return;
    busy = true;
    try {
      const me = state.profile.id;
      const { data: mem } = await sb.from('conversation_members').select('last_read_at').eq('conversation_id', TB).eq('user_id', me).maybeSingle();
      if (!mem) return;
      let q = sb.from('messages').select('*').eq('conversation_id', TB).neq('sender_id', me).order('created_at', { ascending: false }).limit(30);
      if (mem.last_read_at) q = q.gt('created_at', mem.last_read_at);
      const { data: msgs } = await q;
      const list = (msgs || []).filter(m => !m.deleted_at).reverse();
      if (!list.length) return;
      try { if (localStorage.getItem('tbp_seen_' + me) >= list[list.length - 1].created_at) return; } catch (e) {}
      const ids = list.filter(m => m.attachment_name === 'yg:card').map(m => m.id);
      if (ids.length && window.ygAnn && ygAnn.prime) {
        const { data: cards } = await sb.from('yg_ann_cards').select('message_id,card').in('message_id', ids);
        ygAnn.prime(cards);
      }
      show(list, me);
    } catch (e) { console.warn('tbpop', e); } finally { busy = false; }
  }

  function show(list, me) {
    lastShown = Date.now();
    let html = '', day = '';
    for (const m of list) {
      const d = new Date(m.created_at).toDateString();
      if (d !== day) { html += `<div class="dy">${d === new Date().toDateString() ? 'আজ' : fmtDate(m.created_at)}</div>`; day = d; }
      if (m.attachment_name === 'yg:card' && window.ygAnn) { html += ygAnn.card(m); continue; }
      const body = m.body ? `<div style="white-space:pre-wrap">${esc(m.body)}</div>` : `<div>📎 ${esc(m.attachment_name || 'ফাইল')} — Team Board-এ খুলে দেখুন</div>`;
      html += `<div class="pm"><div class="w">${esc(typeof personName === 'function' ? personName(m.sender_id) : '')}</div>${body}<div class="tm">${fmtTime(m.created_at)}</div></div>`;
    }
    const w = document.createElement('div');
    w.className = 'tbp';
    w.innerHTML = `<div class="bx" role="dialog" aria-modal="true">
      <div class="hd"><img src="mtm-logo.png" alt=""><span><b>📢 MY TRAVELMATE Team Board</b><small>আপনার ${bn(list.length)}টি বিজ্ঞপ্তি পড়া বাকি</small></span><button class="x" aria-label="বন্ধ">✕</button></div>
      <div class="ls">${html}</div>
      <div class="ft"><button class="ok">✓ পড়েছি</button></div></div>`;
    document.body.appendChild(w);
    const ls = w.querySelector('.ls'), ok = w.querySelector('.ok');
    const toEnd = () => { ls.scrollTop = ls.scrollHeight; };
    toEnd(); requestAnimationFrame(toEnd); setTimeout(toEnd, 300); setTimeout(toEnd, 1000);
    const done = async () => {
      try { localStorage.setItem('tbp_seen_' + me, list[list.length - 1].created_at); } catch (e) {}
      w.remove();
      try { await sb.rpc('mark_read', { conv: TB }); } catch (e) {}
      try { await refreshUnread(); } catch (e) {}
    };
    /* delegated: the translator may re-render the buttons, which drops direct handlers */
    let fired = false;
    w.addEventListener('click', e => { if (fired) return; if (e.target.closest('.ok') || e.target.closest('.x')) { fired = true; done(); } });
  }

  const _vh = viewHome;
  viewHome = async function () { const r = await _vh.apply(this, arguments); setTimeout(check, 700); return r; };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(check, 800); });
})();
