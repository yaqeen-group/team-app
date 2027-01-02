/* 🏠 Home 2027 — clean professional home (static background, organized sections, team chart) */
{
const TB_CONV = '91f05bd7-f8cb-4f57-9317-f51b8eb3efb9';
const UNS = id => 'https://images.unsplash.com/' + id + '?w=120&h=120&fit=crop&auto=format&q=70';
const MPHOTO = {
  ticket: ['photo-1436491865332-7a61a109cc05', '✈️'], visa: ['photo-1581553673739-c4906b5d0de8', '🛂'], student: ['photo-1627556704302-624286467c65', '🎓'],
  website: ['photo-1496181133206-80ce9b88a853', '🌐'], hisab: ['photo-1611125832047-1d7ad1e8e48f', '🧾'], pakulla: ['photo-1765994616914-0bf1282fd4db', '🏪']
};
const MCOL = { ticket: '#EA580C', visa: '#0891B2', student: '#4F46E5', website: '#2563EB', hisab: '#A21CAF', pakulla: '#16A34A' };
const BN = n => Number(n || 0).toLocaleString('bn-BD');
const BNM = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const BND = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const BNDS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const EN_MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const boss = () => (typeof isAdmin === 'function' && isAdmin()) || !!(state.profile && state.profile.observer);
const GI = (emo, a, b) => '<span class="h7q" style="background:linear-gradient(140deg,' + a + ',' + b + ')">' + emo + '</span>';
const dAdd = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const bdDate = iso => new Date(Date.parse(iso) + 6 * 3600000).toISOString().slice(0, 10);
const SV = {
  task: '<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
  user: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M17 11l2 2 4-4"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 3c-1 3-4 4-4 8a4 4 0 0 0 8 0c0-4-3-5-4-8z"/><path d="M4 21h16"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>'
};
const CSS = `<style id="h7css">
#lkbg,#lkfx{display:none!important}
.tile,#mgwrap .mg,.x-t,.x-card,.x-box,.card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.tile,#mgwrap .mg{background:#fff!important}
.tile .ic.lkm::after,.qi .qic.lk::after{display:none!important}
html:not(#_h7),html:not(#_h7) body{background:#F4F6FA!important}
.a-float,.a-ring,.a-pulse,.a-spin,.a-grow,.a-wave,.x-oic,.qi .qic.lk,.tile .ic,[class*="lk-sq"]{animation:none!important}
.view.h7on>*:not(#h7){display:none!important}
#h7{font-family:Inter,'Noto Sans Bengali',system-ui,sans-serif;color:#0F172A;padding-bottom:90px}
#h7 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.h7hd{background:linear-gradient(160deg,#0B2A6F 0%,#123E8F 100%);color:#fff;padding:16px 18px 62px;border-radius:0 0 26px 26px}
.h7hd{position:relative;overflow:hidden}
.h7hd>*{position:relative;z-index:2}
.h7hd>.h7fxm{position:absolute;z-index:0;inset:-10% -30%;background:url(id-map.svg) center/120% auto repeat-x;filter:brightness(4);opacity:.12;animation:h7pan 70s linear infinite;pointer-events:none}
@keyframes h7pan{from{background-position:0 45%}to{background-position:-900px 45%}}
.h7hd>.h7fxp{position:absolute;z-index:1;inset:0;pointer-events:none}
.h7fxp svg.pth{position:absolute;inset:0;width:100%;height:100%}
.h7fxp svg.pth path{fill:none;stroke:rgba(255,255,255,.26);stroke-width:1.3;stroke-dasharray:5 7;animation:h7dash 30s linear infinite}
@keyframes h7dash{to{stroke-dashoffset:-600}}
.h7fxp img{position:absolute;left:0;top:0;width:78px;height:auto;offset-path:path('M-90 150 C 120 60, 260 150, 420 70 S 700 30, 860 80');offset-rotate:auto;animation:h7fly 18s linear infinite;filter:drop-shadow(0 3px 5px rgba(0,0,0,.3))}
@keyframes h7fly{from{offset-distance:0%}to{offset-distance:100%}}
@media (prefers-reduced-motion:reduce){.h7hd>.h7fxm,.h7fxp img,.h7fxp svg.pth path{animation:none}.h7fxp img{display:none}}
.h7top{display:flex;align-items:center;gap:10px}
.h7dcx{margin:12px 0 0;background:#fff;border-radius:18px;padding:14px;box-shadow:0 4px 14px rgba(15,23,42,.06);border:1px solid #E8ECF3;display:block;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer}
.h7dcx .dh{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14.5px}.h7dcx .dh em{font-style:normal;font-size:12px;color:#2563EB;font-weight:600}
.h7dcx .me{display:flex;align-items:center;gap:14px;margin-top:10px}
.h7dcx .rg{width:78px;height:78px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
.h7dcx .rg span{width:62px;height:62px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:22px;line-height:1}
.h7dcx .rg small{font-size:10px;color:#64748B;font-weight:600;margin-top:2px}
.h7dcx .mt b{font-size:14px}.h7dcx .mt p{font-size:12.5px;color:#64748B;margin-top:2px}.h7dcx .tg{display:inline-block;margin-top:5px;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700}
.h7dcx .tm{display:flex;gap:6px;margin-top:12px;padding-top:12px;border-top:1px dashed #E2E8F0;overflow-x:auto}
.h7dcx .tm div{flex:1;min-width:64px;text-align:center;font-size:11.5px;color:#334155;font-weight:600}
.h7dcx .tm .av{width:40px;height:40px;border-radius:50%;margin:0 auto 4px;overflow:hidden;border:2.5px solid;display:flex;align-items:center;justify-content:center}
.h7dcx .tm .av>*{width:100%!important;height:100%!important}
.h7dcx .tm b{display:block;font-size:14px}
.h7top img{width:38px;height:38px;border-radius:11px;background:#fff;padding:3px}
.h7bn b{display:block;font-size:15px;font-weight:700}.h7bn small{font-size:10.5px;opacity:.7;letter-spacing:1px}
.h7r{margin-left:auto;display:flex;gap:8px;align-items:center}
.h7bell{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.13);display:flex;align-items:center;justify-content:center;color:#fff;position:relative}
.h7bell i{position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;border-radius:9px;background:#F43F5E;font-size:10px;font-style:normal;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px;border:2px solid #123E8F}
.h7av{border-radius:50%;padding:2px;background:#fff;display:flex}
.h7hi{margin-top:16px}.h7hi p{font-size:12.5px;opacity:.78}.h7hi h1{color:#fff;font-size:21px;font-weight:700;margin-top:2px;line-height:1.25}
.h7hi .ds{font-size:12px;opacity:.78;margin-top:4px}
.h7w{padding:0 14px;margin-top:-46px}
.h7stats{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.h7st{border-radius:16px;padding:13px 14px;color:#fff;position:relative;overflow:hidden;box-shadow:0 6px 16px rgba(15,23,42,.10);text-align:left;font:inherit;border:0;cursor:pointer}
.h7st small{display:block;font-size:12px;opacity:.92;padding-right:38px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.h7st b{display:block;font-size:22px;font-weight:800;margin-top:4px}
.h7st span{position:absolute;right:10px;top:10px;width:30px;height:30px;border-radius:9px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}
.h7st span svg{width:16px!important;height:16px!important}
.h7st:active,.h7t:active,.h7tb:active,.h7ban:active,.h7row:active{transform:scale(.98)}
.s1{background:linear-gradient(135deg,#1D4ED8,#2563EB)}.s2{background:linear-gradient(135deg,#E11D48,#F43F5E)}.s3{background:linear-gradient(135deg,#059669,#10B981)}.s4{background:linear-gradient(135deg,#7C3AED,#A855F7)}
.h7card{background:#fff;border-radius:16px;border:1px solid #E8ECF3;box-shadow:0 2px 8px rgba(15,23,42,.04)}
.h7tb{display:flex;align-items:center;gap:12px;padding:12px 14px;margin-top:14px;border:1.5px solid #FDBA74;background:linear-gradient(90deg,#FFF7ED,#fff);width:100%;text-align:left;font:inherit;cursor:pointer}
.h7tbi{width:42px;height:42px;border-radius:12px;background:linear-gradient(145deg,#FED7AA,#FDBA74);display:flex;align-items:center;justify-content:center;font-size:20px;flex:none}
.h7tb .tt{display:flex;align-items:center;gap:6px;min-width:0}.h7tb .tt b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.h7tb small{display:block;font-size:11.5px;color:#64748B;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.h7nw{font-size:10px;font-weight:700;background:#EF4444;color:#fff;padding:2px 7px;border-radius:99px;white-space:nowrap;flex:none}
.h7rd{font-size:12px;font-weight:700;background:#EA580C;color:#fff;padding:7px 12px;border-radius:10px;flex:none}
.h7ban{margin-top:12px;border-radius:18px;background:linear-gradient(120deg,#0B2A6F,#1E40AF 60%,#2563EB);color:#fff;padding:16px;display:flex;align-items:center;gap:12px;position:relative;overflow:hidden;width:100%;text-align:left;font:inherit;border:0;cursor:pointer}
.h7ban:after{content:'';position:absolute;right:-30px;top:-30px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.07)}
.h7ban small{font-size:11px;letter-spacing:.8px;opacity:.78;font-weight:700}.h7ban h3{font-size:17px;margin-top:3px;color:#fff}.h7ban p{font-size:12px;opacity:.85;margin-top:3px}
.h7ring{margin-left:auto;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;position:relative;z-index:1}
.h7ring b{width:48px;height:48px;border-radius:50%;background:#14378C;display:flex;align-items:center;justify-content:center;font-size:13px}
.h7sec{display:flex;justify-content:space-between;align-items:center;margin:20px 2px 10px}.h7sec b{font-size:14.5px;font-weight:700}.h7sec button{font:inherit;font-size:12px;color:#2563EB;font-weight:600;background:none;border:0}
.h7qa{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 4px;padding:16px 8px}
.h7t{text-align:center;font:inherit;font-size:11.5px;font-weight:600;color:#334155;background:none;border:0;cursor:pointer;position:relative}
.h7q{width:50px;height:50px;border-radius:15px;display:flex;align-items:center;justify-content:center;margin:0 auto 6px;font-size:23px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.06),0 4px 10px rgba(15,23,42,.08)}
.h7row{display:flex;align-items:center;gap:12px;padding:12px 14px;border-top:1px solid #F1F4F8;width:100%;text-align:left;font:inherit;background:none;border-left:0;border-right:0;border-bottom:0;cursor:pointer}.h7row:first-child{border-top:0}
.h7row .ri{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}
.h7row div b{display:block;font-size:13.5px;font-weight:600}.h7row div small{font-size:11.5px;color:#64748B}
.h7tag{margin-left:auto;font-size:11px;font-weight:600;padding:4px 9px;border-radius:99px;white-space:nowrap}
.h7pill{font-size:11.5px;padding:5px 11px;border-radius:99px;background:#F1F5F9;color:#475569;font-weight:600;border:0;font-family:inherit}
.h7pill.on{background:#0B2A6F;color:#fff}
.h7lg{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.h7mini{background:#F8FAFC;border:1px solid #EEF2F7;border-radius:12px;padding:8px 10px;min-width:0}.h7mini small{font-size:11px;color:#64748B;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.h7mini b{display:block;font-size:16px;font-weight:800}
.h7m{display:flex;align-items:center;gap:11px;margin-top:11px}
.h7m .ph{width:38px;height:38px;border-radius:11px;flex:none;background:#F1F5F9 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:17px;overflow:hidden}
.h7m .ph img{width:100%;height:100%;object-fit:cover;display:block}
.h7m .mb{flex:1;min-width:0}.h7m .l{display:flex;justify-content:space-between;gap:6px;font-size:12.5px}.h7m .l span{color:#64748B;white-space:nowrap}
.h7bar{height:6px;border-radius:9px;background:#EEF2F7;margin-top:5px;overflow:hidden}.h7bar i{display:block;height:100%;border-radius:9px;transition:width 1s}
.h7alerts>*{margin-top:12px!important}
#h7gl .gl{margin:0!important}
#h7 .empty{font-size:12.5px;color:#64748B;padding:14px;text-align:center}
</style>`;

function css() { if (!document.getElementById('h7css')) document.head.insertAdjacentHTML('beforeend', CSS); }
const bd = () => document.getElementById('h7');

/* ---------- open tasks list (admin: all, member: own) ---------- */
async function viewOpenTasks(overdue) {
  if (overdue && typeof viewOverdue === 'function') return viewOverdue();
  cleanupChannels();
  const me = state.profile.id, all = boss();
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>✅ ' + (all ? 'টিমের চলমান টাস্ক' : 'আমার চলমান টাস্ক') + '</h1></div><div class="pad" id="otb" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('home');
  await loadPeople();
  let q = sb.from('tasks').select('id,title,due_date,status,assigned_to,priority').neq('status', 'completed').order('due_date', { ascending: true, nullsFirst: false }).limit(400);
  if (!all) q = q.eq('assigned_to', me);
  const { data, error } = await q; const box = document.getElementById('otb'); if (!box) return;
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const list = data || []; if (!list.length) { box.innerHTML = '<div class="empty">🎉 কোনো চলমান টাস্ক নেই</div>'; return; }
  const now = Date.now(), groups = {};
  list.forEach(t => { (groups[t.assigned_to] = groups[t.assigned_to] || []).push(t); });
  const row = t => { const od = t.due_date && Date.parse(t.due_date) < now; return '<button class="card" data-t="' + t.id + '" style="display:block;width:100%;text-align:left;margin-top:8px;padding:10px 12px' + (od ? ';border:1.5px solid #fca5a5' : '') + '"><b style="font-size:13.5px">' + esc(t.title) + '</b><div class="mut" style="font-size:12px;margin-top:3px">' + (t.due_date ? (od ? '⏰ সময় পার · ' : '📅 ') + esc(fmtDate(t.due_date)) : 'ডেডলাইন নেই') + '</div></button>'; };
  box.innerHTML = '<div class="mut" style="font-size:12.5px">মোট ' + BN(list.length) + 'টা চলমান টাস্ক</div>'
    + Object.keys(groups).map(u => (all ? '<div class="sec" style="margin-top:16px">👤 ' + esc((ui.people[u] || {}).full_name || 'সদস্য') + ' · ' + BN(groups[u].length) + 'টা</div>' : '') + groups[u].map(row).join('')).join('');
  box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => viewTask(b.dataset.t));
}
window.viewOpenTasks = viewOpenTasks;

/* ---------- render ---------- */
async function build() {
  const view = document.querySelector('.view'); if (!view || !state.profile || ui.tab !== 'home') return;
  if (document.getElementById('h7')) return;
  css();
  const p = state.profile, all = boss(), today = todayDhaka(), dt = new Date(today + 'T00:00:00');
  const desig = p.designation || (all ? 'Admin' : '');
  view.insertAdjacentHTML('afterbegin', '<div id="h7">'
    + '<div class="h7hd"><div class="h7fxm"></div><div class="h7fxp"><svg class="pth" viewBox="0 0 800 200" preserveAspectRatio="none"><path d="M-90 150 C 120 60, 260 150, 420 70 S 700 30, 860 80"/></svg><img src="mtm-plane.png" alt=""></div><div class="h7top"><img src="icon-192.png" alt=""><div class="h7bn"><b>Yaqeen Group</b><small>TEAM WORKSPACE</small></div>'
    + '<div class="h7r"><button class="h7bell" id="h7bell">' + SV.bell + '<i id="h7nb" hidden></i></button><button class="h7av" id="h7av">' + avatar(p.full_name, p.id, 34) + '</button></div></div>'
    + '<div class="h7hi"><p>আসসালামু আলাইকুম,</p><h1>' + esc(p.full_name) + '</h1><div class="ds">' + BND[dt.getDay()] + ', ' + BN(dt.getDate()) + ' ' + BNM[dt.getMonth()] + ' ' + BN(dt.getFullYear()).replace(/,/g, '') + (desig ? ' · ' + esc(desig) : '') + '</div></div></div>'
    + '<div class="h7w">'
    + '<div class="h7stats">'
    + '<button class="h7st s1" id="h7s1"><small>' + 'চলমান টাস্ক' + '</small><b id="h7v1">–</b><span>' + SV.task + '</span></button>'
    + '<button class="h7st s2" id="h7s2"><small>সময় পার হয়েছে</small><b id="h7v2">–</b><span>' + SV.clock + '</span></button>'
    + '<button class="h7st s3" id="h7s3"><small>আজকের রিপোর্ট</small><b id="h7v3">–</b><span>' + SV.doc + '</span></button>'
    + '<button class="h7st s4" id="h7s4"><small>আজকের হাজিরা</small><b id="h7v4">–</b><span>' + SV.user + '</span></button></div>'
    + '<div id="h7dc"></div>'
    + '<div class="h7alerts" id="h7al"></div>'
    + '<button class="h7card h7tb" id="h7tb"><div class="h7tbi">📢</div><div style="flex:1;min-width:0"><div class="tt"><b>MY TRAVELMATE Team Board</b><span class="h7nw" id="h7tbn" hidden></span></div><small id="h7tbl">লোড হচ্ছে…</small></div><span class="h7rd">পড়ুন</span></button>'
    + '<div class="h7sec"><b>Quick Access</b><button id="h7all">সব দেখুন</button></div>'
    + '<div class="h7card h7qa">'
    + '<button class="h7t" id="q-ch">' + GI('💬', '#DCFCE7', '#86EFAC') + 'Chats</button>'
    + '<button class="h7t" id="q-no">' + GI('📢', '#FFEDD5', '#FDBA74') + 'Notices</button>'
    + '<button class="h7t" id="q-tg">' + GI('🎯', '#FEE2E2', '#FCA5A5') + 'Daily Target</button>'
    + '<button class="h7t" id="q-ld">' + GI('➕', '#FEF3C7', '#FCD34D') + 'Add Lead</button>'
    + '<button class="h7t" id="q-un">' + GI('🎓', '#DBEAFE', '#C7D2FE') + 'University</button>'
    + '<button class="h7t" id="q-sp">' + GI('📑', '#FEF9C3', '#FDE047') + 'SOP</button>'
    + '<button class="h7t" id="q-at">' + GI('🕒', '#E0F2FE', '#7DD3FC') + 'Attendance</button>'
    + '<button class="h7t" id="q-mo">' + GI('🧩', '#F3E8FF', '#D8B4FE') + 'More</button></div>'
    + '<div class="h7sec"><b>আজকের কাজ</b></div>'
    + '<div class="h7card">'
    + '<button class="h7row" id="h7mt"><div class="ri" style="background:#EFF6FF;color:#2563EB">' + SV.mic + '</div><div><b id="h7mtt">মিটিং</b><small id="h7mts">–</small></div><span class="h7tag" style="background:#EFF6FF;color:#1D4ED8">দেখুন</span></button>'
    + '<button class="h7row" id="h7rp2"><div class="ri" style="background:#ECFDF5;color:#059669">' + SV.doc + '</div><div><b>Daily Report</b><small id="h7rps">–</small></div><span class="h7tag" id="h7rpt" style="background:#F1F5F9;color:#475569">দেখুন</span></button>'
    + '<button class="h7row" id="h7sl"><div class="ri" style="background:#F0FDF4;color:#16A34A">' + SV.drop + '</div><div><b>নামাজের হিসাব</b><small id="h7sls">–</small></div><span class="h7tag" style="background:#F1F5F9;color:#475569">দেখুন</span></button></div>'
    + '<div class="h7sec"><b>' + (all ? 'টিমের পারফরম্যান্স' : 'আমার পারফরম্যান্স') + ' · গত ৭ দিন</b><button id="h7pr">পুরো রিপোর্ট</button></div>'
    + '<div class="h7card" style="padding:14px" id="h7ch"><div class="cen" style="padding:30px"><div class="spin dark"></div></div></div>'
    + '<div id="h7gl" style="margin-top:20px"></div>'
    + '</div></div>');
  view.classList.add('h7on');
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('h7bell', () => go('notif')); on('h7av', () => renderProfile());
  on('h7s1', () => viewOpenTasks(false)); on('h7s2', () => viewOpenTasks(true));
  on('h7s3', () => all ? (window.ygReportDash ? ygReportDash() : viewReport()) : viewReport());
  on('h7s4', () => all && typeof viewAttendanceAdmin === 'function' ? viewAttendanceAdmin() : viewAttendance());
  on('h7tb', () => openChat(TB_CONV));
  on('h7ban', () => { const b = document.getElementById('h7ms'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  on('h7all', () => go('menu')); on('q-ch', () => go('chats')); on('q-no', () => go('notices'));
  on('q-tg', () => (typeof viewTargets === 'function' ? viewTargets() : go('menu')));
  on('q-ld', () => openCRM('/contacts/add'));
  on('q-un', () => { if (typeof viewUnis === 'function') viewUnis(); }); on('q-sp', () => { if (typeof viewSops === 'function') viewSops(); });
  on('q-at', () => viewAttendance()); on('q-mo', () => go('menu'));
  on('h7mt', () => (window.viewMeetings ? viewMeetings() : null));
  on('h7rp2', () => all ? (window.ygReportDash ? ygReportDash() : viewReport()) : viewReport());
  on('h7sl', () => all && typeof viewSalahAdmin === 'function' ? viewSalahAdmin() : viewSalah());
  on('h7pr', () => all ? (window.ygReportDash ? ygReportDash() : null) : (typeof viewPerfPerson === 'function' ? viewPerfPerson(p.id) : viewTargets()));
  on('h7mr', () => { const b = document.getElementById('glhis'); if (b) b.click(); else if (all && typeof viewTargetsTeam === 'function') viewTargetsTeam(); else viewTargets(); });
  rescue();
  fill().catch(e => console.warn('h7 fill', e));
  discCard().catch(e => console.warn('h7 disc', e));
  setTimeout(approvalBadge, 900);
  if (/[?&]gap=1/.test(location.search) && !window._h7gap) { window._h7gap = 1; setTimeout(approvalSheet, 1200); }
}

/* move important action cards (show-cause, proof retry, push banner) from the old home into ours */
function rescue() {
  let n = 0;
  const t = setInterval(() => {
    const al = document.getElementById('h7al'); if (!al) return clearInterval(t); n++;
    const gl = document.getElementById('hgl'), gs = document.getElementById('h7gl'); if (gl && gs && gl.parentElement !== gs) gs.appendChild(gl);
    ['hsc', 'hmr', 'pushban'].forEach(id => { const e = document.getElementById(id); if (e && e.parentElement !== al) al.appendChild(e); });
  }, n < 20 ? 600 : 600);
}


/* 🛡️ discipline points card: members see their own, management sees everyone */
async function discCard() {
  const box = document.getElementById('h7dc'); if (!box) return;
  const p = state.profile, all = boss(), today = todayDhaka(), m = today.slice(0, 8) + '01';
  const BNn = n => String(n).replace(/-/g, '−').replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const col = v => v >= 80 ? ['#16A34A', '#15803D', '#DCFCE7', '✅ ভালো অবস্থায় আছেন'] : v >= 60 ? ['#F59E0B', '#B45309', '#FEF3C7', '⚠️ সতর্ক থাকুন'] : ['#DC2626', '#B91C1C', '#FEE2E2', '🔴 পয়েন্ট অনেক কম'];
  let q = sb.from('yg_discipline').select('user_id,points,day').eq('month', m).eq('waived', false);
  if (!all) q = q.eq('user_id', p.id);
  const { data } = await q;
  const rows = data || [];
  const sum = (uid, f) => rows.filter(r => r.user_id === uid && (!f || f(r))).reduce((a, r) => a + r.points, 0);
  const mine = 100 + sum(p.id), todayP = sum(p.id, r => r.day === today), monP = sum(p.id);
  let team = [];
  if (all) {
    await loadPeople();
    team = Object.values(ui.people).filter(x => x.status === 'active' && !x.observer).map(x => ({ x, v: 100 + sum(x.id) })).sort((a, b) => b.v - a.v);
  }
  const showMe = team.length ? team.some(t => t.x.id === p.id) : true;
  let h = '<button class="h7dcx" id="h7dcb"><div class="dh"><span>🛡️ শৃঙ্খলা পয়েন্ট — ' + BNM[new Date().getMonth()] + '</span><em>বিস্তারিত ›</em></div>';
  if (showMe) {
    const c = col(mine), pct = Math.max(0, Math.min(100, mine));
    h += '<div class="me"><div class="rg" style="background:conic-gradient(' + c[0] + ' ' + pct + '%,#E2E8F0 0)"><span style="color:' + c[1] + '">' + BNn(mine) + '<small>/১০০</small></span></div>'
      + '<div class="mt"><b>আপনার পয়েন্ট</b><p>' + (todayP ? 'আজ ' + BNn(todayP) : 'আজ কোনো পয়েন্ট কাটা হয়নি') + ' · এই মাসে মোট ' + (monP ? BNn(monP) : '০') + '</p><span class="tg" style="background:' + c[2] + ';color:' + c[1] + '">' + c[3] + '</span></div></div>';
  }
  if (team.length) {
    h += '<div class="tm"' + (showMe ? '' : ' style="border-top:0;margin-top:6px;padding-top:4px"') + '>' + team.map(t => { const c = col(t.v); return '<div><div class="av" style="border-color:' + c[0] + '">' + avatar(t.x.full_name, t.x.id, 40) + '</div>' + esc(String(t.x.full_name || '').replace(/^Md\.?\s*/i, '').split(' ')[0]) + '<b style="color:' + c[1] + '">' + BNn(t.v) + '</b></div>'; }).join('') + '</div>';
  }
  h += '</button>';
  if (!document.body.contains(box)) return;
  box.innerHTML = h;
  document.getElementById('h7dcb').onclick = () => { if (all && typeof viewDisciplineTeam === 'function') viewDisciplineTeam(m); else if (typeof viewDiscipline === 'function') viewDiscipline(p.id, m); };
}

async function fill() {
  const p = state.profile, all = boss(), today = todayDhaka(), nowIso = new Date().toISOString();
  await loadPeople();
  const people = Object.values(ui.people).filter(x => x.status === 'active' && !x.observer);
  const ids = people.map(x => x.id);
  const cnt = q => (all ? q : q.eq('assigned_to', p.id));
  const since = dAdd(today, -6);
  const [open, over, reps, att, sal, tbm, goals, glogs, tks, tg, tl] = await Promise.all([
    cnt(sb.from('tasks').select('id', { count: 'exact', head: true }).neq('status', 'completed')),
    cnt(sb.from('tasks').select('id', { count: 'exact', head: true }).not('status', 'in', '("completed","under_review")').lt('due_date', nowIso)),
    sb.from('daily_reports').select('user_id').eq('report_date', today),
    sb.from('attendance').select('user_id,check_in_at').eq('work_date', today),
    sb.from('salah_logs').select('*').eq('log_date', typeof salahToday === 'function' ? salahToday() : today),
    sb.from('messages').select('body,created_at,attachment_name').eq('conversation_id', TB_CONV).order('created_at', { ascending: false }).limit(1),
    sb.from('yg_goals').select('*').eq('active', true).order('sort'),
    sb.from('yg_goal_logs').select('metric,amount,day').gte('day', today.slice(0, 8) + '01'),
    cnt(sb.from('tasks').select('assigned_to,due_date,status,completed_at').gte('due_date', since + 'T00:00:00+06:00').lte('due_date', today + 'T23:59:59+06:00').limit(2000)),
    sb.from('yg_targets').select('id,user_id,daily').eq('active', true),
    sb.from('yg_target_logs').select('user_id,target_id,log_date,value').gte('log_date', since)
  ]);
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('h7v1', BN(open.count || 0)); set('h7v2', BN(over.count || 0));
  const repSet = new Set((reps.data || []).map(r => r.user_id));
  const repPeople = people.filter(x => x.daily_report !== false);
  const office = people.filter(x => x.work_mode === 'office');
  const came = new Set((att.data || []).filter(r => r.check_in_at).map(r => r.user_id));
  const sc = l => ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter(k => l && l[k]).length;
  if (all) {
    set('h7v3', BN(repPeople.filter(x => repSet.has(x.id)).length) + '/' + BN(repPeople.length));
    set('h7v4', BN(office.filter(x => came.has(x.id)).length) + '/' + BN(office.length));
    set('h7rps', BN(repPeople.filter(x => repSet.has(x.id)).length) + '/' + BN(repPeople.length) + ' জন জমা দিয়েছে');
    const full = (sal.data || []).filter(l => ids.includes(l.user_id) && sc(l) === 5).length;
    set('h7sls', BN(full) + '/' + BN(people.length) + ' জন পাঁচ ওয়াক্ত · শুধু রেকর্ড');
  } else {
    const mine = repSet.has(p.id);
    set('h7v3', mine ? 'জমা ✓' : 'বাকি'); set('h7rps', mine ? 'আজকের রিপোর্ট জমা হয়েছে' : 'আজকের রিপোর্ট এখনো জমা হয়নি');
    const t = document.getElementById('h7rpt'); if (t && !mine) { t.textContent = 'বাকি'; t.style.background = '#FEF3C7'; t.style.color = '#B45309'; }
    set('h7v4', came.has(p.id) ? 'দিয়েছি ✓' : 'বাকি');
    const ml = (sal.data || []).find(l => l.user_id === p.id);
    set('h7sls', BN(sc(ml)) + '/৫ ওয়াক্ত · শুধু রেকর্ড');
  }
  /* meeting */
  const h = new Date(Date.now() + 6 * 3600000).getUTCHours();
  set('h7mtt', h < 14 ? 'Morning Meeting' : 'Night Meeting'); set('h7mts', h < 14 ? 'সকাল ৯:১৫' : 'সন্ধ্যা ৭:০০');
  /* notifications badge */
  try { urgentBadge(); } catch (e) {}
  /* team board */
  try {
    if (typeof refreshUnread === 'function') await refreshUnread();
    const cv = (ui.convs || []).find(c => c.id === TB_CONV), un = cv ? Number(cv.unread) || 0 : 0;
    const m = (tbm.data || [])[0], nn = document.getElementById('h7tbn');
    if (nn) { nn.hidden = !un; nn.textContent = BN(un) + 'টা নতুন'; }
    const body = m ? (m.attachment_name && /^call:/.test(m.attachment_name) ? '📞 Call' : (m.body || '📎 ফাইল')) : 'এখনো কোনো পোস্ট নেই';
    set('h7tbl', String(body).split('\n')[0].slice(0, 80) + (un ? ' · অবশ্যই পড়ুন' : ''));
  } catch (e) {}
  /* mission */
  const G = (goals.data || []), L = (glogs.data || []);
  const main = G.filter(g => g.grp === 'main'), stages = [...new Set(G.filter(g => g.grp !== 'main').map(g => g.grp))].sort();
  const ach = g => L.filter(l => l.metric === g.metric && (g.period === 'daily' ? l.day === today : l.day >= g.start_date && l.day <= g.end_date)).reduce((a, l) => a + Number(l.amount || 0), 0);
  if (main.length) {
    const end = main[0].end_date, mi = Number(end.slice(5, 7)) - 1, left = Math.max(0, Math.round((Date.parse(end + 'T23:59:59+06:00') - Date.now()) / 86400000));
    const tot = main.filter(g => g.period !== 'daily'), pct = tot.length ? Math.round(tot.reduce((a, g) => a + Math.min(1, ach(g) / Number(g.target || 1)), 0) / tot.length * 100) : 0;
    const cur = stages.find(k => G.some(g => g.grp === k && today >= g.start_date && today <= g.end_date));
    set('h7mk', 'MISSION ' + EN_MON[mi].toUpperCase()); set('h7mh', 'Mission ' + EN_MON[mi]);
    set('h7md', BN(left) + ' দিন বাকি');
    set('h7mp', (cur ? 'Stage ' + BN(stages.indexOf(cur) + 1) + '/' + BN(stages.length) + ' · ' : '') + tot.slice(0, 3).map(g => g.label.replace(/^\S+\s/, '').replace(/\s*\(.*\)/, '') + ' ' + BN(g.target)).join(' · '));
    set('h7rp', BN(pct) + '%'); const rg = document.getElementById('h7rg'); if (rg) rg.style.background = 'conic-gradient(#38BDF8 0 ' + pct + '%,rgba(255,255,255,.18) ' + pct + '% 100%)';
    const ms = document.getElementById('h7ms');
    if (ms) ms.innerHTML = main.map(g => {
      const a = ach(g), t = Number(g.target || 0), pc = t ? Math.min(100, a / t * 100) : 0, ph = MPHOTO[g.metric] || [null, '🎯'];
      const fmt = v => g.unit === '৳' ? '৳' + BN(v) : BN(v);
      return '<div class="h7m"><div class="ph">' + (ph[0] ? '<img src="' + UNS(ph[0]) + '" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode(\'' + ph[1] + '\'))">' : ph[1]) + '</div><div class="mb"><div class="l"><b>' + esc(g.label.replace(/^\S+\s/, '')) + '</b><span>' + fmt(a) + ' / ' + fmt(t) + '</span></div><div class="h7bar"><i style="width:' + Math.max(pc, 2).toFixed(1) + '%;background:' + (pc >= 100 ? '#16A34A' : (MCOL[g.metric] || '#2563EB')) + '"></i></div></div></div>';
    }).join('');
  } else {
    set('h7md', 'টার্গেট সেট করা নেই'); set('h7mp', ''); const ms = document.getElementById('h7ms'); if (ms) ms.innerHTML = '<div class="empty">এই মাসের টার্গেট এখনো সেট করা হয়নি</div>';
  }
  /* 7-day chart */
  const days = [...Array(7)].map((_, i) => dAdd(today, i - 6));
  const T = tks.data || [], TG = (tg.data || []).filter(t => Number(t.daily) > 0 && (all ? ids.includes(t.user_id) : t.user_id === p.id)), TL = tl.data || [];
  const onTime = (rows) => { const due = rows.filter(t => Date.parse(t.due_date) <= Date.now()); if (!due.length) return null; return Math.round(due.filter(t => t.status === 'completed' && t.completed_at && Date.parse(t.completed_at) <= Date.parse(t.due_date) + 60000).length / due.length * 100); };
  const tgtPct = (d, uids) => { const tt = TG.filter(t => uids.includes(t.user_id)); if (!tt.length || new Date(d + 'T00:00:00Z').getUTCDay() === 5) return null; return Math.round(tt.reduce((a, t) => { const l = TL.find(x => x.target_id === t.id && x.log_date === d); return a + Math.min(1, (l ? Number(l.value) : 0) / Number(t.daily)); }, 0) / tt.length * 100); };
  const uids = all ? ids : [p.id];
  const series = days.map(d => ({ d, task: onTime(T.filter(t => bdDate(t.due_date) === d && uids.includes(t.assigned_to))), tgt: tgtPct(d, uids) }));
  const W = 340, X0 = 34, X1 = 330, Y0 = 20, Y1 = 125, xs = i => X0 + (X1 - X0) * i / 6, ys = v => Y1 - (Y1 - Y0) * v / 100;
  const bars = series.map((s, i) => s.task == null ? '' : '<rect x="' + (xs(i) - 7) + '" y="' + ys(s.task) + '" width="14" height="' + (Y1 - ys(s.task)) + '" rx="4" fill="' + (i === 6 ? '#2563EB' : '#BFDBFE') + '"/>').join('');
  const pts = series.map((s, i) => s.tgt == null ? null : [xs(i), ys(s.tgt)]).filter(Boolean);
  const line = pts.length > 1 ? '<path d="' + pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ') + '" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' + pts.map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.2" fill="#fff" stroke="#10B981" stroke-width="2"/>').join('') : '';
  const grid = [100, 75, 50, 25, 0].map(v => '<line x1="' + X0 + '" y1="' + ys(v) + '" x2="' + (X1 + 8) + '" y2="' + ys(v) + '" stroke="#EEF2F7" stroke-width="1"/><text x="0" y="' + (ys(v) + 3) + '" font-size="9" fill="#94A3B8">' + BN(v) + '%</text>').join('');
  const labs = days.map((d, i) => '<text x="' + (xs(i) - 9) + '" y="146" font-size="9.5" fill="#64748B">' + BNDS[new Date(d + 'T00:00:00Z').getUTCDay()] + '</text>').join('');
  const avg = a => { const v = a.filter(x => x != null); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null; };
  const per = (all ? people.filter(x => TG.some(t => t.user_id === x.id) || T.some(t => t.assigned_to === x.id)) : [p]).map(u => {
    const a = onTime(T.filter(t => t.assigned_to === u.id)), b = avg(days.map(d => tgtPct(d, [u.id]))); const v = avg([a, b]);
    return { n: (u.full_name || '').split(' ').filter(w => !/^md\.?$/i.test(w))[0] || u.full_name, v, a, b };
  }).slice(0, 6);
  const ch = document.getElementById('h7ch');
  if (ch) ch.innerHTML = '<svg viewBox="0 0 ' + W + ' 150" style="width:100%;height:150px;stroke-width:0;font-family:Inter,\'Noto Sans Bengali\',sans-serif">' + grid + bars + line + labs + '</svg>'
    + '<div style="display:flex;gap:14px;font-size:11.5px;color:#475569;margin-top:6px;flex-wrap:wrap"><span><i class="h7lg" style="background:#93C5FD"></i>সময়মতো টাস্ক</span><span><i class="h7lg" style="background:#10B981"></i>দৈনিক টার্গেট অর্জন</span></div>'
    + (per.length ? '<div style="display:grid;grid-template-columns:repeat(' + Math.min(3, per.length) + ',minmax(0,1fr));gap:8px;margin-top:12px">' + per.map(x => '<div class="h7mini"><small>' + esc(x.n) + '</small><b style="color:' + (x.v == null ? '#94A3B8' : x.v >= 70 ? '#059669' : x.v >= 40 ? '#D97706' : '#DC2626') + '">' + (x.v == null ? '—' : BN(x.v) + '%') + '</b></div>').join('') + '</div>' : '')
    + '<div class="mut" style="font-size:11px;margin-top:8px">শতাংশ = সময়মতো শেষ হওয়া টাস্ক ও দৈনিক টার্গেটের গড় (শুক্রবার বাদ)</div>';
}


/* ---------- admin panel: clickable summary ---------- */
async function memberList() {
  await loadPeople();
  const ppl = Object.values(ui.people).filter(x => !x.observer && x.status !== 'inactive').sort((a, b) => (a.full_name || '').localeCompare(b.full_name || ''));
  sheet('<h3>👥 টিম মেম্বার (' + BN(ppl.length) + ')</h3>' + ppl.map(u => '<button class="card" data-m="' + u.id + '" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin-top:8px;padding:10px 12px">' + avatar(u.full_name, u.id, 38) + '<span style="flex:1;min-width:0"><b style="font-size:14px">' + esc(u.full_name) + '</b><small style="display:block;color:#64748b;font-size:12px">' + esc(u.designation || '—') + (u.work_mode === 'office' ? ' · 🏢 অফিস' : ' · 🏠 অনলাইন') + '</small></span><span style="color:#2563EB;font-size:12px;font-weight:600">এডিট ›</span></button>').join(''), (el, close) => {
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { close(); memberEdit(b.dataset.m); });
  });
}
async function memberEdit(id) {
  const { data: u } = await sb.from('profiles').select('*').eq('id', id).single(); if (!u) return;
  const sh = u.shifts || [];
  sheet('<h3>' + esc(u.full_name) + '</h3>'
    + '<label>পদবি</label><input class="in" id="me-d" maxlength="100" value="' + esc(u.designation || '') + '">'
    + '<label>কাজের ধরন</label><select class="in" id="me-w"><option value="remote" ' + (u.work_mode !== 'office' ? 'selected' : '') + '>🏠 অনলাইন — হাজিরা প্রযোজ্য নয়</option><option value="office" ' + (u.work_mode === 'office' ? 'selected' : '') + '>🏢 অফিস — সেলফি হাজিরা</option></select>'
    + '<label>কাজের সময় (শিফট)</label><div class="two"><input class="in" type="time" id="me-1a" value="' + ((sh[0] || {}).start || '') + '" style="margin-top:0"><input class="in" type="time" id="me-1b" value="' + ((sh[0] || {}).end || '') + '" style="margin-top:0"></div>'
    + '<div class="two" style="margin-top:6px"><input class="in" type="time" id="me-2a" value="' + ((sh[1] || {}).start || '') + '" style="margin-top:0"><input class="in" type="time" id="me-2b" value="' + ((sh[1] || {}).end || '') + '" style="margin-top:0"></div>'
    + '<p class="mut" style="font-size:12px;margin:4px 0 0">প্রতি লাইনে শুরু ও শেষ সময়। একটাই শিফট হলে দ্বিতীয় লাইন খালি রাখুন।</p>'
    + '<label>দৈনিক রিপোর্ট</label><select class="in" id="me-r"><option value="1" ' + (u.daily_report !== false ? 'selected' : '') + '>📝 দিতে হবে</option><option value="0" ' + (u.daily_report === false ? 'selected' : '') + '>🚫 লাগবে না</option></select>'
    + '<button class="btn" id="me-s">সেভ করুন</button>', (el, close) => {
    el.querySelector('#me-s').onclick = async () => {
      const s2 = [['#me-1a', '#me-1b'], ['#me-2a', '#me-2b']].map(([a, b]) => [el.querySelector(a).value, el.querySelector(b).value]).filter(x => x[0] || x[1]);
      if (s2.some(x => !x[0] || !x[1] || x[1] <= x[0]) || (s2.length === 2 && s2[1][0] < s2[0][1])) return toast('শিফটের সময় ঠিক নেই — শুরু ও শেষ দুটোই দিন, শেষ সময় শুরুর পরে।');
      const { error } = await sb.from('profiles').update({ designation: el.querySelector('#me-d').value.trim() || null, work_mode: el.querySelector('#me-w').value, daily_report: el.querySelector('#me-r').value === '1', shifts: s2.length ? s2.map(([a, b]) => ({ start: a, end: b })) : null }).eq('id', id);
      if (error) return toast(friendlyError(error));
      close(); toast('সেভ হয়েছে ✓'); await loadPeople();
    };
  });
}
async function monthTasks() {
  cleanupChannels();
  const today = todayDhaka(), ms = today.slice(0, 8) + '01';
  $app.innerHTML = '<div class="top"><button class="back" id="bk">←</button><h1>🗓️ এই মাসের টাস্ক</h1></div><div class="pad" id="mtb2" style="padding-top:8px"><div class="cen"><div class="spin dark"></div></div></div>';
  document.getElementById('bk').onclick = () => go('admin');
  await loadPeople();
  const { data, error } = await sb.from('tasks').select('id,title,due_date,status,assigned_to,completed_at').gte('created_at', ms + 'T00:00:00+06:00').order('due_date', { ascending: true }).limit(1000);
  const box = document.getElementById('mtb2'); if (!box) return;
  if (error) { box.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const L = data || [], now = Date.now(), dn = L.filter(t => t.status === 'completed'), od = L.filter(t => t.status !== 'completed' && t.due_date && Date.parse(t.due_date) < now);
  const g = {}; L.forEach(t => (g[t.assigned_to] = g[t.assigned_to] || []).push(t));
  box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><div class="card" style="padding:10px;text-align:center"><b style="font-size:20px">' + BN(L.length) + '</b><div class="mut" style="font-size:12px">মোট</div></div><div class="card" style="padding:10px;text-align:center"><b style="font-size:20px;color:#059669">' + BN(dn.length) + '</b><div class="mut" style="font-size:12px">সম্পন্ন</div></div><div class="card" style="padding:10px;text-align:center"><b style="font-size:20px;color:#DC2626">' + BN(od.length) + '</b><div class="mut" style="font-size:12px">সময় পার</div></div></div>'
    + Object.keys(g).map(u => { const a = g[u], d = a.filter(t => t.status === 'completed').length; return '<div class="sec" style="margin-top:16px">👤 ' + esc((ui.people[u] || {}).full_name || 'সদস্য') + ' · ' + BN(d) + '/' + BN(a.length) + ' সম্পন্ন</div>' + a.map(t => { const o = t.status !== 'completed' && t.due_date && Date.parse(t.due_date) < now; return '<button class="card" data-t="' + t.id + '" style="display:block;width:100%;text-align:left;margin-top:6px;padding:9px 12px' + (o ? ';border:1.5px solid #fca5a5' : '') + '"><b style="font-size:13px">' + (t.status === 'completed' ? '✅ ' : o ? '⏰ ' : '⏳ ') + esc(t.title) + '</b><div class="mut" style="font-size:11.5px;margin-top:2px">' + (t.due_date ? esc(fmtDate(t.due_date)) : '') + '</div></button>'; }).join(''); }).join('');
  box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => viewTask(b.dataset.t));
}
function patchAdmin() {
  const m1 = document.getElementById('xm1'); if (!m1 || m1.dataset.h7) return; m1.dataset.h7 = '1';
  const card = id => { const e = document.getElementById(id); return e && e.closest('.x-sm'); };
  const c4 = card('xm4'); if (c4) c4.remove();
  const c3 = card('xm3'); if (c3) c3.style.gridColumn = '1 / -1';
  [['xm1', memberList], ['xm2', () => viewOpenTasks(false)], ['xm3', monthTasks]].forEach(([id, fn]) => { const c = card(id); if (c) { c.style.cursor = 'pointer'; c.onclick = fn; c.insertAdjacentHTML('beforeend', '<em style="margin-left:auto;font-style:normal;color:#94A3B8;font-size:18px">›</em>'); } });
}
const _vaH7 = viewAdmin;
viewAdmin = async function () { const r = _vaH7.apply(this, arguments); [80, 400, 1200].forEach(t => setTimeout(patchAdmin, t)); return r; };


/* ---------- target approvals (management) ---------- */
const MLAB = { ticket: '✈️ এয়ার টিকিট', visa: '🛂 ভিসা', student: '🎓 স্টুডেন্ট', website: '🌐 ওয়েবসাইট', hisab: '🧾 Yaqeen Hisab সাইনআপ', pakulla: '🏪 দোকানের সেল' };
async function approvalSheet() {
  await loadPeople();
  const { data, error } = await sb.from('yg_goal_pending').select('*').order('created_at', { ascending: true }).limit(200);
  if (error) return toast(friendlyError(error));
  const L = data || [];
  sheet('<h3>⏳ টার্গেট অনুমোদন (' + BN(L.length) + ')</h3><p class="mut" style="font-size:12.5px">অনুমোদন দিলে তবেই টার্গেট বোর্ডে যোগ হবে।</p>'
    + (L.length ? L.map(g => '<div class="card" data-g="' + g.id + '" style="margin-top:8px;padding:10px 12px"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:13.5px">' + esc((ui.people[g.user_id] || {}).full_name || 'সদস্য') + '</b><span class="mut" style="font-size:12px">' + esc(g.day) + '</span></div><div style="font-size:14px;margin-top:4px">' + (MLAB[g.metric] || esc(g.metric)) + ': <b>' + (g.metric === 'pakulla' ? '৳' : '') + BN(g.amount) + '</b></div><div class="two" style="margin-top:8px"><button class="btn" data-ok="' + g.id + '" style="margin:0;padding:8px">✅ অনুমোদন</button><button class="btn ghost" data-no="' + g.id + '" style="margin:0;padding:8px;color:#dc2626">❌ বাতিল</button></div></div>').join('') : '<div class="empty">🎉 অনুমোদনের অপেক্ষায় কিছু নেই</div>'), (el) => {
    const act = async (id, ok, b) => { b.disabled = true; const { error: e } = await sb.rpc('yg_goal_decide', { p_id: id, p_ok: ok }); if (e) { b.disabled = false; return toast(friendlyError(e)); } const c = el.querySelector('[data-g="' + id + '"]'); if (c) c.remove(); toast(ok ? 'অনুমোদিত ✓ বোর্ডে যোগ হলো' : 'বাতিল করা হয়েছে'); approvalBadge(); };
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => act(b.dataset.ok, true, b));
    el.querySelectorAll('[data-no]').forEach(b => b.onclick = () => act(b.dataset.no, false, b));
  });
}
window.ygApprovals = approvalSheet;
async function approvalBadge() {
  if (!(typeof isAdmin === 'function' && isAdmin())) return;
  const al = document.getElementById('h7al'); if (!al) return;
  const { count } = await sb.from('yg_goal_pending').select('id', { count: 'exact', head: true });
  let c = document.getElementById('h7ap');
  if (!count) { if (c) c.remove(); return; }
  if (!c) { al.insertAdjacentHTML('afterbegin', '<button class="h7card h7tb" id="h7ap" style="border-color:#93C5FD;background:linear-gradient(90deg,#EFF6FF,#fff)"><div class="h7tbi" style="background:linear-gradient(145deg,#BFDBFE,#93C5FD)">⏳</div><div style="flex:1;min-width:0"><div class="tt"><b>টার্গেট অনুমোদন</b><span class="h7nw" id="h7apn"></span></div><small>অনুমোদন দিলে তবেই টার্গেট বোর্ডে যোগ হবে</small></div><span class="h7rd" style="background:#2563EB">দেখুন</span></button>'); c = document.getElementById('h7ap'); c.onclick = approvalSheet; }
  const n = document.getElementById('h7apn'); if (n) n.textContent = BN(count) + 'টা';
}


/* ---------- notifications by category ---------- */
const NFC = [
  ['all', '🗂️', 'সব'],
  ['apr', '🔴', 'অনুমোদন দরকার'],
  ['dis', '⚠️', 'শৃঙ্খলা ও প্রুফ'],
  ['task', '✅', 'টাস্ক'],
  ['rep', '📝', 'রিপোর্ট'],
  ['crm', '📊', 'CRM ও লিড'],
  ['msg', '💬', 'মেসেজ'],
  ['oth', '📢', 'নোটিশ ও অন্যান্য']
];
const TAGCAT = {
  apr: ['pm', 'pmd', 'scadm', 'ap', 'par', 'wr', 'gap', 'pcr', 'job', 'leave'],
  dis: ['discipline', 'disc', 'dup', 'proof', 'rej', 'pa', 'pad', 'apd', 'sc', 'sci', 'scm', 'scod', 'scr', 'scrt', 'scty', 'scw', 'mr', 'pause', 'lunch', 'pl'],
  task: ['task', 'done', 'late', 'tdo', 'tdl', 'odr', 'od', 'due', 'item', 'pchk', 'ourgroups', 'pcn', 'decplan', 'react'],
  rep: ['rn', 'wkr', 'wrs', 'target', 'makeup', 'rep'],
  crm: ['crm', 'lead'],
  msg: ['chat', 'grp', 'mention', 'call']
};
function nfCat(n) {
  const k = n.kind || '', tp = String(n.tag || '').split('-')[0];
  if (k === 'leave' || k === 'job') return 'apr';
  if (k === 'crm') return 'crm';
  if (k === 'group' || k === 'message') return 'msg';
  if (k === 'notice' || k === 'award' || k === 'attendance') return 'oth';
  for (const c in TAGCAT) if (TAGCAT[c].includes(tp)) { if (c === 'task' && tp === 'leave') continue; return c; }
  if (k === 'task' || k === 'deadline') return 'task';
  return 'oth';
}
const URGENT = ['apr', 'dis'];
const NFD = { apr: ['জরুরি — দেখে সিদ্ধান্ত দিন', 'g1'], dis: ['ভুল প্রুফ, পয়েন্ট, শোকজ', 'g2'], task: ['জমা, সম্পন্ন, সময় পার', '#DCFCE7'], rep: ['ডেইলি ও সাপ্তাহিক', '#E0F2FE'], crm: ['নতুন লিড, ফলো-আপ', '#EDE9FE'], msg: ['চ্যাট, ট্যাগ, কল', '#FCE7F3'], oth: ['নোটিশ, হাজিরা, পুরস্কার', '#FEF3C7'], all: ['একসাথে দেখুন', '#F1F5F9'] };
const NFCSS = '<style id="nfcss">.nfd-hd{background:linear-gradient(160deg,#0B2A6F,#123E8F);color:#fff;padding:16px 18px 50px;border-radius:0 0 24px 24px;display:flex;align-items:center;gap:10px}.nfd-hd h1{font-size:19px;color:#fff;margin:0}.nfd-hd p{font-size:12px;opacity:.8;margin-top:3px}.nfd-hd .bk{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:18px;border:0;flex:none}.nfd-w{padding:0 14px 90px;margin-top:-36px}.nfd-urg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.nfd-c{min-width:0;border-radius:16px;padding:13px;color:#fff;position:relative;box-shadow:0 6px 16px rgba(15,23,42,.12);text-align:left;font:inherit;border:0;width:100%;cursor:pointer}.nfd-c small{font-size:12.5px;opacity:.95;display:block;padding-right:38px;font-weight:600}.nfd-c b{display:block;font-size:26px;font-weight:800;margin-top:4px;line-height:1.1}.nfd-c em{font-style:normal;font-size:11px;opacity:.88;display:block;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nfd-c span{position:absolute;right:10px;top:10px;width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center}.nfd-c span svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.nfd-c.g1{background:linear-gradient(135deg,#DC2626,#F43F5E)}.nfd-c.g2{background:linear-gradient(135deg,#D97706,#F59E0B)}.nfd-sec{font-size:14px;font-weight:700;margin:18px 2px 10px;color:#0F172A}.nfd-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.nfd-t{min-width:0;background:#fff;border:1px solid #E8ECF3;border-radius:16px;padding:12px 8px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(15,23,42,.04);text-align:center;font:inherit;width:100%;position:relative;cursor:pointer}.nfd-t i{width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:20px;font-style:normal}.nfd-t b{display:block;font-size:12px;line-height:1.25;color:#1E293B}.nfd-t .n{position:absolute;top:6px;right:6px;font-size:10px;font-weight:700;background:#EF4444;color:#fff;border-radius:9px;padding:1px 6px}.nfd-t .n.g{background:#94A3B8}.nfd-bar{display:flex;justify-content:flex-end;margin:4px 0 6px}</style>';
async function viewNotif27(cat) {
  const boss2 = boss();
  if (!document.getElementById('nfcss')) document.head.insertAdjacentHTML('beforeend', NFCSS);
  const lbl = c => (NFC.find(x => x[0] === c) || [0, '🔔', 'নোটিফিকেশন']);
  const inList = boss2 ? !!cat : true; cat = boss2 ? cat : 'all';
  frame('<div class="nfd-hd">' + (inList && boss2 ? '<button class="bk" id="nfbk">←</button>' : '') + '<div><h1>' + (inList && boss2 ? lbl(cat)[2] : 'নোটিফিকেশন') + '</h1><p>' + (inList ? 'নতুনগুলো উপরে' : 'জরুরিগুলো উপরে · কার্ডে চাপলে খুলবে') + '</p></div></div><div class="nfd-w">' + (inList ? '<div class="h7card" style="padding:6px 8px"><div class="nfd-bar"><button class="nf-mark" id="nf-all">✓ সব পড়া হয়েছে</button></div><div id="nfl"><div class="cen"><div class="spin dark"></div></div></div></div>' : '<div id="nfl"><div class="cen"><div class="spin dark"></div></div></div>') + '</div>');
  const bk = document.getElementById('nfbk'); if (bk) bk.onclick = () => viewNotif27();
  const uid = state.profile.id;
  const { data, error } = await sb.from('yg_notifications').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(400);
  const el = document.getElementById('nfl'); if (!el) return;
  if (error) { el.innerHTML = '<div class="msg err">' + esc(friendlyError(error)) + '</div>'; return; }
  const list = (data || []).map(n => Object.assign(n, { _c: nfCat(n) }));
  const wk = Date.now() - 7 * 86400000, fresh = n => !n.read_at && Date.parse(n.created_at) > wk;
  const unread = c => list.filter(n => fresh(n) && (c === 'all' || n._c === c)).length;
  const latest = c => (list.find(n => (c === 'all' || n._c === c) && !n.read_at) || list.find(n => c === 'all' || n._c === c) || {}).title || 'নতুন কিছু নেই';
  if (!inList) {
    const ICS = { apr: '<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>', dis: '<svg viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>' };
    const big = c => '<button class="nfd-c ' + NFD[c][1] + '" data-nc="' + c + '"><small>' + lbl(c)[2] + '</small><b>' + BN(unread(c)) + '</b><em>' + esc(latest(c)) + '</em><span>' + ICS[c] + '</span></button>';
    const small = c => { const u = unread(c); return '<button class="nfd-t" data-nc="' + c + '"><i style="background:' + NFD[c][1] + '">' + lbl(c)[1] + '</i><b>' + lbl(c)[2] + '</b>' + (u ? '<span class="n g">' + (u > 99 ? '৯৯+' : BN(u)) + '</span>' : '') + '</button>'; };
    el.innerHTML = '<div class="nfd-urg">' + big('apr') + big('dis') + '</div><div class="nfd-sec">অন্যান্য ক্যাটাগরি</div><div class="nfd-g">' + ['task', 'rep', 'crm', 'msg', 'oth', 'all'].map(small).join('') + '</div>';
    el.querySelectorAll('[data-nc]').forEach(b => b.onclick = () => viewNotif27(b.dataset.nc));
  } else {
    const L = list.filter(n => cat === 'all' || n._c === cat).slice(0, 150);
    if (!L.length) el.innerHTML = '<div class="empty">এখানে কোনো নোটিফিকেশন নেই</div>';
    else {
      el.innerHTML = L.map(n => { const title = n.kind === 'group' ? n.title + ' গ্রুপে ' + n.cnt + 'টা নতুন মেসেজ' : n.title; const urg = URGENT.includes(n._c); return '<button class="nf-it ' + (n.read_at ? '' : 'new') + '" data-id="' + n.id + '"' + (!boss2 && urg && !n.read_at ? ' style="border-left:3px solid #ef4444"' : '') + '><span class="nf-ic">' + lbl(n._c)[1] + '</span><span class="nf-tx"><b>' + esc(title || '') + '</b>' + (n.body ? '<span>' + esc(n.body) + '</span>' : '') + '<small>' + (typeof nfAgo === 'function' ? nfAgo(n.created_at) : '') + '</small></span>' + (n.read_at ? '' : '<span class="nf-dot"></span>') + '</button>'; }).join('');
      el.querySelectorAll('.nf-it').forEach(b => b.onclick = () => {
        const n = list.find(x => String(x.id) === b.dataset.id); if (!n) return;
        if (!n.read_at) { n.read_at = new Date().toISOString(); sb.from('yg_notifications').update({ read_at: n.read_at }).eq('id', n.id).then(() => {}); }
        const u = new URL(n.url || './', location.href);
        if (n.kind === 'award' && u.searchParams.get('aw') && window.ygSpotlight) return ygSpotlight(u.searchParams.get('aw'));
        if (u.searchParams.has('gap')) return approvalSheet();
        if ([...u.searchParams.keys()].length) return handleDeepLink(u.href);
        if (window.ygRouteNotif) return window.ygRouteNotif(n.tag, n.title, n.kind, n.body);
        if (n.kind === 'notice') return go('notices');
        go('home');
      });
    }
    const ma = document.getElementById('nf-all');
    if (ma) ma.onclick = async () => {
      const now = new Date().toISOString();
      if (cat === 'all') await sb.from('yg_notifications').update({ read_at: now }).eq('user_id', uid).is('read_at', null);
      else {
        const { data: un } = await sb.from('yg_notifications').select('id,kind,tag').eq('user_id', uid).is('read_at', null).limit(3000);
        const ids = (un || []).filter(n => nfCat(n) === cat).map(n => n.id);
        for (let i = 0; i < ids.length; i += 100) await sb.from('yg_notifications').update({ read_at: now }).in('id', ids.slice(i, i + 100));
      }
      viewNotif27(boss2 ? cat : undefined);
    };
  }
  if (list.some(n => !n.seen_at)) await sb.from('yg_notifications').update({ seen_at: new Date().toISOString() }).eq('user_id', uid).is('seen_at', null);
  ui.nfUnread = 0; const bd = document.querySelector('.tb[data-t="notif"] .bd'); if (bd) bd.hidden = true;
}
viewNotif = function () { return viewNotif27(); };
async function urgentBadge() {
  const nb = document.getElementById('h7nb'); if (!nb) return;
  const { data } = await sb.from('yg_notifications').select('kind,tag').eq('user_id', state.profile.id).is('read_at', null).gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString()).order('created_at', { ascending: false }).limit(400);
  const n = (data || []).filter(x => URGENT.includes(nfCat(x))).length;
  nb.hidden = !n; nb.textContent = n > 99 ? '99+' : n;
}

/* bottom bar: cleaner Menu icon */
function patchMenuIcon() {
  document.querySelectorAll('.tabbar .tb[data-t="menu"] .ti').forEach(ti => { if (ti.dataset.h7) return; ti.dataset.h7 = '1'; ti.classList.add('lk'); ti.innerHTML = SV.menu; ti.style.filter = 'none'; ti.style.opacity = '1'; });
}
const _frameH7 = frame;
frame = function () { const r = _frameH7.apply(this, arguments); setTimeout(patchMenuIcon, 30); setTimeout(patchMenuIcon, 600); return r; };

const _vhH7 = viewHome;
viewHome = async function () {
  const r = _vhH7.apply(this, arguments);
  setTimeout(build, 60);
  setTimeout(patchMenuIcon, 400);
  return r;
};
css();
if (typeof ui !== 'undefined' && ui.tab === 'home' && document.querySelector('.view')) setTimeout(build, 300);
setTimeout(patchMenuIcon, 800);
}
