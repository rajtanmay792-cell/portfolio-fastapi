const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const make = (t, text = "", cls = "") => Object.assign(document.createElement(t), { textContent: text, className: cls });
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;

const GH = "https://github.com/rajtanmay792-cell";
const MAIL = "rajtanmay792@gmail.com";
const DISCORD = "tanmayraj_21";
const WA_NUMBER = ""; // Add digits with country code, e.g. "9198XXXXXXXX", to open WhatsApp directly
const safeUrl = u => { try { const x = new URL(u, location.origin); return ["http:", "https:"].includes(x.protocol) ? x.href : ""; } catch { return ""; } };

// 1. Preloader + kinetic hero letters (index page)
if ($("#load")) {
  $$("h1 span").forEach(s => {
    s.innerHTML = [...s.textContent].map((c, i) => `<i style="transition-delay:${i * 55}ms">${c}</i>`).join("");
  });
  const t0 = performance.now();
  (function count(t) {
    const p = Math.min((t - t0) / (calm ? 1 : 950), 1);
    $("#load").textContent = Math.round(100 * (1 - (1 - p) ** 3)) + "%";
    if (p < 1) return requestAnimationFrame(count);
    $("#load").classList.add("done");
    document.body.classList.add("ready");
  })(t0);
}

// 2. Scroll progress bar
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  if ($("#progress")) $("#progress").style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
}, { passive: true });

// 3. Spotlight + spring cursor
const m = { x: -999, y: -999 }, cur = { x: -999, y: -999, u: 0, v: 0 };
addEventListener("pointermove", e => {
  m.x = e.clientX; m.y = e.clientY;
  $("#spot")?.style.setProperty("--x", m.x + "px");
  $("#spot")?.style.setProperty("--y", m.y + "px");
  const el = e.target.closest("[data-label]");
  if ($("#cur")) {
    $("#cur").classList.toggle("big", !!el);
    $("#cur").textContent = el ? el.dataset.label : "";
  }
});
if (fine && !calm && $("#cur")) (function cursorLoop() {
  if (!document.hidden) {
    cur.u = (cur.u + (m.x - cur.x) * 0.2) * 0.65;
    cur.v = (cur.v + (m.y - cur.y) * 0.2) * 0.65;
    cur.x += cur.u; cur.y += cur.v;
    $("#cur").style.transform = `translate(${cur.x}px,${cur.y}px)`;
  }
  requestAnimationFrame(cursorLoop);
})();

// 4. Scroll reveal observer (reveals h2 headings inside section/footer + .rv cards)
const io = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) e.target.classList.add("in");
}), { threshold: 0.12 });
$$("section, footer, .rv").forEach(el => io.observe(el));

// 5. Icon-safe copy helpers, WhatsApp & Print PDF
async function copyWithRestore(btn, value, doneText) {
  try {
    await navigator.clipboard.writeText(value);
    const oldHtml = btn.innerHTML;
    btn.textContent = doneText;
    btn.classList.add("copied");
    setTimeout(() => { btn.innerHTML = oldHtml; btn.classList.remove("copied"); }, 1600);
  } catch {
    prompt("Copy:", value);
  }
}

function openWhatsApp() {
  if (WA_NUMBER) {
    const msg = encodeURIComponent("Hi Tanmay, I want a website quote with the flat 5%-45% direct contact discount.");
    return window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, "_blank", "noopener");
  }
  if ($("#book-dlg")) {
    $("#book-scope-pill").textContent = "WhatsApp / Direct Inquiry · Flat 5%–45% off";
    $("#book-note").textContent = "";
    $("#book-dlg").showModal();
  } else {
    $("#contact")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  }
}

$$(".copy-discord").forEach(b => b.addEventListener("click", () => copyWithRestore(b, DISCORD, "Copied")));
$$(".copy-mail").forEach(b => b.addEventListener("click", () => copyWithRestore(b, MAIL, "Copied")));
$$(".wa-btn").forEach(b => b.addEventListener("click", openWhatsApp));
$("#print-cv")?.addEventListener("click", () => window.print());
$("#print-cv-2")?.addEventListener("click", () => window.print());

// 6. Command Palette (Cmd+K / Ctrl+K)
const pal = $("#pal"), qIn = $("#q");
const go = s => () => $(s) ? $(s).scrollIntoView({ behavior: calm ? "auto" : "smooth" }) : (location.href = "index.html" + s);
const cmds = $("#pricing-page") ? [
  ["Home / Portfolio", () => location.href = "index.html#top"],
  ["Starting Packages", go("#tiers")],
  ["Example Value Bundle", go("#bundle")],
  ["Intro vs Market Table", go("#all-types")],
  ["Monthly Care & Add-Ons", go("#maintenance")],
  ["Quote Estimator", go("#estimator")],
  ["Platforms & Stacks", go("#platforms")],
  ["Copy Email", () => navigator.clipboard?.writeText(MAIL)],
  ["Open GitHub", () => window.open(GH, "_blank", "noopener")]
] : [
  ["Home / Top", go("#top")],
  ["All Website Types", go("#websites")],
  ["Selected Work", go("#work")],
  ["Pricing & Packages", () => location.href = "pricing.html"],
  ["Interactive Resume", go("#resume")],
  ["Download Resume PDF", () => window.print()],
  ["Publish New Project (Admin)", () => $("#admin-dlg")?.showModal()],
  ["Contact Me", go("#contact")],
  ["Copy Email", () => navigator.clipboard?.writeText(MAIL)],
  ["Open GitHub", () => window.open(GH, "_blank", "noopener")]
];

let sel = 0, shown = [];
function drawPal() {
  if (!pal) return;
  shown = cmds.filter(([n]) => n.toLowerCase().includes(qIn.value.toLowerCase()));
  sel = Math.max(0, Math.min(sel, shown.length - 1));
  $("#cmds").replaceChildren(...shown.map(([n, fn], i) => {
    const b = make("button", n, i === sel ? "on" : "");
    b.type = "button";
    b.onclick = () => { pal.close(); fn(); };
    return b;
  }));
}
function togglePal() {
  if (!pal) return;
  if (pal.open) return pal.close();
  $("#case")?.open && $("#case").close();
  $("#book-dlg")?.open && $("#book-dlg").close();
  qIn.value = ""; sel = 0; drawPal(); pal.showModal();
}
$("#open")?.addEventListener("click", togglePal);
qIn?.addEventListener("input", () => { sel = 0; drawPal(); });
pal?.addEventListener("click", e => e.target === pal && pal.close());
addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); togglePal(); }
  else if (pal?.open && ["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : shown.length - 1)) % (shown.length || 1); drawPal(); }
  else if (pal?.open && e.key === "Enter" && e.target === qIn && shown[sel]) { e.preventDefault(); pal.close(); shown[sel][1](); }
});

// 7. Portfolio Page Features
if ($("#grid")) {
  const box = $("#case");
  let current = null, allProjects = [], activeCat = "All";
  const post = u => fetch(u, { method: "POST" }).then(r => r.ok ? r.json() : null).catch(() => null);
  const stats = p => `${p.category} · ${p.likes ?? 0} likes · ${p.views ?? 0} views`;

  function renderProjects() {
    const q = ($("#search").value || "").toLowerCase().trim();
    $("#grid").replaceChildren();
    const list = allProjects.filter(p => {
      const catOk = activeCat === "All" || p.category === activeCat;
      const text = `${p.title} ${p.description} ${(p.tech || []).join(" ")}`.toLowerCase();
      return catOk && (!q || text.includes(q));
    });
    if (!list.length) return $("#grid").append(make("p", "No matching projects found."));
    list.forEach(p => {
      const el = make("button", "", "card rv in");
      el.type = "button";
      el.dataset.label = "VIEW";
      const meta = make("small", stats(p));
      const tags = make("div", "", "card-tags");
      (p.tech || []).slice(0, 4).forEach(t => tags.append(make("span", t)));
      el.append(meta, make("h3", p.title), make("p", p.description), tags);
      const paint = () => {
        meta.textContent = stats(p);
        if (current === p) {
          box.querySelector(".tags").textContent = (p.tech || []).join(" · ") + "  |  " + stats(p);
          $("#like").textContent = "♥ Like " + (p.likes ?? 0);
        }
      };
      el.onclick = async () => {
        current = p;
        $("#case-cat").textContent = p.category || "Project";
        $("#case-title").textContent = p.title;
        $("#case-desc").textContent = p.description;
        const area = box.querySelector(".links");
        area.replaceChildren();
        [["Live Demo", p.live], ["Source Code", p.code]].forEach(([label, u]) => {
          const clean = safeUrl(u);
          if (!clean) return;
          const a = make("a", label, "btn primary");
          a.href = clean; a.target = "_blank"; a.rel = "noopener";
          area.append(a);
        });
        $("#like").onclick = async () => { const r = await post(`/api/projects/${p.id}/like`); if (r) { p.likes = r.count; paint(); } };
        paint(); box.showModal();
        const r = await post(`/api/projects/${p.id}/view`);
        if (r) { p.views = r.count; paint(); }
      };
      el.onpointermove = e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.x + "px");
        el.style.setProperty("--my", e.clientY - r.y + "px");
        if (!calm) el.style.transform = `rotateY(${((e.clientX - r.x) / r.width - 0.5) * 9}deg) rotateX(${(0.5 - (e.clientY - r.y) / r.height) * 9}deg)`;
      };
      el.onpointerleave = () => { el.style.transform = ""; };
      $("#grid").append(el);
    });
  }

  async function loadProjects() {
    try {
      const r = await fetch("/api/projects");
      if (!r.ok) throw 0;
      allProjects = await r.json();
      const cats = ["All", ...new Set(allProjects.map(p => p.category).filter(Boolean))];
      $("#filters").replaceChildren(...cats.map(name => {
        const b = make("button", name, name === activeCat ? "btn sm on" : "btn sm");
        b.type = "button";
        b.onclick = () => { activeCat = name; $$("#filters button").forEach(x => x.classList.toggle("on", x === b)); renderProjects(); };
        return b;
      }));
      renderProjects();
    } catch {
      $("#grid").replaceChildren(make("p", "Projects could not load. Check that FastAPI is running."));
    }
  }
  $("#search").oninput = renderProjects;
  $("#close").onclick = () => box.close();
  box.onclick = e => e.target === box && box.close();
  loadProjects();
  fetch("/api/skills").then(r => r.ok ? r.json() : []).then(s => { if (s.length) $("#skills").textContent = s.join(" · "); }).catch(() => {});

  // Process Timeline
  [
    ["01 / Architect", "Define MongoDB collections, FastAPI contracts, and user flow before writing UI."],
    ["02 / Prototype", "Build responsive layouts, 3D motion, and high-contrast interfaces with zero bloat."],
    ["03 / Engineer", "Wire async endpoints, validation, authentication, and clean error handling."],
    ["04 / Ship", "Deploy live, verify real-device speed, monitor logs, and iterate fast."]
  ].forEach(([h, p], i) => {
    const el = make("div", "", "step rv");
    el.style.transitionDelay = i * 70 + "ms";
    el.append(make("h3", h), make("p", p));
    $("#journey").append(el);
    io.observe(el);
  });

  // Contact Form -> MongoDB
  $("#form").onsubmit = async e => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector("button");
    btn.disabled = true; $("#note").className = ""; $("#note").textContent = "Sending…";
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      if (!r.ok) throw 0;
      f.reset(); $("#note").className = "ok"; $("#note").textContent = "Message saved! Mention WhatsApp, Discord or Email for flat 5%–45% off.";
    } catch { $("#note").textContent = "Could not send. Email rajtanmay792@gmail.com directly."; }
    btn.disabled = false;
  };

  // Admin Project Publisher -> MongoDB
  const adminDlg = $("#admin-dlg");
  $("#admin-open")?.addEventListener("click", () => adminDlg.showModal());
  $("#admin-close")?.addEventListener("click", () => adminDlg.close());
  adminDlg?.addEventListener("click", e => e.target === adminDlg && adminDlg.close());
  $("#admin-form")?.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      title: fd.get("title"), category: fd.get("category"), description: fd.get("description"),
      tech: String(fd.get("tech") || "").split(",").map(s => s.trim()).filter(Boolean),
      live: fd.get("live") || null, code: fd.get("code") || null
    };
    $("#admin-note").className = ""; $("#admin-note").textContent = "Saving…";
    try {
      const r = await fetch("/api/projects", {
        method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Key": fd.get("admin_key") }, body: JSON.stringify(payload)
      });
      if (!r.ok) throw 0;
      e.target.reset(); $("#admin-note").className = "ok"; $("#admin-note").textContent = "Project published!";
      await loadProjects();
    } catch { $("#admin-note").textContent = "Failed. Check ADMIN_KEY or /api/projects header."; }
  });

  // Live Visit Counter
  fetch("/api/visit", { method: "POST" }).then(r => r.json()).then(d => {
    if (d.count) { $("#visits").textContent = d.count + " total visits"; $("#badge").hidden = false; }
  }).catch(() => {});
}

// 8. Pricing Page Features
if ($("#pricing-page")) {
  let currency = "INR", selectedScope = "";
  const fmt = n => currency === "INR" ? "₹" + Number(n).toLocaleString("en-IN") : "$" + Number(n).toLocaleString("en-US");

  function updatePrices() {
    const key = currency.toLowerCase();
    $$(".price").forEach(el => { el.textContent = fmt(el.dataset[key]); });
    $$(".p-alt").forEach(el => { el.textContent = el.dataset[key + "Alt"]; });
    $$(".m-price").forEach(el => { el.textContent = el.dataset[key + "Range"]; });
    $$(".addon strong").forEach(el => { el.textContent = "+" + fmt(el.dataset[key]) + "/mo"; });
    $$(".col-inr").forEach(el => el.classList.toggle("col-active", currency === "INR"));
    $$(".col-usd").forEach(el => el.classList.toggle("col-active", currency === "USD"));
    calcEstimate();
  }

  function calcEstimate() {
    const key = currency.toLowerCase();
    const baseOpt = $("#est-base").selectedOptions[0];
    const method = $("#est-method").value;
    const oneTime = Number(baseOpt.dataset[key]);
    let monthly = 0;
    const care = [];
    $$(".est-monthly:checked").forEach(cb => {
      monthly += Number(cb.dataset[key]);
      care.push(cb.value);
    });
    $("#est-total").textContent = fmt(oneTime);
    $("#est-monthly-total").textContent = fmt(monthly) + " / mo";
    $("#est-breakdown").textContent = `${baseOpt.value} · ${method}` + (care.length ? ` · Monthly: ${care.join(", ")}` : "");
    selectedScope = `${baseOpt.value} | Method: ${method} | Starting: ${fmt(oneTime)}` + (care.length ? ` | Monthly: ${care.join(", ")} (${fmt(monthly)}/mo)` : "") + ` | Eligible for flat 5%–45% off (${currency})`;
  }

  $$(".currency-switch button").forEach(b => {
    b.onclick = () => {
      currency = b.dataset.cur;
      $$(".currency-switch button").forEach(x => x.classList.toggle("on", x === b));
      updatePrices();
    };
  });

  $("#type-search")?.addEventListener("input", e => {
    const term = e.target.value.toLowerCase().trim();
    $$("#types-table tbody tr").forEach(row => {
      row.hidden = term && !row.cells[0].textContent.toLowerCase().includes(term);
    });
  });

  $("#est-base")?.addEventListener("change", calcEstimate);
  $("#est-method")?.addEventListener("change", calcEstimate);
  $$(".est-monthly").forEach(cb => cb.addEventListener("change", calcEstimate));

  const bookDlg = $("#book-dlg");
  function openBook(scopeText) {
    selectedScope = scopeText;
    $("#book-scope-pill").textContent = scopeText;
    $("#book-note").textContent = "";
    bookDlg.showModal();
  }
  $$(".book-tier").forEach(b => {
    b.onclick = () => openBook(`${b.dataset.tier} | Starting at ${fmt(b.dataset[currency.toLowerCase()])} | Flat 5%–45% off (${currency})`);
  });
  $$(".quote-row").forEach(b => {
    b.onclick = () => {
      const range = currency === "INR" ? b.dataset.inrRange : b.dataset.usdRange;
      openBook(`${b.dataset.scope} | ${range} | Flat 5%–45% off (${currency})`);
    };
  });
  $("#lock-estimate")?.addEventListener("click", () => { calcEstimate(); openBook(selectedScope); });
  $("#book-close")?.addEventListener("click", () => bookDlg.close());
  bookDlg?.addEventListener("click", e => e.target === bookDlg && bookDlg.close());

  $("#book-form")?.addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector("button"), fd = new FormData(f);
    btn.disabled = true; $("#book-note").className = ""; $("#book-note").textContent = "Sending…";
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          message: `[DISCOUNT QUOTE REQUEST: ${selectedScope}]\n\n${fd.get("message")}`
        })
      });
      if (!r.ok) throw 0;
      f.reset(); $("#book-note").className = "ok"; $("#book-note").textContent = "Quote saved to MongoDB! Mention WhatsApp, Discord or Email for flat 5%–45% off.";
    } catch { $("#book-note").textContent = "Could not send. Email rajtanmay792@gmail.com directly."; }
    btn.disabled = false;
  });

  updatePrices();
}
// Automatically attaches your private X-Admin-Key (stored only in your browser) to like/view/visit requests
(() => {
  const origFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input?.url || "";
    const key = localStorage.getItem("tr_admin_key");
    if (key && /\/api\/(projects\/[^/]+\/(like|view)|visit)(\?|$)/.test(url)) {
      const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
      headers.set("X-Admin-Key", key);
      init = { ...init, headers };
    }
    return origFetch(input, init);
  };
})();
