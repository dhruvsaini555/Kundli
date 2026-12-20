const Sky = (() => {
  // Normalized constellation geometry (stars: [x, y, mag 0.4..1.0], edges: [[i, j], ...])
  const CONSTELLATIONS = [
    {
      name: "Aries", symbol: "♈", element: "fire",
      stars: [[-0.55, 0.08, 0.65], [-0.15, -0.05, 0.85], [0.22, -0.1, 1.0], [0.46, 0.04, 0.55]],
      edges: [[0, 1], [1, 2], [2, 3]],
    },
    {
      name: "Taurus", symbol: "♉", element: "earth",
      stars: [[-0.55, -0.35, 0.72], [-0.12, -0.06, 0.68], [0.05, 0.02, 1.0], [-0.04, 0.16, 0.62], [0.16, 0.2, 0.58], [0.48, -0.28, 0.75], [0.55, 0.12, 0.55], [-0.46, 0.26, 0.6]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [4, 6], [3, 7]],
    },
    {
      name: "Gemini", symbol: "♊", element: "air",
      stars: [[-0.36, -0.46, 0.96], [0.18, -0.48, 1.0], [-0.28, -0.1, 0.7], [0.12, -0.12, 0.72], [-0.34, 0.28, 0.76], [0.02, 0.26, 0.72], [-0.46, 0.46, 0.65], [0.26, 0.42, 0.68]],
      edges: [[0, 1], [0, 2], [2, 4], [4, 6], [1, 3], [3, 5], [5, 7], [2, 3], [4, 5]],
    },
    {
      name: "Cancer", symbol: "♋", element: "water",
      stars: [[-0.08, -0.44, 0.66], [0.0, -0.05, 0.78], [0.34, 0.18, 0.68], [-0.34, 0.34, 0.74], [0.12, 0.42, 0.62]],
      edges: [[0, 1], [1, 2], [1, 3], [1, 4]],
    },
    {
      name: "Leo", symbol: "♌", element: "fire",
      stars: [[-0.46, 0.28, 1.0], [-0.42, -0.02, 0.72], [-0.28, -0.28, 0.78], [-0.08, -0.36, 0.66], [0.02, -0.16, 0.64], [0.1, 0.08, 0.8], [0.42, 0.2, 0.92], [0.16, 0.3, 0.7]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1], [0, 7], [7, 6], [6, 5], [5, 4]],
    },
    {
      name: "Virgo", symbol: "♍", element: "earth",
      stars: [[-0.5, -0.22, 0.68], [-0.24, -0.08, 0.76], [-0.02, -0.2, 0.74], [0.22, -0.02, 0.78], [0.06, 0.24, 1.0], [0.42, 0.16, 0.64], [0.48, -0.28, 0.7], [-0.28, 0.28, 0.64]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [1, 7], [7, 4]],
    },
    {
      name: "Libra", symbol: "♎", element: "air",
      stars: [[0.0, -0.38, 0.82], [-0.36, -0.04, 0.9], [0.36, -0.02, 0.86], [-0.22, 0.36, 0.64], [0.24, 0.34, 0.68]],
      edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]],
    },
    {
      name: "Scorpio", symbol: "♏", element: "water",
      stars: [[-0.52, -0.36, 0.76], [-0.38, -0.18, 0.78], [-0.46, 0.04, 0.72], [-0.18, -0.16, 1.0], [0.04, -0.08, 0.68], [0.16, 0.18, 0.72], [0.28, 0.38, 0.7], [0.48, 0.34, 0.8], [0.54, 0.16, 0.86]],
      edges: [[0, 1], [2, 1], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
    },
    {
      name: "Sagittarius", symbol: "♐", element: "fire",
      stars: [[-0.36, -0.12, 0.72], [-0.12, -0.32, 0.8], [0.14, -0.18, 0.76], [0.16, 0.14, 0.88], [-0.16, 0.22, 0.82], [-0.42, 0.18, 0.68], [0.38, -0.36, 0.66], [0.44, 0.06, 0.62], [0.2, 0.42, 0.74]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [4, 5], [1, 6], [2, 6], [2, 7], [3, 8]],
    },
    {
      name: "Capricorn", symbol: "♑", element: "earth",
      stars: [[-0.48, -0.18, 0.78], [-0.1, -0.1, 0.64], [0.26, -0.16, 0.68], [0.48, -0.26, 0.86], [0.28, 0.16, 0.7], [-0.08, 0.34, 0.78], [-0.34, 0.12, 0.65]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]],
    },
    {
      name: "Aquarius", symbol: "♒", element: "air",
      stars: [[-0.48, -0.2, 0.74], [-0.22, -0.32, 0.84], [0.06, -0.14, 0.8], [0.24, -0.26, 0.66], [-0.18, 0.08, 0.72], [0.14, 0.22, 0.7], [0.44, 0.14, 0.68], [-0.44, 0.32, 0.64]],
      edges: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [2, 5], [5, 6], [4, 7]],
    },
    {
      name: "Pisces", symbol: "♓", element: "water",
      stars: [[-0.5, -0.28, 0.72], [-0.38, -0.38, 0.66], [-0.34, -0.18, 0.64], [-0.16, 0.0, 0.62], [0.08, 0.26, 0.8], [0.28, 0.04, 0.68], [0.42, -0.2, 0.74], [0.54, -0.28, 0.66], [0.44, -0.06, 0.6]],
      edges: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 6]],
    },
  ];

  // Refined deep observatory palettes keyed by element
  const ELEMENT_PALETTE = {
    fire:  { bg1: [16, 11, 14], bg2: [38, 19, 18], glow: [204, 112, 58], line: [232, 178, 114] },
    earth: { bg1: [10, 15, 14], bg2: [22, 34, 29], glow: [122, 162, 118], line: [216, 188, 122] },
    air:   { bg1: [8, 13, 24],  bg2: [20, 32, 56], glow: [104, 148, 206], line: [198, 218, 244] },
    water: { bg1: [7, 14, 22],  bg2: [14, 38, 48], glow: [74, 154, 168],  line: [162, 220, 224] },
    all:   { bg1: [7, 10, 19],  bg2: [17, 23, 42], glow: [140, 132, 182], line: [216, 184, 122] },
  };

  // Sign-specific minor hue shift so each of the 12 signs feels subtly distinct
  const SIGN_TINTS = [
    [214, 108, 62],  // Aries
    [136, 164, 110], // Taurus
    [126, 172, 222], // Gemini
    [98, 178, 188],  // Cancer
    [224, 154, 68],  // Leo
    [156, 172, 116], // Virgo
    [146, 158, 214], // Libra
    [124, 88, 144],  // Scorpio
    [206, 122, 74],  // Sagittarius
    [118, 144, 132], // Capricorn
    [88, 156, 206],  // Aquarius
    [82, 150, 178],  // Pisces
  ];

  // Organic layout anchors for the 12 floating constellations on landing page (normalized 0..1)
  const ALL_ANCHORS = [
    [0.09, 0.24], [0.25, 0.16], [0.40, 0.12], [0.64, 0.13],
    [0.88, 0.24], [0.10, 0.50], [0.90, 0.52], [0.12, 0.78],
    [0.32, 0.88], [0.55, 0.89], [0.76, 0.84], [0.90, 0.77],
  ];

  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let reducedMotion = false;

  // Target & interpolated visual state
  let mode = "all"; // "all" | "single"
  let targetSign = 0;
  let singleBlend = 0; // 0 = all 12 floating, 1 = single focused constellation
  let signOpacity = new Float32Array(12);
  let targetPlanets = [];
  let focusXNorm = 0.68; // right side during house chapters so card on left breathes
  let curFocusX = 0.68;
  let focusYNorm = 0.5;
  let curFocusY = 0.5;

  let curBg1 = [...ELEMENT_PALETTE.all.bg1];
  let curBg2 = [...ELEMENT_PALETTE.all.bg2];
  let curGlow = [...ELEMENT_PALETTE.all.glow];
  let curLine = [...ELEMENT_PALETTE.all.line];

  let pointerX = 0;
  let pointerY = 0;
  let smoothPX = 0;
  let smoothPY = 0;

  // Background twinkling starfield
  const STARS = Array.from({ length: 190 }, (_, i) => {
    const seed = (i + 1) * 9301 + 49297;
    const r = n => Math.abs(Math.sin(seed * n) * 43758.5453) % 1;
    return {
      x: r(1.13),
      y: r(2.71),
      size: 0.5 + r(3.91) * 1.65,
      twinkleSpeed: 0.6 + r(5.17) * 1.8,
      twinkleOffset: r(7.33) * Math.PI * 2,
      depth: 0.25 + r(9.11) * 0.9,
      warm: r(11.3) > 0.72,
    };
  });

  // Subtle floating dust motes
  const DUST = Array.from({ length: 34 }, (_, i) => {
    const r = n => Math.abs(Math.sin((i + 7) * 1234.56 * n)) % 1;
    return {
      x: r(1.3),
      y: r(2.1),
      vx: (r(3.7) - 0.5) * 0.008,
      vy: (r(4.9) - 0.5) * 0.006,
      size: 0.8 + r(6.1) * 1.8,
      alpha: 0.08 + r(7.5) * 0.16,
    };
  });

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpVec3(cur, tgt, t) {
    cur[0] = lerp(cur[0], tgt[0], t);
    cur[1] = lerp(cur[1], tgt[1], t);
    cur[2] = lerp(cur[2], tgt[2], t);
  }

  function rgba(vec, a) {
    return `rgba(${Math.round(vec[0])}, ${Math.round(vec[1])}, ${Math.round(vec[2])}, ${a})`;
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawAstrolabe(cx, cy, radius, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);

    // Outer subtle concentric circles
    ctx.strokeStyle = rgba(curLine, alpha * 0.16);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = rgba(curLine, alpha * 0.11);
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = rgba(curLine, alpha * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
    ctx.stroke();

    // 12 zodiac degree tick marks slowly rotating
    const rot = elapsed * 0.018;
    ctx.strokeStyle = rgba(curLine, alpha * 0.22);
    for (let i = 0; i < 36; i++) {
      const ang = rot + (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const r0 = radius * (major ? 0.94 : 0.975);
      const r1 = radius * (major ? 1.05 : 1.015);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.stroke();
    }

    // Subtle orbiting planet badges for planets occupying the active house
    if (targetPlanets.length > 0) {
      targetPlanets.forEach((p, idx) => {
        const ang = elapsed * (0.14 + idx * 0.03) + (idx / targetPlanets.length) * Math.PI * 2 - 0.8;
        const pr = radius * (0.82 + (idx % 2) * 0.16);
        const px = Math.cos(ang) * pr;
        const py = Math.sin(ang) * pr;

        const glow = ctx.createRadialGradient(px, py, 0, px, py, 16);
        glow.addColorStop(0, rgba(curLine, alpha * 0.48));
        glow.addColorStop(1, rgba(curLine, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgba(curLine, alpha * 0.92);
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `600 10px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = rgba([246, 238, 224], alpha * 0.78);
        ctx.textAlign = "center";
        ctx.fillText(p, px, py - 9);
      });
    }

    ctx.restore();
  }

  function drawConstellation(c, idx, cx, cy, scale, alpha, showLabel, isHero) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);

    const driftRot = Math.sin(elapsed * 0.18 + idx * 1.1) * (isHero ? 0.035 : 0.06);
    ctx.rotate(driftRot);

    const starPts = c.stars.map(([sx, sy, mag]) => [sx * scale, sy * scale, mag]);

    // Connecting lines
    ctx.strokeStyle = rgba(curLine, alpha * (isHero ? 0.56 : 0.34));
    ctx.lineWidth = isHero ? 1.35 : 0.9;
    ctx.beginPath();
    c.edges.forEach(([a, b]) => {
      const pa = starPts[a];
      const pb = starPts[b];
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
    });
    ctx.stroke();

    // Stars with soft halo glow
    starPts.forEach(([px, py, mag], sIdx) => {
      const pulse = 0.86 + Math.sin(elapsed * (1.2 + sIdx * 0.25) + idx + sIdx) * 0.14;
      const r = (isHero ? 2.2 + mag * 2.8 : 1.1 + mag * 1.7) * pulse;

      if (isHero || mag > 0.78) {
        const haloR = r * (isHero ? 6.2 : 4.2);
        const halo = ctx.createRadialGradient(px, py, 0, px, py, haloR);
        halo.addColorStop(0, rgba(curLine, alpha * (isHero ? 0.42 : 0.25)));
        halo.addColorStop(0.35, rgba(curGlow, alpha * (isHero ? 0.16 : 0.08)));
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4-point subtle sparkle on primary hero stars
      if (isHero && mag >= 0.85) {
        ctx.strokeStyle = rgba([255, 248, 232], alpha * 0.55);
        ctx.lineWidth = 0.8;
        const sp = r * 3.4;
        ctx.beginPath();
        ctx.moveTo(px - sp, py);
        ctx.lineTo(px + sp, py);
        ctx.moveTo(px, py - sp);
        ctx.lineTo(px, py + sp);
        ctx.stroke();
      }

      ctx.fillStyle = rgba([255, 249, 236], alpha * Math.min(1, 0.72 + mag * 0.28));
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle constellation name label
    if (showLabel) {
      ctx.rotate(-driftRot);
      ctx.textAlign = "center";
      if (isHero) {
        ctx.font = `400 11px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = rgba(curLine, alpha * 0.65);
        ctx.fillText(`${c.symbol}  ${c.name.toUpperCase()}`, 0, scale * 0.64);
      } else {
        ctx.font = `500 10px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = rgba([226, 214, 192], alpha * 0.58);
        ctx.fillText(`${c.symbol} ${c.name}`, 0, scale * 0.66);
      }
    }

    ctx.restore();
  }

  function renderFrame(ts) {
    if (!lastTime) lastTime = ts;
    const rawDt = (ts - lastTime) / 1000;
    const dt = Math.min(rawDt, 0.05);
    lastTime = ts;
    if (!reducedMotion) elapsed += dt;

    const k = reducedMotion ? 1 : Math.min(1, dt * 3.0);

    // Pick target palette
    let pal = ELEMENT_PALETTE.all;
    let glowTarget = ELEMENT_PALETTE.all.glow;
    if (mode === "single") {
      const c = CONSTELLATIONS[targetSign] || CONSTELLATIONS[0];
      pal = ELEMENT_PALETTE[c.element];
      const tint = SIGN_TINTS[targetSign] || pal.glow;
      glowTarget = [
        lerp(pal.glow[0], tint[0], 0.55),
        lerp(pal.glow[1], tint[1], 0.55),
        lerp(pal.glow[2], tint[2], 0.55),
      ];
    }

    lerpVec3(curBg1, pal.bg1, k * 0.75);
    lerpVec3(curBg2, pal.bg2, k * 0.75);
    lerpVec3(curGlow, glowTarget, k * 0.85);
    lerpVec3(curLine, pal.line, k * 0.85);

    singleBlend = lerp(singleBlend, mode === "single" ? 1 : 0, k * 0.9);
    curFocusX = lerp(curFocusX, width < 900 ? 0.5 : focusXNorm, k * 0.85);
    curFocusY = lerp(curFocusY, width < 900 ? 0.34 : focusYNorm, k * 0.85);
    smoothPX = lerp(smoothPX, pointerX, k * 1.4);
    smoothPY = lerp(smoothPY, pointerY, k * 1.4);

    for (let i = 0; i < 12; i++) {
      const tgt = mode === "single" ? (i === targetSign ? 1 : 0) : 0;
      signOpacity[i] = lerp(signOpacity[i], tgt, k * 0.95);
    }

    // 1. Deep observatory radial background gradient
    const bgGrad = ctx.createRadialGradient(
      width * lerp(0.5, curFocusX, singleBlend),
      height * lerp(0.35, curFocusY, singleBlend),
      0,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.92
    );
    bgGrad.addColorStop(0, rgba(curBg2, 1));
    bgGrad.addColorStop(1, rgba(curBg1, 1));
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Soft elemental nebula bloom
    const glowX = width * lerp(0.5 + smoothPX * 0.02, curFocusX + smoothPX * 0.015, singleBlend);
    const glowY = height * lerp(0.42 + smoothPY * 0.02, curFocusY + smoothPY * 0.015, singleBlend);
    const glowR = Math.max(width, height) * lerp(0.52, 0.44, singleBlend);
    const neb = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowR);
    neb.addColorStop(0, rgba(curGlow, lerp(0.14, 0.24, singleBlend)));
    neb.addColorStop(0.5, rgba(curGlow, lerp(0.05, 0.08, singleBlend)));
    neb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, width, height);

    // Secondary soft counter-glow on landing
    if (singleBlend < 0.95) {
      const opp = ctx.createRadialGradient(width * 0.16, height * 0.72, 0, width * 0.16, height * 0.72, width * 0.36);
      opp.addColorStop(0, `rgba(216, 179, 106, ${0.07 * (1 - singleBlend)})`);
      opp.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = opp;
      ctx.fillRect(0, 0, width, height);
    }

    // 3. Twinkling background stars with subtle parallax
    STARS.forEach(s => {
      const px = ((s.x * width + smoothPX * -18 * s.depth) + width * 2) % width;
      const py = ((s.y * height + smoothPY * -14 * s.depth) + height * 2) % height;
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * s.twinkleSpeed + s.twinkleOffset));
      const a = 0.22 + tw * 0.58;
      ctx.fillStyle = s.warm
        ? `rgba(245, 224, 182, ${a})`
        : `rgba(220, 232, 250, ${a})`;
      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Gentle floating dust motes
    DUST.forEach(d => {
      if (!reducedMotion) {
        d.x = (d.x + d.vx * dt + 1) % 1;
        d.y = (d.y + d.vy * dt + 1) % 1;
      }
      ctx.fillStyle = rgba(curLine, d.alpha);
      ctx.beginPath();
      ctx.arc(d.x * width, d.y * height, d.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Mode A: All 12 constellations gently floating across the landing page
    const allAlpha = 1 - singleBlend;
    if (allAlpha > 0.01) {
      const compact = width < 760;
      const baseScale = compact
        ? Math.min(width, height) * 0.14
        : Math.min(width, height) * 0.125;

      // Subtle connecting zodiac ecliptic ellipse behind the 12 constellations
      ctx.save();
      ctx.strokeStyle = `rgba(216, 179, 106, ${0.075 * allAlpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 9]);
      ctx.beginPath();
      ctx.ellipse(width * 0.5, height * 0.5, width * 0.43, height * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      CONSTELLATIONS.forEach((c, idx) => {
        const [ax, ay] = ALL_ANCHORS[idx];
        const fx = Math.sin(elapsed * (0.24 + (idx % 4) * 0.06) + idx * 1.37) * 18;
        const fy = Math.cos(elapsed * (0.2 + (idx % 3) * 0.07) + idx * 0.91) * 14;
        const parX = smoothPX * (10 + (idx % 3) * 7);
        const parY = smoothPY * (8 + (idx % 2) * 6);
        const localPulse = 0.62 + 0.3 * (0.5 + 0.5 * Math.sin(elapsed * 0.55 + idx * 0.8));

        drawConstellation(
          c,
          idx,
          ax * width + fx + parX,
          ay * height + fy + parY,
          baseScale,
          allAlpha * (compact ? localPulse * 0.62 : localPulse),
          !compact || idx % 2 === 0,
          false
        );
      });
    }

    // 6. Mode B: Single focused house/sign constellation with precision astrolabe
    if (singleBlend > 0.01) {
      const heroX = width * curFocusX + smoothPX * 16;
      const heroY = height * curFocusY + smoothPY * 12;
      const heroScale = width < 900
        ? Math.min(width * 0.72, 290)
        : Math.min(width * 0.4, height * 0.56, 410);

      drawAstrolabe(heroX, heroY, heroScale * 0.64, singleBlend);

      CONSTELLATIONS.forEach((c, idx) => {
        const a = signOpacity[idx] * singleBlend;
        if (a > 0.01) {
          drawConstellation(c, idx, heroX, heroY, heroScale, a, true, true);
        }
      });
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  function init(el) {
    canvas = el;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", e => {
      pointerX = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointerY = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    }, { passive: true });

    if (rafId) cancelAnimationFrame(rafId);
    lastTime = 0;
    rafId = requestAnimationFrame(renderFrame);
  }

  function setMode(nextMode) {
    mode = nextMode === "single" ? "single" : "all";
  }

  function setSign(signIndex, planets = [], opts = {}) {
    mode = "single";
    targetSign = ((signIndex % 12) + 12) % 12;
    targetPlanets = Array.isArray(planets) ? planets.slice(0, 6) : [];
    if (typeof opts.focusX === "number") focusXNorm = opts.focusX;
    if (typeof opts.focusY === "number") focusYNorm = opts.focusY;
  }

  return { init, setMode, setSign, CONSTELLATIONS };
})();
