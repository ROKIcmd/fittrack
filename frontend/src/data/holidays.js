const cache = new Map();

export async function fetchHolidays(year, country = "PH") {
  const key = `${country}-${year}`;
  if (cache.has(key)) return cache.get(key);
  try {
    const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
    if (!res.ok) return {};
    const rows = await res.json();
    const map = {};
    for (const h of rows) {
      map[h.date] = h.localName || h.name;
    }
    cache.set(key, map);
    return map;
  } catch {
    return {};
  }
}
