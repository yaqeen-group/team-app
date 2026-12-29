/* Announcement group cards: congratulations, daily report, weekly honour roll, leave notice + "seen by" */
(function () {
  const C = {}, asked = new Set();
  const bn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const dm = s => { const p = String(s || '').split('-'); return p.length === 3 ? bn(p[2] + '/' + p[1] + '/' + p[0]) : ''; };
  const first = n => esc(String(n || ''));
  const css = `
  .bw.ann{justify-content:center;margin:10px 0}
  .annc{width:min(94%,430px);border-radius:18px;padding:14px 14px 10px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.08);font-size:14px;line-height:1.5;position:relative;overflow:hidden;text-align:left}
  .annc .ah{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;margin-bottom:6px}
  .annc .sig{margin-top:8px;font-size:12px;opacity:.7;text-align:right}
  .annc .tm{font-size:11px;opacity:.55}
  .annc.cg{background:linear-gradient(135deg,#fff7e6,#ffe9f0 55%,#eaf7ff);text-align:center}
  .annc.cg .pic{margin:6px auto 4px;width:84px;height:84px;border-radius:50%;padding:3px;background:conic-gradient(#f5b301,#ff6fa1,#4fc3f7,#7bd88f,#f5b301);animation:annspin 6s linear infinite}
  .annc.cg .pic>*{border-radius:50%!important;width:78px!important;height:78px!important;animation:annspin 6s linear infinite reverse}
  .annc.cg .big{font-size:19px;font-weight:800;color:#b45309;margin-top:2px}
  .annc.cg .flw{font-size:30px;animation:annpop 1.6s ease-in-out infinite}
  .annc .sec{margin-top:8px;font-weight:700}
  .annc .row{display:flex;align-items:center;gap:8px;margin:5px 0}
  .annc .bar{flex:1;height:7px;border-radius:5px;background:#eceff1;overflow:hidden}.annc .bar i{display:block;height:100%;background:#f59e0b;border-radius:5px}
  .annc .ok{color:#15803d}.annc .lt{color:#b45309}
  .annc.lv{background:linear-gradient(135deg,#eef6ff,#fff)}
  .annc.wk{background:linear-gradient(135deg,#fffbe8,#fff)}
  .ann-rx{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center}
  .ann-rx b{font-weight:600;font-size:12.5px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:14px;padding:2px 8px;cursor:pointer}
  .ann-rx b.me{background:#fff3d6;border-color:#f5b301}
  .ann-rx .add{font-size:12.5px;border:1px dashed #cbd5e1;border-radius:14px;padding:2px 8px;cursor:pointer;opacity:.8}
  .ann-pk{display:flex;gap:4px;margin-top:5px;background:#fff;border-radius:18px;padding:4px 6px;box-shadow:0 2px 8px rgba(0,0,0,.15);width:max-content;max-width:100%;flex-wrap:wrap}
  .ann-pk i{font-style:normal;font-size:22px;cursor:pointer;padding:0 2px;transition:transform .15s}.ann-pk i:active{transform:scale(1.35)}
  .ann-seen{display:block;margin-top:6px;font-size:11.5px;opacity:.7;background:none;border:0;padding:0;cursor:pointer;color:inherit;text-align:left}
  @keyframes annspin{to{transform:rotate(360deg)}}
  @keyframes annpop{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
  .annfx{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}
  .annfx i{position:absolute;top:-40px;font-style:normal;animation:annfall linear forwards}
  @keyframes annfall{to{transform:translateY(110vh) rotate(540deg);opacity:.9}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function burst() {
    const fx = document.createElement('div'); fx.className = 'annfx';
    const em = ['🌸', '💐', '🎉', '🌹', '✨', '🎊', '🌼'];
    for (let i = 0; i < 46; i++) {
      const e = document.createElement('i'); e.textContent = em[i % em.length];
      e.style.left = Math.random() * 100 + 'vw'; e.style.fontSize = (18 + Math.random() * 18) + 'px';
      e.style.animationDuration = (2.4 + Math.random() * 2.2) + 's'; e.style.animationDelay = Math.random() * 0.9 + 's';
      fx.appendChild(e);
    }
    document.body.appendChild(fx); setTimeout(() => fx.remove(), 5600);
  }

  function body(c, m) {
    const sig = '<div class="sig">— ম্যানেজমেন্ট, MY TRAVELMATE</div>';
    if (c.k === 'congrats') return ['cg', `<div class="flw">💐</div><div class="pic">${avatar(c.name, c.uid, 78)}</div>
      <div class="big">অভিনন্দন, ${first(c.name)}!</div>
      <div>${dm(c.day)} তারিখের নির্ধারিত সব কাজ সফলভাবে সম্পন্ন হয়েছে। 🎉</div>${sig}`];
    if (c.k === 'meet') {
      const ST = { ok: ['✅', 'সময়মতো'], late: ['⏰', 'দেরিতে'], absent: ['❌', 'অনুপস্থিত'], leave: ['🏖', 'ছুটিতে'], sick: ['🤒', 'অসুস্থ'], issue: ['⚠️', 'সমস্যা'] };
      return ['lv', `<div class="ah">🗓️ ${c.m === 'morning' ? 'সকালের' : 'রাতের'} মিটিংয়ের উপস্থিতি</div><div class="tm">${dm(c.day)}</div>
      ${(c.rows || []).map(r => { const t = ST[r.st] || ['•', r.st]; return `<div class="row">${avatar(r.name, r.uid, 26)}<span style="flex:1">${first(r.name)}</span><span class="${r.st === 'ok' ? 'ok' : 'lt'}">${t[0]} ${t[1]}${r.st === 'late' && r.late ? ' (' + bn(r.late) + ' মি.)' : ''}</span></div>`; }).join('')}${sig}`];
    }
    if (c.k === 'leave') return ['lv', `<div class="ah">${avatar(c.name, c.uid, 34)}<span>📅 ছুটির বিজ্ঞপ্তি</span></div>
      <div><b>${first(c.name)}</b> ${esc(bn(c.when || ''))} ${esc(c.what || 'ছুটিতে থাকবেন')}।</div>${c.mk ? `<div style="margin-top:4px">🔁 বদলি কাজের দিন: <b>${dm(c.mk)}</b></div>` : ''}${sig}`];
    if (c.k === 'week') return ['wk', `<div class="ah">📊 সাপ্তাহিক রিপোর্ট</div><div class="tm">${dm(c.from)} – ${dm(c.to)}</div>
      ${(c.rows || []).map((r, i) => `<div class="row">${i === 0 && r.g > 0 ? '🥇' : i === 1 && r.g > 0 ? '🥈' : i === 2 && r.g > 0 ? '🥉' : '▫️'} ${avatar(r.name, r.uid, 26)}<span style="flex:1">${first(r.name)}</span><b>${bn(r.g)}/${bn(r.n)} দিন</b></div>`).join('')}
      <div class="tm" style="margin-top:4px">যত দিন দিনের সব কাজ সম্পন্ন হয়েছে</div>${sig}`];
    if (c.k === 'daily') {
      const pend = (c.pend || []).map(p => `<div class="row" style="align-items:flex-start">${avatar(p.name, p.uid, 26)}<div style="flex:1"><b>${first(p.name)}</b>
        ${(p.items || []).map(t => { const pc = t.n ? Math.round(100 * t.d / t.n) : 0; return `<div style="font-size:12.5px">${esc(t.t)} <span class="lt">${bn(t.d)}/${bn(t.n)}</span><div class="bar"><i style="width:${pc}%"></i></div></div>`; }).join('')}</div></div>`).join('');
      return ['dl', `<div class="ah">📋 দৈনিক কার্যক্রম প্রতিবেদন</div><div class="tm">${dm(c.day)}</div>
        ${(c.done || []).length ? `<div class="sec ok">✅ সব কাজ সম্পন্ন</div>${c.done.map(p => `<div class="row">${avatar(p.name, p.uid, 26)}<span>${first(p.name)}</span> 🌟</div>`).join('')}` : ''}
        ${pend ? `<div class="sec lt">⏳ অসম্পন্ন কাজ</div>${pend}` : ''}
        ${(c.sc || []).length ? `<div class="sec">📜 অপেক্ষমাণ শোকজ জবাব</div>${c.sc.map(s => `<div style="font-size:13px">• ${first(s.name)}: ${dm(s.day)} তারিখের শোকজের জবাব এখনো জমা হয়নি।</div>`).join('')}` : ''}
        <div style="margin-top:8px;font-size:13px">সবাইকে নির্ধারিত সময়ের মধ্যে কাজ সম্পন্ন করার অনুরোধ রইল।</div>${sig}`];
    }
    return ['', `<div style="white-space:pre-wrap">${esc(m.body || '')}</div>`];
  }

  function card(m) {
    const c = C[m.id];
    const [cls, inner] = c ? body(c, m) : ['', `<div style="white-space:pre-wrap">${esc(m.body || '')}</div>`];
    return `<div class="bw ann" data-ann="${m.id}"><div class="annc ${cls}">${inner}<div class="tm">${fmtTime(m.created_at)}</div></div></div>`;
  }

  async function after(room, ms) {
    const ids = room.msgs.filter(m => m.attachment_name === 'yg:card' && !C[m.id] && !asked.has(m.id)).map(m => m.id);
    if (ids.length) {
      ids.forEach(i => asked.add(i));
      const { data } = await sb.from('yg_ann_cards').select('message_id,card').in('message_id', ids);
      (data || []).forEach(r => C[r.message_id] = r.card);
      if ((data || []).length) return drawMessages(room, false);
    }
    // celebrate a congratulations card the first time this person sees it
    const cg = room.msgs.filter(m => C[m.id] && C[m.id].k === 'congrats' && Date.now() - new Date(m.created_at) < 3 * 864e5);
    let fresh = false;
    cg.forEach(m => { const k = 'yg_cf_' + m.id; try { if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); fresh = true; } } catch (e) {} });
    if (fresh) burst();
    if (!room.conv.only_admins_post) return;
    if (!room._memAt || Date.now() - room._memAt > 30000) {
      room._memAt = Date.now();
      const { data } = await sb.from('conversation_members').select('user_id,last_read_at').eq('conversation_id', room.conv.id);
      if (data) room.members = data;
    }
    const EM = ['👍', '❤️', '😂', '😮', '😢', '🙏', '🎉', '👏'], me = state.profile.id;
    const mids = room.msgs.map(m => m.id);
    const { data: rx } = mids.length ? await sb.from('yg_msg_reactions').select('message_id,user_id,emoji').in('message_id', mids) : { data: [] };
    const R = {}; (rx || []).forEach(r => (R[r.message_id] = R[r.message_id] || []).push(r));
    const rxBar = (id) => {
      const list = R[id] || [], cnt = {};
      list.forEach(r => cnt[r.emoji] = (cnt[r.emoji] || 0) + 1);
      const mine = (list.find(r => r.user_id === me) || {}).emoji;
      const w = document.createElement('div'); w.className = 'ann-rx';
      w.innerHTML = EM.filter(e => cnt[e]).map(e => `<b data-e="${e}" class="${mine === e ? 'me' : ''}">${e} ${bn(cnt[e])}</b>`).join('') + `<span class="add">${mine ? '✏️' : '😊 রিঅ্যাক্ট'}</span>`;
      const set = async e => {
        if (mine === e) await sb.from('yg_msg_reactions').delete().eq('message_id', id).eq('user_id', me);
        else await sb.from('yg_msg_reactions').upsert({ message_id: id, user_id: me, emoji: e });
        drawMessages(room, false);
      };
      w.onclick = ev => {
        ev.stopPropagation();
        const chip = ev.target.closest('b[data-e]');
        if (chip) return set(chip.dataset.e);
        if (ev.target.closest('.add')) {
          const old = w.parentNode.querySelector('.ann-pk'); if (old) { old.remove(); return; }
          const pk = document.createElement('div'); pk.className = 'ann-pk';
          pk.innerHTML = EM.map(e => `<i data-e="${e}">${e}</i>`).join('');
          pk.onclick = x => { x.stopPropagation(); const i = x.target.closest('i[data-e]'); if (i) set(i.dataset.e); };
          w.after(pk);
        }
      };
      return w;
    };
    const others = room.members.filter(x => x.user_id !== '424bc470-af82-41fd-967e-d21089592281' && x.user_id !== '8841d1a0-bb17-4d20-9562-62830ad21be5');
    ms.querySelectorAll('[data-ann] .annc, .bb[data-m]').forEach(el => {
      const id = el.closest('[data-ann]') ? el.closest('[data-ann]').dataset.ann : el.dataset.m;
      const m = room.msgs.find(x => x.id === id); if (!m || el.querySelector('.ann-seen')) return;
      const seen = others.filter(x => x.user_id !== m.sender_id && x.last_read_at && new Date(x.last_read_at) >= new Date(m.created_at));
      const all = others.filter(x => x.user_id !== m.sender_id);
      const b = document.createElement('span'); b.className = 'ann-seen'; b.textContent = `👁️ দেখেছেন ${bn(seen.length)}/${bn(all.length)}`;
      b.onclick = e => {
        e.stopPropagation();
        const yes = seen.map(x => personName(x.user_id)), no = all.filter(x => !seen.includes(x)).map(x => personName(x.user_id));
        const rl = (R[id] || []).map(r => r.emoji + ' ' + personName(r.user_id)).join(', ');
        alert(`👁️ দেখেছেন: ${yes.join(', ') || 'কেউ না'}\n\n⏳ এখনো দেখেননি: ${no.join(', ') || 'কেউ না'}${rl ? '\n\n😊 রিঅ্যাকশন: ' + rl : ''}`);
      };
      el.appendChild(rxBar(id));
      el.appendChild(b);
    });
  }
  window.ygAnn = { card, after, prime: rows => (rows || []).forEach(r => C[r.message_id] = r.card) };
})();
