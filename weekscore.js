/* 🏆 Best of the week: full score (tasks, targets, meetings, punctuality, report, salah) + minimum score rule */
{
const MIN = 75;
const bnN = n => Number(n).toLocaleString('bn-BD');
const cell = v => v == null ? '<span style="opacity:.45">—</span>' : '<b style="color:' + (v >= 80 ? '#16A34A' : v >= 50 ? '#D97706' : '#DC2626') + '">' + bnN(v) + '%</b>';
async function scoreHtml() {
  const { data, error } = await sb.rpc('yg_week_score', { p_ws: null });
  if (error || !data) return '';
  const rows = data.map((r, i) => {
    const ok = r.score >= MIN && (r.s_task != null || r.s_target != null);
    return '<tr style="border-top:1px solid #eef1f5"><td style="padding:7px 6px;text-align:left"><b>' + (i + 1) + '. ' + esc(r.full_name.split(' ').slice(0, 2).join(' ')) + '</b><div style="font-size:11px;color:' + (ok ? '#16A34A' : '#94a3b8') + '">' + (ok ? '✅ সেরা হওয়ার যোগ্য' : '⏳ ' + MIN + ' দরকার') + '</div></td>'
      + '<td style="font-size:16px;font-weight:800;color:' + (ok ? '#16A34A' : '#0B2A6F') + '">' + bnN(r.score) + '</td>'
      + [r.s_task, r.s_target, r.s_meet, r.s_time, r.s_report, r.s_salah].map(v => '<td>' + cell(v) + '</td>').join('') + '</tr>';
  }).join('');
  return '<div id="xwscore" style="margin-top:18px;background:#fff;color:#14222E;border-radius:16px;padding:12px;overflow-x:auto">'
    + '<div style="font-weight:800;font-size:15px">📊 এই সপ্তাহের পূর্ণ স্কোর (লাইভ)</div>'
    + '<div style="font-size:12px;color:#475569;margin-top:4px;line-height:1.55">সেরা নির্বাচন এখন শুধু টাস্ক না — সব মিলিয়ে ১০০ নম্বরে: টাস্ক সময়মতো ৩০ · সেলস/দৈনিক টার্গেট ২৫ · মিটিং হাজিরা ১৫ · সময়ানুবর্তিতা ও শৃঙ্খলা ১৫ · ডেইলি ফুল রিপোর্ট ১০ · নামাজ ৫। যার যেটা প্রযোজ্য না, সেটা বাদে হিসাব হয়।<br><b style="color:#B91C1C">শর্ত: মোট স্কোর অন্তত ' + MIN + ' না হলে কেউই সেরা হবেন না।</b></div>'
    + '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:12px;text-align:center;min-width:430px"><tr style="color:#64748b;font-size:11px"><th style="text-align:left;padding:4px 6px">সদস্য</th><th>মোট</th><th>✅ টাস্ক</th><th>🎯 টার্গেট</th><th>🎙️ মিটিং</th><th>⏰ সময়</th><th>📝 রিপোর্ট</th><th>🕌 নামাজ</th></tr>' + rows + '</table></div>';
}
let busy = false;
new MutationObserver(async () => {
  const sp = document.querySelector('#ygsp .sp');
  if (!sp || busy || document.getElementById('xwscore')) return;
  busy = true;
  try { const h = await scoreHtml(); const sp2 = document.querySelector('#ygsp .sp'); if (h && sp2 && !document.getElementById('xwscore')) { const lb = sp2.querySelector('.sp-lb'); (lb || sp2.lastElementChild).insertAdjacentHTML('afterend', h); } document.querySelectorAll('#ygsp .sp *').forEach(e => { if (e.children.length === 0 && /সময়মতো শেষ হয়েছে তা দিয়ে|Ranking is by how many tasks/.test(e.textContent)) e.textContent = 'র‍্যাংকিং হয় পুরো সপ্তাহের মোট স্কোর দিয়ে (ওপরের টেবিল)। মোট ' + MIN + '-এর কম হলে কেউ সেরা হন না। প্রতি শনিবার সকালে ঘোষণা হয়।'; }); } catch (e) {}
  busy = false;
}).observe(document.body, { childList: true, subtree: true });
window.ygWeekScoreHtml = scoreHtml;
}
