/* 🗄️ Proof photos older than 7 days are moved to Google Drive every night.
   Any place in the app that opens or shows such a photo gets its Drive copy instead. */
{
  const arcCache = {};
  const arcId = u => { const m = String(u || '').match(/\/d\/([\w-]{10,})/) || String(u || '').match(/[?&]id=([\w-]{10,})/); return m ? m[1] : null; };
  const arcUrl = u => { const id = arcId(u); return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600' : u; };
  async function arcLookup(paths) {
    const need = [...new Set(paths.filter(p => p && !(p in arcCache)))];
    if (need.length) {
      try {
        const { data } = await sb.from('yg_archived').select('path,drive_url').in('path', need);
        need.forEach(p => { arcCache[p] = null; });
        (data || []).forEach(r => { arcCache[r.path] = arcUrl(r.drive_url); });
      } catch (e) {}
    }
    return paths.map(p => arcCache[p] || null);
  }
  try {
    const SP = Object.getPrototypeOf(sb.storage), _from = SP.from;
    SP.from = function (bucket) {
      const b = _from.call(this, bucket);
      if (bucket !== 'proofs' || b.__arc) return b;
      b.__arc = true;
      const one = b.createSignedUrl.bind(b), many = b.createSignedUrls.bind(b);
      b.createSignedUrl = async function (path, exp, opt) {
        const [u] = await arcLookup([path]);
        return u ? { data: { signedUrl: u }, error: null } : one(path, exp, opt);
      };
      b.createSignedUrls = async function (paths, exp, opt) {
        const us = await arcLookup(paths || []), rest = (paths || []).filter((p, i) => !us[i]);
        let res = { data: [], error: null };
        if (rest.length) res = await many(rest, exp, opt);
        const mp = {}; (res.data || []).forEach(x => { mp[x.path] = x; });
        return { data: (paths || []).map((p, i) => us[i] ? { path: p, signedUrl: us[i], error: null } : (mp[p] || { path: p, signedUrl: null, error: 'not found' })), error: res.error };
      };
      return b;
    };
  } catch (e) {}
}
