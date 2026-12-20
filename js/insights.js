const Insights = (() => {
  const SIGN_META = [
    { name: "Aries",       sanskrit: "Mesha",     symbol: "♈", element: "Fire",  modality: "Movable", ruler: "Mars",    tone: "direct, bold, and initiative-driven" },
    { name: "Taurus",      sanskrit: "Vrishabha", symbol: "♉", element: "Earth", modality: "Fixed",   ruler: "Venus",   tone: "steady, tactile, and value-anchored" },
    { name: "Gemini",      sanskrit: "Mithuna",   symbol: "♊", element: "Air",   modality: "Dual",    ruler: "Mercury", tone: "curious, agile, and communicative" },
    { name: "Cancer",      sanskrit: "Karka",     symbol: "♋", element: "Water", modality: "Movable", ruler: "Moon",    tone: "protective, intuitive, and emotionally attuned" },
    { name: "Leo",         sanskrit: "Simha",     symbol: "♌", element: "Fire",  modality: "Fixed",   ruler: "Sun",     tone: "expressive, proud, and leadership-oriented" },
    { name: "Virgo",       sanskrit: "Kanya",     symbol: "♍", element: "Earth", modality: "Dual",    ruler: "Mercury", tone: "analytical, discerning, and service-minded" },
    { name: "Libra",       sanskrit: "Tula",      symbol: "♎", element: "Air",   modality: "Movable", ruler: "Venus",   tone: "relational, diplomatic, and balance-seeking" },
    { name: "Scorpio",     sanskrit: "Vrishchika",symbol: "♏", element: "Water", modality: "Fixed",   ruler: "Mars",    tone: "intense, private, and transformative" },
    { name: "Sagittarius", sanskrit: "Dhanu",     symbol: "♐", element: "Fire",  modality: "Dual",    ruler: "Jupiter", tone: "philosophical, expansive, and truth-seeking" },
    { name: "Capricorn",   sanskrit: "Makara",    symbol: "♑", element: "Earth", modality: "Movable", ruler: "Saturn",  tone: "disciplined, pragmatic, and long-term focused" },
    { name: "Aquarius",    sanskrit: "Kumbha",    symbol: "♒", element: "Air",   modality: "Fixed",   ruler: "Saturn",  tone: "independent, systematic, and future-minded" },
    { name: "Pisces",      sanskrit: "Meena",     symbol: "♓", element: "Water", modality: "Dual",    ruler: "Jupiter", tone: "imaginative, empathetic, and reflective" },
  ];

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const ORDINAL = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];

  const HOUSE_META = [
    { title: "Self & Vitality",        tags: ["Identity", "Presence", "Path"],         d1: "your outward bearing, temperament, vitality, and how you initiate life.", d9: "the inner maturity of your character and how you show up in committed partnership.", d10: "your professional persona, visibility, and independent drive at work." },
    { title: "Values & Resources",     tags: ["Wealth", "Voice", "Security"],        d1: "earned stability, speech, family roots, and what you choose to protect.", d9: "shared values, emotional nourishment, and the tone of daily communication in love.", d10: "financial foundation, marketable skills, and the credibility behind your voice." },
    { title: "Courage & Expression",   tags: ["Initiative", "Craft", "Dialogue"],    d1: "effort, self-starting momentum, siblings, and how you communicate ideas.", d9: "adaptability, curiosity, and willingness to bridge differences with a partner.", d10: "enterprise, networking, salesmanship, writing, and execution speed." },
    { title: "Home & Inner Ground",    tags: ["Belonging", "Roots", "Peace"],        d1: "emotional security, home environment, mother, and inner contentment.", d9: "domestic harmony, private tenderness, and emotional safety behind closed doors.", d10: "foundation of career satisfaction, real estate/operations, and workplace stability." },
    { title: "Creation & Discernment", tags: ["Intellect", "Romance", "Joy"],        d1: "creative intelligence, romance, learning, and self-expression.", d9: "affection, playfulness, and lasting warmth that keeps commitment alive.", d10: "strategic judgment, advisory talent, authorship, and inventive recognition." },
    { title: "Craft & Resilience",     tags: ["Discipline", "Service", "Health"],    d1: "daily habits, problem-solving, health routines, and overcoming friction.", d9: "how both partners handle stress, chores, boundaries, and practical compromises.", d10: "competitive edge, execution rigor, analytics, and operational mastery." },
    { title: "Partnership & Mirrors",  tags: ["Union", "Balance", "Exchange"],       d1: "one-to-one relationships, marriage, contracts, and what you seek in others.", d9: "the core signature of your spouse, mutual devotion, and marital longevity.", d10: "client relationships, strategic alliances, public trade, and co-founders." },
    { title: "Depth & Transformation", tags: ["Renewal", "Trust", "Hidden Cycles"],  d1: "deep change, vulnerability, shared resources, and psychological resilience.", d9: "intimacy thresholds, crisis repair, and profound emotional trust.", d10: "research, turnarounds, high-stakes transitions, and behind-the-scenes leverage." },
    { title: "Wisdom & Horizon",       tags: ["Beliefs", "Mentors", "Meaning"],      d1: "purpose, higher learning, ethics, travel, and guiding philosophies.", d9: "shared dharma, respect, and the moral compass guiding long-term union.", d10: "global reach, publishing, leadership credibility, and fortunate patronage." },
    { title: "Vocation & Standing",    tags: ["Career", "Duty", "Legacy"],           d1: "public reputation, authority, life work, and measurable contribution.", d9: "responsibility toward partnership and how ambition aligns with personal life.", d10: "the zenith of your career path, leadership style, and lasting public mark." },
    { title: "Alliances & Gains",      tags: ["Community", "Ambition", "Rewards"],   d1: "long-term goals, income streams, friendships, and collective networks.", d9: "shared dreams, social warmth, and turning hopes into lived reality.", d10: "scaling impact, high-trust teams, platforms, and compounding rewards." },
    { title: "Solitude & Release",     tags: ["Rest", "Surrender", "Closure"],       d1: "retreat, inner renewal, foreign connections, letting go, and quiet insight.", d9: "forgiveness, bedroom intimacy, spiritual connection, and releasing old patterns.", d10: "remote or global roles, behind-the-scenes strategy, and non-linear paths." },
  ];

  const PLANET_NOTES = {
    Sun:     { essence: "purpose, authority, and self-respect", career: "leadership, visibility, governance, and owning outcomes", rel: "pride, clarity, and the need for mutual respect" },
    Moon:    { essence: "emotional rhythm, memory, and responsiveness", career: "people-centered work, design, care, and shifting audiences", rel: "tenderness, reassurance, and fluctuating moods" },
    Mars:    { essence: "drive, directness, and protective heat", career: "execution, engineering, sports, strategy, and decisive action", rel: "passion, honesty, and sparks that require calm pacing" },
    Mercury: { essence: "analysis, wit, and communication", career: "product, software, finance, writing, and negotiation", rel: "conversation, curiosity, and staying mentally engaged" },
    Jupiter: { essence: "wisdom, expansion, and good faith", career: "mentorship, law, education, advisory, and big-picture growth", rel: "generosity, trust, and shared philosophy" },
    Venus:   { essence: "harmony, attraction, and taste", career: "brand, luxury, arts, hospitality, and diplomacy", rel: "affection, romance, comfort, and reciprocity" },
    Saturn:  { essence: "structure, patience, and earned mastery", career: "systems, architecture, operations, and long-horizon builds", rel: "loyalty, seriousness, and lessons in emotional timing" },
    Rahu:    { essence: "hunger, novelty, and unconventional ambition", career: "frontier tech, media, disruption, and foreign markets", rel: "magnetic pull, intensity, and unexpected turns" },
    Ketu:    { essence: "detachment, precision, and quiet intuition", career: "research, specialization, debugging, and minimalist mastery", rel: "boundaries, solitude needs, and letting go of illusions" },
  };

  const OWN_SIGNS = {
    Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5],
    Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [], Ketu: [],
  };
  const EXALTED = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  const DEBILITATED = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };

  const CAREER_ARCHETYPES = {
    Sun: "Executive leadership, public visibility, strategy, and founder-led roles",
    Moon: "Brand storytelling, customer experience, wellness, hospitality, and advisory care",
    Mars: "Engineering, product execution, operations, competitive markets, and rapid builds",
    Mercury: "Software, analytics, media, finance, product management, and communication",
    Jupiter: "Education, law, consulting, venture strategy, research, and institutional growth",
    Venus: "Design, luxury, creative direction, entertainment, partnerships, and culture",
    Saturn: "Systems architecture, infrastructure, governance, finance, and deep long-term mastery",
    Rahu: "Emerging technology, digital platforms, global markets, and unconventional ventures",
    Ketu: "Deep technical research, diagnostics, security, spirituality, and solo craftsmanship",
  };

  const DASHA_DOMAIN_NOTE = {
    Sun:     { breakup: "puts ego, pride, and personal direction in sharp focus.", career: "favors stepping forward, owning decisions, and seeking recognition.", relationships: "highlights mutual respect and staying warm rather than rigid." },
    Moon:    { breakup: "heightens emotional sensitivity and attachment patterns.", career: "supports roles tied to audience intuition, adaptability, and care.", relationships: "deepens longing for closeness, comfort, and emotional responsiveness." },
    Mars:    { breakup: "raises passion and impatience; unresolved friction tends to surface faster.", career: "drives bold action, pivots, execution sprints, and competitive wins.", relationships: "brings strong chemistry that thrives when channelled into honesty over conflict." },
    Mercury: { breakup: "makes miscommunication or over-analysis a key lever in conflict.", career: "accelerates learning, deals, technical output, and networking.", relationships: "rewards open conversation, humor, and clear expectations." },
    Jupiter: { breakup: "tends to soften crises and guide decisions toward perspective and growth.", career: "expands mentorship, reputation, leadership scope, and strategic luck.", relationships: "favors commitment, forgiveness, and shared long-term direction." },
    Venus:   { breakup: "intensifies relationship themes—either deepening bonds or clarifying unmet needs.", career: "boosts creative appeal, collaborations, harmony, and commercial polish.", relationships: "is classically a prime chapter for romance, beauty, and partnership focus." },
    Saturn:  { breakup: "tests endurance and strips away fragile arrangements that lack solid ground.", career: "builds durable authority through steady effort and patient mastery.", relationships: "asks for maturity, clear boundaries, and reliability over impulse." },
    Rahu:    { breakup: "can amplify restlessness, sudden attraction, or outside interference.", career: "opens unconventional leaps, foreign reach, and rapid reinvention.", relationships: "sparks intense curiosity—grounding yourself avoids idealization." },
    Ketu:    { breakup: "pulls toward emotional distance, closure, and releasing what feels hollow.", career: "sharpens niche expertise, research, and quiet independence.", relationships: "teaches non-attachment and honoring genuine personal space." },
  };

  function dignity(planet, signIndex) {
    if (EXALTED[planet] === signIndex) return "exalted";
    if (DEBILITATED[planet] === signIndex) return "debilitated";
    if ((OWN_SIGNS[planet] || []).includes(signIndex)) return "in own sign";
    return "";
  }

  function findPlanet(chart, name) {
    return chart.planets.find(p => p.name === name) || null;
  }

  function houseSignIndex(chart, houseNum) {
    return (chart.lagna.signIndex + (houseNum - 1)) % 12;
  }

  function chartPlanetsInHouse(chart, houseNum) {
    return chart.planets.filter(p => p.house === houseNum);
  }

  function houseReading(chart, houseNum, chartKey = "d1") {
    const signIdx = houseSignIndex(chart, houseNum);
    const sign = SIGN_META[signIdx];
    const hMeta = HOUSE_META[houseNum - 1];
    const occupants = chartPlanetsInHouse(chart, houseNum);
    const lord = findPlanet(chart, sign.ruler);
    const theme = (hMeta[chartKey] || hMeta.d1).replace(/\.$/, "");
    const article = /^[aeiou]/i.test(sign.tone) ? "an" : "a";

    let lead = `With ${sign.name} (${sign.sanskrit}) on the ${ORDINAL[houseNum - 1]} house, ${theme} — shaped by ${article} ${sign.tone} quality. Ruled by ${sign.ruler} (${sign.element} · ${sign.modality}), this chapter expresses itself most naturally when you honor that elemental tempo.`;

    let placement;
    if (occupants.length > 0) {
      const details = occupants.map(p => {
        const dig = dignity(p.name, p.signIndex);
        const note = PLANET_NOTES[p.name] ? PLANET_NOTES[p.name].essence : "";
        return `${p.name}${dig ? ` (${dig})` : ""} brings ${note}`;
      });
      if (occupants.length === 1) {
        placement = `${details[0]} directly into this house, making it an unmistakable focal point in your chart.`;
      } else {
        placement = `Here, ${details.join("; ")}. Together they weave distinct currents into one active area of life.`;
      }
    } else if (lord) {
      const lordSign = SIGN_META[lord.signIndex];
      placement = `No natal planets sit directly in this house, so its ruler ${sign.ruler} carries the story—placed in the ${ORDINAL[lord.house - 1]} house (${lordSign.name}), linking these matters with ${HOUSE_META[lord.house - 1].title.toLowerCase()}.`;
    } else {
      placement = `No planets occupy this house directly, letting ${sign.name}'s steady baseline guide its unfolding.`;
    }

    const focusNote = chartKey === "d9"
      ? `In the Navamsa (D9), this reflects how your inner resilience and partnership patterns mature over time.`
      : chartKey === "d10"
        ? `In the Dashamsa (D10), this shapes how colleagues, leaders, and the public experience your work.`
        : "";

    return {
      house: houseNum,
      roman: ROMAN[houseNum - 1],
      ordinal: ORDINAL[houseNum - 1],
      signIdx,
      sign,
      title: hMeta.title,
      tags: hMeta.tags,
      occupants,
      lord,
      lead,
      placement,
      focusNote,
    };
  }

  function serviceAnalysis(serviceKey, res, d9, d10, currentMaha, currentAntar) {
    const h7Sign = SIGN_META[houseSignIndex(res, 7)];
    const h7Lord = findPlanet(res, h7Sign.ruler);
    const h7Occ = chartPlanetsInHouse(res, 7);
    const h8Occ = chartPlanetsInHouse(res, 8);
    const h12Occ = chartPlanetsInHouse(res, 12);
    const h6Occ = chartPlanetsInHouse(res, 6);
    const h10Sign = SIGN_META[houseSignIndex(res, 10)];
    const h10Lord = findPlanet(res, h10Sign.ruler);
    const h10Occ = chartPlanetsInHouse(res, 10);
    const h11Occ = chartPlanetsInHouse(res, 11);
    const d9Lagna = SIGN_META[d9.lagna.signIndex];
    const d9H7Sign = SIGN_META[houseSignIndex(d9, 7)];
    const d9Venus = findPlanet(d9, "Venus");
    const d10Lagna = SIGN_META[d10.lagna.signIndex];
    const d10H10Sign = SIGN_META[houseSignIndex(d10, 10)];
    const d10H10Occ = chartPlanetsInHouse(d10, 10);
    const venus = findPlanet(res, "Venus");
    const mars = findPlanet(res, "Mars");
    const jupiter = findPlanet(res, "Jupiter");
    const moon = findPlanet(res, "Moon");
    const saturn = findPlanet(res, "Saturn");
    const sun = findPlanet(res, "Sun");
    const rahu = findPlanet(res, "Rahu");
    const ketu = findPlanet(res, "Ketu");

    const mahaLord = currentMaha ? currentMaha.lord : null;
    const antarLord = currentAntar ? currentAntar.lord : null;

    if (serviceKey === "breakup") {
      let score = 0;
      const tensionFactors = [];
      const steadyFactors = [];

      if (res.manglik) {
        score += 2;
        tensionFactors.push(`Mars sits in the ${ORDINAL[mars.house - 1]} house (Manglik axis), which can sharpen impatience or control clashes if anger goes unspoken.`);
      } else {
        steadyFactors.push(`Mars sits in the ${ORDINAL[mars.house - 1]} house, outside the classical Manglik houses from Lagna—reducing baseline conflict volatility.`);
      }

      if ([6, 8, 12].includes(h7Lord.house)) {
        score += 2;
        tensionFactors.push(`Your 7th lord (${h7Lord.name}) is placed in the ${ORDINAL[h7Lord.house - 1]} house, suggesting partnerships sometimes require navigating distance, misunderstandings, or deep resets.`);
      } else {
        steadyFactors.push(`Your 7th lord (${h7Lord.name}) occupies the ${ORDINAL[h7Lord.house - 1]} house, supporting constructive continuity when communication stays honest.`);
      }

      const toughIn7 = h7Occ.filter(p => ["Saturn", "Mars", "Rahu", "Ketu", "Sun"].includes(p.name));
      if (toughIn7.length > 0) {
        score += Math.min(2, toughIn7.length);
        tensionFactors.push(`${toughIn7.map(p => p.name).join(" & ")} directly occupy your 7th house (${h7Sign.name}), bringing strong expectations, sudden turns, or heavy tests of autonomy into close bonds.`);
      }

      if ([6, 8, 12].includes(venus.house) || dignity("Venus", venus.signIndex) === "debilitated") {
        score += 1;
        tensionFactors.push(`Venus (${SIGN_META[venus.signIndex].name}, ${ORDINAL[venus.house - 1]} house) operates through more private or demanding territory, asking for extra emotional reassurance.`);
      } else {
        steadyFactors.push(`Venus in ${SIGN_META[venus.signIndex].name} (${ORDINAL[venus.house - 1]} house) adds warmth and natural appreciation for harmony.`);
      }

      if (rahu && [1, 7, 4, 8].includes(rahu.house)) {
        score += 1;
        tensionFactors.push(`The Rahu–Ketu axis touches the ${ORDINAL[rahu.house - 1]} / ${ORDINAL[ketu.house - 1]} houses, occasionally pulling intense or unconventional dynamics into attachment and detachment.`);
      }

      if (d9Venus && [1, 4, 5, 7, 9, 11].includes(d9Venus.house)) {
        steadyFactors.push(`In Navamsa (D9), Venus rests in the ${ORDINAL[d9Venus.house - 1]} house, giving strong inner repair capacity during rough patches.`);
      }
      if (jupiter && [1, 5, 7, 9].includes(jupiter.house)) {
        steadyFactors.push(`Jupiter in the ${ORDINAL[jupiter.house - 1]} house offers perspective and forgiveness when friction builds.`);
      }

      if (["Rahu", "Ketu", "Mars", "Saturn"].includes(antarLord)) score += 1;

      const level = score >= 5 ? "Elevated" : score >= 3 ? "Moderate" : "Low";
      const summary = level === "Elevated"
        ? "Your chart shows notable friction markers around expectations, pace, or autonomy in close relationships. Breakups are never fixed fate—they reflect recurring patterns that clear boundaries and timely communication dramatically reshape."
        : level === "Moderate"
          ? "Your chart carries a balanced mix of stabilizing and testing influences. Relationships typically hold steady until unspoken resentment or timing pressure stacks up—making awareness during intense dasha shifts especially valuable."
          : "Your chart shows relatively steady relationship foundations from Lagna and D9. Passing misunderstandings are easier to repair when both partners respect emotional pacing.";

      return {
        key: "breakup",
        eyebrow: "compx Specialization · Separation & Friction Signals",
        title: "Breakup Prediction",
        focusSign: h7SignIndexSafe(res, 7),
        focusPlanets: h7Occ.map(p => ABBR[p.name]),
        headline: `${level} friction index based on your D1, D9 & active dasha`,
        summary,
        metrics: [
          { label: "Friction Index", value: level },
          { label: "7th House Axis", value: `${h7Sign.symbol} ${h7Sign.name}` },
          { label: "7th Lord House", value: `${h7Lord.name} · H${h7Lord.house}` },
          { label: "Manglik Axis", value: res.manglik ? "Active" : "Clear" },
        ],
        sections: [
          {
            heading: "Key tension patterns in your chart",
            items: tensionFactors.length > 0
              ? tensionFactors
              : ["No heavy classical separation markers stand out from the 7th house axis alone—most friction tends to stem from day-to-day expectations rather than structural instability."],
          },
          {
            heading: "Protective & stabilizing factors",
            items: steadyFactors.length > 0
              ? steadyFactors
              : [`Your D9 Navamsa Lagna in ${d9Lagna.name} and Moon in ${SIGN_META[moon.signIndex].name} highlight the emotional habits that help you stay anchored under pressure.`],
          },
        ],
        timing: {
          heading: "Current Dasha timing window",
          text: mahaLord && antarLord
            ? `You are running ${mahaLord} Mahadasha and ${antarLord} Antardasha. ${mahaLord} ${DASHA_DOMAIN_NOTE[mahaLord].breakup} Meanwhile, the sub-period of ${antarLord} ${DASHA_DOMAIN_NOTE[antarLord].breakup}`
            : "Enter a birth date within the 120-year Vimshottari span to inspect your active dasha window.",
        },
        guidance: [
          "Address recurring frustrations early before they harden into silent distance.",
          "Notice whether tension spikes during emotionally reactive moments rather than genuine incompatibility.",
          "Use high-intensity dasha sub-periods (Mars, Rahu, Ketu, or Saturn) for honest check-ins rather than impulsive ultimatums.",
        ],
      };
    }

    if (serviceKey === "career") {
      const leadPlanet = h10Occ[0] ? h10Occ[0].name : h10Lord.name;
      const secondaryPlanet = d10H10Occ[0] ? d10H10Occ[0].name : saturn.name;

      return {
        key: "career",
        eyebrow: "compx Specialization · Vocation, Growth & Standing",
        title: "Career Path",
        focusSign: d10H10SignIndex(d10),
        focusPlanets: d10H10Occ.map(p => ABBR[p.name]),
        headline: `${h10Sign.name} vocation in D1 paired with ${d10Lagna.name} drive in D10`,
        summary: `Your 10th house of standing sits in ${h10Sign.name} (${h10Sign.element} · ${h10Sign.tone}), led by ${h10Lord.name} placed in your ${ORDINAL[h10Lord.house - 1]} house. Combined with your Dashamsa (D10) ascendant in ${d10Lagna.name}, your strongest professional momentum comes from work that rewards ${CAREER_ARCHETYPES[leadPlanet].toLowerCase()}.`,
        metrics: [
          { label: "D1 10th House", value: `${h10Sign.symbol} ${h10Sign.name}` },
          { label: "10th Lord", value: `${h10Lord.name} · H${h10Lord.house}` },
          { label: "D10 Lagna", value: `${d10Lagna.symbol} ${d10Lagna.name}` },
          { label: "D10 10th House", value: `${d10H10Sign.symbol} ${d10H10Sign.name}` },
        ],
        sections: [
          {
            heading: "Natural career directions",
            items: [
              `Primary archetype (${leadPlanet}): ${CAREER_ARCHETYPES[leadPlanet]}.`,
              `Supporting D10 signature (${secondaryPlanet}): ${CAREER_ARCHETYPES[secondaryPlanet]}.`,
              h10Occ.length > 0
                ? `${h10Occ.map(p => `${p.name} in ${h10Sign.name}`).join(" and ")} directly inhabit your D1 10th house, amplifying public visibility around ${h10Occ.map(p => PLANET_NOTES[p.name].career).join(" and ")}.`
                : `With an open D1 10th house, your career story flows directly through ${h10Lord.name} in the ${ORDINAL[h10Lord.house - 1]} house (${SIGN_META[h10Lord.signIndex].name}), tying ambition to ${HOUSE_META[h10Lord.house - 1].title.toLowerCase()}.`,
            ],
          },
          {
            heading: "Work style & growth levers",
            items: [
              `Sun in ${SIGN_META[sun.signIndex].name} (${ORDINAL[sun.house - 1]} house) defines where you earn respect and step into ownership.`,
              `Saturn in ${SIGN_META[saturn.signIndex].name} (${ORDINAL[saturn.house - 1]} house) marks the arena where discipline compounds into lasting authority.`,
              h11Occ.length > 0
                ? `${h11Occ.map(p => p.name).join(" & ")} in the 11th house activate strong network leverage and scalable income.`
                : `Your 6th house (${SIGN_META[houseSignIndex(res, 6)].name}) and 11th house (${SIGN_META[houseSignIndex(res, 11)].name}) show that steady craft feeds your long-term rewards.`,
            ],
          },
        ],
        timing: {
          heading: "Current Dasha career window",
          text: mahaLord && antarLord
            ? `Your ${mahaLord} Mahadasha ${DASHA_DOMAIN_NOTE[mahaLord].career} Inside it, ${antarLord} Antardasha ${DASHA_DOMAIN_NOTE[antarLord].career}`
            : "Enter a birth date within the 120-year Vimshottari span to inspect your active dasha window.",
        },
        guidance: [
          `Align projects with ${h10Sign.element}-element strengths: lean into roles that feel ${h10Sign.tone}.`,
          "Track career pivots around Antardasha transitions—those shifts often bring new managers, skills, or visibility.",
          `Use your D10 Ascendant (${d10Lagna.name}) as your professional filter when evaluating whether a role suits your long-term standing.`,
        ],
      };
    }

    // Default: relationships
    return {
      key: "relationships",
      eyebrow: "compx Specialization · Compatibility, Love & Commitment",
      title: "Relationships Prediction",
      focusSign: h7SignIndexSafe(res, 7),
      focusPlanets: h7Occ.map(p => ABBR[p.name]),
      headline: `${h7Sign.name} partnership dynamic with ${d9Lagna.name} Navamsa core`,
      summary: `Your 7th house opens in ${h7Sign.name} (${h7Sign.element} · ${h7Sign.tone}), drawing you toward partners who balance your ${SIGN_META[res.lagna.signIndex].name} ascendant. With Venus in ${SIGN_META[venus.signIndex].name} and your Navamsa (D9) rising in ${d9Lagna.name}, lasting intimacy grows through ${PLANET_NOTES[h7Sign.ruler].rel}.`,
      metrics: [
        { label: "7th House", value: `${h7Sign.symbol} ${h7Sign.name}` },
        { label: "Venus Sign", value: `${SIGN_META[venus.signIndex].symbol} ${SIGN_META[venus.signIndex].name}` },
        { label: "D9 Lagna", value: `${d9Lagna.symbol} ${d9Lagna.name}` },
        { label: "D9 7th House", value: `${d9H7Sign.symbol} ${d9H7Sign.name}` },
      ],
      sections: [
        {
          heading: "How you love & connect",
          items: [
            `Venus in the ${ORDINAL[venus.house - 1]} house (${SIGN_META[venus.signIndex].name}${dignity("Venus", venus.signIndex) ? `, ${dignity("Venus", venus.signIndex)}` : ""}) shapes how you express affection—through ${SIGN_META[venus.signIndex].tone} gestures.`,
            `Moon in ${SIGN_META[moon.signIndex].name} (${moon.nakshatra}, Pada ${moon.pada}) governs your emotional baseline and what makes you feel truly seen at home.`,
            h7Occ.length > 0
              ? `${h7Occ.map(p => `${p.name} (${PLANET_NOTES[p.name].rel})`).join(" and ")} sit directly in your 7th house, coloring your core relationship expectations.`
              : `Your 7th lord ${h7Lord.name} resides in the ${ORDINAL[h7Lord.house - 1]} house (${SIGN_META[h7Lord.signIndex].name}), showing where meaningful partnerships often cross your path.`,
          ],
        },
        {
          heading: "Long-term commitment & Navamsa (D9)",
          items: [
            `Your D9 7th house (${d9H7Sign.name}) reflects what endures after initial chemistry settles: ${d9H7Sign.tone} partnership rhythms.`,
            d9Venus
              ? `In D9, Venus rests in ${SIGN_META[d9Venus.signIndex].name} (${ORDINAL[d9Venus.house - 1]} house), refining how devotion matures over decades.`
              : `Check your exact birth time to confirm fine Navamsa boundaries, since D9 shifts within minutes.`,
            `Jupiter in ${SIGN_META[jupiter.signIndex].name} (${ORDINAL[jupiter.house - 1]} house) indicates where trust, grace, and shared values expand naturally.`,
          ],
        },
      ],
      timing: {
        heading: "Current Dasha relationship window",
        text: mahaLord && antarLord
          ? `${mahaLord} Mahadasha ${DASHA_DOMAIN_NOTE[mahaLord].relationships} Your current ${antarLord} Antardasha ${DASHA_DOMAIN_NOTE[antarLord].relationships}`
          : "Enter a birth date within the 120-year Vimshottari span to inspect your active dasha window.",
      },
      guidance: [
        `Prioritize partners who honor your Moon sign's (${SIGN_META[moon.signIndex].name}) emotional tempo—it sustains daily warmth better than surface sparks alone.`,
        "Check both D1 and D9 themes together: attraction opens the door, while Navamsa reveals how commitment ages.",
        res.manglik
          ? "With Mars active on a Manglik house axis, channel intensity into shared goals and direct, respectful honesty."
          : "With a clear Manglik axis from Lagna, focus on keeping communication active during busy Saturn or Rahu sub-periods.",
      ],
    };
  }

  function h7SignIndexSafe(chart, h) {
    return houseSignIndex(chart, h);
  }

  function d10H10SignIndex(d10) {
    return houseSignIndex(d10, 10);
  }

  return { SIGN_META, HOUSE_META, ROMAN, ORDINAL, dignity, houseReading, serviceAnalysis };
})();
