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

const CHART_INFO = {
  d1: {
    label: "D1",
    eyebrow: "General Overview · Lagna Chart (D1)",
    title: "Lagna Chart Journey",
    desc: "Your primary birth chart. Scroll through all twelve houses to see how each sign and planet shapes your body, character, relationships, and overall life.",
  },
  d9: {
    label: "D9",
    eyebrow: "General Overview · Navamsa (D9)",
    title: "Navamsa Chart Journey",
    desc: "Each sign divided into nine parts. Scroll through the twelve houses to explore inner strength, marriage, and how your chart matures over time.",
  },
  d10: {
    label: "D10",
    eyebrow: "General Overview · Dashamsa (D10)",
    title: "Dashamsa Chart Journey",
    desc: "Each sign divided into ten parts. Scroll through the twelve houses to examine career path, authority, craft, and public standing.",
  },
};

const fmtDate = d => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const fmtBirthDate = dateStr => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return fmtDate(new Date(y, m - 1, d));
};

// ---------- App State ----------
const state = {
  view: "landing", // landing | portal | overview | service
  profile: null,   // { name, date, time, place, res, d9, d10, mahas, currentMaha, currentAntar }
  overviewChart: "d1",
  serviceKey: "breakup",
  selectedMahaIdx: -1,
};

let houseObserver = null;
let introObserver = null;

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

// ---------- View Router ----------
function disconnectObservers() {
  if (houseObserver) { houseObserver.disconnect(); houseObserver = null; }
  if (introObserver) { introObserver.disconnect(); introObserver = null; }
}

function updateNavActive() {
  const isLanding = state.view === "landing";
  $("nav-landing-links").hidden = !isLanding;
  $("nav-app-links").hidden = isLanding;

  document.querySelectorAll(".nav-link-btn").forEach(btn => {
    const target = btn.dataset.nav;
    const active =
      (state.view === "portal" && target === "portal") ||
      (state.view === "overview" && target === "overview") ||
      (state.view === "service" && target === state.serviceKey);
    btn.classList.toggle("is-active", active);
  });
}

function setView(viewName, opts = {}) {
  state.view = viewName;
  disconnectObservers();

  $("view-landing").hidden = viewName !== "landing";
  $("view-portal").hidden = viewName !== "portal";
  $("view-overview").hidden = viewName !== "overview";
  $("view-service").hidden = viewName !== "service";
  $("mobile-house-pill").hidden = true;

  document.body.className = `mode-${viewName}`;
  updateNavActive();

  if (viewName === "landing") {
    Sky.setMode("all");
  } else if (viewName === "portal" && state.profile) {
    const lagna = state.profile.res.lagna;
    const h1Planets = state.profile.res.planets.filter(p => p.house === 1).map(p => ABBR[p.name]);
    Sky.setSign(lagna.signIndex, h1Planets, { focusX: 0.5, focusY: 0.38 });
  } else if (viewName === "overview" && state.profile) {
    renderOverview(state.overviewChart);
  } else if (viewName === "service" && state.profile) {
    renderService(state.serviceKey);
  }

  if (!opts.keepScroll) {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

// ---------- Portal Rendering ----------
function renderPortal() {
  const p = state.profile;
  if (!p) return;

  const lagnaMeta = Insights.SIGN_META[p.res.lagna.signIndex];
  const moon = p.res.planets.find(x => x.name === "Moon");
  const sun = p.res.planets.find(x => x.name === "Sun");
  const moonMeta = Insights.SIGN_META[moon.signIndex];
  const sunMeta = Insights.SIGN_META[sun.signIndex];
  const d9Meta = Insights.SIGN_META[p.d9.lagna.signIndex];
  const d10Meta = Insights.SIGN_META[p.d10.lagna.signIndex];

  $("portal-name").textContent = p.name;
  $("portal-meta").textContent = `${fmtBirthDate(p.date)} · ${p.time} IST · ${p.place} · Lahiri ${Astro.fmtDeg(p.res.ayanamsa)}`;
  $("portal-lagna-inline").textContent = `${lagnaMeta.symbol} ${lagnaMeta.name}`;

  const triad = $("portal-triad");
  triad.innerHTML = "";
  [
    { label: "Ascendant (Lagna)", value: `${lagnaMeta.symbol} ${lagnaMeta.name}`, sub: `${lagnaMeta.element} · Ruled by ${lagnaMeta.ruler}` },
    { label: "Moon Sign (Rashi)", value: `${moonMeta.symbol} ${moonMeta.name}`, sub: `${moon.nakshatra} · Pada ${moon.pada}` },
    { label: "Sun Sign", value: `${sunMeta.symbol} ${sunMeta.name}`, sub: `${Astro.fmtDeg(sun.degInSign)} · House ${sun.house}` },
  ].forEach(item => {
    const card = document.createElement("div");
    card.className = "glass-panel triad-card";

    const lbl = document.createElement("span");
    lbl.className = "triad-label";
    lbl.textContent = item.label;

    const val = document.createElement("span");
    val.className = "triad-value";
    val.textContent = item.value;

    const sub = document.createElement("span");
    sub.className = "triad-sub";
    sub.textContent = item.sub;

    card.append(lbl, val, sub);
    triad.appendChild(card);
  });

  $("choice-meta-d1").textContent = `Lagna: ${lagnaMeta.symbol} ${lagnaMeta.name}`;
  $("choice-meta-d9").textContent = `D9 Lagna: ${d9Meta.symbol} ${d9Meta.name}`;
  $("choice-meta-d10").textContent = `D10 Lagna: ${d10Meta.symbol} ${d10Meta.name}`;
}

// ---------- Reference Chart Tabs ----------
const refChartCards = Array.from(document.querySelectorAll(".chart-card"));
const refChartTabs = Array.from(document.querySelectorAll(".chart-tab"));

function selectRefChart(target) {
  refChartCards.forEach(card => card.classList.toggle("is-active", card.dataset.chart === target));
  refChartTabs.forEach(tab => {
    const active = tab.dataset.target === target;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

refChartTabs.forEach((tab, idx) => {
  tab.addEventListener("click", () => selectRefChart(tab.dataset.target));
  tab.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const nextIdx = e.key === "ArrowRight"
        ? (idx + 1) % refChartTabs.length
        : (idx - 1 + refChartTabs.length) % refChartTabs.length;
      const nextTab = refChartTabs[nextIdx];
      selectRefChart(nextTab.dataset.target);
      nextTab.focus();
    }
  });
});

refChartCards.forEach(card => {
  card.addEventListener("click", () => selectRefChart(card.dataset.chart));
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectRefChart(card.dataset.chart);
    }
  });
});

// ---------- Dasha rendering ----------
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

function renderDashaTimeline() {
  const p = state.profile;
  const bar = $("dasha-bar");
  const legend = $("dasha-legend");
  bar.innerHTML = "";
  legend.innerHTML = "";

  p.mahas.forEach((item, idx) => {
    const years = DASHA_YEARS[item.lord];
    const widthPct = (years / 120) * 100;
    const isCurrent = item === p.currentMaha;
    const isSelected = idx === state.selectedMahaIdx;
    const color = PLANET_COLORS[item.lord] || "#8c2d19";

    const seg = document.createElement("button");
    seg.type = "button";
    seg.className = "dasha-seg";
    if (isCurrent) seg.classList.add("is-current");
    if (isSelected) seg.classList.add("is-selected");
    seg.style.width = `${widthPct}%`;
    seg.style.background = color;
    seg.setAttribute("role", "listitem");
    seg.title = `${item.lord} ${years}y${isCurrent ? " · current" : ""} (${fmtDate(item.start)} – ${fmtDate(item.end)})`;
    seg.addEventListener("click", () => selectMahadasha(idx));

    const nameSpan = document.createElement("span");
    nameSpan.className = "dasha-seg-name";
    nameSpan.textContent = item.lord;

    const yearSpan = document.createElement("span");
    yearSpan.className = "dasha-seg-years";
    yearSpan.textContent = `${years}y`;

    seg.append(nameSpan, yearSpan);
    bar.appendChild(seg);

    const leg = document.createElement("button");
    leg.type = "button";
    leg.className = "dasha-legend-item";
    if (isCurrent) leg.classList.add("is-current");
    if (isSelected) leg.classList.add("is-selected");

    const swatch = document.createElement("span");
    swatch.className = "dasha-swatch";
    swatch.style.background = color;

    const label = document.createElement("span");
    label.textContent = `${item.lord} ${years}y`;

    leg.append(swatch, label);
    leg.addEventListener("click", () => selectMahadasha(idx));
    legend.appendChild(leg);
  });
}

function renderAntardashaTable(maha) {
  const title = $("antar-title");
  const body = $("antar").querySelector("tbody");
  body.innerHTML = "";
  if (!maha) {
    title.hidden = true;
    return;
  }

  const now = new Date();
  const isCurrentMaha = maha === state.profile.currentMaha;
  title.hidden = false;
  title.textContent = `Antardasha in ${maha.lord} Mahadasha${isCurrentMaha ? " (current)" : ""}`;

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
  const p = state.profile;
  const body = $("maha").querySelector("tbody");
  body.innerHTML = "";

  p.mahas.forEach((m, idx) => {
    const isCurrent = m === p.currentMaha;
    const isSelected = idx === state.selectedMahaIdx;
    const tr = document.createElement("tr");
    tr.className = "is-clickable";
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
  state.selectedMahaIdx = idx;
  renderDashaTimeline();
  renderMahadashaTable();
  renderAntardashaTable(state.profile.mahas[idx]);
}

function renderReferenceSection() {
  const p = state.profile;
  $("ref-title").textContent = `Kundli of ${p.name}`;
  $("ref-meta").textContent = `Born ${fmtBirthDate(p.date)} at ${p.time} IST in ${p.place}. Lahiri ayanamsa ${Astro.fmtDeg(p.res.ayanamsa)}.`;

  $("chart").innerHTML = Chart.north(p.res, `Lagna chart (D1) for ${p.name}`);
  $("chart-d9").innerHTML = Chart.north(p.d9, `Navamsa chart (D9) for ${p.name}`);
  $("chart-d10").innerHTML = Chart.north(p.d10, `Dashamsa chart (D10) for ${p.name}`);

  const tb = $("planets").querySelector("tbody");
  tb.innerHTML = "";
  const rows = [{ name: "Lagna", ...p.res.lagna, house: 1 }, ...p.res.planets];
  rows.forEach((row, idx) => {
    const tr = document.createElement("tr");
    if (idx === 0) tr.className = "lagna-row";
    [row.name, row.sign, Astro.fmtDeg(row.degInSign), `${row.nakshatra} (${row.pada})`, row.house].forEach((val, colIdx) => {
      const td = document.createElement("td");
      if (colIdx === 2 || colIdx === 4) td.className = "num";
      td.textContent = val;
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });

  const manglik = $("manglik");
  manglik.className = `manglik-note ${p.res.manglik ? "is-yes" : "is-no"}`;
  manglik.textContent = p.res.manglik
    ? "Manglik check: Mars is in a Manglik house from Lagna (basic rule)."
    : "Manglik check: Mars is not in a Manglik house from Lagna (basic rule).";

  renderDashaTimeline();
  renderMahadashaTable();
  renderAntardashaTable(p.mahas[state.selectedMahaIdx] || null);
}

// ---------- Overview 12-House Scroll Journey ----------
function getChartByKey(key) {
  if (key === "d9") return state.profile.d9;
  if (key === "d10") return state.profile.d10;
  return state.profile.res;
}

function setActiveHouseIndicator(houseNum, signIdx) {
  document.querySelectorAll(".rail-dot").forEach(dot => {
    dot.classList.toggle("is-active", Number(dot.dataset.house) === houseNum);
  });

  const mobilePill = $("mobile-house-pill");
  if (window.innerWidth <= 980 && houseNum >= 1 && houseNum <= 12) {
    const sign = Insights.SIGN_META[signIdx];
    mobilePill.textContent = `House ${Insights.ROMAN[houseNum - 1]} · ${sign.symbol} ${sign.name}`;
    mobilePill.hidden = false;
  } else {
    mobilePill.hidden = true;
  }
}

function renderOverview(chartKey) {
  const p = state.profile;
  state.overviewChart = chartKey;
  const chart = getChartByKey(chartKey);
  const info = CHART_INFO[chartKey];
  const lagnaSign = Insights.SIGN_META[chart.lagna.signIndex];

  // Switcher active state
  document.querySelectorAll("[data-overview-chart]").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.overviewChart === chartKey);
  });

  // Hero intro
  $("overview-eyebrow").textContent = info.eyebrow;
  $("overview-title").textContent = `${info.title} · ${lagnaSign.symbol} ${lagnaSign.name} Ascendant`;
  $("overview-meta").textContent = `${p.name} · ${fmtBirthDate(p.date)} · ${p.time} IST · ${p.place}`;
  $("overview-desc").textContent = info.desc;
  $("overview-hero-chart").innerHTML = Chart.north(chart, `${info.title} for ${p.name}`);

  // Rail
  $("rail-chart-label").textContent = info.label;
  const railDots = $("rail-dots");
  railDots.innerHTML = "";

  // 12 house chapters
  const container = $("house-chapters");
  container.innerHTML = "";
  const chaptersData = [];

  for (let h = 1; h <= 12; h++) {
    const r = Insights.houseReading(chart, h, chartKey);
    chaptersData.push(r);

    // Rail button
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "rail-dot" + (h === 1 ? " is-active" : "");
    dot.dataset.house = String(h);
    dot.title = `House ${h}: ${r.title} (${r.sign.name})`;
    dot.textContent = r.roman;
    dot.addEventListener("click", () => {
      const target = document.getElementById(`house-${h}`);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    railDots.appendChild(dot);

    // House chapter card
    const section = document.createElement("section");
    section.className = "house-chapter" + (h === 1 ? " is-inview" : "");
    section.id = `house-${h}`;
    section.dataset.house = String(h);
    section.dataset.signIndex = String(r.signIdx);

    const card = document.createElement("article");
    card.className = "house-card glass-panel";

    const kicker = document.createElement("div");
    kicker.className = "house-kicker";
    const numSpan = document.createElement("span");
    numSpan.className = "house-num";
    numSpan.textContent = `House ${r.roman} · ${r.ordinal}`;
    const pill = document.createElement("span");
    pill.className = "house-sign-pill";
    pill.textContent = `${r.sign.symbol} ${r.sign.name}`;
    kicker.append(numSpan, pill);

    const h2 = document.createElement("h2");
    h2.textContent = r.title;

    const sub = document.createElement("p");
    sub.className = "house-sub";
    sub.textContent = `${r.sign.sanskrit} · ${r.sign.element} · ${r.sign.modality} · Ruled by ${r.sign.ruler}`;

    const tagsRow = document.createElement("div");
    tagsRow.className = "house-tags";
    r.tags.forEach(t => {
      const sp = document.createElement("span");
      sp.className = "house-tag";
      sp.textContent = t;
      tagsRow.appendChild(sp);
    });

    const occBox = document.createElement("div");
    occBox.className = "house-occupants";
    const occLabel = document.createElement("span");
    occLabel.className = "occ-label";
    occLabel.textContent = r.occupants.length > 0 ? "Planets in this house" : "House occupancy";
    occBox.appendChild(occLabel);

    if (r.occupants.length > 0) {
      const chips = document.createElement("div");
      chips.className = "occ-chips";
      r.occupants.forEach(pl => {
        const chip = document.createElement("span");
        chip.className = "occ-chip";
        const dig = Insights.dignity(pl.name, pl.signIndex);
        const degText = typeof pl.degInSign === "number" ? ` ${Astro.fmtDeg(pl.degInSign)}` : "";
        chip.textContent = `${pl.name}${degText}${dig ? ` · ${dig}` : ""}`;
        chips.appendChild(chip);
      });
      occBox.appendChild(chips);
    } else {
      const empty = document.createElement("p");
      empty.className = "occ-empty";
      empty.textContent = r.lord
        ? `No planets seated here — directed by ${r.sign.ruler} in House ${r.lord.house} (${r.lord.sign}).`
        : "No planets seated in this house.";
      occBox.appendChild(empty);
    }

    const pLead = document.createElement("p");
    pLead.className = "house-prose";
    pLead.textContent = r.lead;

    const pPlace = document.createElement("p");
    pPlace.className = "house-prose";
    pPlace.textContent = r.placement;

    card.append(kicker, h2, sub, tagsRow, occBox, pLead, pPlace);

    if (r.focusNote) {
      const note = document.createElement("p");
      note.className = "house-note";
      note.textContent = r.focusNote;
      card.appendChild(note);
    }

    section.appendChild(card);
    container.appendChild(section);
  }

  // Render full bottom reference section
  renderReferenceSection();

  // Set initial sky to Ascendant sign
  const h1Occ = chaptersData[0].occupants.map(pl => ABBR[pl.name]);
  Sky.setSign(chart.lagna.signIndex, h1Occ, { focusX: 0.72, focusY: 0.5 });

  // Observe chapters to drive live sky transitions smoothly on scroll
  disconnectObservers();
  houseObserver = new IntersectionObserver(entries => {
    let best = null;
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("is-inview");
        if (!best || en.intersectionRatio > best.intersectionRatio) best = en;
      }
    });
    if (best) {
      const hNum = Number(best.target.dataset.house);
      const sIdx = Number(best.target.dataset.signIndex);
      const data = chaptersData[hNum - 1];
      const occAbbr = data ? data.occupants.map(pl => ABBR[pl.name]) : [];
      Sky.setSign(sIdx, occAbbr, { focusX: 0.73, focusY: 0.5 });
      setActiveHouseIndicator(hNum, sIdx);
    }
  }, { threshold: [0.35, 0.55, 0.75] });

  container.querySelectorAll(".house-chapter").forEach(el => houseObserver.observe(el));

  introObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && en.intersectionRatio >= 0.45) {
        Sky.setSign(chart.lagna.signIndex, h1Occ, { focusX: 0.72, focusY: 0.5 });
        $("mobile-house-pill").hidden = true;
      }
    });
  }, { threshold: [0.45] });
  introObserver.observe($("overview-intro"));
}

// ---------- Specialized Service View ----------
function renderService(serviceKey) {
  const p = state.profile;
  state.serviceKey = serviceKey;
  updateNavActive();

  const data = Insights.serviceAnalysis(
    serviceKey,
    p.res,
    p.d9,
    p.d10,
    p.currentMaha,
    p.currentAntar
  );

  document.querySelectorAll("#view-service [data-open-service]").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.openService === serviceKey);
  });

  $("srv-eyebrow").textContent = data.eyebrow;
  $("srv-title").textContent = data.title;
  $("srv-headline").textContent = data.headline;
  $("srv-summary").textContent = data.summary;

  const metricsEl = $("srv-metrics");
  metricsEl.innerHTML = "";
  data.metrics.forEach(m => {
    const tile = document.createElement("div");
    tile.className = "glass-panel metric-tile";
    const lbl = document.createElement("span");
    lbl.className = "metric-label";
    lbl.textContent = m.label;
    const val = document.createElement("span");
    val.className = "metric-val";
    val.textContent = m.value;
    tile.append(lbl, val);
    metricsEl.appendChild(tile);
  });

  const body = $("srv-body");
  body.innerHTML = "";

  data.sections.forEach(sec => {
    const card = document.createElement("article");
    card.className = "glass-panel srv-card";
    const h2 = document.createElement("h2");
    h2.textContent = sec.heading;
    const ul = document.createElement("ul");
    ul.className = "srv-list";
    sec.items.forEach(txt => {
      const li = document.createElement("li");
      li.textContent = txt;
      ul.appendChild(li);
    });
    card.append(h2, ul);
    body.appendChild(card);
  });

  // Timing window card
  const timingCard = document.createElement("article");
  timingCard.className = "glass-panel srv-card";
  const th2 = document.createElement("h2");
  th2.textContent = data.timing.heading;
  const tp = document.createElement("p");
  tp.className = "srv-timing-text";
  tp.textContent = data.timing.text;
  timingCard.append(th2, tp);
  body.appendChild(timingCard);

  // Practical guidance card
  const guideCard = document.createElement("article");
  guideCard.className = "glass-panel srv-card";
  const gh2 = document.createElement("h2");
  gh2.textContent = "Grounded next steps";
  const gul = document.createElement("ul");
  gul.className = "srv-list";
  data.guidance.forEach(g => {
    const li = document.createElement("li");
    li.textContent = g;
    gul.appendChild(li);
  });
  guideCard.append(gh2, gul);
  body.appendChild(guideCard);

  // Focus sky on the service's primary constellation
  Sky.setSign(data.focusSign, data.focusPlanets, { focusX: 0.5, focusY: 0.34 });
}

// ---------- Form submit ----------
$("kundli-form").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("name").value.trim();
  const date = $("date").value;
  const time = $("time").value;

  if (!name) {
    showError("Please enter your full name.");
    $("name").focus();
    return;
  }
  if (!date) {
    showError("Please select your date of birth.");
    $("date").focus();
    return;
  }
  if (!time) {
    showError("Please enter your time of birth (IST).");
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
  const d9 = Astro.divisional(res, Astro.navamsaSign);
  const d10 = Astro.divisional(res, Astro.dashamsaSign);
  const moon = res.planets.find(p => p.name === "Moon");
  const mahas = Dasha.mahadashas(moon.lon, res.utc);
  const now = new Date();
  const currentMaha = mahas.find(m => now >= m.start && now < m.end) || null;
  const currentAntar = currentMaha
    ? Dasha.antardashas(currentMaha).find(a => now >= a.start && now < a.end) || null
    : null;

  state.profile = {
    name,
    date,
    time,
    place: cityInput.value.trim(),
    res,
    d9,
    d10,
    mahas,
    currentMaha,
    currentAntar,
  };
  state.selectedMahaIdx = currentMaha ? mahas.indexOf(currentMaha) : 0;

  renderPortal();
  setView("portal");
});

// ---------- Navigation & Action Wiring ----------
$("brand-home").addEventListener("click", () => {
  setView(state.profile ? "portal" : "landing");
});

$("btn-edit-details").addEventListener("click", () => setView("landing"));

document.querySelectorAll(".nav-link-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.nav;
    if (target === "portal") setView("portal");
    else if (target === "overview") setView("overview");
    else {
      state.serviceKey = target;
      setView("service");
    }
  });
});

document.addEventListener("click", e => {
  const ovBtn = e.target.closest("[data-open-overview]");
  if (ovBtn && state.profile) {
    state.overviewChart = ovBtn.dataset.openOverview;
    setView("overview");
    return;
  }

  const chartSwitch = e.target.closest("[data-overview-chart]");
  if (chartSwitch && state.profile) {
    renderOverview(chartSwitch.dataset.overviewChart);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const srvBtn = e.target.closest("[data-open-service]");
  if (srvBtn && state.profile) {
    state.serviceKey = srvBtn.dataset.openService;
    setView("service");
    return;
  }

  const navAct = e.target.closest("[data-nav-action]");
  if (navAct && navAct.dataset.navAction === "portal" && state.profile) {
    setView("portal");
  }
});

// ---------- Initialize Live 12-Constellation Sky ----------
Sky.init($("sky-canvas"));
setView("landing");
