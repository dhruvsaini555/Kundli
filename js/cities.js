const CityDB = (() => {
  const cache = {};
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").trim();
  const keyOf = n => (n + "__").slice(0, 2).replace(/ /g, "_");

  async function shard(key) {
    if (!(key in cache)) {
      try {
        const r = await fetch(`data/cities/${key}.json`);
        cache[key] = r.ok ? await r.json() : [];
      } catch { cache[key] = []; }
    }
    return cache[key];
  }

  async function search(q, limit = 8) {
    const n = norm(q);
    if (n.length < 2) return [];
    const rows = await shard(keyOf(n));
    const out = [];
    for (const r of rows) {
      if (norm(r[0]).startsWith(n)) {
        out.push({ name: r[0], district: r[1], state: r[2], lat: r[3], lon: r[4] });
        if (out.length >= limit) break;
      }
    }
    return out;
  }

  return { search };
})();