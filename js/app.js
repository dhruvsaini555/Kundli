const $ = id => document.getElementById(id);

const PLANET_COLORS = {
  Ketu: "var(--p-ketu)",
  Venus: "var(--p-venus)",
  Sun: "var(--p-sun)",
  Moon: "var(--p-moon)",
  Mars: "var(--p-mars)",
  Rahu: "var(--p-rahu)",
  Jupiter: "var(--p-jupiter)",
  Saturn: "var(--p-saturn)",
  Mercury: "var(--p-mercury)",
};

const fmtDate = d => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const fmtBirthDate = dateStr => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return fmtDate(new Date(y, m - 1, d));
};

// ---------- Error helper ----------
function showError(msg) {
  const err = $("error");
  err.textContent = msg;
  err.hidden = !msg;
}

// ---------- City autocomplete ----------
let selectedCity = null, timer, activeIdx = -1, currentResults = [];
const cityInput = $("city");
const box = $("suggestions");

function closeSuggestions() {
  box.hidden = true;
  cityInput.setAttribute("aria-expanded", "false");
  activeIdx = -1;
}

function chooseCity(c) {
  selectedCity = c;
  cityInput.value = [c.name, c.district, c.state].filter(Boolean).join(", ");
  closeSuggestions();
  showError("");
}

function updateHighlight() {
  Array.from(box.children).forEach((li, i) => {
    li.classList.toggle("is-highlighted", i === activeIdx);
    if (i === activeIdx) li.scrollIntoView({ block: "nearest" });
  });
}

cityInput.addEventListener("input", () => {
  selectedCity = null;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    currentResults = await CityDB.search(cityInput.value);
    box.innerHTML = "";
    activeIdx = -1;
    currentResults.forEach(c => {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.textContent = [c.name, c.district, c.state].filter(Boolean).join(", ");
      li.addEventListener("mousedown", ev => {
        ev.preventDefault();
        chooseCity(c);
      });
      box.appendChild(li);
    });
    const hasResults = currentResults.length > 0;
    box.hidden = !hasResults;
    cityInput.setAttribute("aria-expanded", String(hasResults));
  }, 150);
});

cityInput.addEventListener("keydown", e => {
  if (box.hidden || currentResults.length === 0) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIdx = (activeIdx + 1) % currentResults.length;
    updateHighlight();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIdx = (activeIdx - 1 + currentResults.length) % currentResults.length;
    updateHighlight();
  } else if (e.key === "Enter" && activeIdx >= 0) {
    e.preventDefault();
    chooseCity(currentResults[activeIdx]);
  } else if (e.key === "Escape") {
    closeSuggestions();
  }
});

document.addEventListener("click", e => {
  if (!e.target.closest(".ac")) closeSuggestions();
});

// ---------- Chart tabs & card selection ----------
const chartCards = Array.from(document.querySelectorAll(".chart-card"));
const chartTabs = Array.from(document.querySelectorAll(".chart-tab"));

function selectChart(target) {
  chartCards.forEach(card => {
    card.classList.toggle("is-active", card.dataset.chart === target);
  });
  chartTabs.forEach(tab => {
    const active = tab.dataset.target === target;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

chartTabs.forEach((tab, idx) => {
  tab.addEventListener("click", () => selectChart(tab.dataset.target));
  tab.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const nextIdx = e.key === "ArrowRight"
        ? (idx + 1) % chartTabs.length
        : (idx - 1 + chartTabs.length) % chartTabs.length;
      const nextTab = chartTabs[nextIdx];
      selectChart(nextTab.dataset.target);
      nextTab.focus();
    }
  });
});

chartCards.forEach(card => {
  card.addEventListener("click", () => selectChart(card.dataset.chart));
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectChart(card.dataset.chart);
    }
  });
});

// ---------- Dasha rendering ----------
let activeMahas = [];
let currentMaha = null;
let selectedMahaIdx = -1;

function makeLordCell(lord, isCurrent) {
  const td = document.createElement("td");
  if (isCurrent) {
    const strong = document.createElement("strong");
    strong.className = "current-label";
    strong.textContent = `${lord}, current`;
    td.appendChild(strong);
  } else {
    td.textContent = lord;
  }
  return td;
}

function renderDashaTimeline(items, interactive) {
  const bar = $("dasha-bar");
  const legend = $("dasha-legend");
  bar.innerHTML = "";
  legend.innerHTML = "";

  items.forEach((item, idx) => {
    const years = DASHA_YEARS[item.lord];
    const widthPct = (years / 120) * 100;
    const isCurrent = interactive && item === currentMaha;
    const isSelected = interactive && idx === selectedMahaIdx;
    const color = PLANET_COLORS[item.lord] || "#8c2d19";

    const seg = document.createElement(interactive ? "button" : "div");
    if (interactive) seg.type = "button";
    seg.className = "dasha-seg";
    if (interactive) seg.classList.add("is-clickable");
    if (isCurrent) seg.classList.add("is-current");
    if (isSelected) seg.classList.add("is-selected");
    seg.style.width = `${widthPct}%`;
    seg.style.background = color;
    seg.setAttribute("role", "listitem");

    const rangeText = item.start && item.end ? ` (${fmtDate(item.start)} – ${fmtDate(item.end)})` : "";
    seg.title = `${item.lord} ${years}y${isCurrent ? " · current" : ""}${rangeText}`;
    if (interactive) {
      seg.setAttribute("aria-label", `Show Antardasha for ${item.lord} Mahadasha, ${years} years${isCurrent ? ", current" : ""}`);
      seg.addEventListener("click", () => selectMahadasha(idx));
    }

    const nameSpan = document.createElement("span");
    nameSpan.className = "dasha-seg-name";
    nameSpan.textContent = item.lord;

    const yearSpan = document.createElement("span");
    yearSpan.className = "dasha-seg-years";
    yearSpan.textContent = `${years}y`;

    seg.append(nameSpan, yearSpan);
    bar.appendChild(seg);

    // Legend item (matches Ketu 7y, Venus 20y, ... order and remains readable on small screens)
    const leg = document.createElement(interactive ? "button" : "span");
    if (interactive) leg.type = "button";
    leg.className = "dasha-legend-item";
    if (interactive) leg.classList.add("is-clickable");
    if (isCurrent) leg.classList.add("is-current");
    if (isSelected) leg.classList.add("is-selected");

    const swatch = document.createElement("span");
    swatch.className = "dasha-swatch";
    swatch.style.background = color;

    const label = document.createElement("span");
    label.textContent = `${item.lord} ${years}y`;

    leg.append(swatch, label);
    if (interactive) {
      leg.addEventListener("click", () => selectMahadasha(idx));
    }
    legend.appendChild(leg);
  });
}

function renderAntardashaTable(maha, now) {
  const title = $("antar-title");
  const body = $("antar").querySelector("tbody");
  body.innerHTML = "";

  if (!maha) {
    title.hidden = true;
    return;
  }

  title.hidden = false;
  title.textContent = `Antardasha in ${maha.lord} Mahadasha${maha === currentMaha ? " (current)" : ""}`;

  Dasha.antardashas(maha).forEach(a => {
    const isCurrent = now >= a.start && now < a.end;
    const tr = document.createElement("tr");
    if (isCurrent) tr.className = "current";
    tr.appendChild(makeLordCell(a.lord, isCurrent));

    [fmtDate(a.start), fmtDate(a.end)].forEach(val => {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

function renderMahadashaTable() {
  const body = $("maha").querySelector("tbody");
  body.innerHTML = "";

  activeMahas.forEach((m, idx) => {
    const isCurrent = m === currentMaha;
    const isSelected = idx === selectedMahaIdx;
    const tr = document.createElement("tr");
    tr.classList.add("is-clickable");
    if (isCurrent) tr.classList.add("current");
    if (isSelected) tr.classList.add("is-selected");
    tr.title = `Click to view Antardashas in ${m.lord} Mahadasha`;
    tr.addEventListener("click", () => selectMahadasha(idx));

    tr.appendChild(makeLordCell(m.lord, isCurrent));
    [fmtDate(m.start), fmtDate(m.end)].forEach(val => {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

function selectMahadasha(idx) {
  selectedMahaIdx = idx;
  renderDashaTimeline(activeMahas, true);
  renderMahadashaTable();
  renderAntardashaTable(activeMahas[idx], new Date());
}

// ---------- Sample placeholder view ----------
function renderSample() {
  const result = $("result");
  result.classList.add("is-sample");
  $("sample-badge").hidden = false;

  $("r-title").textContent = "Kundli of [Name]";
  $("r-meta").textContent = "Born [date] at [time] IST in [place]. Lahiri ayanamsa [00°00′].";

  $("chart").innerHTML = Chart.sample("Sample Lagna chart (D1) layout");
  $("chart-d9").innerHTML = Chart.sample("Sample Navamsa (D9) layout");
  $("chart-d10").innerHTML = Chart.sample("Sample Dashamsa (D10) layout");

  const planetOrder = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  const tb = $("planets").querySelector("tbody");
  tb.innerHTML = "";
  planetOrder.forEach((planet, idx) => {
    const tr = document.createElement("tr");
    const values = [planet, "[Sign]", "00°00′", "[Nakshatra] (1)", idx + 1];
    values.forEach((val, colIdx) => {
      const td = document.createElement("td");
      if (colIdx === 2 || colIdx === 4) td.className = "num";
      td.textContent = val;
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });

  const manglik = $("manglik");
  manglik.className = "manglik-note";
  manglik.textContent = "Manglik check: [result of the basic rule].";

  renderDashaTimeline(DASHA_ORDER.map(lord => ({ lord })), false);

  const fillSampleDasha = tableId => {
    const body = $(tableId).querySelector("tbody");
    body.innerHTML = "";
    [false, true, false].forEach(isCurrent => {
      const tr = document.createElement("tr");
      if (isCurrent) tr.className = "current";
      tr.appendChild(makeLordCell("[Lord]", isCurrent));
      ["[date]", "[date]"].forEach(val => {
        const td = document.createElement("td");
        td.textContent = val;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  };

  $("antar-title").hidden = true;
  fillSampleDasha("maha");
  fillSampleDasha("antar");
}

// ---------- Form submit ----------
$("kundli-form").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("name").value.trim();
  const date = $("date").value;
  const time = $("time").value;

  if (!name) {
    showError("Please enter your name.");
    $("name").focus();
    return;
  }
  if (!date) {
    showError("Please select your date of birth.");
    $("date").focus();
    return;
  }
  if (!time) {
    showError("Please enter your time of birth.");
    $("time").focus();
    return;
  }
  if (!selectedCity) {
    showError("Please pick your birth place from the suggestions (India only).");
    cityInput.focus();
    return;
  }

  showError("");

  const res = Astro.calculate({ date, time, lat: selectedCity.lat, lon: selectedCity.lon });
  const place = cityInput.value.trim();

  // Exit sample mode
  const result = $("result");
  result.classList.remove("is-sample");
  $("sample-badge").hidden = true;

  // Header
  $("r-title").textContent = `Kundli of ${name}`;
  $("r-meta").textContent = `Born ${fmtBirthDate(date)} at ${time} IST in ${place}. Lahiri ayanamsa ${Astro.fmtDeg(res.ayanamsa)}.`;

  // Charts
  $("chart").innerHTML = Chart.north(res, `Lagna chart (D1) for ${name}`);
  $("chart-d9").innerHTML = Chart.north(Astro.divisional(res, Astro.navamsaSign), `Navamsa chart (D9) for ${name}`);
  $("chart-d10").innerHTML = Chart.north(Astro.divisional(res, Astro.dashamsaSign), `Dashamsa chart (D10) for ${name}`);

  // Planet table (preserve Lagna row plus the 9 planets)
  const tb = $("planets").querySelector("tbody");
  tb.innerHTML = "";
  const rows = [{ name: "Lagna", ...res.lagna, house: 1 }, ...res.planets];
  rows.forEach((p, idx) => {
    const tr = document.createElement("tr");
    if (idx === 0) tr.className = "lagna-row";
    [p.name, p.sign, Astro.fmtDeg(p.degInSign), `${p.nakshatra} (${p.pada})`, p.house].forEach((val, colIdx) => {
      const td = document.createElement("td");
      if (colIdx === 2 || colIdx === 4) td.className = "num";
      td.textContent = val;
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });

  // Manglik check
  const manglik = $("manglik");
  manglik.className = `manglik-note ${res.manglik ? "is-yes" : "is-no"}`;
  manglik.textContent = res.manglik
    ? "Manglik check: Mars is in a Manglik house from Lagna (basic rule)."
    : "Manglik check: Mars is not in a Manglik house from Lagna (basic rule).";

  // Vimshottari dasha
  const moon = res.planets.find(p => p.name === "Moon");
  activeMahas = Dasha.mahadashas(moon.lon, res.utc);
  const now = new Date();
  currentMaha = activeMahas.find(m => now >= m.start && now < m.end) || null;
  selectedMahaIdx = currentMaha ? activeMahas.indexOf(currentMaha) : 0;

  renderDashaTimeline(activeMahas, true);
  renderMahadashaTable();
  renderAntardashaTable(activeMahas[selectedMahaIdx] || null, now);

  result.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Initialize with sample layout matching the design spec
renderSample();
