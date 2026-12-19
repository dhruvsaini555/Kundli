const Chart = {
  // Centre point of each house (1-12) in a 400x400 North Indian chart
  CENTERS: [[200,100],[100,50],[50,100],[100,200],[50,300],[100,350],[200,300],[300,350],[350,300],[300,200],[350,100],[300,50]],

  north(res) {
    const byHouse = Array.from({ length: 12 }, () => []);
    res.planets.forEach(p => byHouse[p.house - 1].push(ABBR[p.name]));

    let svg = `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
      <g stroke="#8a2a0b" stroke-width="2" fill="none">
        <rect x="2" y="2" width="396" height="396"/>
        <line x1="2" y1="2" x2="398" y2="398"/><line x1="398" y1="2" x2="2" y2="398"/>
        <polygon points="200,2 398,200 200,398 2,200"/>
      </g>`;

    this.CENTERS.forEach(([cx, cy], h) => {
      const sign = ((res.lagna.signIndex + h) % 12) + 1;
      svg += `<text x="${cx}" y="${cy - 14}" text-anchor="middle" font-size="13" fill="#999">${sign}</text>`;
      const rows = [];
      for (let i = 0; i < byHouse[h].length; i += 3) rows.push(byHouse[h].slice(i, i + 3).join(" "));
      rows.forEach((r, i) => {
        svg += `<text x="${cx}" y="${cy + 6 + i * 16}" text-anchor="middle" font-size="14" font-weight="600" fill="#2b2118">${r}</text>`;
      });
    });

    return svg + "</svg>";
  },
};