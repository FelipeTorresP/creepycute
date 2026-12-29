/**
 * Creepycute Games — 16-Bit Pixel-Art Canvas Engine
 * Pure integer pixel rendering. Zero external image dependencies.
 * 1. Hero Courtyard Diorama (320x180) — perched Creepycute Owl, cottage, moon
 * 2. Model Economics Simulator Canvas (160x100) — Legacy vs. Creepycute
 * 3. Dual-World Art Direction Canvas (160x100) — Liturgies vs. El Despertar
 * 4. Crisp Pixel Mini-Sprites ([data-pixel-sprite])
 */

(function initPixelEngine() {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const MOODS = {
    twilight: {
      sky: ["#08050D", "#0E0A16", "#140F22", "#1B132D", "#241838", "#2E1C42"],
      hillFar: "#1A1229",
      hillFarRim: "#2D1E45",
      hillNear: "#130D1F",
      hillNearRim: "#3C254E",
      cloud: "#311F42",
      cloudRim: "#553463",
      wall: "#261B36",
      wallShade: "#1A1226",
      roof: "#342246",
      roofLit: "#4E3466",
      roofRim: "#F7A8C8",
      trim: "#443059",
      accent: "#F7A8C8",
      accentSoft: "#FFCDE2",
      accentDark: "#C7638C",
      cream: "#FFE2A8",
      creamBright: "#FFF8E6",
      mint: "#8CF2CE",
      porcelain: "#FFF7F0",
      porcelainShade: "#DFC5D6",
      dark: "#0E0A16",
      eye: "#160F22",
      outline: "#100B18"
    },
    bloodmoon: {
      sky: ["#0B0409", "#130710", "#1E0B18", "#2A1021", "#381529", "#461A31"],
      hillFar: "#200D19",
      hillFarRim: "#3E192E",
      hillNear: "#160812",
      hillNearRim: "#522139",
      cloud: "#3E182B",
      cloudRim: "#6E2944",
      wall: "#2B1422",
      wallShade: "#1C0C16",
      roof: "#3B192B",
      roofLit: "#5B263F",
      roofRim: "#FF84B0",
      trim: "#52243B",
      accent: "#FF84B0",
      accentSoft: "#FFC1D6",
      accentDark: "#C9446B",
      cream: "#FFD08A",
      creamBright: "#FFF3D9",
      mint: "#F9B8D0",
      porcelain: "#FFF2F0",
      porcelainShade: "#DFB8C2",
      dark: "#12060F",
      eye: "#1C0A16",
      outline: "#12060E"
    },
    ghosthour: {
      sky: ["#04090D", "#070F16", "#0B1620", "#10202E", "#162A3C", "#1E3348"],
      hillFar: "#0D1A26",
      hillFarRim: "#1D354A",
      hillNear: "#09131D",
      hillNearRim: "#26465C",
      cloud: "#1A2E42",
      cloudRim: "#2F516E",
      wall: "#152333",
      wallShade: "#0D1722",
      roof: "#1C2F44",
      roofLit: "#2E4A68",
      roofRim: "#8CF2CE",
      trim: "#28435C",
      accent: "#8CF2CE",
      accentSoft: "#C8FCEB",
      accentDark: "#45B591",
      cream: "#D8CCFF",
      creamBright: "#F5F0FF",
      mint: "#F2B8DC",
      porcelain: "#F3FAFF",
      porcelainShade: "#BBD2E4",
      dark: "#070E14",
      eye: "#0C1822",
      outline: "#070E14"
    }
  };

  function getMoodPalette() {
    const m = document.documentElement.getAttribute("data-mood") || "twilight";
    return MOODS[m] || MOODS.twilight;
  }

  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function pxDisc(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    const r2 = r * r;
    for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) {
      for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
        if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= r2) {
          ctx.fillRect(i, j, 1, 1);
        }
      }
    }
  }

  function drawDitherSky(ctx, w, h, bands) {
    for (let y = 0; y < h; y++) {
      const t = (y / h) * (bands.length - 1);
      const base = Math.floor(t);
      const frac = t - base;
      const next = Math.min(base + 1, bands.length - 1);
      ctx.fillStyle = bands[base];
      ctx.fillRect(0, y, w, 1);
      if (frac > 0.25 && next !== base) {
        ctx.fillStyle = bands[next];
        const step = frac > 0.65 ? 2 : 4;
        const offset = y % 2 === 0 ? 0 : Math.floor(step / 2);
        for (let x = offset; x < w; x += step) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  function triggerSfx(name) {
    if (window.CreepyCuteApp && typeof window.CreepyCuteApp.playSfx === "function") {
      window.CreepyCuteApp.playSfx(name);
    }
  }

  function markCuriosity(id) {
    if (window.CreepyCuteApp && typeof window.CreepyCuteApp.unlockCuriosity === "function") {
      window.CreepyCuteApp.unlockCuriosity(id);
    }
  }

  /* ------------------------------------------------------------------------
     1. LIVING HERO COURTYARD DIORAMA (320 x 180)
     ------------------------------------------------------------------------ */
  const dioramaCanvas = document.getElementById("hero-diorama");
  const dioramaBubble = document.getElementById("diorama-bubble");
  const OWL_FACTS = [
    "Hoot! Two founders, human taste, AI-accelerated craft!",
    "Colombian duo building global worlds from Spain.",
    "Native UE5 C++ & Unity under one cozy roof!",
    "Raising Pre-Seed to take our studio full-time!",
    "Scroll down to compare our two contrasting worlds!"
  ];
  let owlFactIndex = 0;

  if (dioramaCanvas) {
    const ctx = dioramaCanvas.getContext("2d");
    const W = 320;
    const H = 180;
    dioramaCanvas.width = W;
    dioramaCanvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let pointerX = W * 0.62;
    let pointerY = H * 0.5;
    let parallaxX = 0;
    let parallaxY = 0;
    let extraCandleBoost = false;
    let owlBlinkTimer = 0;
    let owlFlapTimer = 0;
    let bubbleTimer = null;
    let tick = 0;

    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 73 + 17) % W,
      y: 6 + ((i * 37 + 11) % 86),
      phase: i * 0.7,
      big: i % 6 === 0,
      warm: i % 3 === 0
    }));

    const fireflies = Array.from({ length: 16 }, (_, i) => ({
      x: 18 + ((i * 21) % (W - 36)),
      y: 86 + ((i * 19) % 72),
      phase: i * 1.1,
      speed: 0.02 + (i % 4) * 0.008,
      mint: i % 3 === 0
    }));

    const puffs = Array.from({ length: 6 }, (_, i) => ({
      x: 205,
      y: 72 - i * 8,
      life: i / 6
    }));

    const shootingStars = [];
    const sparks = [];

    const HOTSPOTS = {
      moon: { x: 266, y: 34, r: 24 },
      owl: { x: 174, y: 128, r: 22 },
      cottage: { x: 226, y: 108, r: 34 }
    };

    function spawnSparks(x, y, colors, count) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 0.7 + Math.random() * 1.6;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 0.6,
          life: 1,
          decay: 0.025 + Math.random() * 0.02,
          color: colors[i % colors.length],
          size: Math.random() > 0.5 ? 2 : 1
        });
      }
    }

    function showBubble(text, lx, ly) {
      if (!dioramaBubble) return;
      dioramaBubble.textContent = text;
      dioramaBubble.style.left = `${Math.max(12, Math.min(72, (lx / W) * 100))}%`;
      dioramaBubble.style.top = `${Math.max(8, Math.min(62, (ly / H) * 100))}%`;
      dioramaBubble.classList.add("is-visible");
      window.clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(() => {
        dioramaBubble.classList.remove("is-visible");
      }, 3100);
    }

    function getLogicalCoords(event) {
      const rect = dioramaCanvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * W,
        y: ((event.clientY - rect.top) / rect.height) * H
      };
    }

    function triggerOwl() {
      const p = getMoodPalette();
      owlBlinkTimer = 24;
      owlFlapTimer = 28;
      const fact = OWL_FACTS[owlFactIndex % OWL_FACTS.length];
      owlFactIndex += 1;
      spawnSparks(HOTSPOTS.owl.x, HOTSPOTS.owl.y - 6, [p.accent, p.cream, p.mint], 14);
      showBubble(fact, HOTSPOTS.owl.x - 14, HOTSPOTS.owl.y - 36);
      triggerSfx("purr");
      markCuriosity("hero-owl");
    }

    function triggerMoon() {
      const p = getMoodPalette();
      shootingStars.push({
        x: HOTSPOTS.moon.x - 8,
        y: HOTSPOTS.moon.y - 6,
        vx: -3.2 - Math.random() * 1.4,
        vy: 1.0 + Math.random() * 0.6,
        life: 1
      });
      spawnSparks(HOTSPOTS.moon.x, HOTSPOTS.moon.y, [p.creamBright, p.cream, p.accent], 12);
      showBubble("Make a wish for original IP!", HOTSPOTS.moon.x - 42, HOTSPOTS.moon.y + 18);
      triggerSfx("chime");
      markCuriosity("hero-owl");
    }

    function triggerCottage() {
      const p = getMoodPalette();
      extraCandleBoost = !extraCandleBoost;
      spawnSparks(HOTSPOTS.cottage.x + 14, HOTSPOTS.cottage.y + 4, [p.creamBright, p.cream, p.accent], 16);
      showBubble(
        extraCandleBoost ? "Extra cozy candlelight ON!" : "Soft twilight candlelight mode.",
        HOTSPOTS.cottage.x - 30,
        HOTSPOTS.cottage.y - 44
      );
      triggerSfx("lamp");
      markCuriosity("hero-owl");
    }

    window.CreepyCuteDiorama = { triggerOwl, triggerCottage, triggerMoon };

    dioramaCanvas.addEventListener("pointermove", (e) => {
      const pt = getLogicalCoords(e);
      pointerX = pt.x;
      pointerY = pt.y;
      parallaxX = (pt.x / W - 0.5) * 6;
      parallaxY = (pt.y / H - 0.5) * 3;
      const over = Object.values(HOTSPOTS).some((h) => Math.hypot(pt.x - h.x, pt.y - h.y) <= h.r);
      dioramaCanvas.style.cursor = over ? "pointer" : "crosshair";
    });

    dioramaCanvas.addEventListener("click", (e) => {
      const pt = getLogicalCoords(e);
      const p = getMoodPalette();
      if (Math.hypot(pt.x - HOTSPOTS.owl.x, pt.y - HOTSPOTS.owl.y) <= HOTSPOTS.owl.r) {
        triggerOwl();
        return;
      }
      if (Math.hypot(pt.x - HOTSPOTS.moon.x, pt.y - HOTSPOTS.moon.y) <= HOTSPOTS.moon.r) {
        triggerMoon();
        return;
      }
      if (Math.hypot(pt.x - HOTSPOTS.cottage.x, pt.y - HOTSPOTS.cottage.y) <= HOTSPOTS.cottage.r) {
        triggerCottage();
        return;
      }
      spawnSparks(pt.x, pt.y, [p.accent, p.cream, p.mint], 10);
      triggerSfx("spark");
    });

    function drawPixelCottage(p, bx, by, flicker) {
      if (extraCandleBoost) {
        ctx.globalAlpha = 0.16 + flicker * 0.04;
        pxDisc(ctx, bx + 26, by + 38, 42, p.cream);
        ctx.globalAlpha = 1;
      }
      pxRect(ctx, bx + 6, by + 8, 8, 22, p.wall);
      pxRect(ctx, bx + 4, by + 6, 12, 3, p.trim);
      pxRect(ctx, bx + 11, by + 8, 3, 22, p.wallShade);
      pxRect(ctx, bx + 27, by - 2, 2, 5, p.roofLit);
      pxRect(ctx, bx + 29, by - 4, 2, 3, p.cream);
      for (let r = 0; r < 28; r++) {
        const rw = 4 + r * 2;
        const rx = bx + 27 - Math.floor(rw / 2);
        const ry = by + r + 3;
        pxRect(ctx, rx, ry, rw, 1, r < 6 || r % 5 === 0 ? p.roofLit : p.roof);
        pxRect(ctx, rx, ry, 2, 1, p.trim);
        pxRect(ctx, rx + rw - 1, ry, 1, 1, p.roofRim);
      }
      pxRect(ctx, bx + 5, by + 31, 44, 34, p.wall);
      pxRect(ctx, bx + 43, by + 31, 6, 34, p.wallShade);
      pxRect(ctx, bx + 5, by + 44, 44, 2, p.wallShade);
      pxRect(ctx, bx + 11, by + 31, 2, 34, p.wallShade);
      pxRect(ctx, bx + 39, by + 31, 2, 34, p.wallShade);
      pxRect(ctx, bx + 3, by + 61, 48, 4, p.trim);

      const winCol = extraCandleBoost || flicker > 0.5 ? p.creamBright : p.cream;
      pxRect(ctx, bx + 22, by + 17, 10, 10, p.outline);
      pxRect(ctx, bx + 23, by + 18, 8, 8, winCol);
      pxRect(ctx, bx + 26, by + 18, 2, 8, p.outline);
      pxRect(ctx, bx + 23, by + 22, 8, 1, p.outline);

      pxRect(ctx, bx + 13, by + 36, 7, 7, p.outline);
      pxRect(ctx, bx + 14, by + 37, 5, 5, winCol);
      pxRect(ctx, bx + 16, by + 37, 1, 5, p.outline);

      pxRect(ctx, bx + 21, by + 45, 14, 20, p.trim);
      pxRect(ctx, bx + 22, by + 44, 12, 21, p.outline);
      pxRect(ctx, bx + 24, by + 46, 8, 19, p.cream);
      pxRect(ctx, bx + 25, by + 47, 6, 18, winCol);
      pxRect(ctx, bx + 19, by + 64, 18, 2, p.hillFarRim);

      const sway = Math.round(Math.sin(tick * 0.04));
      pxRect(ctx, bx + 42, by + 32, 1, 7, p.trim);
      const lx = bx + 40 + sway;
      const ly = by + 39;
      ctx.globalAlpha = extraCandleBoost ? 0.34 : 0.18 + flicker * 0.08;
      pxDisc(ctx, lx + 2, ly + 2, extraCandleBoost ? 12 : 8, p.cream);
      ctx.globalAlpha = 1;
      pxRect(ctx, lx - 1, ly - 1, 7, 1, p.trim);
      pxRect(ctx, lx, ly, 5, 5, p.cream);
      pxRect(ctx, lx + 1, ly + 1, 3, 3, p.creamBright);
      pxRect(ctx, lx, ly + 5, 5, 1, p.trim);
    }

    function drawStudioOwl(p, sx, sy) {
      const bob = Math.round(Math.sin(tick * 0.06) * 0.8);
      const flap = owlFlapTimer > 0 ? Math.round(-Math.abs(Math.sin(owlFlapTimer * 0.5)) * 4) : 0;
      const wingsOut = owlFlapTimer > 0 && Math.floor(owlFlapTimer / 3) % 2 === 0;
      const x = Math.round(sx);
      const y = Math.round(sy + bob + flap);
      const blinking = owlBlinkTimer > 0 || tick % 165 > 158;

      const lavender = "#A882DC";
      const lavenderShade = "#6E4B9E";
      const orchid = "#E5A8F7";
      const bone = "#F2EBDF";
      const boneShade = "#C9BEA9";
      const ink = "#140F1C";

      // Pedestal with mint trim
      pxRect(ctx, sx - 2, sy + 15, 18, 6, p.trim);
      pxRect(ctx, sx - 3, sy + 14, 20, 2, lavenderShade);
      pxRect(ctx, sx, sy + 14, 14, 1, p.mint);

      // Tiny spark beside head
      pxRect(ctx, x + 14, y - 5, 2, 1, orchid);
      pxRect(ctx, x + 15, y - 4, 1, 2, p.cream);

      // Lavender plush ear tufts
      pxRect(ctx, x + 1, y - 2, 3, 4, lavender);
      pxRect(ctx, x + 2, y - 1, 1, 1, orchid);
      pxRect(ctx, x + 10, y - 2, 3, 4, lavender);
      pxRect(ctx, x + 11, y - 1, 1, 1, orchid);

      // Outer lavender plush silhouette
      pxRect(ctx, x + 1, y + 1, 12, 12, lavender);
      pxRect(ctx, x, y + 3, 14, 9, lavender);
      pxRect(ctx, x + 1, y + 11, 12, 2, lavenderShade);

      // Plush wings
      if (wingsOut) {
        pxRect(ctx, x - 4, y + 4, 4, 5, lavenderShade);
        pxRect(ctx, x - 5, y + 3, 2, 3, orchid);
        pxRect(ctx, x + 14, y + 4, 4, 5, lavenderShade);
        pxRect(ctx, x + 17, y + 3, 2, 3, orchid);
      } else {
        pxRect(ctx, x - 1, y + 6, 2, 6, lavenderShade);
        pxRect(ctx, x + 13, y + 6, 2, 6, lavenderShade);
        pxRect(ctx, x, y + 11, 1, 1, orchid);
        pxRect(ctx, x + 13, y + 11, 1, 1, orchid);
      }

      // Cracked right bone-ivory skull face half
      pxRect(ctx, x + 7, y + 2, 5, 6, bone);
      pxRect(ctx, x + 8, y + 1, 3, 1, boneShade);
      pxRect(ctx, x + 7, y + 7, 5, 1, ink);

      // Open dark chest cutout with exposed bone-white ribcage
      pxRect(ctx, x + 3, y + 9, 8, 4, ink);
      pxRect(ctx, x + 4, y + 9, 6, 1, bone);
      pxRect(ctx, x + 6, y + 9, 2, 4, boneShade);
      pxRect(ctx, x + 4, y + 11, 6, 1, bone);

      if (blinking) {
        pxRect(ctx, x + 2, y + 5, 3, 1, ink);
        pxRect(ctx, x + 9, y + 5, 3, 1, ink);
      } else {
        // Left stitched dark X-button eye
        pxRect(ctx, x + 2, y + 3, 3, 3, ink);
        pxRect(ctx, x + 2, y + 3, 1, 1, "#CBC0D8");
        pxRect(ctx, x + 4, y + 3, 1, 1, "#CBC0D8");
        pxRect(ctx, x + 3, y + 4, 1, 1, "#FFF7F0");
        pxRect(ctx, x + 2, y + 5, 1, 1, "#CBC0D8");
        pxRect(ctx, x + 4, y + 5, 1, 1, "#CBC0D8");

        // Right hollow skull eye socket with glowing white iris
        pxRect(ctx, x + 9, y + 3, 3, 3, ink);
        pxRect(ctx, x + 10, y + 4, 1, 1, "#FFF7F0");
      }

      // Sharp beak & tiny toothy grin
      pxRect(ctx, x + 6, y + 5, 2, 2, "#463E4F");
      pxRect(ctx, x + 8, y + 7, 1, 1, bone);
      pxRect(ctx, x + 10, y + 7, 1, 1, bone);
      // Tiny lavender feet
      pxRect(ctx, x + 3, y + 13, 3, 1, lavender);
      pxRect(ctx, x + 8, y + 13, 3, 1, lavender);
      pxRect(ctx, x + 6, y - (tick % 60 < 30 ? 8 : 9), 2, 2, tick % 60 < 30 ? p.mint : orchid);
    }

    function drawGardenBunny(p, bx, by) {
      const peek = Math.round(Math.sin(tick * 0.05 + 1.5));
      const x = Math.round(bx);
      const y = Math.round(by + peek);
      pxRect(ctx, x + 1, y - 4, 2, 5, p.porcelain);
      pxRect(ctx, x + 6, y - 3, 3, 4, p.porcelain);
      pxRect(ctx, x + 2, y - 2, 1, 2, p.accent);
      pxRect(ctx, x, y + 1, 9, 7, p.porcelain);
      pxRect(ctx, x + 7, y + 1, 2, 7, p.porcelainShade);
      pxRect(ctx, x + 2, y + 3, 1, 2, p.eye);
      pxRect(ctx, x + 6, y + 3, 1, 2, p.eye);
      pxRect(ctx, x + 1, y + 5, 1, 1, p.accent);
      pxRect(ctx, x + 7, y + 5, 1, 1, p.accent);
    }

    function drawMushroom(p, x, y, capColor, lightColor) {
      pxRect(ctx, x + 2, y + 3, 2, 4, p.porcelainShade);
      pxRect(ctx, x, y + 1, 6, 2, capColor);
      pxRect(ctx, x + 1, y, 4, 1, lightColor);
      pxRect(ctx, x + 2, y + 1, 1, 1, p.creamBright);
    }

    function drawTree(p, x, y, h) {
      pxRect(ctx, x + 3, y, 3, h, p.hillNear);
      pxDisc(ctx, x + 4, y + 4, 9, p.hillFar);
      pxDisc(ctx, x + 1, y + 9, 7, p.hillNear);
      pxDisc(ctx, x + 8, y + 10, 6, p.hillFarRim);
    }

    function renderHero() {
      const p = getMoodPalette();
      tick += 1;
      if (owlBlinkTimer > 0) owlBlinkTimer -= 1;
      if (owlFlapTimer > 0) owlFlapTimer -= 1;

      drawDitherSky(ctx, W, H, p.sky);

      stars.forEach((s) => {
        const twinkle = Math.sin(tick * 0.05 + s.phase);
        if (twinkle < -0.55) return;
        const sx = Math.floor(s.x - parallaxX * 0.2);
        const sy = Math.floor(s.y - parallaxY * 0.2);
        pxRect(ctx, sx, sy, 1, 1, s.warm ? p.cream : p.accentSoft);
        if (s.big && twinkle > 0.25) {
          pxRect(ctx, sx - 1, sy, 1, 1, p.cloudRim);
          pxRect(ctx, sx + 1, sy, 1, 1, p.cloudRim);
          pxRect(ctx, sx, sy - 1, 1, 1, p.cloudRim);
          pxRect(ctx, sx, sy + 1, 1, 1, p.cloudRim);
        }
      });

      const mx = Math.round(HOTSPOTS.moon.x - parallaxX * 0.35);
      const my = Math.round(HOTSPOTS.moon.y - parallaxY * 0.35);
      ctx.globalAlpha = 0.22;
      pxDisc(ctx, mx, my, 20, p.cream);
      ctx.globalAlpha = 0.4;
      pxDisc(ctx, mx, my, 15, p.accent);
      ctx.globalAlpha = 1;
      pxDisc(ctx, mx, my, 12, p.cream);
      for (let j = -14; j <= 14; j++) {
        for (let i = -14; i <= 14; i++) {
          if ((i - 5) * (i - 5) + (j + 3) * (j + 3) <= 100) {
            const yy = my + j;
            if (yy >= 0 && yy < H) {
              ctx.fillStyle = p.sky[Math.min(p.sky.length - 1, Math.floor((yy / H) * (p.sky.length - 1)))];
              ctx.fillRect(mx + i, yy, 1, 1);
            }
          }
        }
      }

      const c1x = ((tick * 0.08 + 140) % (W + 80)) - 40;
      const c2x = ((tick * 0.05 + 250) % (W + 90)) - 45;
      pxRect(ctx, c1x, 54, 40, 5, p.cloud);
      pxRect(ctx, c1x + 8, 51, 24, 3, p.cloudRim);
      pxRect(ctx, c2x, 70, 52, 6, p.cloud);
      pxRect(ctx, c2x + 12, 66, 26, 4, p.cloudRim);

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.025;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = st.life;
        pxRect(ctx, st.x, st.y, 2, 2, p.creamBright);
        pxRect(ctx, st.x + 3, st.y - 1, 2, 1, p.cream);
        pxRect(ctx, st.x + 6, st.y - 2, 3, 1, p.accent);
        ctx.globalAlpha = 1;
      }

      const hOff = parallaxX * 0.45;
      for (let x = 0; x < W; x++) {
        const yFar = Math.floor(116 + Math.sin((x + hOff) * 0.032) * 11 + Math.cos((x + hOff) * 0.015) * 6);
        pxRect(ctx, x, yFar, 1, H - yFar, p.hillFar);
        pxRect(ctx, x, yFar, 1, 2, p.hillFarRim);
      }

      drawTree(p, 152 - parallaxX * 0.5, 96, 36);
      drawTree(p, 294 - parallaxX * 0.5, 94, 42);

      const cBaseX = 198 - parallaxX * 0.7;
      const cBaseY = 74 - parallaxY * 0.4;
      puffs.forEach((pf) => {
        pf.life = (pf.life + 0.008) % 1;
        ctx.globalAlpha = (1 - pf.life) * 0.55;
        pxRect(
          ctx,
          cBaseX + 6 - Math.sin(pf.life * 6) * 4 - pf.life * 10,
          cBaseY - pf.life * 34,
          2 + Math.floor(pf.life * 4),
          2 + Math.floor(pf.life * 4),
          p.cloudRim
        );
      });
      ctx.globalAlpha = 1;

      drawPixelCottage(p, cBaseX, cBaseY, Math.sin(tick * 0.14) * 0.5 + 0.5);

      const nOff = parallaxX * 0.85;
      for (let x = 0; x < W; x++) {
        const yNear = Math.floor(138 + Math.sin((x + nOff) * 0.04 + 1.1) * 7);
        pxRect(ctx, x, yNear, 1, H - yNear, p.hillNear);
        pxRect(ctx, x, yNear, 1, 2, p.hillNearRim);
      }

      for (let i = 0; i < 6; i++) {
        pxRect(ctx, 218 - i * 8 - parallaxX * 0.85, 144 + i * 5, 10 - (i % 2), 3, p.trim);
      }

      drawMushroom(p, 152 - parallaxX * 0.85, 136, p.accent, p.accentSoft);
      drawMushroom(p, 272 - parallaxX * 0.85, 138, p.mint, p.creamBright);
      drawMushroom(p, 286 - parallaxX * 0.85, 144, p.accent, p.accentSoft);
      drawGardenBunny(p, 260 - parallaxX * 0.85, 133);
      drawStudioOwl(p, 168 - parallaxX * 0.85, 122 - parallaxY * 0.4);

      ctx.globalAlpha = 0.08;
      pxDisc(ctx, pointerX, pointerY, 18, p.cream);
      ctx.globalAlpha = 1;

      fireflies.forEach((f) => {
        const fx = f.x + Math.sin(tick * f.speed + f.phase) * 7;
        const fy = f.y + Math.cos(tick * f.speed * 1.2 + f.phase) * 5;
        const glow = Math.sin(tick * 0.09 + f.phase) * 0.5 + 0.5;
        ctx.globalAlpha = 0.25 + glow * 0.75;
        pxRect(ctx, fx, fy, glow > 0.72 ? 2 : 1, glow > 0.72 ? 2 : 1, f.mint ? p.mint : p.cream);
      });
      ctx.globalAlpha = 1;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.06;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life;
        pxRect(ctx, sp.x, sp.y, sp.size, sp.size, sp.color);
      }
      ctx.globalAlpha = 1;

      if (window.innerWidth > 768) {
        const steps = 18;
        for (let i = 0; i < steps; i++) {
          ctx.globalAlpha = (1 - i / steps) * 0.88;
          pxRect(ctx, Math.floor((i / steps) * 165), 0, Math.ceil(165 / steps) + 1, H, p.dark);
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion) window.requestAnimationFrame(renderHero);
    }

    renderHero();
    document.addEventListener("creepycute:mood", () => {
      if (prefersReducedMotion) renderHero();
    });
  }

  /* ------------------------------------------------------------------------
     2. MODEL ECONOMICS SIMULATOR CANVAS (160 x 100) — Legacy vs. Creepycute
     ------------------------------------------------------------------------ */
  const modelCanvas = document.getElementById("model-canvas");
  if (modelCanvas) {
    const ctx = modelCanvas.getContext("2d");
    const W = 160;
    const H = 100;
    modelCanvas.width = W;
    modelCanvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let mode = "creepycute";
    let mTick = 0;

    function setMode(next) {
      mode = next === "legacy" ? "legacy" : "creepycute";
      if (prefersReducedMotion) renderModel();
    }
    window.CreepyCuteModel = { setMode };

    function renderModel() {
      const p = getMoodPalette();
      mTick += 1;

      if (mode === "legacy") {
        // Heavy, storm-bound legacy studio fortress
        drawDitherSky(ctx, W, H, ["#0B070E", "#140D19", "#1D1322", "#26192C"]);
        // Drifting slow smog clouds
        const cx = ((mTick * 0.08) % 200) - 30;
        pxRect(ctx, cx, 14, 46, 8, "#2C1E33");
        pxRect(ctx, cx + 10, 10, 26, 4, "#3D2B44");
        pxRect(ctx, 106 - (cx * 0.2), 24, 38, 7, "#26192D");
        // Ground slab
        pxRect(ctx, 0, 78, W, 22, "#120B16");
        pxRect(ctx, 0, 78, W, 2, "#39273D");
        // Giant heavy fortress towers
        pxRect(ctx, 42, 34, 76, 44, "#231929");
        pxRect(ctx, 40, 30, 80, 5, "#3A283E");
        pxRect(ctx, 26, 48, 22, 30, "#1B1221");
        pxRect(ctx, 112, 46, 22, 32, "#1B1221");
        // Smokestacks with red warning pulse
        pxRect(ctx, 56, 16, 8, 18, "#2A1D31");
        pxRect(ctx, 96, 12, 8, 22, "#2A1D31");
        const alertOn = Math.floor(mTick / 25) % 2 === 0;
        pxRect(ctx, 59, 13, 2, 2, alertOn ? "#FF7094" : "#612539");
        pxRect(ctx, 99, 9, 2, 2, alertOn ? "#FF7094" : "#612539");
        // Single slow progress bar stuck near bottom
        pxRect(ctx, 54, 58, 52, 8, "#110B14");
        pxRect(ctx, 56, 60, 12 + Math.floor((mTick * 0.05) % 10), 4, "#9E3B59");
        // Tiny dim windows
        for (let wx = 50; wx <= 104; wx += 12) {
          pxRect(ctx, wx, 42, 6, 5, (wx + Math.floor(mTick / 40)) % 24 === 0 ? "#7E5D70" : "#150E1A");
        }
        // Slow falling pixel rain
        ctx.fillStyle = "rgba(180,150,190,0.28)";
        for (let r = 0; r < 14; r++) {
          const rx = (r * 19 + 7) % W;
          const ry = (r * 13 + mTick * 1.4) % 78;
          ctx.fillRect(rx, ry, 1, 4);
        }
      } else {
        // Nimble Creepycute Owl studio with dual radiant release tracks!
        drawDitherSky(ctx, W, H, p.sky);
        // Bright twinkling stars
        for (let s = 0; s < 16; s++) {
          if (Math.sin(mTick * 0.08 + s) > -0.3) {
            pxRect(ctx, (s * 29 + 11) % W, 6 + ((s * 17) % 44), 1, 1, s % 2 === 0 ? p.cream : p.accentSoft);
          }
        }
        // Moon halo
        ctx.globalAlpha = 0.25;
        pxDisc(ctx, 130, 22, 16, p.cream);
        ctx.globalAlpha = 1;
        pxDisc(ctx, 130, 22, 9, p.cream);
        pxDisc(ctx, 134, 19, 7, p.sky[1]);

        // Rolling ground
        pxRect(ctx, 0, 78, W, 22, p.hillNear);
        pxRect(ctx, 0, 78, W, 2, p.hillNearRim);

        // Two radiant dual-cadence launch tracks flowing outward!
        for (let i = 0; i < 6; i++) {
          const prog = (mTick * 0.9 + i * 24) % 68;
          // Left rapid indie sparkles
          ctx.globalAlpha = 1 - prog / 68;
          pxRect(ctx, 64 - prog, 58 - Math.sin(prog * 0.08) * 6, 4, 3, p.mint);
          // Right flagship golden arc
          if (i % 2 === 0) {
            pxRect(ctx, 96 + prog, 50 - Math.sin(prog * 0.09) * 14, 6, 4, p.cream);
          }
        }
        ctx.globalAlpha = 1;

        // Cozy compact owl studio beacon in center
        pxRect(ctx, 62, 48, 36, 30, p.wall);
        pxRect(ctx, 60, 46, 40, 3, p.roofRim);
        // Steep cute pixel roof
        for (let r = 0; r < 14; r++) {
          const rw = 8 + r * 3;
          pxRect(ctx, 80 - Math.floor(rw / 2), 32 + r, rw, 1, r < 4 ? p.roofLit : p.roof);
        }
        // Glowing arched studio window with warm pulse
        pxRect(ctx, 73, 56, 14, 14, p.outline);
        pxRect(ctx, 75, 58, 10, 12, p.cream);
        pxRect(ctx, 76, 59, 8, 10, p.creamBright);
        // Tiny glowing pixel owl emblem perched on roof peak
        const bob = Math.round(Math.sin(mTick * 0.1));
        pxRect(ctx, 76, 24 + bob, 8, 8, p.porcelain);
        pxRect(ctx, 75, 22 + bob, 2, 3, p.roofLit);
        pxRect(ctx, 83, 22 + bob, 2, 3, p.roofLit);
        pxRect(ctx, 77, 26 + bob, 2, 2, p.accent);
        pxRect(ctx, 81, 26 + bob, 2, 2, p.eye);
        pxRect(ctx, 79, 28 + bob, 2, 2, p.cream);

        // Two glowing side lamps (representing the 2 co-founders!)
        pxRect(ctx, 50, 68, 4, 10, p.trim);
        pxRect(ctx, 49, 64, 6, 4, p.accent);
        pxRect(ctx, 106, 68, 4, 10, p.trim);
        pxRect(ctx, 105, 64, 6, 4, p.mint);
      }

      if (!prefersReducedMotion) window.requestAnimationFrame(renderModel);
    }

    renderModel();
    document.addEventListener("creepycute:mood", () => {
      if (prefersReducedMotion) renderModel();
    });
  }

  /* ------------------------------------------------------------------------
     3. DUAL-WORLD ART DIRECTION CANVAS (160 x 100)
        - 'liturgies': Gothic Maritime Lighthouse & Fog Lantern (Unity)
        - 'despertar': Hand-Painted Watercolor Reef Diorama (UE5 C++)
     ------------------------------------------------------------------------ */
  const worldCanvas = document.getElementById("world-canvas");
  if (worldCanvas) {
    const ctx = worldCanvas.getContext("2d");
    const W = 160;
    const H = 100;
    worldCanvas.width = W;
    worldCanvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let activeWorld = "liturgies";
    let wTick = 0;

    function setWorld(next) {
      activeWorld = next === "despertar" ? "despertar" : "liturgies";
      if (prefersReducedMotion) renderWorld();
    }
    window.CreepyCuteWorlds = { setWorld };

    function renderWorld() {
      wTick += 1;

      if (activeWorld === "liturgies") {
        // Gothic foggy maritime atmosphere under crescent moon (pure visual mood)
        drawDitherSky(ctx, W, H, ["#05060C", "#090D18", "#111728", "#182236", "#212D44"]);

        // Storm stars & distant moon halo
        for (let i = 0; i < 12; i++) {
          if (Math.sin(wTick * 0.05 + i) > -0.2) {
            pxRect(ctx, (i * 31 + 9) % W, 5 + ((i * 19) % 30), 1, 1, "#E5DCF5");
          }
        }
        ctx.globalAlpha = 0.22;
        pxDisc(ctx, 114, 22, 18, "#FFE2A8");
        ctx.globalAlpha = 1;
        pxDisc(ctx, 114, 22, 10, "#FFE2A8");
        pxDisc(ctx, 118, 19, 8, "#0F1525");

        // Sweeping lighthouse beam
        const beamSweep = Math.sin(wTick * 0.025);
        ctx.globalAlpha = 0.14;
        for (let b = 0; b < 56; b++) {
          const spread = 2 + b * 0.22;
          const bx = beamSweep > 0 ? 116 + b : 112 - b;
          pxRect(ctx, bx, 28 - spread * 0.4, 2, spread, "#FFE2A8");
        }
        ctx.globalAlpha = 1;

        // Distant gothic stone cliff & lighthouse silhouette
        pxRect(ctx, 98, 56, 36, 20, "#101624");
        pxRect(ctx, 108, 28, 14, 28, "#1B2336");
        pxRect(ctx, 106, 25, 18, 4, "#2A344D");
        pxRect(ctx, 110, 18, 10, 7, "#FFE2A8");
        pxRect(ctx, 112, 14, 6, 4, "#101624");

        // Distant misty gothic arch
        pxRect(ctx, 18, 40, 28, 32, "#131A2C");
        pxRect(ctx, 24, 48, 16, 24, "#0B101D");

        // Drifting spectral sea wisps (pure atmospheric mood)
        for (let g = 0; g < 3; g++) {
          const gx = 32 + g * 44 + Math.sin(wTick * 0.03 + g) * 8;
          const gy = 54 + Math.cos(wTick * 0.04 + g * 2) * 3;
          ctx.globalAlpha = 0.35;
          pxDisc(ctx, gx, gy, 3, "#8CF2CE");
          pxRect(ctx, gx - 2, gy + 2, 4, 5, "#8CF2CE");
        }
        ctx.globalAlpha = 1;

        // Layered dark waves
        for (let x = 0; x < W; x++) {
          const wy1 = Math.floor(68 + Math.sin(x * 0.1 + wTick * 0.05) * 2.5);
          pxRect(ctx, x, wy1, 1, H - wy1, "#0B1322");
          pxRect(ctx, x, wy1, 1, 1, "#2A3D5C");
          const wy2 = Math.floor(80 + Math.cos(x * 0.09 - wTick * 0.06) * 2.5);
          pxRect(ctx, x, wy2, 1, H - wy2, "#070C17");
          pxRect(ctx, x, wy2, 1, 1, "#1D2C45");
        }

        // Bobbing wooden lantern rowboat silhouette (warm golden focal point!)
        const bx = 46;
        const by = 68 + Math.round(Math.sin(wTick * 0.07) * 1.5);
        pxRect(ctx, bx, by + 5, 28, 5, "#231926");
        pxRect(ctx, bx + 2, by + 9, 24, 2, "#120D18");
        // Small hooded figure silhouette
        pxRect(ctx, bx + 10, by - 4, 5, 9, "#15111E");
        pxRect(ctx, bx + 11, by - 7, 3, 3, "#2A2033");
        // Glowing warm bow lantern reflection
        ctx.globalAlpha = 0.32;
        pxDisc(ctx, bx + 24, by + 2, 10, "#FFE2A8");
        ctx.globalAlpha = 1;
        pxRect(ctx, bx + 23, by, 3, 4, "#FFF6DA");
        pxRect(ctx, bx + 23, by + 11, 3, 2, "#FFE2A8");
        pxRect(ctx, bx + 21, by + 14, 7, 1, "#D8A964");
      } else {
        // Bright sunlit watercolor-diorama reef (El Despertar del Abismo)
        drawDitherSky(ctx, W, H, ["#5ECDE0", "#3EAEC9", "#2889AC", "#1E668B", "#164A6B"]);

        // Diagonal drifting sunbeams from reef surface
        ctx.globalAlpha = 0.14;
        for (let r = 0; r < 4; r++) {
          const rx = 20 + r * 36 + Math.sin(wTick * 0.02 + r) * 6;
          for (let y = 0; y < 86; y++) {
            pxRect(ctx, rx - y * 0.25, y, 8 + y * 0.08, 1, "#FFF7D6");
          }
        }
        ctx.globalAlpha = 1;

        // Soft background coral arches & distant hills
        for (let x = 0; x < W; x++) {
          const y1 = Math.floor(66 + Math.sin(x * 0.05) * 6);
          pxRect(ctx, x, y1, 1, H - y1, "#2A7A8C");
          const y2 = Math.floor(76 + Math.cos(x * 0.06 + 1) * 4);
          pxRect(ctx, x, y2, 1, H - y2, "#E5C9A8");
          pxRect(ctx, x, y2, 1, 2, "#F6E4C8");
        }

        // Cozy coral-shell cottage dome (watercolor village mood!)
        pxDisc(ctx, 42, 68, 15, "#F29E8E");
        pxDisc(ctx, 42, 68, 12, "#F9BFA8");
        pxRect(ctx, 27, 68, 30, 11, "#F29E8E");
        pxRect(ctx, 37, 68, 10, 11, "#1F4F6B");
        pxRect(ctx, 38, 69, 8, 10, "#FFE8B8");
        // Anemone tuft roof
        pxRect(ctx, 34, 51, 3, 5, "#FF84B0");
        pxRect(ctx, 40, 49, 4, 7, "#F7A8C8");
        pxRect(ctx, 46, 51, 3, 5, "#FF84B0");

        // Second pastel shell house
        pxDisc(ctx, 116, 70, 12, "#C9B6F2");
        pxRect(ctx, 104, 70, 24, 9, "#C9B6F2");
        pxRect(ctx, 112, 71, 7, 8, "#FFE8B8");

        // Gentle pixel clownfish drifting across center
        const fx = 78 + Math.round(Math.sin(wTick * 0.04) * 14);
        const fy = 48 + Math.round(Math.cos(wTick * 0.06) * 4);
        pxRect(ctx, fx - 5, fy - 3, 11, 7, "#FF8C42");
        pxRect(ctx, fx - 2, fy - 3, 2, 7, "#FFF7F0");
        pxRect(ctx, fx + 2, fy - 2, 2, 5, "#FFF7F0");
        pxRect(ctx, fx + 6, fy - 2, 3, 5, "#FF7235"); // tail
        pxRect(ctx, fx - 4, fy - 1, 2, 2, "#1A1226"); // eye
        pxRect(ctx, fx - 4, fy - 1, 1, 1, "#FFFFFF");

        // Pastel floating jellyfish
        const jx = 128 + Math.round(Math.cos(wTick * 0.03) * 5);
        const jy = 30 + Math.round(Math.sin(wTick * 0.05) * 4);
        pxDisc(ctx, jx, jy, 6, "#F7A8C8");
        pxRect(ctx, jx - 4, jy + 1, 8, 2, "#FFD2E4");
        pxRect(ctx, jx - 3, jy + 4, 1, 5 + (wTick % 12 < 6 ? 1 : 0), "#F7A8C8");
        pxRect(ctx, jx, jy + 4, 1, 6, "#FFD2E4");
        pxRect(ctx, jx + 3, jy + 4, 1, 5 + (wTick % 12 >= 6 ? 1 : 0), "#F7A8C8");

        // Rising pearly bubbles
        for (let b = 0; b < 10; b++) {
          const bx = (b * 17 + 12) % W;
          const by = 82 - ((wTick * 0.35 + b * 11) % 82);
          ctx.globalAlpha = 0.65;
          pxRect(ctx, bx, by, 2, 2, "#E8FCFF");
        }
        ctx.globalAlpha = 1;

        // Seaweed & coral touches
        const sway = Math.round(Math.sin(wTick * 0.06));
        pxRect(ctx, 14, 68, 3, 14, "#57D4B4");
        pxRect(ctx, 14 + sway, 62, 3, 6, "#8CF2CE");
        pxRect(ctx, 142, 66, 3, 16, "#57D4B4");
        pxRect(ctx, 142 - sway, 60, 3, 6, "#8CF2CE");
      }

      if (!prefersReducedMotion) window.requestAnimationFrame(renderWorld);
    }

    renderWorld();
  }

  /* ------------------------------------------------------------------------
     4. CRISP PIXEL MINI-SPRITES ([data-pixel-sprite])
     ------------------------------------------------------------------------ */
  const SPRITE_MAPS = {
    "mini-owl": [
      "..LL......LL....",
      "..LPL....LPL....",
      "..LLLLLLBBBB....",
      ".LLLLLLLBBBBB...",
      ".LEWEELBBEEBB...",
      ".LEWEELLBWEBB...",
      ".LEEEELMMBMMS...",
      "MDLLLLMMBBBBMD..",
      "MDLLMMBBBBBBMD..",
      "MDLLMMBMMSBBMD..",
      ".MDLLMMBBBBMD...",
      "...LL....LL....."
    ],
    "wax-seal": [
      "....RRRRRRRR....",
      "..RRPPPPPPPPRR..",
      ".RRPPRRRRRRPPRR.",
      ".RPRRRYYYYRRPRR.",
      "RRPRRYYWWYYRRPRR",
      "RRPRRYW..WYRRPRR",
      "RRPRRYYWWYYRRPRR",
      "RRPRRRYYYYRRRPRR",
      ".RPRRRRRRRRRRPR.",
      ".RRPPRRRRRRPPRR.",
      "..RRPPPPPPPPRR..",
      "....RRRRRRRR...."
    ],
    "founder-sd": [
      "...GGGGGGGGGG...",
      "..GGCCCCCCCCGG..",
      "..GDDDDDDDDDDG..",
      ".GGDDWWWWWWDDGG.",
      ".GGDWWEWWEWDDGG.",
      ".GGDWWWWWWWDDGG.",
      ".GGDWPWWWWPWDGG.",
      ".GGDDWEEEEWDDGG.",
      "..GDDDDWWDDDDG..",
      ".GDDDDCCCCDDDDG.",
      ".GDDDDDDDDDDDDG.",
      ".GDDDDDDDDDDDDG."
    ],
    "founder-ad": [
      "...MMMMMMMMMM...",
      "..MMYYYYYYYYMM..",
      "..MYYYYYYYYYYM..",
      ".MMYYWWWWWWYYMM.",
      ".MMYWWEWWEWYYMM.",
      ".MMYWWWWWWWYYMM.",
      ".MMYWPWWWWPWYMM.",
      ".MMYYWEEEEWYYMM.",
      "..MPPWWGGWWPPM..",
      ".MPPPPPPPPPPPPM.",
      ".MPPPPYYYYPPPPM.",
      ".MPPPPPPPPPPPPM."
    ],
    "layer-human": [
      "....PP....PP....",
      "...PPPP..PPPP...",
      "..PPPPPPPPPPPP..",
      "..PPWWWWWWWWPP..",
      "...WWWWWWWWWW...",
      "....WWWWWWWW....",
      ".....CCCCCC.....",
      "...CCCCCCCCCC...",
      "..CCMMMMMMMMCC..",
      "..CCMMMMMMMMCC..",
      "...CCMMMMMMCC...",
      "....CCCCCCCC...."
    ],
    "layer-ai": [
      "......YYYY......",
      ".....YCCCCY.....",
      "..GG..YYYY..GG..",
      ".GGGG.DDDD.GGGG.",
      "..GGDDGGGGDDGG..",
      "....DGGGGGGD....",
      "..GGDDGGGGDDGG..",
      ".GGGG.DDDD.GGGG.",
      "..GG..YYYY..GG..",
      ".....YCCCCY.....",
      "......YYYY......",
      "................"
    ],
    "layer-catalog": [
      "..DDDDDDDDDDDD..",
      ".DMMMMMMMMMMMMD.",
      ".DMGGGGGGGGGGMD.",
      "..DDDDDDDDDDDD..",
      ".DDDDDDDDDDDDDD.",
      "DMMMMMMMMMMMMMMD",
      "DMCCCCCCCCCCCCMD",
      "DMMMMMMMMMMMMMMD",
      "DMYYYYYYYYYYYYMD",
      "DMYPPPPPPPPPPYMD",
      "DMMMMMMMMMMMMMMD",
      ".DDDDDDDDDDDDDD."
    ],
    "trophy-scout": [
      "..YYYYYYYYYYYY..",
      "YYCCCCCCCCCCCCYY",
      "Y.YYCCCCCCCCYY.Y",
      "..YYCCWWWWCCYY..",
      "...YYCCPPCCYY...",
      "....YYCCCCYY....",
      ".....YYYYYY.....",
      "......YYYY......",
      ".....YYYYYY.....",
      "....MMMMMMMM....",
      "...MMCCCCCCMM...",
      "...MMMMMMMMMM..."
    ]
  };

  function getSpriteColors() {
    const p = getMoodPalette();
    return {
      ".": null,
      W: p.porcelain,
      S: p.porcelainShade,
      P: p.accent,
      X: p.accentSoft,
      R: p.accentDark,
      C: p.cream,
      Y: p.creamBright,
      G: p.mint,
      M: p.trim,
      D: p.roof,
      E: p.eye,
      L: "#A882DC",
      B: "#F2EBDF"
    };
  }

  function renderAllSprites() {
    const colors = getSpriteColors();
    document.querySelectorAll("canvas[data-pixel-sprite]").forEach((canvas) => {
      const name = canvas.getAttribute("data-pixel-sprite");
      const rows = SPRITE_MAPS[name];
      if (!rows) return;
      canvas.width = rows[0].length;
      canvas.height = rows.length;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < rows.length; y++) {
        for (let x = 0; x < rows[y].length; x++) {
          const col = colors[rows[y][x]];
          if (col) {
            ctx.fillStyle = col;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    });
  }

  renderAllSprites();
  document.addEventListener("creepycute:mood", renderAllSprites);
})();
