/* ==========================================================================
   Tanmay Raj — Scroll-Driven Cosmic Solar Journey (v13)
   1. Black Void Theme (0% - 14%)
   2. Fly into the Universe Center — 4-Arm Spiral Galaxy & Nebula (14% - 34%)
   3. Full Solar System Tour — All 8 Planets with Procedural Textures & Orbits (34% - 84%)
      (Neptune -> Uranus -> Saturn -> Jupiter -> Mars -> Earth & Moon -> Venus -> Mercury)
   4. Arrive at The Blazing Sun — Animated Plasma, Corona & Solar Gold Theme (84% - 100%)
   Includes full 2D Canvas fallback if WebGL/Three.js is unavailable.
   ========================================================================== */

(function initSolarJourney() {
  const canvas = document.getElementById("bg3d");
  if (!canvas) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const root = document.documentElement;
  const hud = document.getElementById("realm-hud");
  const hudLabel = document.getElementById("realm-name");

  // Smooth theme colour stops from Pure Black -> Cosmic Blue -> Planetary Palette -> Solar Gold
  const THEME_STOPS = [
    {
      at: 0.00,
      bg: [0, 0, 0], bg2: [4, 6, 12], surface: [9, 11, 18], surfRgb: [6, 8, 14],
      a: [226, 232, 240], b: [147, 197, 253], c: [100, 116, 139],
      mist: [248, 250, 252], soft: [154, 167, 188], line: [203, 213, 225],
      btn1: [30, 41, 59], btn2: [51, 65, 85], spot: [148, 163, 184],
      fog: [0, 0, 0]
    },
    {
      at: 0.24, // Universe Center (deep sapphire & indigo galaxy)
      bg: [4, 8, 22], bg2: [11, 22, 52], surface: [12, 21, 44], surfRgb: [9, 16, 36],
      a: [96, 165, 250], b: [56, 189, 248], c: [129, 140, 248],
      mist: [219, 234, 254], soft: [158, 182, 216], line: [147, 197, 253],
      btn1: [37, 99, 235], btn2: [79, 70, 229], spot: [59, 130, 246],
      fog: [4, 8, 22]
    },
    {
      at: 0.45, // Outer Ice Giants (Neptune / Uranus — deep azure & cyan)
      bg: [3, 13, 24], bg2: [8, 28, 46], surface: [9, 24, 40], surfRgb: [7, 19, 34],
      a: [56, 189, 248], b: [34, 211, 238], c: [96, 165, 250],
      mist: [207, 250, 254], soft: [148, 194, 212], line: [125, 211, 252],
      btn1: [2, 132, 199], btn2: [14, 116, 144], spot: [34, 211, 238],
      fog: [3, 13, 24]
    },
    {
      at: 0.62, // Gas Giants (Saturn / Jupiter — deep royal cosmic + warm gold)
      bg: [8, 9, 22], bg2: [19, 18, 38], surface: [18, 17, 34], surfRgb: [14, 13, 28],
      a: [217, 185, 134], b: [147, 197, 253], c: [167, 139, 250],
      mist: [254, 243, 199], soft: [182, 178, 198], line: [226, 200, 158],
      btn1: [79, 70, 229], btn2: [146, 64, 14], spot: [180, 145, 110],
      fog: [8, 9, 22]
    },
    {
      at: 0.76, // Inner Worlds (Mars / Earth / Venus — sapphire + copper glow)
      bg: [7, 12, 22], bg2: [17, 24, 38], surface: [14, 20, 34], surfRgb: [11, 16, 28],
      a: [96, 165, 250], b: [251, 146, 60], c: [56, 189, 248],
      mist: [224, 242, 254], soft: [168, 186, 208], line: [147, 197, 253],
      btn1: [37, 99, 235], btn2: [217, 119, 6], spot: [96, 165, 250],
      fog: [7, 12, 22]
    },
    {
      at: 1.00, // The Sun (Radiant Solar Gold & Deep Obsidian Amber)
      bg: [18, 7, 3], bg2: [38, 15, 5], surface: [26, 12, 6], surfRgb: [18, 9, 5],
      a: [251, 191, 36], b: [251, 146, 60], c: [239, 68, 68],
      mist: [255, 247, 237], soft: [224, 190, 164], line: [253, 186, 116],
      btn1: [234, 88, 12], btn2: [217, 119, 6], spot: [251, 146, 60],
      fog: [18, 7, 3]
    }
  ];

  // Waypoint labels shown in bottom-left HUD as you scroll
  const WAYPOINTS = [
    { at: 0.00, label: "01 · Deep Void" },
    { at: 0.14, label: "02 · Universe Center" },
    { at: 0.35, label: "03 · Neptune" },
    { at: 0.42, label: "04 · Uranus" },
    { at: 0.49, label: "05 · Saturn" },
    { at: 0.56, label: "06 · Jupiter" },
    { at: 0.63, label: "07 · Mars" },
    { at: 0.70, label: "08 · Earth & Moon" },
    { at: 0.76, label: "09 · Venus" },
    { at: 0.81, label: "10 · Mercury" },
    { at: 0.87, label: "11 · The Sun" }
  ];

  const JUMP_STOPS = [0.0, 0.24, 0.52, 0.73, 1.0];

  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const mixNum = (a, b, t) => a + (b - a) * t;
  const mixRGB = (c1, c2, t, out) => {
    out[0] = Math.round(mixNum(c1[0], c2[0], t));
    out[1] = Math.round(mixNum(c1[1], c2[1], t));
    out[2] = Math.round(mixNum(c1[2], c2[2], t));
    return out;
  };
  const rgbStr = c => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  const tripStr = c => `${c[0]}, ${c[1]}, ${c[2]}`;

  const cur = {
    bg: [0,0,0], bg2: [0,0,0], surface: [0,0,0], surfRgb: [0,0,0],
    a: [0,0,0], b: [0,0,0], c: [0,0,0], mist: [0,0,0], soft: [0,0,0],
    line: [0,0,0], btn1: [0,0,0], btn2: [0,0,0], spot: [0,0,0], fog: [0,0,0]
  };

  function getScrollProgress() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    return clamp01(scrollY / max);
  }

  let lastWp = "";
  function updateThemeColors(sp) {
    let i = 0;
    while (i < THEME_STOPS.length - 2 && sp > THEME_STOPS[i + 1].at) i++;
    const s0 = THEME_STOPS[i], s1 = THEME_STOPS[i + 1];
    const t = smoothstep(s0.at, s1.at, sp);

    mixRGB(s0.bg, s1.bg, t, cur.bg);
    mixRGB(s0.bg2, s1.bg2, t, cur.bg2);
    mixRGB(s0.surface, s1.surface, t, cur.surface);
    mixRGB(s0.surfRgb, s1.surfRgb, t, cur.surfRgb);
    mixRGB(s0.a, s1.a, t, cur.a);
    mixRGB(s0.b, s1.b, t, cur.b);
    mixRGB(s0.c, s1.c, t, cur.c);
    mixRGB(s0.mist, s1.mist, t, cur.mist);
    mixRGB(s0.soft, s1.soft, t, cur.soft);
    mixRGB(s0.line, s1.line, t, cur.line);
    mixRGB(s0.btn1, s1.btn1, t, cur.btn1);
    mixRGB(s0.btn2, s1.btn2, t, cur.btn2);
    mixRGB(s0.spot, s1.spot, t, cur.spot);
    mixRGB(s0.fog, s1.fog, t, cur.fog);

    const st = root.style;
    st.setProperty("--bg", rgbStr(cur.bg));
    st.setProperty("--bg-2", rgbStr(cur.bg2));
    st.setProperty("--surface", rgbStr(cur.surface));
    st.setProperty("--surf-rgb", tripStr(cur.surfRgb));
    st.setProperty("--a", rgbStr(cur.a));
    st.setProperty("--b", rgbStr(cur.b));
    st.setProperty("--c", rgbStr(cur.c));
    st.setProperty("--mist", rgbStr(cur.mist));
    st.setProperty("--ok", rgbStr(cur.b));
    st.setProperty("--soft", rgbStr(cur.soft));
    st.setProperty("--line", `rgba(${cur.line[0]}, ${cur.line[1]}, ${cur.line[2]}, 0.16)`);
    st.setProperty("--line-soft", `rgba(${cur.line[0]}, ${cur.line[1]}, ${cur.line[2]}, 0.08)`);
    st.setProperty("--btn-1", rgbStr(cur.btn1));
    st.setProperty("--btn-2", rgbStr(cur.btn2));
    st.setProperty("--spot-rgb", tripStr(cur.spot));
    st.setProperty("--a-rgb", tripStr(cur.a));
    st.setProperty("--b-rgb", tripStr(cur.b));
    st.setProperty("--c-rgb", tripStr(cur.c));
    st.setProperty("--line-rgb", tripStr(cur.line));

    if (hudLabel) {
      let label = WAYPOINTS[0].label;
      for (let k = 0; k < WAYPOINTS.length; k++) {
        if (sp >= WAYPOINTS[k].at) label = WAYPOINTS[k].label;
      }
      if (label !== lastWp) {
        lastWp = label;
        hudLabel.textContent = label;
      }
    }
  }

  if (hud) {
    hud.addEventListener("click", () => {
      const p = getScrollProgress();
      let next = JUMP_STOPS[0];
      for (const stop of JUMP_STOPS) {
        if (stop > p + 0.04) { next = stop; break; }
      }
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      window.scrollTo({ top: next * max, behavior: calm ? "auto" : "smooth" });
    });
  }

  // ---------- 2D Canvas Solar Journey Fallback (if offline / no WebGL) ----------
  function initFallback2D() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    let sp = getScrollProgress(), mx = 0, my = 0;

    const stars = Array.from({ length: fine ? 220 : 110 }, () => ({
      x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() * 1.8 + 0.2
    }));
    const spiral = Array.from({ length: fine ? 300 : 140 }, (_, i) => {
      const r = Math.pow(Math.random(), 1.35) * 0.44;
      return { r, a: (i % 4) * (Math.PI / 2) + r * 7.5 + (Math.random() - 0.5) * 0.35, s: Math.random() * 1.8 + 0.5 };
    });
    const asteroids2D = Array.from({ length: fine ? 18 : 9 }, () => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 1.8,
      z: 0.3 + Math.random() * 1.7,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      r: 7 + Math.random() * 11
    }));
    const comets2D = Array.from({ length: fine ? 4 : 2 }, () => ({
      x: 0, y: 0, vx: 0, vy: 0, life: 0, delay: Math.random() * 120
    }));
    const planets2D = [
      { name: "Neptune", at: 0.39, side: 1, r: 42, c1: "#60a5fa", c2: "#1e3a8a" },
      { name: "Uranus",  at: 0.45, side: -1, r: 38, c1: "#a5f3fc", c2: "#0e7490", ring: "#67e8f9" },
      { name: "Saturn",  at: 0.52, side: 1, r: 54, c1: "#fde68a", c2: "#92400e", ring: "#fcd34d" },
      { name: "Jupiter", at: 0.59, side: -1, r: 68, c1: "#fdba74", c2: "#7c2d12" },
      { name: "Mars",    at: 0.66, side: 1, r: 34, c1: "#f87171", c2: "#7f1d1d" },
      { name: "Earth",   at: 0.72, side: -1, r: 44, c1: "#38bdf8", c2: "#14532d" },
      { name: "Venus",   at: 0.78, side: 1, r: 36, c1: "#fde047", c2: "#a16207" },
      { name: "Mercury", at: 0.83, side: -1, r: 24, c1: "#cbd5e1", c2: "#334155" }
    ];

    function resize() {
      w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", e => {
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
    });

    function frame(t) {
      if (!document.hidden) {
        sp += (getScrollProgress() - sp) * (calm ? 1 : 0.08);
        updateThemeColors(sp);
        ctx.clearRect(0, 0, w, h);

        // Starfield
        stars.forEach(s => {
          if (!calm) {
            s.z -= 0.002 + sp * 0.002;
            if (s.z < 0.14) { s.z = 1.9; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; }
          }
          const px = w * 0.5 + mx * 24 + (s.x / s.z) * (w * 0.48);
          const py = h * 0.5 + my * 16 + (s.y / s.z) * (h * 0.48);
          ctx.fillStyle = `rgba(240,248,255,${Math.min(0.85, (1.9 - s.z) * 0.48)})`;
          ctx.beginPath(); ctx.arc(px, py, Math.max(0.6, (1.9 - s.z) * 1.2), 0, Math.PI * 2); ctx.fill();
        });

        // Center Galaxy (0.10 -> 0.38)
        const gW = smoothstep(0.06, 0.22, sp) * (1 - smoothstep(0.28, 0.40, sp));
        if (gW > 0.01) {
          ctx.save();
          ctx.globalAlpha = gW;
          const gx = w * 0.5 - mx * 24, gy = h * 0.5 - my * 16;
          const rad = Math.min(w, h) * (0.45 + smoothstep(0.10, 0.34, sp) * 0.85);
          const core = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad * 0.65);
          core.addColorStop(0, "rgba(224,242,254,0.7)");
          core.addColorStop(0.35, "rgba(96,165,250,0.28)");
          core.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = core;
          ctx.fillRect(0, 0, w, h);
          spiral.forEach(p => {
            const ang = p.a + t * 0.0002;
            ctx.fillStyle = "rgba(186,230,253,0.82)";
            ctx.beginPath();
            ctx.arc(gx + Math.cos(ang) * p.r * rad, gy + Math.sin(ang) * p.r * rad * 0.52, p.s, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }

        // All 8 Planets gliding past
        planets2D.forEach(p => {
          const d = (sp - p.at) / 0.085;
          if (Math.abs(d) > 1.35) return;
          const alpha = Math.max(0, 1 - Math.abs(d) * 0.82);
          const scale = 0.35 + Math.max(0, 1.15 - Math.abs(d) * 0.65);
          const px = w * (0.5 + p.side * (0.24 + d * 0.14)) - mx * 20;
          const py = h * (0.52 - d * 0.18) - my * 14;
          const pr = p.r * scale;
          ctx.save();
          ctx.globalAlpha = alpha;
          if (p.ring) {
            ctx.strokeStyle = p.ring;
            ctx.lineWidth = Math.max(3, pr * 0.2);
            ctx.beginPath();
            ctx.ellipse(px, py, pr * 1.95, pr * 0.52, -0.25, 0, Math.PI * 2);
            ctx.stroke();
          }
          const grad = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
          grad.addColorStop(0, p.c1);
          grad.addColorStop(1, p.c2);
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });

        // Incoming 2D tumbling rocky asteroids
        asteroids2D.forEach(a => {
          if (!calm) {
            a.z -= 0.0085;
            a.rot += a.spin;
            if (a.z < 0.14) {
              a.z = 1.9;
              a.x = (Math.random() - 0.5) * 2.2;
              a.y = (Math.random() - 0.5) * 1.8;
              if (Math.abs(a.x) < 0.28) a.x = a.x < 0 ? -0.45 : 0.45;
            }
          }
          const px = w * 0.5 + (a.x / a.z) * (w * 0.44) - mx * 18;
          const py = h * 0.5 + (a.y / a.z) * (h * 0.44) - my * 12;
          const sz = Math.max(2, (a.r / a.z) * 0.48);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a.rot);
          ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
          ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
          ctx.beginPath();
          for (let k = 0; k < 7; k++) {
            const ang = (k / 7) * Math.PI * 2;
            const rr = sz * (0.75 + ((k * 37) % 10) * 0.04);
            if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
            else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Incoming 2D streaking comets
        comets2D.forEach(c => {
          if (c.life > 0) {
            const alpha = Math.min(1, c.life / 40);
            const g = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * 9, c.y - c.vy * 9);
            g.addColorStop(0, `rgba(240, 249, 255, ${alpha * 0.95})`);
            g.addColorStop(0.35, `rgba(125, 211, 252, ${alpha * 0.55})`);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.strokeStyle = g;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c.x - c.vx * 9, c.y - c.vy * 9);
            ctx.stroke();
            ctx.fillStyle = `rgba(255,255,255,${alpha})`;
            ctx.beginPath(); ctx.arc(c.x, c.y, 2.4, 0, Math.PI * 2); ctx.fill();
            if (!calm) { c.x += c.vx; c.y += c.vy; c.life--; }
          } else if (!calm && --c.delay <= 0) {
            const fromLeft = Math.random() < 0.5;
            c.x = fromLeft ? Math.random() * w * 0.35 : w * (0.65 + Math.random() * 0.35);
            c.y = Math.random() * h * 0.4;
            c.vx = (fromLeft ? 1 : -1) * (10 + Math.random() * 6);
            c.vy = 3.2 + Math.random() * 3.4;
            c.life = 52;
            c.delay = 55 + Math.random() * 140;
          }
        });

        // The Blazing Sun at the end (0.78 -> 1.0)
        const sW = smoothstep(0.76, 0.96, sp);
        if (sW > 0.01) {
          ctx.save();
          ctx.globalAlpha = sW;
          const sx = w * 0.5 - mx * 22, sy = h * (0.68 - sW * 0.16) - my * 14;
          const sr = Math.min(w, h) * (0.12 + sW * 0.22);
          const halo = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 3.1);
          halo.addColorStop(0, "rgba(255,251,235,0.98)");
          halo.addColorStop(0.26, "rgba(251,191,36,0.82)");
          halo.addColorStop(0.55, "rgba(234,88,12,0.32)");
          halo.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      }
      if (!calm) requestAnimationFrame(frame);
    }
    if (calm) {
      addEventListener("scroll", () => frame(0), { passive: true });
      frame(0);
    } else {
      requestAnimationFrame(frame);
    }
  }

  if (typeof THREE === "undefined") { initFallback2D(); return; }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    initFallback2D();
    return;
  }

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(0x000000, 0);
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); initFallback2D(); }, { once: true });

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.0052);

  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 420);
  camera.position.set(0, 1.8, 108);

  // ---------- Procedural Canvas Texture Builders ----------
  function makeGlowTex(stops) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function makeBandedTex(bands, opts = {}) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 256);
    bands.forEach(([pos, col]) => g.addColorStop(pos, col));
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 256);

    // Organic horizontal cloud bands & turbulence
    for (let i = 0; i < (opts.streaks || 48); i++) {
      const y = Math.random() * 256;
      const h = 2 + Math.random() * 14;
      x.fillStyle = opts.streakCol || `rgba(255,255,255,${(0.03 + Math.random() * 0.08).toFixed(3)})`;
      x.fillRect(0, y, 512, h);
    }

    if (opts.redSpot) {
      const rg = x.createRadialGradient(330, 154, 4, 330, 154, 28);
      rg.addColorStop(0, "rgba(217, 83, 47, 0.95)");
      rg.addColorStop(0.55, "rgba(194, 65, 36, 0.72)");
      rg.addColorStop(1, "rgba(194, 65, 36, 0)");
      x.fillStyle = rg;
      x.beginPath(); x.ellipse(330, 154, 32, 18, 0, 0, Math.PI * 2); x.fill();
    }

    if (opts.craters) {
      for (let i = 0; i < opts.craters; i++) {
        const cx = Math.random() * 512, cy = Math.random() * 256, r = 3 + Math.random() * 18;
        x.fillStyle = "rgba(0,0,0,0.16)";
        x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
        x.strokeStyle = "rgba(255,255,255,0.08)";
        x.lineWidth = 1.2;
        x.stroke();
      }
    }

    if (opts.polarCaps) {
      x.fillStyle = "rgba(248, 250, 252, 0.75)";
      x.fillRect(0, 0, 512, 13);
      x.fillRect(0, 243, 512, 13);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function makeEarthTex() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const x = c.getContext("2d");
    const ocean = x.createLinearGradient(0, 0, 0, 256);
    ocean.addColorStop(0, "#1d4ed8");
    ocean.addColorStop(0.5, "#0369a1");
    ocean.addColorStop(1, "#1e3a8a");
    x.fillStyle = ocean;
    x.fillRect(0, 0, 512, 256);

    // Stylized continents
    const blobs = [
      [110, 95, 58, 34], [148, 132, 34, 48], [260, 82, 62, 36],
      [285, 140, 42, 46], [375, 92, 74, 42], [415, 168, 38, 24]
    ];
    blobs.forEach(([bx, by, rx, ry]) => {
      const lg = x.createRadialGradient(bx, by, 4, bx, by, rx);
      lg.addColorStop(0, "#22c55e");
      lg.addColorStop(0.65, "#15803d");
      lg.addColorStop(1, "#166534");
      x.fillStyle = lg;
      x.beginPath(); x.ellipse(bx, by, rx, ry, 0.2, 0, Math.PI * 2); x.fill();
    });

    // Polar ice
    x.fillStyle = "rgba(241,245,249,0.85)";
    x.fillRect(0, 0, 512, 16);
    x.fillRect(0, 240, 512, 16);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function makeCloudTex() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const x = c.getContext("2d");
    for (let i = 0; i < 65; i++) {
      const cx = Math.random() * 512, cy = 20 + Math.random() * 216;
      const rx = 18 + Math.random() * 44, ry = 5 + Math.random() * 12;
      x.fillStyle = `rgba(255,255,255,${(0.14 + Math.random() * 0.22).toFixed(2)})`;
      x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function makeSaturnRingTex() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 32;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0.00, "rgba(214, 180, 128, 0)");
    g.addColorStop(0.14, "rgba(214, 180, 128, 0.35)");
    g.addColorStop(0.32, "rgba(245, 222, 179, 0.85)");
    g.addColorStop(0.54, "rgba(222, 188, 136, 0.78)");
    g.addColorStop(0.60, "rgba(40, 32, 24, 0.08)"); // Cassini Division gap
    g.addColorStop(0.66, "rgba(235, 205, 155, 0.72)");
    g.addColorStop(0.86, "rgba(196, 162, 118, 0.42)");
    g.addColorStop(1.00, "rgba(196, 162, 118, 0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 32);
    return new THREE.CanvasTexture(c);
  }

  function makeSunTex() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#f97316");
    g.addColorStop(0.3, "#fbbf24");
    g.addColorStop(0.5, "#fef08a");
    g.addColorStop(0.7, "#fb923c");
    g.addColorStop(1, "#ea580c");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 240; i++) {
      const sx = Math.random() * 512, sy = Math.random() * 256, sr = 4 + Math.random() * 22;
      const sg = x.createRadialGradient(sx, sy, 1, sx, sy, sr);
      sg.addColorStop(0, i % 3 === 0 ? "rgba(255,255,240,0.65)" : "rgba(234,88,12,0.45)");
      sg.addColorStop(1, "rgba(251,146,60,0)");
      x.fillStyle = sg;
      x.beginPath(); x.arc(sx, sy, sr, 0, Math.PI * 2); x.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const starMap = makeGlowTex([[0, "rgba(255,255,255,1)"], [0.35, "rgba(210,232,255,0.65)"], [1, "rgba(0,0,0,0)"]]);

  // ---------- 1. Deep Cosmic Starfield (spans entire 350-unit flight corridor) ----------
  const starCount = fine ? 3400 : 1400;
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  const starPalette = [
    new THREE.Color("#ffffff"),
    new THREE.Color("#dbeafe"),
    new THREE.Color("#93c5fd"),
    new THREE.Color("#e0e7ff"),
    new THREE.Color("#fef3c7")
  ];
  for (let i = 0; i < starCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 180;
    sPos[i * 3 + 1] = (Math.random() - 0.5) * 130;
    sPos[i * 3 + 2] = 140 - Math.random() * 340;
    const col = starPalette[i % starPalette.length];
    sCol[i * 3] = col.r; sCol[i * 3 + 1] = col.g; sCol[i * 3 + 2] = col.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(sCol, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 0.42, map: starMap, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending
  })));

  // ---------- 2. Center Universe Spiral Galaxy (at z = +54, camera flies RIGHT through its core!) ----------
  const galaxy = new THREE.Group();
  const gCount = fine ? 4800 : 1800;
  const gPos = new Float32Array(gCount * 3);
  const gCol = new Float32Array(gCount * 3);
  const gcIn = new THREE.Color("#f0f9ff");
  const gcMid = new THREE.Color("#60a5fa");
  const gcOut = new THREE.Color("#818cf8");
  for (let i = 0; i < gCount; i++) {
    const r = Math.pow(Math.random(), 1.35) * 24;
    const arm = (i % 4) * (Math.PI / 2);
    const spin = r * 0.42;
    const spread = (Math.random() - 0.5) * (0.65 + r * 0.14);
    gPos[i * 3] = Math.cos(arm + spin) * r + spread;
    gPos[i * 3 + 1] = Math.sin(arm + spin) * r + spread;
    gPos[i * 3 + 2] = (Math.random() - 0.5) * (2.6 / (1 + r * 0.18));
    const mix = r < 7 ? gcIn.clone().lerp(gcMid, r / 7) : gcMid.clone().lerp(gcOut, (r - 7) / 17);
    gCol[i * 3] = mix.r; gCol[i * 3 + 1] = mix.g; gCol[i * 3 + 2] = mix.b;
  }
  const gGeo = new THREE.BufferGeometry();
  gGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
  gGeo.setAttribute("color", new THREE.BufferAttribute(gCol, 3));
  galaxy.add(new THREE.Points(gGeo, new THREE.PointsMaterial({
    size: 0.28, map: starMap, vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending
  })));

  // Soft glowing nebula washes inside the Universe Center
  [
    [0, 0, 0, 26, [[0, "rgba(224,242,254,0.58)"], [0.35, "rgba(96,165,250,0.22)"], [1, "rgba(0,0,0,0)"]]],
    [-8, 5, -3, 30, [[0, "rgba(56,189,248,0.28)"], [0.45, "rgba(99,102,241,0.10)"], [1, "rgba(0,0,0,0)"]]],
    [9, -5, -4, 32, [[0, "rgba(129,140,248,0.26)"], [0.45, "rgba(59,130,246,0.08)"], [1, "rgba(0,0,0,0)"]]]
  ].forEach(([x, y, z, s, stops]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTex(stops), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    sp.position.set(x, y, z);
    sp.scale.set(s, s, 1);
    galaxy.add(sp);
  });
  galaxy.position.set(0, 0.2, 54);
  galaxy.rotation.x = 0.28;
  scene.add(galaxy);

  // ---------- 3. Full Solar System (Centered on The Sun at z = -142) ----------
  const SUN_Z = -142;
  const solarSystem = new THREE.Group();
  scene.add(solarSystem);

  // Lighting: Realistic strong Sun light from the center + gentle cosmic fill so dark sides remain visible
  scene.add(new THREE.AmbientLight(0x6b84b0, 0.52));
  const sunPointLight = new THREE.PointLight(0xfff1d6, 5.2, 260, 0.45);
  sunPointLight.position.set(0, 0, SUN_Z);
  scene.add(sunPointLight);
  const rimDir = new THREE.DirectionalLight(0x93c5fd, 0.65);
  rimDir.position.set(-20, 24, 90);
  scene.add(rimDir);

  // Helper to build a planet + atmosphere halo + optional rings + orbital path line around the Sun
  const planetMeshes = [];
  let earthClouds = null;
  let moonPivot = null;

  function addPlanet(cfg) {
    const grp = new THREE.Group();
    grp.position.set(cfg.x, cfg.y, cfg.z);

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.r, fine ? 48 : 30, fine ? 48 : 30),
      new THREE.MeshStandardMaterial({
        map: cfg.tex,
        roughness: cfg.rough ?? 0.72,
        metalness: 0.08,
        emissive: new THREE.Color(cfg.emissive || "#050814"),
        emissiveIntensity: cfg.emissiveInt ?? 0.22
      })
    );
    mesh.rotation.z = cfg.tilt || 0;
    grp.add(mesh);

    // Subtle atmospheric glow sprite behind planet
    if (cfg.glow) {
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTex([[0, cfg.glow], [0.55, cfg.glowMid || "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0)"]]),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      halo.scale.set(cfg.r * 3.1, cfg.r * 3.1, 1);
      grp.add(halo);
    }

    // Optional Earth clouds & orbiting Moon
    if (cfg.isEarth) {
      earthClouds = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.r * 1.028, 36, 36),
        new THREE.MeshStandardMaterial({ map: makeCloudTex(), transparent: true, opacity: 0.75, depthWrite: false })
      );
      grp.add(earthClouds);

      moonPivot = new THREE.Group();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.r * 0.27, 20, 20),
        new THREE.MeshStandardMaterial({
          map: makeBandedTex([[0, "#cbd5e1"], [0.5, "#94a3b8"], [1, "#64748b"]], { craters: 24, streaks: 6 }),
          roughness: 0.9
        })
      );
      moon.position.set(cfg.r * 2.35, cfg.r * 0.35, 0);
      moonPivot.add(moon);
      grp.add(moonPivot);
    }

    // Optional Rings (Saturn & Uranus)
    if (cfg.ring) {
      const rGeo = new THREE.RingGeometry(cfg.r * cfg.ring.in, cfg.r * cfg.ring.out, 96);
      // Map UV radially so banded Saturn ring texture draws concentric circles
      const pos = rGeo.attributes.position;
      const uv = rGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i);
        const rad = Math.sqrt(vx * vx + vy * vy);
        const u = (rad - cfg.r * cfg.ring.in) / (cfg.r * (cfg.ring.out - cfg.ring.in));
        uv.setXY(i, u, 0.5);
      }
      const ringMesh = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({
        map: cfg.ring.tex || null,
        color: cfg.ring.color || 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: cfg.ring.opacity ?? 0.85,
        depthWrite: false
      }));
      ringMesh.rotation.x = cfg.ring.rx ?? Math.PI / 2.35;
      ringMesh.rotation.y = cfg.ring.ry ?? 0.22;
      grp.add(ringMesh);
    }

    // Subtle concentric orbital guide ring centered on the Sun so you see the whole Solar System!
    const orbitRad = Math.hypot(cfg.x, cfg.z - SUN_Z);
    const orbitGeo = new THREE.RingGeometry(orbitRad - 0.06, orbitRad + 0.06, 128);
    orbitGeo.rotateX(Math.PI / 2);
    const orbitLine = new THREE.Mesh(orbitGeo, new THREE.MeshBasicMaterial({
      color: cfg.orbitCol || 0x60a5fa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.13,
      depthWrite: false
    }));
    orbitLine.position.set(0, cfg.y * 0.4, SUN_Z);
    solarSystem.add(orbitLine);

    solarSystem.add(grp);
    planetMeshes.push({ mesh, speed: cfg.spin || 0.0004 });
  }

  // All 8 Planets arranged from outer rim inward toward The Sun at z = -142
  addPlanet({
    name: "Neptune", x: 5.2, y: 1.2, z: -2, r: 2.35, tilt: 0.48, spin: 0.00055,
    tex: makeBandedTex([[0, "#1d4ed8"], [0.35, "#2563eb"], [0.65, "#3b82f6"], [1, "#1e3a8a"]], { streaks: 42 }),
    glow: "rgba(96,165,250,0.42)", glowMid: "rgba(37,99,235,0.12)", emissive: "#0c2459", orbitCol: 0x3b82f6
  });

  addPlanet({
    name: "Uranus", x: -5.4, y: -0.6, z: -20, r: 2.15, tilt: 1.4, spin: 0.00045,
    tex: makeBandedTex([[0, "#67e8f9"], [0.45, "#a5f3fc"], [0.8, "#22d3ee"], [1, "#0891b2"]], { streaks: 24 }),
    ring: { in: 1.45, out: 1.95, color: 0xa5f3fc, opacity: 0.34, rx: 0.45, ry: 0.9 },
    glow: "rgba(103,232,249,0.36)", glowMid: "rgba(34,211,238,0.1)", emissive: "#083344", orbitCol: 0x22d3ee
  });

  addPlanet({
    name: "Saturn", x: 6.2, y: 0.8, z: -40, r: 3.1, tilt: 0.44, spin: 0.0006,
    tex: makeBandedTex([[0, "#a16207"], [0.25, "#eab308"], [0.5, "#fef08a"], [0.75, "#ca8a04"], [1, "#854d0e"]], { streaks: 55 }),
    ring: { in: 1.32, out: 2.42, tex: makeSaturnRingTex(), opacity: 0.9, rx: Math.PI / 2.45, ry: 0.28 },
    glow: "rgba(253,224,71,0.28)", glowMid: "rgba(202,138,4,0.08)", emissive: "#291c06", orbitCol: 0xfacc15
  });

  addPlanet({
    name: "Jupiter", x: -6.8, y: 1.1, z: -62, r: 4.1, tilt: 0.06, spin: 0.00075,
    tex: makeBandedTex([[0, "#9a3412"], [0.2, "#fed7aa"], [0.38, "#c2410c"], [0.55, "#ffedd5"], [0.74, "#b45309"], [1, "#7c2d12"]], { streaks: 70, redSpot: true }),
    glow: "rgba(251,146,60,0.26)", glowMid: "rgba(194,65,12,0.07)", emissive: "#291207", orbitCol: 0xfb923c
  });

  // Shimmering Asteroid Belt between Jupiter & Mars (around radius ~67 from Sun)
  const astCount = fine ? 900 : 380;
  const astPos = new Float32Array(astCount * 3);
  for (let i = 0; i < astCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 64 + Math.random() * 10;
    astPos[i * 3] = Math.cos(ang) * rad;
    astPos[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
    astPos[i * 3 + 2] = SUN_Z + Math.sin(ang) * rad;
  }
  const astGeo = new THREE.BufferGeometry();
  astGeo.setAttribute("position", new THREE.BufferAttribute(astPos, 3));
  const asteroidBelt = new THREE.Points(astGeo, new THREE.PointsMaterial({
    size: 0.22, map: starMap, color: 0xcbd5e1, transparent: true, opacity: 0.55, depthWrite: false
  }));
  solarSystem.add(asteroidBelt);

  addPlanet({
    name: "Mars", x: 4.6, y: -0.7, z: -83, r: 1.55, tilt: 0.42, spin: 0.0005,
    tex: makeBandedTex([[0, "#b91c1c"], [0.35, "#dc2626"], [0.65, "#ea580c"], [1, "#7f1d1d"]], { craters: 26, polarCaps: true, streaks: 16 }),
    glow: "rgba(248,113,113,0.34)", glowMid: "rgba(185,28,28,0.08)", emissive: "#2b0a0a", orbitCol: 0xf87171
  });

  addPlanet({
    name: "Earth", x: -4.8, y: 0.5, z: -98, r: 2.05, tilt: 0.41, spin: 0.00055, isEarth: true,
    tex: makeEarthTex(),
    glow: "rgba(56,189,248,0.48)", glowMid: "rgba(37,99,235,0.14)", emissive: "#08203e", orbitCol: 0x38bdf8
  });

  addPlanet({
    name: "Venus", x: 4.2, y: 0.6, z: -111, r: 1.8, tilt: 0.05, spin: -0.0003,
    tex: makeBandedTex([[0, "#ca8a04"], [0.35, "#fde047"], [0.68, "#f59e0b"], [1, "#92400e"]], { streaks: 46 }),
    glow: "rgba(253,224,71,0.38)", glowMid: "rgba(217,119,6,0.1)", emissive: "#3b2304", orbitCol: 0xfbbf24
  });

  addPlanet({
    name: "Mercury", x: -3.2, y: -0.4, z: -121, r: 1.05, tilt: 0.02, spin: 0.00035,
    tex: makeBandedTex([[0, "#94a3b8"], [0.5, "#64748b"], [1, "#334155"]], { craters: 38, streaks: 8 }),
    glow: "rgba(203,213,225,0.22)", glowMid: "rgba(100,116,139,0.06)", emissive: "#1e293b", orbitCol: 0x94a3b8
  });

  // ---------- 4. The Blazing Sun (Destination at z = -142) ----------
  const sunGroup = new THREE.Group();
  sunGroup.position.set(0, -0.4, SUN_Z);

  const sunTex = makeSunTex();
  const sunSphere = new THREE.Mesh(
    new THREE.SphereGeometry(9.6, fine ? 64 : 36, fine ? 64 : 36),
    new THREE.MeshBasicMaterial({ map: sunTex })
  );
  sunGroup.add(sunSphere);

  // Multi-layered radiant corona sprites
  [
    [30, [[0, "rgba(255,255,240,0.95)"], [0.32, "rgba(253,224,71,0.68)"], [0.68, "rgba(249,115,22,0.22)"], [1, "rgba(0,0,0,0)"]]],
    [54, [[0, "rgba(251,191,36,0.45)"], [0.42, "rgba(234,88,12,0.18)"], [1, "rgba(0,0,0,0)"]]],
    [82, [[0, "rgba(234,88,12,0.22)"], [0.5, "rgba(185,28,28,0.07)"], [1, "rgba(0,0,0,0)"]]]
  ].forEach(([scale, stops]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTex(stops), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    sp.scale.set(scale, scale, 1);
    sunGroup.add(sp);
  });

  // Solar corona plasma flares / rising sparks
  const flareCount = fine ? 480 : 200;
  const fPos = new Float32Array(flareCount * 3);
  const fDir = new Float32Array(flareCount * 3);
  for (let i = 0; i < flareCount; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    const dx = Math.sin(ph) * Math.cos(th);
    const dy = Math.sin(ph) * Math.sin(th);
    const dz = Math.cos(ph);
    const rad = 9.8 + Math.random() * 8.5;
    fPos[i * 3] = dx * rad; fPos[i * 3 + 1] = dy * rad; fPos[i * 3 + 2] = dz * rad;
    fDir[i * 3] = dx; fDir[i * 3 + 1] = dy; fDir[i * 3 + 2] = dz;
  }
  const flareGeo = new THREE.BufferGeometry();
  flareGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
  const solarFlares = new THREE.Points(flareGeo, new THREE.PointsMaterial({
    size: 0.45, map: starMap, color: 0xfde047, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  sunGroup.add(solarFlares);
  solarSystem.add(sunGroup);

  // ---------- 4B. Incoming 3D Tumbling Asteroids + 3D Belt Rocks + Streaking Comets ----------
  function makeAsteroidTex() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "#7c8594");
    g.addColorStop(0.5, "#4b5260");
    g.addColorStop(1, "#2a2f3a");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 95; i++) {
      const cx = Math.random() * 256, cy = Math.random() * 256, r = 2 + Math.random() * 14;
      x.fillStyle = i % 3 === 0 ? "rgba(226,232,240,0.12)" : "rgba(0,0,0,0.28)";
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeAsteroidGeo(seed) {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n =
        Math.sin(v.x * 3.1 + seed) * 0.19 +
        Math.cos(v.y * 4.3 + seed * 1.7) * 0.16 +
        Math.sin(v.z * 3.7 - seed * 0.9) * 0.15;
      v.multiplyScalar(0.84 + n);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const asteroidGeos = [makeAsteroidGeo(1.3), makeAsteroidGeo(4.7), makeAsteroidGeo(9.2)];
  const asteroidMat = new THREE.MeshStandardMaterial({
    map: makeAsteroidTex(),
    roughness: 0.92,
    metalness: 0.12,
    emissive: new THREE.Color("#0f172a"),
    emissiveIntensity: 0.25
  });

  // Extra 3D rocky asteroids orbiting inside the Asteroid Belt (between Jupiter & Mars)
  const beltRockCount = fine ? 36 : 16;
  for (let i = 0; i < beltRockCount; i++) {
    const ang = (i / beltRockCount) * Math.PI * 2 + Math.random() * 0.2;
    const rad = 65 + Math.random() * 8.5;
    const rock = new THREE.Mesh(asteroidGeos[i % asteroidGeos.length], asteroidMat);
    rock.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 2.6, Math.sin(ang) * rad);
    const sc = 0.24 + Math.random() * 0.58;
    rock.scale.set(sc * (0.8 + Math.random() * 0.4), sc, sc * (0.8 + Math.random() * 0.4));
    rock.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    asteroidBelt.add(rock);
  }

  // Incoming 3D Asteroids continuously flying toward & past the viewer!
  const incomingAsteroids = [];
  const incomingAstCount = fine ? 34 : 15;

  function placeIncomingAsteroid(a, baseZ, spreadNear) {
    let x = (Math.random() - 0.5) * 34;
    let y = (Math.random() - 0.5) * 20;
    // Keep a safe visual tunnel right down the middle so text stays easy to read
    if (Math.abs(x) < 4.2 && Math.abs(y) < 3.2) {
      x = x < 0 ? -(4.5 + Math.random() * 8) : (4.5 + Math.random() * 8);
    }
    const zOffset = spreadNear ? (12 + Math.random() * 95) : (52 + Math.random() * 68);
    a.mesh.position.set(x, y, baseZ - zOffset);
    const sc = 0.2 + Math.random() * 0.62;
    a.mesh.scale.set(sc * (0.85 + Math.random() * 0.35), sc, sc * (0.85 + Math.random() * 0.35));
    a.vx = (Math.random() - 0.5) * 0.045;
    a.vy = (Math.random() - 0.5) * 0.032;
    a.vz = 0.16 + Math.random() * 0.26; // Flies directly toward +Z (toward viewer!)
    a.rx = (Math.random() - 0.5) * 0.032;
    a.ry = (Math.random() - 0.5) * 0.032;
    a.rz = (Math.random() - 0.5) * 0.025;
  }

  for (let i = 0; i < incomingAstCount; i++) {
    const mesh = new THREE.Mesh(asteroidGeos[i % asteroidGeos.length], asteroidMat);
    scene.add(mesh);
    const item = { mesh, vx: 0, vy: 0, vz: 0.2, rx: 0.01, ry: 0.01, rz: 0.01 };
    placeIncomingAsteroid(item, 108, true);
    incomingAsteroids.push(item);
  }

  // Incoming Glowing Comets with Tapered Ion Tails streaking toward & across the camera!
  const cometHeadTex = makeGlowTex([
    [0, "rgba(255,255,255,1)"],
    [0.28, "rgba(186,230,253,0.88)"],
    [0.62, "rgba(56,189,248,0.28)"],
    [1, "rgba(0,0,0,0)"]
  ]);
  const TAIL_SEGS = 18;
  const incomingComets = [];
  const cometCount = fine ? 6 : 3;

  function createComet() {
    const grp = new THREE.Group();

    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    const comaMat = new THREE.SpriteMaterial({
      map: cometHeadTex,
      color: new THREE.Color("#e0f2fe"),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const coma = new THREE.Sprite(comaMat);
    coma.scale.set(2.3, 2.3, 1);

    const tailPositions = new Float32Array(TAIL_SEGS * 3);
    const tailColors = new Float32Array(TAIL_SEGS * 3);
    const tailGeo = new THREE.BufferGeometry();
    tailGeo.setAttribute("position", new THREE.BufferAttribute(tailPositions, 3));
    tailGeo.setAttribute("color", new THREE.BufferAttribute(tailColors, 3));
    const tailMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const tailLine = new THREE.Line(tailGeo, tailMat);

    // Secondary soft dust trail particles behind the head
    const dustCount = 14;
    const dustPos = new Float32Array(dustCount * 3);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.55,
      map: starMap,
      color: new THREE.Color("#7dd3fc"),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const dustPts = new THREE.Points(dustGeo, dustMat);

    grp.add(nucleus, coma, tailLine, dustPts);
    grp.visible = false;
    scene.add(grp);

    return {
      grp, comaMat, tailGeo, tailMat, dustGeo, dustMat,
      vx: 0, vy: 0, vz: 0, life: 0, maxLife: 110, delay: Math.random() * 140
    };
  }

  function spawnIncomingComet(c, camPosition, progress) {
    const fromLeft = Math.random() < 0.5;
    const startX = camPosition.x + (fromLeft ? -(14 + Math.random() * 16) : (14 + Math.random() * 16));
    const startY = camPosition.y + (3 + Math.random() * 11);
    const startZ = camPosition.z - (42 + Math.random() * 48);

    c.grp.position.set(startX, startY, startZ);
    c.vx = (fromLeft ? 1 : -1) * (0.28 + Math.random() * 0.24);
    c.vy = -(0.08 + Math.random() * 0.14);
    c.vz = 0.45 + Math.random() * 0.35; // Streaks forward toward & past the viewer!
    c.maxLife = 105 + Math.floor(Math.random() * 45);
    c.life = c.maxLife;
    c.grp.visible = true;

    // Tint comet icy-blue in deep space, shifting to fiery gold near The Sun
    const warm = smoothstep(0.68, 0.96, progress);
    const headCol = new THREE.Color("#e0f2fe").lerp(new THREE.Color("#fef08a"), warm);
    const tailCol = new THREE.Color("#38bdf8").lerp(new THREE.Color("#fb923c"), warm);
    c.comaMat.color.copy(headCol);
    c.dustMat.color.copy(tailCol);

    // Orient tail strictly behind the velocity vector
    const tPos = c.tailGeo.attributes.position.array;
    const tCol = c.tailGeo.attributes.color.array;
    const tailLen = 14 + Math.random() * 8;
    const vLen = Math.hypot(c.vx, c.vy, c.vz) || 1;
    const dx = -c.vx / vLen, dy = -c.vy / vLen, dz = -c.vz / vLen;

    for (let i = 0; i < TAIL_SEGS; i++) {
      const f = i / (TAIL_SEGS - 1);
      tPos[i * 3] = dx * f * tailLen;
      tPos[i * 3 + 1] = dy * f * tailLen;
      tPos[i * 3 + 2] = dz * f * tailLen;
      const fade = (1 - f) * (1 - f);
      const col = headCol.clone().lerp(tailCol, f);
      tCol[i * 3] = col.r * fade;
      tCol[i * 3 + 1] = col.g * fade;
      tCol[i * 3 + 2] = col.b * fade;
    }
    c.tailGeo.attributes.position.needsUpdate = true;
    c.tailGeo.attributes.color.needsUpdate = true;

    const dPos = c.dustGeo.attributes.position.array;
    const dCount = dPos.length / 3;
    for (let i = 0; i < dCount; i++) {
      const f = (i + 1) / dCount;
      dPos[i * 3] = dx * f * tailLen * 0.72 + (Math.random() - 0.5) * f * 0.65;
      dPos[i * 3 + 1] = dy * f * tailLen * 0.72 + (Math.random() - 0.5) * f * 0.65;
      dPos[i * 3 + 2] = dz * f * tailLen * 0.72 + (Math.random() - 0.5) * f * 0.65;
    }
    c.dustGeo.attributes.position.needsUpdate = true;
  }

  for (let i = 0; i < cometCount; i++) {
    incomingComets.push(createComet());
  }

  // ---------- 5. Smooth Scroll Flight Path (Void -> Universe Center -> All 8 Planets -> Sun) ----------
  const camCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0,  2.2, 108),  // 0.00 Black Void start
    new THREE.Vector3(0.0,  0.8,  72),  // 0.14 Approaching Universe Center
    new THREE.Vector3(0.4,  0.2,  42),  // 0.28 Inside Spiral Galaxy Core
    new THREE.Vector3(2.2,  1.6,   9),  // 0.39 Gliding past Neptune (right)
    new THREE.Vector3(-2.4, 0.2, -10),  // 0.46 Gliding past Uranus (left)
    new THREE.Vector3(2.6,  1.5, -28),  // 0.53 Gliding past Saturn (right)
    new THREE.Vector3(-2.6, 1.8, -48),  // 0.60 Gliding past Jupiter (left)
    new THREE.Vector3(1.8,  0.2, -73),  // 0.67 Gliding past Mars (right)
    new THREE.Vector3(-1.8, 1.0, -89),  // 0.73 Gliding past Earth & Moon (left)
    new THREE.Vector3(1.6,  1.0,-103),  // 0.79 Gliding past Venus (right)
    new THREE.Vector3(-1.0, 0.3,-114),  // 0.85 Gliding past Mercury (left)
    new THREE.Vector3(0.0,  0.2,-120)   // 1.00 Final view right in front of The Blazing Sun!
  ]);

  const lookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0,  0.2,  54),  // Look into distant center galaxy
    new THREE.Vector3(0.0,  0.2,  20),  // Look through galactic center
    new THREE.Vector3(0.0,  0.2, -20),  // Reveal full solar system ahead
    new THREE.Vector3(3.2,  0.8, -12),  // Frame Neptune + planets ahead
    new THREE.Vector3(-3.2,-0.2, -28),  // Frame Uranus
    new THREE.Vector3(3.8,  0.6, -48),  // Frame Saturn
    new THREE.Vector3(-4.0, 0.8, -70),  // Frame Jupiter
    new THREE.Vector3(2.4, -0.4, -90),  // Frame Mars
    new THREE.Vector3(-2.8, 0.4,-104),  // Frame Earth & Moon
    new THREE.Vector3(2.2,  0.4,-116),  // Frame Venus
    new THREE.Vector3(-1.4,-0.2,-128),  // Frame Mercury
    new THREE.Vector3(0.0, -0.4, SUN_Z) // Lock gaze squarely onto The Sun
  ]);

  const camPos = new THREE.Vector3();
  const lookPos = new THREE.Vector3();
  const mouse = { x: 0, y: 0 };
  let sp = getScrollProgress();

  addEventListener("pointermove", e => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  });

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  function renderAt(t) {
    const targetP = getScrollProgress();
    sp = calm ? targetP : sp + (targetP - sp) * 0.06;
    updateThemeColors(sp);

    // Sync fog with smooth colour transitions
    scene.fog.color.setRGB(cur.fog[0] / 255, cur.fog[1] / 255, cur.fog[2] / 255);

    // Smooth camera position & gaze along the cosmic flight spline
    camCurve.getPointAt(sp, camPos);
    lookCurve.getPointAt(sp, lookPos);
    camera.position.set(
      camPos.x + mouse.x * 1.45,
      camPos.y + mouse.y * 0.95,
      camPos.z
    );
    camera.lookAt(
      lookPos.x + mouse.x * 0.5,
      lookPos.y + mouse.y * 0.35,
      lookPos.z
    );

    // Animate Galaxy, Planets, Earth Clouds, Moon, Asteroid Belt & Blazing Sun
    galaxy.rotation.z = t * 0.00012;
    planetMeshes.forEach(p => { p.mesh.rotation.y = t * p.speed; });
    if (earthClouds) earthClouds.rotation.y = t * 0.00072;
    if (moonPivot) moonPivot.rotation.y = t * 0.00085;
    asteroidBelt.rotation.y = t * 0.00004;

    sunSphere.rotation.y = t * 0.00018;
    sunTex.offset.x = (t * 0.000015) % 1;
    solarFlares.rotation.y = -t * 0.00014;
    if (!calm) {
      const fArr = flareGeo.attributes.position.array;
      for (let i = 0; i < flareCount; i++) {
        const idx = i * 3;
        fArr[idx] += fDir[idx] * 0.04;
        fArr[idx + 1] += fDir[idx + 1] * 0.04;
        fArr[idx + 2] += fDir[idx + 2] * 0.04;
        const distSq = fArr[idx] ** 2 + fArr[idx + 1] ** 2 + fArr[idx + 2] ** 2;
        if (distSq > 360) {
          fArr[idx] = fDir[idx] * 9.8;
          fArr[idx + 1] = fDir[idx + 1] * 9.8;
          fArr[idx + 2] = fDir[idx + 2] * 9.8;
        }
      }
      flareGeo.attributes.position.needsUpdate = true;
    }

    // Animate incoming 3D tumbling asteroids flying toward & past camera
    if (!calm) {
      for (let i = 0; i < incomingAsteroids.length; i++) {
        const a = incomingAsteroids[i];
        a.mesh.position.x += a.vx;
        a.mesh.position.y += a.vy;
        a.mesh.position.z += a.vz;
        a.mesh.rotation.x += a.rx;
        a.mesh.rotation.y += a.ry;
        a.mesh.rotation.z += a.rz;
        // Recycle if asteroid passed behind camera or drifted far ahead during reverse scroll
        if (a.mesh.position.z > camera.position.z + 10 || a.mesh.position.z < camera.position.z - 135) {
          placeIncomingAsteroid(a, camera.position.z, false);
        }
      }

      // Animate incoming streaking comets
      for (let i = 0; i < incomingComets.length; i++) {
        const c = incomingComets[i];
        if (c.life > 0) {
          c.grp.position.x += c.vx;
          c.grp.position.y += c.vy;
          c.grp.position.z += c.vz;
          c.life--;
          const env = Math.min(1, c.life / 24, (c.maxLife - c.life) / 14);
          c.comaMat.opacity = 0.95 * env;
          c.tailMat.opacity = 0.9 * env;
          c.dustMat.opacity = 0.52 * env;
          if (c.life <= 0 || c.grp.position.z > camera.position.z + 14) {
            c.life = 0;
            c.grp.visible = false;
            c.delay = 35 + Math.random() * 115;
          }
        } else if (--c.delay <= 0) {
          spawnIncomingComet(c, camera.position, sp);
        }
      }
    }

    renderer.render(scene, camera);
  }

  if (calm) {
    renderAt(0);
    addEventListener("scroll", () => renderAt(0), { passive: true });
  } else {
    (function loop(t) {
      if (!document.hidden) renderAt(t);
      requestAnimationFrame(loop);
    })(0);
  }
})();
