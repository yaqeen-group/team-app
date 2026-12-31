/* Home order: Quick Access first, Team Board shortcut (with unread count), Mission card just above the team status sections */
(function () {
  const TB = '91f05bd7-f8cb-4f57-9317-f51b8eb3efb9';
  const st = document.createElement('style');
  st.textContent = `.tbcard{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0 4px;padding:12px 14px;border-radius:18px;border:1.5px solid #BFDBFE;background:linear-gradient(120deg,#EFF6FF,#fff);box-shadow:0 6px 16px rgba(37,99,235,.10);text-align:left;cursor:pointer;font:inherit;color:inherit}
  .tbcard img{width:46px;height:46px;border-radius:14px;object-fit:contain;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.08)}
  .tbcard .t{flex:1;min-width:0}.tbcard b{display:block;font-size:15px;color:#0B2A6F}.tbcard small{display:block;font-size:12px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .tbcard .n{min-width:24px;height:24px;border-radius:12px;background:#EF4444;color:#fff;font-size:12.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 7px}.tbcard .n[hidden]{display:none}
  .x-tbb{position:relative;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:21px;margin-right:8px;border:0;cursor:pointer}
  .x-tbb .x-bd[hidden]{display:none}`;
  document.head.appendChild(st);
  const bn = s => String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);

  function teamBoard() {
    const qg = document.getElementById('xqg') || document.querySelector('.qgrid');
    if (!qg) return;
    let c = document.getElementById('tbcard');
    if (!c) {
      document.body.insertAdjacentHTML('beforeend', '<button class="tbcard" id="tbcard"><img src="mtm-logo.png" alt=""><span class="t"><b>📢 MY TRAVELMATE Team Board</b><small id="tbsub">দৈনিক রিপোর্ট, অভিনন্দন ও বিজ্ঞপ্তি</small></span><span class="n" id="tbn" hidden></span></button>');
      c = document.getElementById('tbcard');
      c.onclick = () => openChat(TB);
    }
    // place it at the very top: where the big "add lead" button was, else above the Quick Access heading
    const lead = document.getElementById('xq-lead');
    const head = qg.previousElementSibling && qg.previousElementSibling.classList.contains('x-sec') ? qg.previousElementSibling : qg;
    const anchor = lead || head;
    if (anchor.previousElementSibling !== c) anchor.parentNode.insertBefore(c, anchor);
    if (lead) lead.remove();
    // Quick Access: CRM tile becomes "Add Lead" (CRM is already further down the page)
    const cr = document.getElementById('xq-cr');
    if (cr && !cr.dataset.lead) {
      cr.dataset.lead = '1';
      const ic = cr.firstElementChild, l = cr.querySelector('.l');
      if (ic && ic !== l) ic.outerHTML = '<span style="width:54px;height:54px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:26px;background:linear-gradient(135deg,#FFEDD5,#FECDD3)">➕</span>';
      if (l) l.textContent = 'Add Lead';
      cr.onclick = () => openCRM('/contacts/add');
    }
    const cv = (ui.convs || []).find(x => (x.id || x.conversation_id) === TB);
    const n = cv ? Number(cv.unread || 0) : 0, b = document.getElementById('tbn');
    if (b) { b.hidden = !n; b.textContent = n > 99 ? '৯৯+' : bn(n); }
    headerIcon(cv, n);
    const sub = document.getElementById('tbsub');
    if (sub && cv && (cv.last_body || cv.last_message)) sub.textContent = String(cv.last_body || cv.last_message).split('\n')[0];
  }

  // header icon next to the notification bell: Team Board with unread count (in-app only, no phone notification)
  function headerIcon(cv, n) {
    const bell = document.getElementById('xbell');
    if (!bell || !cv) return;
    let h = document.getElementById('xtbb');
    if (!h) {
      bell.insertAdjacentHTML('beforebegin', '<button class="x-tbb x-tap" id="xtbb" title="Team Board" aria-label="Team Board">📢<span class="x-bd" id="xtbbn" hidden></span></button>');
      h = document.getElementById('xtbb');
      h.onclick = () => openChat(TB);
    }
    const d = document.getElementById('xtbbn');
    if (d) { d.hidden = !n; d.textContent = n > 99 ? '৯৯+' : bn(n); }
  }

  function mission() {
    const g = document.getElementById('hgl'); if (!g || document.getElementById('h7')) return;
    const hb = document.getElementById('hb');
    const secs = [...document.querySelectorAll('.hsec, .x-sec')];
    const target = secs.find(h => /আজকের টিম|Today'?s team|team (schedule|stat)/i.test(h.textContent))
      || (hb ? hb.querySelector('.hsec') : null);
    if (target && target !== g && g.nextElementSibling !== target) target.parentNode.insertBefore(g, target);
  }

  async function run() {
    try { if (!ui.convs || !ui.convs.length) await refreshUnread(); } catch (e) {}
    let k = 0;
    const iv = setInterval(() => {
      if (ui.tab !== 'home' || ++k > 16) return clearInterval(iv);
      try { teamBoard(); mission(); } catch (e) { console.warn('homeorder', e); }
    }, 500);
  }
  const _vh = viewHome;
  viewHome = async function () { const r = await _vh.apply(this, arguments); run(); return r; };
  const _ru = refreshUnread;
  refreshUnread = async function () { const r = await _ru.apply(this, arguments); try { if (ui.tab === 'home') teamBoard(); } catch (e) {} return r; };
})();
