const Chart = {
  // Centre point of each house (1-12) in a 400x400 North Indian chart
  CENTERS: [
    [200, 102], [100, 44], [46, 100], [102, 200],
    [46, 300], [100, 356], [200, 298], [300, 356],
    [354, 300], [298, 200], [354, 100], [300, 44],
  ],

  baseSvg(inner, label = "North Indian Kundli chart") {
    return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" font-family="system-ui, -apple-system, sans-serif">
      <rect x="2" y="2" width="396" height="396" fill="#fffdf9" rx="4"/>
      <polygon points="200,2 299,101 200,200 101,101" fill="#faf0e2"/>
      <g stroke="#8c2d19" stroke-width="1.6" fill="none" stroke-linejoin="round">
        <rect x="2" y="2" width="396" height="396" rx="4"/>
        <line x1="2" y1="2" x2="398" y2="398"/>
        <line x1="398" y1="2" x2="2" y2="398"/>
        <polygon points="200,2 398,200 200,398 2,200"/>
      </g>
      <g stroke="#cfbea6" stroke-width="0.9" fill="none">
        <rect x="8" y="8" width="384" height="384" rx="2"/>
      </g>
      ${inner}
    </svg>`;
  },

  north(res, label) {
    const byHouse = Array.from({ length: 12 }, () => []);
    res.planets.forEach(p => byHouse[p.house - 1].push(ABBR[p.name]));

    let inner = "";
    this.CENTERS.forEach(([cx, cy], h) => {
      const sign = ((res.lagna.signIndex + h) % 12) + 1;
      const signY = h === 1 || h === 11 ? cy - 16 : h === 5 || h === 7 ? cy - 15 : cy - 18;
      inner += `<text x="${cx}" y="${signY}" text-anchor="middle" font-size="12" font-weight="600" fill="${h === 0 ? "#8c2d19" : "#9c8a77"}">${sign}</text>`;

      const planets = byHouse[h];
      const perRow = planets.length > 4 ? 3 : 2;
      const rows = [];
      for (let i = 0; i < planets.length; i += perRow) {
        rows.push(planets.slice(i, i + perRow).join(" "));
      }
      const baseOffset = rows.length === 1 ? 6 : 2;
      rows.forEach((r, i) => {
        inner += `<text x="${cx}" y="${cy + baseOffset + i * 17}" text-anchor="middle" font-size="14" font-weight="700" fill="#261b12">${r}</text>`;
      });
    });

    return this.baseSvg(inner, label);
  },

  sample(label = "Sample empty chart layout") {
    let inner = "";
    this.CENTERS.forEach(([cx, cy], h) => {
      const sign = h + 1;
      inner += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="${h === 0 ? "#8c2d19" : "#b3a393"}">${sign}</text>`;
    });
    return this.baseSvg(inner, label);
  },
};
