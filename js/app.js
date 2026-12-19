const $ = id => document.getElementById(id);

// ---------- City autocomplete ----------
let selectedCity = null, timer;
const box = $("suggestions");

$("city").addEventListener("input", () => {
  selectedCity = null;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const results = await CityDB.search($("city").value);
    box.innerHTML = "";
    results.forEach(c => {
      const li = document.createElement("li");
      li.textContent = [c.name, c.district, c.state].filter(Boolean).join(", ");
      li.addEventListener("mousedown", ev => {
        ev.preventDefault();
        selectedCity = c;
        $("city").value = li.textContent;
        box.hidden = true;
      });
      box.appendChild(li);
    });
    box.hidden = results.length === 0;
  }, 150);
});

document.addEventListener("click", e => { if (!e.target.closest(".ac")) box.hidden = true; });

// ---------- Form submit ----------
const fmtDate = d => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

$("kundli-form").addEventListener("submit", e => {
  e.preventDefault();
  const err = $("error");
  const city = selectedCity;
  if (!city) { err.textContent = "Please pick your birth place from the suggestions (India only)."; return; }
  err.textContent = "";

  const name = $("name").value.trim();
  const date = $("date").value;
  const time = $("time").value;
  const res = Astro.calculate({ date, time, lat: city.lat, lon: city.lon });

  // Header
  $("r-title").textContent = `Kundli of ${name}`;
  $("r-meta").textContent = `${date}, ${time} IST · ${$("city").value} · Lahiri ayanamsa ${Astro.fmtDeg(res.ayanamsa)}`;

  // Chart
  $("chart").innerHTML = Chart.north(res);
  $("chart-d9").innerHTML = Chart.north(Astro.divisional(res, Astro.navamsaSign));
  $("chart-d10").innerHTML = Chart.north(Astro.divisional(res, Astro.dashamsaSign));

  // Planet table
  const tb = $("planets").querySelector("tbody");
  tb.innerHTML = "";
  const rows = [{ name: "Lagna", ...res.lagna, house: 1 }, ...res.planets];
  rows.forEach(p => {
    const tr = document.createElement("tr");
    [p.name, p.sign, Astro.fmtDeg(p.degInSign), `${p.nakshatra} (${p.pada})`, p.house]
      .forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
    tb.appendChild(tr);
  });

  $("manglik").textContent = res.manglik
    ? "Manglik check: Mars is in a Manglik house from Lagna (basic rule)."
    : "Manglik check: Mars is not in a Manglik house from Lagna (basic rule).";

  // Dasha
  const moon = res.planets.find(p => p.name === "Moon");
  const mahas = Dasha.mahadashas(moon.lon, res.utc);
  const now = new Date();
  const current = mahas.find(m => now >= m.start && now < m.end);

  const fill = (tableId, list, highlightTest) => {
    const body = $(tableId).querySelector("tbody");
    body.innerHTML = "";
    list.forEach(item => {
      const tr = document.createElement("tr");
      if (highlightTest(item)) tr.className = "current";
      [item.lord, fmtDate(item.start), fmtDate(item.end)].forEach(v => {
        const td = document.createElement("td"); td.textContent = v; tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  };

  fill("maha", mahas, m => m === current);
  if (current) {
    $("antar-title").textContent = `Antardasha in ${current.lord} Mahadasha`;
    fill("antar", Dasha.antardashas(current), a => now >= a.start && now < a.end);
  } else {
    $("antar-title").textContent = "";
    $("antar").querySelector("tbody").innerHTML = "";
  }

  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth" });
});