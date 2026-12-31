/* ==========================================================================
   Tanmay Raj — Live Coded UI Preview Mockups (v16)
   Auto-injects crisp, animated mini-browser previews into:
   - index.html (Broadcast TV Deck, All Types of Websites, Selected Work)
   - pricing.html (All 10 Starting Packages)
   ========================================================================== */

(function initCodedPreviews() {
  const TEMPLATES = {
    portfolio: {
      url: "tr.web/cosmos",
      theme: "pv-cosmos",
      body: `
        <div class="pv-solar">
          <span class="pv-ring r1"></span>
          <span class="pv-ring r2"></span>
          <span class="pv-sun"></span>
          <span class="pv-planet p1"></span>
          <span class="pv-planet p2"></span>
        </div>
        <div class="pv-caption"><strong>TR.WEB</strong><span>3D Solar Portfolio</span></div>
      `
    },
    landing: {
      url: "nexus-ai.app",
      theme: "pv-neon",
      body: `
        <div class="pv-hero">
          <span class="pv-tag">V2.4 LAUNCH</span>
          <div class="pv-line lg"></div>
          <div class="pv-line sm"></div>
          <div class="pv-row"><span class="pv-pill solid">Get Started</span><span class="pv-pill">Demo</span></div>
        </div>
        <div class="pv-mini-bars"><i></i><i></i><i></i><i></i><i></i></div>
      `
    },
    blog: {
      url: "editorial.press",
      theme: "pv-editorial",
      body: `
        <div class="pv-cols">
          <div class="pv-col main">
            <span class="pv-tag">FEATURED ESSAY</span>
            <div class="pv-line lg"></div>
            <div class="pv-line md"></div>
            <div class="pv-line sm"></div>
          </div>
          <div class="pv-col side">
            <div class="pv-box"></div>
            <div class="pv-line sm"></div>
          </div>
        </div>
      `
    },
    restaurant: {
      url: "letoile.dining",
      theme: "pv-gold",
      body: `
        <div class="pv-cols">
          <div class="pv-col main">
            <span class="pv-tag gold">FINE DINING</span>
            <div class="pv-menu-row"><span>Truffle Risotto</span><b>₹850</b></div>
            <div class="pv-menu-row"><span>Artisan Roast</span><b>₹420</b></div>
            <span class="pv-pill gold">Reserve Table</span>
          </div>
          <div class="pv-plate"><i class="pv-steam"></i></div>
        </div>
      `
    },
    business: {
      url: "orionstudio.co",
      theme: "pv-cyan",
      body: `
        <div class="pv-hero left">
          <span class="pv-tag">BRAND STUDIO</span>
          <div class="pv-line lg"></div>
        </div>
        <div class="pv-kpis">
          <div><b>+314%</b><span>Growth</span></div>
          <div><b>99.9%</b><span>Uptime</span></div>
          <div><b>4.9★</b><span>Rating</span></div>
        </div>
      `
    },
    corporate: {
      url: "aether.global",
      theme: "pv-slate",
      body: `
        <div class="pv-globe">
          <span class="pv-node n1"></span>
          <span class="pv-node n2"></span>
          <span class="pv-node n3"></span>
          <span class="pv-node n4"></span>
        </div>
        <div class="pv-caption"><strong>GLOBAL SCALE</strong><span>Enterprise Architecture</span></div>
      `
    },
    education: {
      url: "academy.learn",
      theme: "pv-indigo",
      body: `
        <div class="pv-cols">
          <div class="pv-video"><span>▶</span></div>
          <div class="pv-col main">
            <span class="pv-tag">COURSE · 12 MODULES</span>
            <div class="pv-prog"><i style="width:76%"></i></div>
            <div class="pv-line sm"></div>
            <div class="pv-prog"><i style="width:45%"></i></div>
          </div>
        </div>
      `
    },
    ecommerce: {
      url: "velo.store",
      theme: "pv-emerald",
      body: `
        <div class="pv-shop">
          <div class="pv-item"><i></i><span>₹2,499</span></div>
          <div class="pv-item"><i></i><span>₹4,999</span></div>
          <div class="pv-item"><i></i><span>₹1,899</span></div>
        </div>
        <div class="pv-row between"><span class="pv-tag">CURATED CATALOG</span><span class="pv-pill solid">Cart (2)</span></div>
      `
    },
    booking: {
      url: "aura.book",
      theme: "pv-teal",
      body: `
        <div class="pv-cols">
          <div class="pv-cal">
            <i></i><i></i><i class="on"></i><i></i><i></i><i></i><i></i><i class="on"></i>
          </div>
          <div class="pv-slots">
            <span class="pv-pill solid">10:30 AM</span>
            <span class="pv-pill">01:00 PM</span>
            <span class="pv-pill">03:30 PM</span>
          </div>
        </div>
      `
    },
    saas: {
      url: "neural.cloud/app",
      theme: "pv-violet",
      body: `
        <div class="pv-dash">
          <div class="pv-stat"><span>LIVE API</span><b>99.98%</b></div>
          <div class="pv-bars">
            <i style="--h:42%"></i><i style="--h:70%"></i><i style="--h:55%"></i>
            <i style="--h:92%"></i><i style="--h:66%"></i><i style="--h:84%"></i>
          </div>
        </div>
        <div class="pv-caption"><strong>FASTAPI + MONGODB</strong><span>Real-Time Dashboard</span></div>
      `
    },
    api: {
      url: "api.tr.web/v1/docs",
      theme: "pv-terminal",
      body: `
        <div class="pv-code">
          <div><b class="m-get">GET</b> /api/projects <span class="ok">200</span></div>
          <div><b class="m-post">POST</b> /api/projects/like <span class="ok">200</span></div>
          <div><b class="m-post">POST</b> /api/contact <span class="ok">201</span></div>
        </div>
      `
    }
  };

  function matchType(text) {
    const t = (text || "").toLowerCase();
    if (t.includes("portfolio")) return "portfolio";
    if (t.includes("landing")) return "landing";
    if (t.includes("blog") || t.includes("magazine")) return "blog";
    if (t.includes("restaurant") || t.includes("cafe")) return "restaurant";
    if (t.includes("corporate")) return "corporate";
    if (t.includes("education") || t.includes("lms") || t.includes("course")) return "education";
    if (t.includes("ecommerce") || t.includes("store") || t.includes("shop")) return "ecommerce";
    if (t.includes("booking") || t.includes("schedule") || t.includes("task")) return "booking";
    if (t.includes("saas") || t.includes("3d") || t.includes("mvp") || t.includes("web app")) return "saas";
    if (t.includes("business")) return "business";
    if (t.includes("api") || t.includes("back end") || t.includes("notes")) return "api";
    return "saas";
  }

  function buildPreview(typeKey, extraClass = "") {
    const tpl = TEMPLATES[typeKey] || TEMPLATES.saas;
    const wrap = document.createElement("div");
    wrap.className = `code-preview ${tpl.theme} ${extraClass}`.trim();
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div class="pv-chrome">
        <span class="pv-dots"><i></i><i></i><i></i></span>
        <span class="pv-url">${tpl.url}</span>
      </div>
      <div class="pv-stage">${tpl.body}</div>
    `;
    return wrap;
  }

  // 1. Index Page: "All Types of Websites" cards
  document.querySelectorAll(".type-card").forEach(card => {
    if (card.querySelector(".code-preview")) return;
    const title = card.querySelector("h3")?.textContent || "";
    card.prepend(buildPreview(matchType(title), "pv-sm"));
  });

  // 2. Pricing Page: "Starting Packages" cards (regular + wide SaaS card)
  document.querySelectorAll(".p-card").forEach(card => {
    if (card.querySelector(".code-preview")) return;
    const title = card.querySelector("h3")?.textContent || "";
    if (card.classList.contains("wide-card")) {
      const inner = card.querySelector(".wide-inner");
      const cta = card.querySelector(".wide-cta");
      if (inner && cta) inner.insertBefore(buildPreview(matchType(title), "pv-wide"), cta);
    } else {
      card.prepend(buildPreview(matchType(title)));
    }
  });

  // 3. Index Page: Broadcast TV Deck (syncs live whenever channel switches)
  const tvTitle = document.getElementById("tv-title");
  const tvMeta = document.querySelector(".tv-meta-card");
  if (tvTitle && tvMeta) {
    let slot = tvMeta.querySelector(".pv-tv-slot");
    if (!slot) {
      slot = document.createElement("div");
      slot.className = "pv-tv-slot";
      tvMeta.prepend(slot);
    }
    const syncTV = () => {
      slot.replaceChildren(buildPreview(matchType(tvTitle.textContent), "pv-tv"));
    };
    syncTV();
    new MutationObserver(syncTV).observe(tvTitle, { childList: true, characterData: true, subtree: true });
  }

  // 4. Index Page: "Selected Work" dynamic Bento cards (auto-detects loaded MongoDB cards)
  const workGrid = document.getElementById("grid");
  if (workGrid) {
    const enhanceWork = () => {
      workGrid.querySelectorAll(".card").forEach(card => {
        if (card.querySelector(".code-preview, img")) return;
        const txt = (card.querySelector("h3")?.textContent || "") + " " + (card.dataset.cat || "");
        card.prepend(buildPreview(matchType(txt), "pv-work"));
      });
    };
    enhanceWork();
    new MutationObserver(enhanceWork).observe(workGrid, { childList: true });
  }
})();