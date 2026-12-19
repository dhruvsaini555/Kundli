const Dasha = (() => {
  const YEAR = 365.25 * 86400000;

  function mahadashas(moonLon, birthUTC) {
    const nakLen = 360 / 27;
    const nakIndex = Math.floor(moonLon / nakLen);
    const lord = DASHA_ORDER[nakIndex % 9];
    const elapsed = (moonLon % nakLen) / nakLen;      // fraction of nakshatra passed
    let start = birthUTC.getTime() - elapsed * DASHA_YEARS[lord] * YEAR;
    const first = DASHA_ORDER.indexOf(lord);
    const list = [];
    for (let k = 0; k < 9; k++) {
      const l = DASHA_ORDER[(first + k) % 9];
      const end = start + DASHA_YEARS[l] * YEAR;
      list.push({ lord: l, start: new Date(start), end: new Date(end) });
      start = end;
    }
    return list;
  }

  function antardashas(maha) {
    const first = DASHA_ORDER.indexOf(maha.lord);
    let start = maha.start.getTime();
    const list = [];
    for (let k = 0; k < 9; k++) {
      const l = DASHA_ORDER[(first + k) % 9];
      const end = start + (DASHA_YEARS[maha.lord] * DASHA_YEARS[l] / 120) * YEAR;
      list.push({ lord: l, start: new Date(start), end: new Date(end) });
      start = end;
    }
    return list;
  }

  return { mahadashas, antardashas };
})();