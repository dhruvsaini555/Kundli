const Astro = (() => {
  const RAD = Math.PI / 180;
  const norm = d => ((d % 360) + 360) % 360;

  // Lahiri ayanamsa: 23°51'11" at J2000 plus precession
  function lahiri(jd) {
    const T = (jd - 2451545.0) / 36525;
    return 23.85306 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
  }

  // Indian Standard Time (UTC+5:30) -> UTC
  function istToUTC(dateStr, timeStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm] = timeStr.split(":").map(Number);
    return new Date(Date.UTC(y, m - 1, d, hh, mm) - 5.5 * 3600 * 1000);
  }

  function describe(lon) {
    const nakLen = 360 / 27;
    const signIndex = Math.floor(lon / 30);
    const nakIndex = Math.floor(lon / nakLen);
    return {
      lon,
      signIndex,
      sign: SIGNS[signIndex],
      degInSign: lon % 30,
      nakshatra: NAKSHATRAS[nakIndex],
      pada: Math.floor((lon % nakLen) / (nakLen / 4)) + 1,
    };
  }

  function fmtDeg(d) {
    const deg = Math.floor(d);
    const min = Math.floor((d - deg) * 60);
    return `${deg}°${String(min).padStart(2, "0")}′`;
  }

  function calculate({ date, time, lat, lon }) {
    const utc = istToUTC(date, time);
    const jd = utc.getTime() / 86400000 + 2440587.5;
    const T = (jd - 2451545.0) / 36525;
    const ayan = lahiri(jd);

    // Tropical longitudes (of date)
    const trop = {
      Sun: Astronomy.SunPosition(utc).elon,
      Moon: Astronomy.EclipticGeoMoon(utc).lon,
    };
    for (const b of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]) {
      trop[b] = Astronomy.Ecliptic(Astronomy.GeoVector(b, utc, true)).elon;
    }
    trop.Rahu = norm(125.04452 - 1934.136261 * T); // mean node
    trop.Ketu = norm(trop.Rahu + 180);

    // Ascendant (tropical)
    const gast = Astronomy.SiderealTime(utc);          // hours
    const ramc = norm(gast * 15 + lon) * RAD;
    const eps = (23.439291 - 0.0130042 * T) * RAD;
    const phi = lat * RAD;
    const ascTrop = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / RAD);

    // Convert to sidereal
    const lagna = describe(norm(ascTrop - ayan));
    const order = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
    const planets = order.map(name => {
      const d = describe(norm(trop[name] - ayan));
      d.name = name;
      d.house = ((d.signIndex - lagna.signIndex + 12) % 12) + 1; // whole-sign houses
      return d;
    });

    // Simple Manglik rule: Mars in 1, 2, 4, 7, 8 or 12 from Lagna
    const mars = planets.find(p => p.name === "Mars");
    const manglik = [1, 2, 4, 7, 8, 12].includes(mars.house);

    return { utc, ayanamsa: ayan, lagna, planets, manglik };
  }

  // ---------- Divisional charts ----------

  // D9 Navamsa: each sign is split into 9 parts of 3°20'.
  // Counting continues round the zodiac from Aries, so the sign is simply (part number) mod 12.
  function navamsaSign(lon) {
    return Math.floor(lon / (30 / 9)) % 12;
  }

  // D10 Dashamsa: each sign is split into 10 parts of 3°.
  // Odd signs (Aries, Gemini...) count from the same sign; even signs (Taurus, Cancer...) count from the 9th sign.
  function dashamsaSign(lon) {
    const signIndex = Math.floor(lon / 30);
    const part = Math.floor((lon % 30) / 3);
    const start = signIndex % 2 === 0 ? signIndex : signIndex + 8;
    return (start + part) % 12;
  }

  // Builds a chart in the same shape the chart drawer already understands
  function divisional(res, signFn) {
    const lagnaSign = signFn(res.lagna.lon);
    const planets = res.planets.map(p => {
      const s = signFn(p.lon);
      return { name: p.name, signIndex: s, sign: SIGNS[s], house: ((s - lagnaSign + 12) % 12) + 1 };
    });
    return { lagna: { signIndex: lagnaSign, sign: SIGNS[lagnaSign] }, planets };
  }

  return { calculate, fmtDeg, navamsaSign, dashamsaSign, divisional };
})();