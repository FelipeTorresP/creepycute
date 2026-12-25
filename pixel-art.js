/**
 * CreepyCute Studio — 16-Bit Pixel-Art Canvas Engine
 * Zero external image dependencies. Pure crisp integer pixel rendering.
 * 1. Living Hero Pixel Diorama (320x180) with clickable hotspots & parallax
 * 2. Interactive Creepy <-> Cute Alchemy Studio (96x96) with 4 archetypes
 * 3. Crisp Mini-Sprites for Scope Cartridges, Founder Cards, Vault & UI
 */

(function initPixelEngine() {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Mood Palettes (synced with document.documentElement.dataset.mood)
     ------------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------------
     1. LIVING HERO PIXEL DIORAMA (320 x 180 logical pixels)
     ------------------------------------------------------------------------ */
  const dioramaCanvas = document.getElementById("hero-diorama");
  const dioramaBubble = document.getElementById("diorama-bubble");
  const OWL_FACTS = [
    "Hoot! Human art direction + AI-accelerated craft!",
    "Colombian duo building global worlds from Spain.",
    "Native UE5 C++ & Unity under one cozy roof!",
    "We're raising Pre-Seed to take our studio full-time!",
    "Psst... break the Wax Seal in Room 04 to view our slate!"
  ];
  let owlFactIndex = 0;

  if (dioramaCanvas) {
    const ctx = dioramaCanvas.getContext("2d");
    const W = 320;
    const H = 180;
    dioramaCanvas.width = W;
    dioramaCanvas.height = H;
    ctx.imageSmoothingEnabled = false;

    // Interactive state
    let pointerX = W * 0.62;
    let pointerY = H * 0.5;
    let parallaxX = 0;
    let parallaxY = 0;
    let extraCandleBoost = false;
    let owlBlinkTimer = 0;
    let owlFlapTimer = 0;
    let bubbleTimer = null;
    let tick = 0;

    // Stars
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 73 + 17) % W,
      y: 6 + ((i * 37 + 11) % 86),
      phase: i * 0.7,
      big: i % 6 === 0,
      warm: i % 3 === 0
    }));

    // Fireflies
    const fireflies = Array.from({ length: 16 }, (_, i) => ({
      x: 18 + (i * 21) % (W - 36),
      y: 86 + (i * 19) % 72,
      phase: i * 1.1,
      speed: 0.02 + (i % 4) * 0.008,
      mint: i % 3 === 0
    }));

    // Chimney smoke puffs
    const puffs = Array.from({ length: 6 }, (_, i) => ({
      x: 205,
      y: 72 - i * 8,
      life: i / 6
    }));

    // Shooting stars & click spark particles
    const shootingStars = [];
    const sparks = [];

    // Hotspots (in logical 320x180 coordinates)
    const HOTSPOTS = {
      moon: { x: 266, y: 34, r: 24, label: "Launch shooting star" },
      owl: { x: 174, y: 128, r: 22, label: "Hoot at the studio owl" },
      cottage: { x: 226, y: 108, r: 34, label: "Brighten cottage lanterns" }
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

    function getLogicalCoords(event) {
      const rect = dioramaCanvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * W,
        y: ((event.clientY - rect.top) / rect.height) * H
      };
    }

    dioramaCanvas.addEventListener("pointermove", (e) => {
      const pt = getLogicalCoords(e);
      pointerX = pt.x;
      pointerY = pt.y;
      parallaxX = ((pt.x / W) - 0.5) * 6;
      parallaxY = ((pt.y / H) - 0.5) * 3;

      const overHotspot = Object.values(HOTSPOTS).some(
        (h) => Math.hypot(pt.x - h.x, pt.y - h.y) <= h.r
      );
      dioramaCanvas.style.cursor = overHotspot ? "pointer" : "crosshair";
    });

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

      // General sky/ground click -> sparkle burst
      spawnSparks(pt.x, pt.y, [p.accent, p.cream, p.mint], 10);
      triggerSfx("spark");
    });

    function drawPixelCottage(p, bx, by, flicker) {
      // Halo behind cottage when lanterns are bright
      const boost = extraCandleBoost ? 1 : 0;
      if (boost) {
        ctx.globalAlpha = 0.16 + flicker * 0.04;
        pxDisc(ctx, bx + 26, by + 38, 42, p.cream);
        ctx.globalAlpha = 1;
      }

      // Chimney (left slope)
      pxRect(ctx, bx + 6, by + 8, 8, 22, p.wall);
      pxRect(ctx, bx + 4, by + 6, 12, 3, p.trim);
      pxRect(ctx, bx + 11, by + 8, 3, 22, p.wallShade);

      // Steep witch-hat crooked roof
      pxRect(ctx, bx + 27, by - 2, 2, 5, p.roofLit);
      pxRect(ctx, bx + 29, by - 4, 2, 3, p.cream); // tiny roof spire glow
      for (let r = 0; r < 28; r++) {
        const rw = 4 + r * 2;
        const rx = bx + 27 - Math.floor(rw / 2);
        const ry = by + r + 3;
        const shingle = r % 5 === 0 ? p.roofLit : p.roof;
        pxRect(ctx, rx, ry, rw, 1, r < 6 ? p.roofLit : shingle);
        pxRect(ctx, rx, ry, 2, 1, p.trim);
        pxRect(ctx, rx + rw - 1, ry, 1, 1, p.roofRim);
      }

      // Cottage main body
      pxRect(ctx, bx + 5, by + 31, 44, 34, p.wall);
      pxRect(ctx, bx + 43, by + 31, 6, 34, p.wallShade);
      // Timber beams
      pxRect(ctx, bx + 5, by + 44, 44, 2, p.wallShade);
      pxRect(ctx, bx + 11, by + 31, 2, 34, p.wallShade);
      pxRect(ctx, bx + 39, by + 31, 2, 34, p.wallShade);
      // Stone foundation
      pxRect(ctx, bx + 3, by + 61, 48, 4, p.trim);

      // Attic glowing window
      const winCol = extraCandleBoost ? p.creamBright : (flicker > 0.5 ? p.creamBright : p.cream);
      pxRect(ctx, bx + 22, by + 17, 10, 10, p.outline);
      pxRect(ctx, bx + 23, by + 18, 8, 8, winCol);
      pxRect(ctx, bx + 26, by + 18, 2, 8, p.outline);
      pxRect(ctx, bx + 23, by + 22, 8, 1, p.outline);

      // Left round cottage window
      pxRect(ctx, bx + 13, by + 36, 7, 7, p.outline);
      pxRect(ctx, bx + 14, by + 37, 5, 5, winCol);
      pxRect(ctx, bx + 16, by + 37, 1, 5, p.outline);

      // Arched doorway with warm glow
      pxRect(ctx, bx + 21, by + 45, 14, 20, p.trim);
      pxRect(ctx, bx + 22, by + 44, 12, 21, p.outline);
      pxRect(ctx, bx + 24, by + 46, 8, 19, p.cream);
      pxRect(ctx, bx + 25, by + 47, 6, 18, winCol);
      // Tiny doormat stone step
      pxRect(ctx, bx + 19, by + 64, 18, 2, p.hillFarRim);

      // Hanging porch lantern (gently swings)
      const sway = Math.round(Math.sin(tick * 0.04));
      pxRect(ctx, bx + 42, by + 32, 1, 7, p.trim);
      const lx = bx + 40 + sway;
      const ly = by + 39;
      ctx.globalAlpha = boost ? 0.34 : 0.18 + flicker * 0.08;
      pxDisc(ctx, lx + 2, ly + 2, boost ? 12 : 8, p.cream);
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
      const blinking = owlBlinkTimer > 0 || (tick % 165 > 158);

      // Mossy stump perch underneath owl
      pxRect(ctx, sx - 2, sy + 15, 18, 6, p.trim);
      pxRect(ctx, sx - 3, sy + 14, 20, 2, p.roofLit);
      pxRect(ctx, sx, sy + 14, 14, 1, p.mint);

      // Tiny hovering crescent glow behind owl
      pxRect(ctx, x + 14, y - 5, 2, 1, p.cream);
      pxRect(ctx, x + 15, y - 4, 1, 2, p.cream);

      // Feathered ear tufts
      pxRect(ctx, x + 1, y - 2, 3, 4, p.roofLit);
      pxRect(ctx, x + 2, y, 1, 1, p.accent);
      pxRect(ctx, x + 10, y - 2, 3, 4, p.roofLit);
      pxRect(ctx, x + 11, y, 1, 1, p.accent);

      // Outer plum owl silhouette
      pxRect(ctx, x + 1, y + 1, 12, 12, p.roofLit);
      pxRect(ctx, x, y + 3, 14, 9, p.roofLit);

      // Wings (flutter out when clicked!)
      if (wingsOut) {
        pxRect(ctx, x - 4, y + 4, 4, 5, p.roof);
        pxRect(ctx, x - 5, y + 3, 2, 3, p.accent);
        pxRect(ctx, x + 14, y + 4, 4, 5, p.roof);
        pxRect(ctx, x + 17, y + 3, 2, 3, p.accent);
      } else {
        pxRect(ctx, x - 1, y + 6, 2, 6, p.roof);
        pxRect(ctx, x + 13, y + 6, 2, 6, p.roof);
        pxRect(ctx, x, y + 11, 1, 1, p.accent);
        pxRect(ctx, x + 13, y + 11, 1, 1, p.accent);
      }

      // Porcelain face disc & speckled chest
      pxRect(ctx, x + 2, y + 2, 10, 6, p.porcelain);
      pxRect(ctx, x + 1, y + 3, 12, 4, p.porcelain);
      pxRect(ctx, x + 3, y + 9, 8, 4, p.porcelainShade);
      pxRect(ctx, x + 4, y + 10, 1, 1, p.accentDark);
      pxRect(ctx, x + 9, y + 10, 1, 1, p.accentDark);
      pxRect(ctx, x + 6, y + 11, 2, 1, p.accentDark);

      // Eyes
      if (blinking) {
        pxRect(ctx, x + 2, y + 5, 3, 1, p.eye);
        pxRect(ctx, x + 9, y + 5, 3, 1, p.eye);
      } else {
        // Stitched button eye (left)
        pxRect(ctx, x + 2, y + 3, 3, 3, p.eye);
        pxRect(ctx, x + 2, y + 3, 1, 1, p.accent);
        pxRect(ctx, x + 4, y + 3, 1, 1, p.accent);
        pxRect(ctx, x + 3, y + 4, 1, 1, p.accent);
        pxRect(ctx, x + 2, y + 5, 1, 1, p.accent);
        pxRect(ctx, x + 4, y + 5, 1, 1, p.accent);
        // Glossy moon eye (right)
        pxRect(ctx, x + 9, y + 3, 3, 3, p.eye);
        pxRect(ctx, x + 10, y + 3, 1, 1, p.cream);
        pxRect(ctx, x + 9, y + 5, 1, 1, p.accent);
      }

      // Centered golden owl beak
      pxRect(ctx, x + 6, y + 6, 2, 2, p.cream);
      pxRect(ctx, x + 6, y + 7, 2, 1, p.accentDark);

      // Tiny cream feet gripping stump
      pxRect(ctx, x + 3, y + 13, 3, 1, p.cream);
      pxRect(ctx, x + 8, y + 13, 3, 1, p.cream);

      // Tiny prompt sparkle above owl
      if (tick % 60 < 30) {
        pxRect(ctx, x + 6, y - 8, 2, 2, p.mint);
      } else {
        pxRect(ctx, x + 6, y - 9, 2, 2, p.cream);
      }
    }

    function drawGardenBunny(p, bx, by) {
      const peek = Math.round(Math.sin(tick * 0.05 + 1.5));
      const x = Math.round(bx);
      const y = Math.round(by + peek);
      // Long floppy ears
      pxRect(ctx, x + 1, y - 4, 2, 5, p.porcelain);
      pxRect(ctx, x + 6, y - 3, 3, 4, p.porcelain);
      pxRect(ctx, x + 2, y - 2, 1, 2, p.accent);
      // Head
      pxRect(ctx, x, y + 1, 9, 7, p.porcelain);
      pxRect(ctx, x + 7, y + 1, 2, 7, p.porcelainShade);
      // Cute button eyes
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

    function render() {
      const p = getMoodPalette();
      tick += 1;
      if (owlBlinkTimer > 0) owlBlinkTimer -= 1;
      if (owlFlapTimer > 0) owlFlapTimer -= 1;

      // Sky
      drawDitherSky(ctx, W, H, p.sky);

      // Stars (parallax 0.2)
      stars.forEach((s) => {
        const twinkle = Math.sin(tick * 0.05 + s.phase);
        if (twinkle < -0.55) return;
        const sx = Math.floor(s.x - parallaxX * 0.2);
        const sy = Math.floor(s.y - parallaxY * 0.2);
        const col = s.warm ? p.cream : p.accentSoft;
        pxRect(ctx, sx, sy, 1, 1, col);
        if (s.big && twinkle > 0.25) {
          pxRect(ctx, sx - 1, sy, 1, 1, p.cloudRim);
          pxRect(ctx, sx + 1, sy, 1, 1, p.cloudRim);
          pxRect(ctx, sx, sy - 1, 1, 1, p.cloudRim);
          pxRect(ctx, sx, sy + 1, 1, 1, p.cloudRim);
        }
      });

      // Crescent Moon (clickable)
      const mx = Math.round(HOTSPOTS.moon.x - parallaxX * 0.35);
      const my = Math.round(HOTSPOTS.moon.y - parallaxY * 0.35);
      ctx.globalAlpha = 0.22;
      pxDisc(ctx, mx, my, 20, p.cream);
      ctx.globalAlpha = 0.4;
      pxDisc(ctx, mx, my, 15, p.accent);
      ctx.globalAlpha = 1;
      pxDisc(ctx, mx, my, 12, p.cream);
      // Carve crescent
      for (let j = -14; j <= 14; j++) {
        for (let i = -14; i <= 14; i++) {
          if ((i - 5) * (i - 5) + (j + 3) * (j + 3) <= 100) {
            const yy = my + j;
            if (yy >= 0 && yy < H) {
              const bandIdx = Math.min(p.sky.length - 1, Math.floor((yy / H) * (p.sky.length - 1)));
              ctx.fillStyle = p.sky[bandIdx];
              ctx.fillRect(mx + i, yy, 1, 1);
            }
          }
        }
      }

      // Drifting Clouds
      const c1x = ((tick * 0.08 + 140) % (W + 80)) - 40;
      const c2x = ((tick * 0.05 + 250) % (W + 90)) - 45;
      pxRect(ctx, c1x, 54, 40, 5, p.cloud);
      pxRect(ctx, c1x + 8, 51, 24, 3, p.cloudRim);
      pxRect(ctx, c2x, 70, 52, 6, p.cloud);
      pxRect(ctx, c2x + 12, 66, 26, 4, p.cloudRim);

      // Shooting stars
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

      // Far rolling hills (parallax 0.45)
      const hOff = parallaxX * 0.45;
      for (let x = 0; x < W; x++) {
        const yFar = Math.floor(116 + Math.sin((x + hOff) * 0.032) * 11 + Math.cos((x + hOff) * 0.015) * 6);
        pxRect(ctx, x, yFar, 1, H - yFar, p.hillFar);
        pxRect(ctx, x, yFar, 1, 2, p.hillFarRim);
      }

      // Distant trees
      drawTree(p, 152 - parallaxX * 0.5, 96, 36);
      drawTree(p, 294 - parallaxX * 0.5, 94, 42);

      // Chimney smoke puffs (drifting up-left)
      const cBaseX = 198 - parallaxX * 0.7;
      const cBaseY = 74 - parallaxY * 0.4;
      puffs.forEach((pf) => {
        pf.life = (pf.life + 0.008) % 1;
        const px = cBaseX + 6 - Math.sin(pf.life * 6) * 4 - pf.life * 10;
        const py = cBaseY - pf.life * 34;
        const sz = 2 + Math.floor(pf.life * 4);
        ctx.globalAlpha = (1 - pf.life) * 0.55;
        pxRect(ctx, px, py, sz, sz, p.cloudRim);
      });
      ctx.globalAlpha = 1;

      // Cottage
      const flicker = Math.sin(tick * 0.14) * 0.5 + 0.5;
      drawPixelCottage(p, cBaseX, cBaseY, flicker);

      // Foreground hill (parallax 0.85)
      const nOff = parallaxX * 0.85;
      for (let x = 0; x < W; x++) {
        const yNear = Math.floor(138 + Math.sin((x + nOff) * 0.04 + 1.1) * 7);
        pxRect(ctx, x, yNear, 1, H - yNear, p.hillNear);
        pxRect(ctx, x, yNear, 1, 2, p.hillNearRim);
      }

      // Winding pebble path leading toward cottage door
      for (let i = 0; i < 6; i++) {
        pxRect(ctx, 218 - i * 8 - parallaxX * 0.85, 144 + i * 5, 10 - (i % 2), 3, p.trim);
      }

      // Glowing mushrooms & peeking stitched bunny
      drawMushroom(p, 152 - parallaxX * 0.85, 136, p.accent, p.accentSoft);
      drawMushroom(p, 272 - parallaxX * 0.85, 138, p.mint, p.creamBright);
      drawMushroom(p, 286 - parallaxX * 0.85, 144, p.accent, p.accentSoft);
      drawGardenBunny(p, 260 - parallaxX * 0.85, 133);

      // Clickable CreepyCute Studio Owl perched on mossy stump
      drawStudioOwl(p, 168 - parallaxX * 0.85, 122 - parallaxY * 0.4);

      // Soft cursor-following lantern glow
      ctx.globalAlpha = 0.08;
      pxDisc(ctx, pointerX, pointerY, 18, p.cream);
      ctx.globalAlpha = 1;

      // Drifting Fireflies
      fireflies.forEach((f) => {
        const fx = f.x + Math.sin(tick * f.speed + f.phase) * 7;
        const fy = f.y + Math.cos(tick * f.speed * 1.2 + f.phase) * 5;
        const glow = Math.sin(tick * 0.09 + f.phase) * 0.5 + 0.5;
        ctx.globalAlpha = 0.25 + glow * 0.75;
        pxRect(ctx, fx, fy, glow > 0.72 ? 2 : 1, glow > 0.72 ? 2 : 1, f.mint ? p.mint : p.cream);
      });
      ctx.globalAlpha = 1;

      // Click Spark Particles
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

      // Clean dark left gradient scrim for ultra-crisp hero typography on desktop
      if (window.innerWidth > 768) {
        const steps = 18;
        for (let i = 0; i < steps; i++) {
          const x = Math.floor((i / steps) * 165);
          const w = Math.ceil(165 / steps) + 1;
          ctx.globalAlpha = (1 - i / steps) * 0.88;
          pxRect(ctx, x, 0, w, H, p.dark);
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion) {
        window.requestAnimationFrame(render);
      }
    }

    render();
    // Re-render once on mood change if reduced motion is enabled
    document.addEventListener("creepycute:mood", () => {
      if (prefersReducedMotion) render();
    });
  }

  /* ------------------------------------------------------------------------
     2. INTERACTIVE "CREEPY <-> CUTE" ALCHEMY STUDIO (96 x 96 logical pixels)
     ------------------------------------------------------------------------ */
  const alchemyCanvas = document.getElementById("alchemy-canvas");
  const alchemySlider = document.getElementById("alchemy-slider");
  const alchemyScore = document.getElementById("alchemy-score");
  const alchemyLabel = document.getElementById("alchemy-label");
  const alchemyAnalysis = document.getElementById("alchemy-analysis");
  const alchemyBadge = document.getElementById("alchemy-badge");
  const archetypeBtns = Array.from(document.querySelectorAll("[data-archetype]"));

  const ARCHETYPE_INFO = {
    owl: { name: "Lantern Owl", tagline: "Feathered keeper of twilight hearths" },
    bunny: { name: "Stitched Bunny", tagline: "Patchwork guardian of quiet dreams" },
    moth: { name: "Velvet Moth", tagline: "Midnight collector of warm embers" },
    ghost: { name: "Porcelain Ghost", tagline: "Shy spirit carrying a pocket moon" }
  };

  if (alchemyCanvas && alchemySlider) {
    const ctx = alchemyCanvas.getContext("2d");
    const S = 96;
    alchemyCanvas.width = S;
    alchemyCanvas.height = S;
    ctx.imageSmoothingEnabled = false;

    let currentArchetype = "owl";
    let sliderVal = Number(alchemySlider.value) || 50;
    let aTick = 0;

    function updateReadout(val) {
      if (alchemyScore) {
        alchemyScore.textContent =
          val < 30 ? "COZY BIAS" : val <= 70 ? "CREEPYCUTE BALANCE" : "SPOOKY BIAS";
      }
      if (val < 30) {
        if (alchemyLabel) alchemyLabel.textContent = "Too Cozy";
        if (alchemyBadge) {
          alchemyBadge.textContent = "BLENDS IN";
          alchemyBadge.dataset.zone = "cozy";
        }
        if (alchemyAnalysis) {
          alchemyAnalysis.textContent =
            "Charming and approachable, yet easily lost inside a crowded cozy storefront. Missing the unmistakable hook that sparks instant curiosity.";
        }
      } else if (val <= 70) {
        if (alchemyLabel) alchemyLabel.textContent = "CreepyCute Sweet Spot";
        if (alchemyBadge) {
          alchemyBadge.textContent = "OPTIMAL IP ZONE";
          alchemyBadge.dataset.zone = "sweet";
        }
        if (alchemyAnalysis) {
          alchemyAnalysis.textContent =
            "High visual contrast stops the scroll: warm innocence meets spooky charm. Drives organic shares, collector devotion, and crossover audiences.";
        }
      } else {
        if (alchemyLabel) alchemyLabel.textContent = "Pure Horror";
        if (alchemyBadge) {
          alchemyBadge.textContent = "NICHE CEILING";
          alchemyBadge.dataset.zone = "creepy";
        }
        if (alchemyAnalysis) {
          alchemyAnalysis.textContent =
            "Memorable atmospheric edge, yet darker silhouettes narrow mainstream appeal and limit plushie, artbook, and family-friendly licensing upside.";
        }
      }
    }

    function drawPixelHeart(x, y, c) {
      pxRect(ctx, x, y, 2, 1, c);
      pxRect(ctx, x + 3, y, 2, 1, c);
      pxRect(ctx, x - 1, y + 1, 7, 2, c);
      pxRect(ctx, x, y + 3, 5, 1, c);
      pxRect(ctx, x + 1, y + 4, 3, 1, c);
      pxRect(ctx, x + 2, y + 5, 1, 1, c);
    }

    function drawPixelRune(x, y, c) {
      pxRect(ctx, x + 2, y, 1, 7, c);
      pxRect(ctx, x, y + 2, 5, 1, c);
      pxRect(ctx, x + 1, y + 5, 3, 1, c);
    }

    function renderAlchemy() {
      const p = getMoodPalette();
      aTick += 1;
      const creepy = sliderVal / 100; // 0 -> 1
      const bob = Math.round(Math.sin(aTick * 0.08));

      // Background shifts from warm rose-plum to deeper shadowed obsidian
      drawDitherSky(ctx, S, S, creepy > 0.7 ? [p.dark, p.sky[0], p.sky[1], p.sky[2]] : p.sky);

      // Subtle inner dollhouse arch
      pxRect(ctx, 14, 14, 68, 1, p.trim);
      pxRect(ctx, 14, 14, 1, 70, p.trim);
      pxRect(ctx, 81, 14, 1, 70, p.trim);
      pxRect(ctx, 10, 82, 76, 4, p.hillNearRim);

      // Aura behind sprite shifts smoothly with slider
      const auraColor = creepy < 0.35 ? p.accent : creepy <= 0.7 ? p.cream : p.mint;
      ctx.globalAlpha = 0.16;
      pxDisc(ctx, 48, 48, 28, auraColor);
      ctx.globalAlpha = 1;

      // Floating props based on creepy slider!
      const fy = Math.round(Math.sin(aTick * 0.06) * 2);
      if (creepy < 0.35) {
        drawPixelHeart(18, 24 + fy, p.accent);
        drawPixelHeart(73, 30 - fy, p.accentSoft);
      } else if (creepy <= 0.7) {
        // Crescent + sparkles (CreepyCute signature!)
        pxDisc(ctx, 21, 27 + fy, 5, p.cream);
        pxDisc(ctx, 23, 26 + fy, 4, p.sky[1]);
        pxRect(ctx, 72, 26 - fy, 2, 2, p.accent);
        pxRect(ctx, 74, 24 - fy, 2, 2, p.cream);
        pxRect(ctx, 72, 34 + fy, 3, 2, p.accentSoft);
      } else {
        // Haunted runes & eerie glow dots
        drawPixelRune(18, 24 + fy, p.mint);
        drawPixelRune(74, 28 - fy, p.accent);
        pxRect(ctx, 26, 66 - fy, 2, 2, p.mint);
        pxRect(ctx, 68, 62 + fy, 2, 2, p.mint);
      }

      // Draw selected creature base at center
      const cx = 48;
      const cy = 50 + bob;
      const bodyCol = creepy > 0.78 ? p.porcelainShade : p.porcelain;
      const shadeCol = creepy > 0.78 ? p.trim : p.porcelainShade;

      if (currentArchetype === "owl") {
        // Feathered ear tufts
        pxRect(ctx, cx - 19, cy - 26, 9, 12, p.roofLit);
        pxRect(ctx, cx - 16, cy - 21, 4, 6, p.accent);
        pxRect(ctx, cx + 10, cy - 26, 9, 12, p.roofLit);
        pxRect(ctx, cx + 12, cy - 21, 4, 6, p.accent);
        // Outer plum owl silhouette
        pxRect(ctx, cx - 18, cy - 16, 36, 40, p.roofLit);
        pxRect(ctx, cx - 21, cy - 10, 42, 28, p.roofLit);
        // Folded side wings
        pxRect(ctx, cx - 26, cy - 2, 7, 22, p.roof);
        pxRect(ctx, cx - 24, cy + 16, 4, 4, p.accent);
        pxRect(ctx, cx + 19, cy - 2, 7, 22, p.roof);
        pxRect(ctx, cx + 20, cy + 16, 4, 4, p.accent);
        // Porcelain facial disc & cozy speckled chest
        pxRect(ctx, cx - 16, cy - 12, 32, 18, bodyCol);
        pxRect(ctx, cx - 18, cy - 8, 36, 12, bodyCol);
        pxRect(ctx, cx - 12, cy + 8, 24, 15, shadeCol);
        pxRect(ctx, cx - 8, cy + 12, 4, 3, p.accentDark);
        pxRect(ctx, cx + 4, cy + 12, 4, 3, p.accentDark);
        pxRect(ctx, cx - 2, cy + 17, 4, 3, p.accentDark);
        // Tiny golden owl feet
        pxRect(ctx, cx - 12, cy + 24, 8, 4, p.cream);
        pxRect(ctx, cx + 4, cy + 24, 8, 4, p.cream);
      } else if (currentArchetype === "bunny") {
        // Long floppy stitched ears
        pxRect(ctx, cx - 16, cy - 30, 8, 20, bodyCol);
        pxRect(ctx, cx - 14, cy - 26, 4, 14, p.accent);
        pxRect(ctx, cx + 8, cy - 28, 8, 18, bodyCol);
        pxRect(ctx, cx + 10, cy - 24, 4, 12, p.accent);
        // Droop tip
        pxRect(ctx, cx + 16, cy - 22, 5, 6, shadeCol);
        // Head & body
        pxRect(ctx, cx - 17, cy - 10, 34, 32, bodyCol);
        pxRect(ctx, cx - 19, cy - 6, 38, 24, bodyCol);
        pxRect(ctx, cx + 14, cy - 6, 5, 24, shadeCol);
        // Feet
        pxRect(ctx, cx - 13, cy + 22, 9, 4, bodyCol);
        pxRect(ctx, cx + 4, cy + 22, 9, 4, shadeCol);
      } else if (currentArchetype === "moth") {
        // Fluffy velvet wings
        pxRect(ctx, cx - 32, cy - 12, 18, 24, p.accentDark);
        pxRect(ctx, cx - 30, cy - 9, 14, 16, p.accent);
        pxRect(ctx, cx - 26, cy - 3, 5, 5, p.cream);
        pxRect(ctx, cx + 14, cy - 12, 18, 24, p.accentDark);
        pxRect(ctx, cx + 16, cy - 9, 14, 16, p.accent);
        pxRect(ctx, cx + 21, cy - 3, 5, 5, p.cream);
        // Antennae
        pxRect(ctx, cx - 10, cy - 22, 3, 10, p.cream);
        pxRect(ctx, cx - 13, cy - 25, 4, 3, p.accent);
        pxRect(ctx, cx + 7, cy - 22, 3, 10, p.cream);
        pxRect(ctx, cx + 9, cy - 25, 4, 3, p.accent);
        // Plush moth body
        pxRect(ctx, cx - 14, cy - 12, 28, 34, bodyCol);
        pxRect(ctx, cx + 9, cy - 12, 5, 34, shadeCol);
        pxRect(ctx, cx - 16, cy - 2, 32, 6, p.cream); // fluffy collar
      } else {
        // Porcelain Ghost
        pxRect(ctx, cx - 14, cy - 20, 28, 42, bodyCol);
        pxRect(ctx, cx - 18, cy - 14, 36, 32, bodyCol);
        pxRect(ctx, cx + 12, cy - 14, 6, 32, shadeCol);
        // Little cape arms
        pxRect(ctx, cx - 23, cy + 2, 6, 12, bodyCol);
        pxRect(ctx, cx + 17, cy + 2, 6, 12, shadeCol);
        // Scallop bottom
        pxRect(ctx, cx - 18, cy + 18, 7, 6, bodyCol);
        pxRect(ctx, cx - 6, cy + 18, 7, 5, bodyCol);
        pxRect(ctx, cx + 6, cy + 18, 7, 6, shadeCol);
        pxRect(ctx, cx + 14, cy + 18, 4, 4, shadeCol);
      }

      // Morphable eyes & expression driven by Creepy <-> Cute slider!
      const ey = cy - 4;
      if (creepy < 0.35) {
        // Super Cute sparkly round eyes
        pxRect(ctx, cx - 12, ey, 8, 8, p.eye);
        pxRect(ctx, cx - 10, ey + 1, 3, 3, p.creamBright);
        pxRect(ctx, cx - 6, ey + 5, 1, 1, p.accent);

        pxRect(ctx, cx + 4, ey, 8, 8, p.eye);
        pxRect(ctx, cx + 6, ey + 1, 3, 3, p.creamBright);
        pxRect(ctx, cx + 10, ey + 5, 1, 1, p.accent);

        // Big rosy blush + happy w smile
        pxRect(ctx, cx - 15, ey + 9, 6, 3, p.accent);
        pxRect(ctx, cx + 9, ey + 9, 6, 3, p.accent);
        pxRect(ctx, cx - 4, ey + 10, 2, 2, p.eye);
        pxRect(ctx, cx - 2, ey + 11, 4, 1, p.eye);
        pxRect(ctx, cx + 2, ey + 10, 2, 2, p.eye);
      } else if (creepy <= 0.7) {
        // SIGNATURE CREEPYCUTE: 1 stitched button eye + 1 moon-glint eye!
        pxRect(ctx, cx - 12, ey, 8, 8, p.eye);
        pxRect(ctx, cx - 11, ey + 1, 2, 2, p.accent);
        pxRect(ctx, cx - 7, ey + 1, 2, 2, p.accent);
        pxRect(ctx, cx - 9, ey + 3, 2, 2, p.accent);
        pxRect(ctx, cx - 11, ey + 5, 2, 2, p.accent);
        pxRect(ctx, cx - 7, ey + 5, 2, 2, p.accent);

        pxRect(ctx, cx + 4, ey, 8, 8, p.eye);
        pxRect(ctx, cx + 6, ey + 1, 3, 3, p.cream);
        pxRect(ctx, cx + 5, ey + 5, 2, 2, p.accent);

        // Hairline porcelain stitch & soft blush
        pxRect(ctx, cx + 11, ey - 8, 1, 4, p.trim);
        pxRect(ctx, cx + 12, ey - 4, 1, 3, p.trim);
        pxRect(ctx, cx - 15, ey + 9, 4, 2, p.accent);
        pxRect(ctx, cx + 11, ey + 9, 4, 2, p.accent);
        pxRect(ctx, cx - 3, ey + 10, 6, 2, p.eye);

        // Little glowing crescent pendant
        pxRect(ctx, cx - 2, cy + 12, 4, 4, p.cream);
        pxRect(ctx, cx, cy + 13, 2, 2, bodyCol);
      } else {
        // High Spooky: tall hollow glowing eyes + porcelain cracks + stitched smile
        pxRect(ctx, cx - 12, ey - 1, 8, 11, p.dark);
        pxRect(ctx, cx - 9, ey + 3, 2, 3, p.mint);
        pxRect(ctx, cx + 4, ey - 1, 8, 11, p.dark);
        pxRect(ctx, cx + 7, ey + 3, 2, 3, p.mint);

        // Hairline cracks across porcelain face
        pxRect(ctx, cx - 16, ey - 8, 2, 4, p.dark);
        pxRect(ctx, cx - 14, ey - 4, 2, 3, p.dark);
        pxRect(ctx, cx + 13, ey - 10, 2, 5, p.dark);
        pxRect(ctx, cx + 11, ey - 5, 2, 4, p.dark);

        // Stitched spooky grin
        pxRect(ctx, cx - 8, ey + 13, 16, 2, p.dark);
        for (let sx = -6; sx <= 6; sx += 4) {
          pxRect(ctx, cx + sx, ey + 11, 1, 6, p.accent);
        }
      }

      // Centered tiny golden beak for Lantern Owl
      if (currentArchetype === "owl") {
        pxRect(ctx, cx - 3, ey + 5, 6, 5, p.cream);
        pxRect(ctx, cx - 2, ey + 9, 4, 2, p.accentDark);
      }

      if (!prefersReducedMotion) {
        window.requestAnimationFrame(renderAlchemy);
      }
    }

    alchemySlider.addEventListener("input", () => {
      sliderVal = Number(alchemySlider.value);
      updateReadout(sliderVal);
      if (prefersReducedMotion) renderAlchemy();
      if (window.CreepyCuteApp) {
        window.CreepyCuteApp.unlockCuriosity("alchemy");
      }
    });

    alchemySlider.addEventListener("change", () => {
      if (window.CreepyCuteApp && typeof window.CreepyCuteApp.playSfx === "function") {
        window.CreepyCuteApp.playSfx("tick");
      }
    });

    archetypeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-archetype");
        if (!next || !ARCHETYPE_INFO[next]) return;
        currentArchetype = next;
        archetypeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        const nameEl = document.getElementById("alchemy-creature-name");
        const tagEl = document.getElementById("alchemy-creature-tag");
        if (nameEl) nameEl.textContent = ARCHETYPE_INFO[next].name;
        if (tagEl) tagEl.textContent = ARCHETYPE_INFO[next].tagline;
        if (window.CreepyCuteApp) {
          window.CreepyCuteApp.playSfx("chime");
          window.CreepyCuteApp.unlockCuriosity("alchemy");
        }
        if (prefersReducedMotion) renderAlchemy();
      });
    });

    updateReadout(sliderVal);
    renderAlchemy();
    document.addEventListener("creepycute:mood", () => {
      if (prefersReducedMotion) renderAlchemy();
    });
  }

  /* ------------------------------------------------------------------------
     3. CRISP 16x16 / 20x20 PIXEL MINI-SPRITES ([data-pixel-sprite])
     ------------------------------------------------------------------------ */
  const SPRITE_MAPS = {
    "mini-owl": [
      "..DD......DD....",
      "..DPD....DPD....",
      "..DWWWWWWWWD....",
      ".DWWWWWWWWWWWD..",
      ".DWEXEWWEWCWWD..",
      ".DWPXPWWCCCWWD..",
      ".DWEXEWCCPWWS...",
      "MDWWWWWWCCWWDM..",
      "MDWWSSRRRRSSDM..",
      "MDWWSRSWWSSSDM..",
      ".MDWSSSSSSSWDM..",
      "...CC....CC....."
    ],
    "cart-games": [
      ".DDDDDDDDDDDDDD.",
      "DMMMMMMMMMMMMMMD",
      "DMCCCCCCCCCCCCMD",
      "DMCWWWWWWWWWWCMD",
      "DMCWPWWWWWWPWCMD",
      "DMCWWWWEEWWWWCMD",
      "DMCCCCCCCCCCCCMD",
      "DMMMMMMMMMMMMMMD",
      "DMMGGMMMMGGMMMMD",
      "DMMGGMMMMGGMMMMD",
      "DMMMMMMMMMMMMMMD",
      ".DDMDDDDDDDDMDD."
    ],
    "cart-merch": [
      "...WW......WW...",
      "..WPWW....WWPW..",
      "..WWWWWWWWWWWW..",
      ".WWWWXWWWCYWWWW.",
      ".WWWWPWWWCCWWWW.",
      ".WWWPWWEEWWPWWW.",
      "..WWWWWWWWWWWW..",
      ".WWDWPPPPPWWWDW.",
      ".WWWPPPPPPPPWWW.",
      "..WWPPWWWWPPWW..",
      "...WW......WW...",
      "................"
    ],
    "cart-audio": [
      "...DDDDDDDDDD...",
      "..DDSSSSSSSSDD..",
      ".DDSDDDDDDDDDSD.",
      ".DSDDPPPPPPDDSD.",
      ".DSDPPPCCPPPDCD.",
      ".DSDPPCWWCPPDCD.",
      ".DSDPPPCCPPPDSD.",
      ".DDSDDDDDDDDDSD.",
      "..DDSSSSSSSSDD..",
      "...DDDDDDDDDD...",
      "....GGGGGGGG....",
      "...GGGGGGGGGG..."
    ],
    "cart-community": [
      ".......YY.......",
      "......YCCY......",
      ".....YPCCPY.....",
      "....YPPCCPPY....",
      "....YPPWWPPY....",
      ".....YPPPPY.....",
      "...DD.YYYY.DD...",
      "..DDDMMYYMMDD...",
      ".DDDD..DD..DDD..",
      ".DD..DDDDDD..DD.",
      "....DD.DD.DD....",
      "................"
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
    "founder-cd": [
      "...DDDDDDDDDD...",
      "..DDPPPPPPPPDD..",
      "..DWWWWWWWWWW...",
      ".DDWWCCCCCCWWDD.",
      ".DDWCCWWWWCCWDD.",
      ".DDWCWECWECWWDD.",
      ".DDWCPWWWWPCWDD.",
      ".DDWCCWWWWCCWDD.",
      "..DMMWWWWWWMMD..",
      ".DMMMMCCCCMMMMD.",
      ".DMMMMMMMMMMMMD.",
      ".DMMMMMMMMMMMMD."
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
      E: p.eye
    };
  }

  function renderAllSprites() {
    const colors = getSpriteColors();
    document.querySelectorAll("canvas[data-pixel-sprite]").forEach((canvas) => {
      const name = canvas.getAttribute("data-pixel-sprite");
      const rows = SPRITE_MAPS[name];
      if (!rows) return;
      const h = rows.length;
      const w = rows[0].length;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const row = rows[y];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          const col = colors[ch];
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
