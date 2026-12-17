(() => {
  const ROUTES = [
    { id: "home", label: "Home", nav: "Home" },
    { id: "problem", label: "The meaning problem", nav: "01 Meaning" },
    { id: "ontology", label: "What an ontology is", nav: "02 Ontology" },
    { id: "context", label: "The context layer", nav: "03 Context layer" },
    { id: "ontorank", label: "OntoRank", nav: "04 OntoRank" },
    { id: "demo", label: "Live demo", nav: "05 Demo" },
    { id: "prod", label: "In production", nav: "06 Production" },
    { id: "join", label: "Join the community", nav: "Join" },
  ];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };
  const restartAnim = el => { el.style.animation = "none"; el.offsetHeight; el.style.animation = ""; };

  /* ---------------- Theme ---------------- */
  const root = document.documentElement;
  const knob = $("#themeKnob");
  const syncKnob = () => { knob.innerHTML = `<svg class="i" aria-hidden="true"><use href="#i-${root.dataset.theme === "light" ? "sun" : "moon"}"/></svg>`; };
  syncKnob();
  $("#themeToggle").addEventListener("click", () => {
    root.classList.add("theme-anim");
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    store.set("dug.theme", root.dataset.theme);
    syncKnob();
    setTimeout(() => root.classList.remove("theme-anim"), 500);
  });

  /* ---------------- Slides: each page is split into sections that can be shown one at a time ---------------- */
  // A new slide starts at each of these blocks.
  const SPLIT = ".page-head,.ig-head,.hero,.event,.topic-head,.callout,.gruber,.mv-split,.qa";
  const SLIDES = {};
  $$(".page").forEach(page => {
    const groups = [];
    [...page.children].forEach(el => {
      if (!groups.length || el.matches(SPLIT)) groups.push([]);
      groups[groups.length - 1].push(el);
    });
    SLIDES[page.dataset.page] = groups.map(els => {
      const s = document.createElement("div");
      s.className = "slide";
      page.insertBefore(s, els[0]);
      els.forEach(el => s.appendChild(el));
      const h = s.querySelector("[data-slide-title]") || s.querySelector("h1,h2") || s.querySelector("h3");
      s.dataset.title = h ? (h.dataset.slideTitle || h.textContent).replace(/\s+/g, " ").trim() : "";
      return s;
    });
  });

  let deckMode = store.get("dug.mode") !== "scroll";   // slide mode is the default
  let pageI = 0, slideI = 0, rendered = false;

  /* ---------------- Router: #/page or #/page/slide (1-based) ---------------- */
  $("#nav").innerHTML = ROUTES.map(r => `<a href="#/${r.id}" data-route="${r.id}">${r.nav}</a>`).join("");
  $("#dots").innerHTML = ROUTES.map(r => `<a href="#/${r.id}" data-route="${r.id}" aria-label="${r.label}"></a>`).join("");
  const parse = () => {
    const m = location.hash.match(/^#\/(\w+)(?:\/(\d+))?/) || [];
    const p = Math.max(0, ROUTES.findIndex(r => r.id === m[1]));
    const n = SLIDES[ROUTES[p].id].length;
    return { p, s: Math.min(n - 1, Math.max(0, (+m[2] || 1) - 1)) };
  };
  const go = (p, s) => { location.hash = `#/${ROUTES[p].id}${s > 0 ? `/${s + 1}` : ""}`; };

  function render() {
    const { p, s } = parse(), id = ROUTES[p].id, pageChanged = p !== pageI || !rendered;
    pageI = p; slideI = s; rendered = true;
    $$(".page").forEach(pg => (pg.hidden = pg.dataset.page !== id));
    $$("[data-route]").forEach(a => a.classList.toggle("active", a.dataset.route === id));
    $("#pageCount").textContent = `${p + 1} / ${ROUTES.length}`;
    const prev = ROUTES[p - 1], next = ROUTES[p + 1], pb = $("#prevBtn"), nb = $("#nextBtn");
    pb.classList.toggle("hide", !prev); nb.classList.toggle("hide", !next);
    if (prev) { pb.href = `#/${prev.id}`; $("#prevLbl").textContent = prev.label; }
    if (next) { nb.href = `#/${next.id}`; $("#nextLbl").textContent = next.label; }
    document.title = `${p === 0 ? "Genie Ontology" : ROUTES[p].label} | Stockholm Databricks User Group`;
    showSlide(pageChanged);
  }

  function showSlide(pageChanged) {
    const list = SLIDES[ROUTES[pageI].id], cur = list[slideI];
    list.forEach((sl, i) => sl.classList.toggle("cur", i === slideI));
    root.classList.toggle("deck-on", deckMode);
    if (deckMode) { restartAnim(cur); window.scrollTo({ top: 0, behavior: "instant" }); }
    else if (pageChanged && slideI === 0) window.scrollTo({ top: 0, behavior: "instant" });
    else cur.scrollIntoView({ behavior: pageChanged ? "instant" : "smooth", block: "start" });
    syncDeck();
  }

  function step(dir) {
    const n = SLIDES[ROUTES[pageI].id].length;
    if (dir > 0) {
      if (slideI < n - 1) go(pageI, slideI + 1);
      else if (ROUTES[pageI + 1]) go(pageI + 1, 0);
    } else if (slideI > 0) go(pageI, slideI - 1);
    else if (ROUTES[pageI - 1]) go(pageI - 1, SLIDES[ROUTES[pageI - 1].id].length - 1);
  }

  /* ---------------- Deck control bar ---------------- */
  const deck = document.createElement("div");
  deck.className = "deck";
  deck.innerHTML = `
    <button type="button" class="dk-btn" id="dkPrev" aria-label="Previous section">‹</button>
    <div class="dk-dots" id="dkDots"></div>
    <button type="button" class="dk-next" id="dkNext"><span class="dk-txt"><small id="dkNextKind">Next section</small><b id="dkNextLbl"></b></span><span class="dk-arr" aria-hidden="true">›</span></button>
    <span class="dk-sep"></span>
    <button type="button" class="dk-btn dk-mode" id="dkMode" title="Switch between slides and scrolling (S)"></button>
    <button type="button" class="dk-btn" id="dkFull" title="Full screen (F)" aria-label="Full screen">⛶</button>`;
  document.body.appendChild(deck);

  function syncDeck() {
    const list = SLIDES[ROUTES[pageI].id], n = list.length;
    $("#dkMode").textContent = deckMode ? "▤ Scroll" : "▣ Slides";
    $("#dkMode").setAttribute("aria-label", deckMode ? "Switch to scroll view" : "Switch to slide view");
    $("#dkDots").innerHTML = list.map((sl, i) =>
      `<button type="button" class="${i === slideI ? "on" : i < slideI ? "past" : ""}" data-s="${i}" title="${sl.dataset.title}" aria-label="Section ${i + 1}: ${sl.dataset.title}"></button>`).join("") +
      `<em>${slideI + 1} / ${n}</em>`;
    const last = slideI >= n - 1, nextRoute = ROUTES[pageI + 1];
    $("#dkNextLbl").textContent = !last ? list[slideI + 1].dataset.title : nextRoute ? nextRoute.label : "End of session";
    $("#dkNextKind").textContent = last ? "Next chapter" : "Next section";
    $("#dkNext").disabled = last && !nextRoute;
    $("#dkPrev").disabled = pageI === 0 && slideI === 0;
  }
  $("#dkPrev").addEventListener("click", () => step(-1));
  $("#dkNext").addEventListener("click", () => step(1));
  $("#dkDots").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (b) go(pageI, +b.dataset.s); });
  const toggleMode = () => {
    deckMode = !deckMode;
    store.set("dug.mode", deckMode ? "deck" : "scroll");
    showSlide(false);
  };
  $("#dkMode").addEventListener("click", toggleMode);
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  };
  $("#dkFull").addEventListener("click", toggleFull);

  // In scroll view, keep the deck in sync with the section on screen.
  const io = new IntersectionObserver(entries => {
    if (deckMode) return;
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const list = SLIDES[ROUTES[pageI].id], i = list.indexOf(en.target);
      if (i >= 0 && i !== slideI) {
        slideI = i;
        list.forEach((sl, k) => sl.classList.toggle("cur", k === i));
        history.replaceState(null, "", `#/${ROUTES[pageI].id}${i > 0 ? `/${i + 1}` : ""}`);
        syncDeck();
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  Object.values(SLIDES).flat().forEach(sl => io.observe(sl));

  window.addEventListener("hashchange", render);
  document.addEventListener("keydown", e => {
    const tgt = e.target instanceof Element ? e.target : document.body;
    if (tgt.closest("input,textarea,select") || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && deckMode && !tgt.closest("button"))) { e.preventDefault(); step(1); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); step(-1); }
    else if (k === "s" || k === "S") toggleMode();
    else if (k === "f" || k === "F") toggleFull();
  });

  /* ---------------- Flip cards ---------------- */
  $$(".flip").forEach(f => f.addEventListener("click", () => f.classList.toggle("flipped")));

  /* ---------------- One question, three answers ---------------- */
  const askBtn = $("#askBtn");
  askBtn.addEventListener("click", () => {
    const teams = $$(".team"), verdict = $("#verdict");
    teams.forEach(t => { t.classList.add("wait"); t.classList.remove("show"); });
    verdict.textContent = "";
    askBtn.disabled = true;
    teams.forEach((t, i) => setTimeout(() => {
      const b = $("b", t), target = +b.dataset.v.replace(/,/g, ""), t0 = performance.now();
      t.classList.remove("wait"); t.classList.add("show");
      const step = now => {
        const k = Math.min(1, (now - t0) / 900), v = Math.round(target * (1 - Math.pow(1 - k, 3)));
        b.textContent = v.toLocaleString("en-US");
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      if (i === teams.length - 1) setTimeout(() => {
        verdict.innerHTML = "Three trusted systems, three different answers. <b>Which one is right?</b>";
        askBtn.disabled = false; askBtn.textContent = "Ask again";
      }, 1000);
    }, i * 650));
  });

  /* ---------------- Knowledge check ---------------- */
  const QUIZ = [
    { q: "Business users get different answers from Genie for \"active subscriber\" depending on how they phrase the question.", fit: true,
      why: "This is the core Talk to Data problem: agree on the definition once, and every question uses it." },
    { q: "The data team wants a tool to design their star schema, keys and table relationships.", fit: false,
      why: "That's data modeling. It stays with data engineers, done in SQL. Genie Ontology works one level above it." },
    { q: "Agents should know that the fiscal year starts in July and which billing table is certified.", fit: true,
      why: "Business rules and authoritative sources are exactly the context an agent can't guess." },
    { q: "Fleet Ops wants a live simulation of every bike moving through the city, a digital twin.", fit: false,
      why: "Modeling real-world processes is a different problem. Genie Ontology is for answering business questions about data." },
    { q: "Leadership wants an org-chart style visual of the business as a hierarchy.", fit: false,
      why: "Visualizing the business as a hierarchy isn't what it's for. It gives agents a rich dictionary to draw on." },
  ];
  const quiz = $("#quiz"), answered = new Map();
  quiz.innerHTML = QUIZ.map((x, i) => `<div class="qz" data-i="${i}"><p>${x.q}</p>
    <div class="qbtns"><button type="button" data-a="1">Good fit</button><button type="button" data-a="0">Not a fit</button></div>
    <div class="fb"></div></div>`).join("");
  const updateScore = () => {
    const right = [...answered.values()].filter(Boolean).length;
    $("#quizScore").textContent = answered.size ? `Score: ${right} / ${answered.size} answered${answered.size === QUIZ.length ? " · done!" : ""}` : "";
  };
  quiz.addEventListener("click", e => {
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const row = b.closest(".qz"), i = +row.dataset.i, ok = (b.dataset.a === "1") === QUIZ[i].fit;
    $$("button", row).forEach(x => x.classList.toggle("pick", x === b));
    row.classList.remove("right", "wrong"); row.classList.add("done", ok ? "right" : "wrong");
    $(".fb", row).innerHTML = `<b>${ok ? "✓ Correct." : "Not quite."}</b> ${QUIZ[i].fit ? "Good fit." : "Not a fit."} ${QUIZ[i].why}`;
    answered.set(i, ok); updateScore();
  });

  /* ---------------- Architecture hotspots ---------------- */
  const ARCH = {
    sources: { tag: ["", "1 · Sources"], h: "Knowledge you already have", p: "Most business knowledge already exists, spread across many places. The context layer connects it instead of asking you to start over.",
      li: ["Lakehouse and federated data in Unity Catalog", "Notebooks, queries, dashboards, pipelines, models and agents", "Documents and business systems", "The experts who own and review definitions"] },
    modeled: { tag: ["red", "2 · Modeled ontology"], h: "Explicitly defined business semantics", p: "Context your teams define on purpose. It's the most authoritative input.",
      li: ["Metric Views: certified, reusable metric definitions", "Pages: the business glossary of concepts and taxonomies", "Domains: assets grouped by business unit, region or function", "Owners, reviews and certification"] },
    learned: { tag: ["blue", "3 · Learned ontology"], h: "Automatically discovered context", p: "Small pieces of business knowledge, called ontology snippets, learned from existing assets. It captures knowledge at a scale no one could write by hand.",
      li: ["Business rules, metric definitions, trusted sources", "Tribal knowledge hidden in notebooks and queries", "Respects the permissions of the source assets", "Can be promoted into modeled context"] },
    rank: { tag: ["gold", "4 · OntoRank"], h: "The most relevant context, per question", p: "Picks the right snippets and definitions for each user and question, much as PageRank does for web search.",
      li: ["Only context the user is allowed to see", "Ranked by authority: certification, popularity, author", "Filtered to what's relevant to this question"] },
    use: { tag: ["violet", "5 · Used by"], h: "One context layer for every consumer", p: "Genie answers in the company's own terms, and other agents and apps can use the same context instead of re-encoding business logic in prompts.",
      li: ["Genie experiences", "People browsing and maintaining definitions", "Your own agents and apps, through standard interfaces such as MCP where supported"] },
  };
  // Numbered markers in an SVG diagram that fill a detail panel next to it.
  const hotspots = (svgSel, detailSel, data, first) => {
    const show = k => {
      const a = data[k];
      $$(`${svgSel} .hs`).forEach(g => g.classList.toggle("on", g.dataset.hs === k));
      const d = $(detailSel);
      d.innerHTML = `<span class="tag ${a.tag[0]}">${a.tag[1]}</span><h3>${a.h}</h3><p>${a.p}</p><ul>${a.li.map(x => `<li>${x}</li>`).join("")}</ul>`;
      restartAnim(d);
    };
    $$(`${svgSel} .hs`).forEach(g => {
      g.addEventListener("click", () => show(g.dataset.hs));
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(g.dataset.hs); } });
    });
    show(first);
  };
  hotspots("#archSvg", "#archDetail", ARCH, "sources");

  /* ---------------- In production: P&L Genie space ---------------- */
  const BIZ = {
    sources: { tag: ["", "1 · Sources"], h: "Three systems, one P&L", p: "The numbers finance already owns, from the systems it already uses.",
      li: ["SAP ECC: financial postings and open orders", "SAP MDR: master data for accounts, companies and products", "Local mapping files: account hierarchies and sales channel mappings"] },
    pnl: { tag: ["red", "2 · One P&L"], h: "One version of the P&L", p: "Actual, budget, forecast and open orders are combined and reconciled once in the gold layer, so they compare like for like.",
      li: ["Same accounts, companies, products and channels for every scenario", "Actual vs budget and actual vs forecast without manual exports", "Open orders show what is coming next"] },
    rls: { tag: ["red", "3 · Row-level security"], h: "Everyone sees their slice", p: "Access follows your AD group. One space serves everyone, with no copies per team.",
      li: ["Filtered by line account, company, product and sales channel", "A country controller sees their companies, a channel lead sees their channel", "Joining or leaving a group changes access automatically"] },
    ask: { tag: ["violet", "4 · Ask"], h: "Ask in plain language", p: "Revenue, gross margin and variance are certified KPIs, defined once. Genie and dashboards give the same number.",
      li: ["Questions in finance terms, not table names", "Controllers, sales and leadership use the same space", "Answers show the logic behind them"] },
    slice: { tag: ["blue", "5 · Same question"], h: "Same question, different slice", p: "Two people ask the same question. Each gets a correct answer for the data they are allowed to see.",
      li: ["The definition of gross margin doesn't change", "The rows behind it depend on who is asking", "No one has to remember which filter to apply"] },
    scale: { tag: ["gold", "6 · Scale"], h: "200+ users today, 1,000 planned", p: "Growth means adding people to AD groups, not building new spaces or new reports.",
      li: ["Same space, same definitions, same security", "Onboarding a new team means mapping their AD group", "Certified KPIs keep answers consistent as usage grows"] },
  };
  const TECH = {
    sources: { tag: ["", "1 · Sources"], h: "SAP ECC, SAP MDR and mapping files", p: "Transactional, master and mapping data arrive on their own schedules.",
      li: ["SAP ECC: FI/CO postings for actuals, SD for open orders", "SAP MDR: account, company and product master data", "Mapping files (CSV / Excel) land in a Unity Catalog Volume", "Ingested with an SAP extract, and Auto Loader for files"] },
    medallion: { tag: ["", "2 · Bronze → Silver"], h: "Land raw, then conform", p: "Bronze keeps data as delivered. Silver cleans and conforms it, so gold only models.",
      li: ["Bronze: raw landing, replayable", "Silver: currency conversion, fiscal calendar, mappings applied", "Built with Lakeflow declarative pipelines on a schedule"] },
    gold: { tag: ["red", "3 · Gold"], h: "A P&L star schema", p: "One conformed fact with a scenario column, joined to shared dimensions.",
      li: ["fact_pnl: scenario = ACT, BUD, FC or OO (open orders)", "dim_account, dim_company, dim_product, dim_channel", "The same dimensions drive both analysis and security"] },
    rls: { tag: ["red", "4 · Row filter"], h: "Row-level security in Unity Catalog", p: "A row filter function on fact_pnl checks the caller's groups against a mapping table.",
      li: ["rls_mapping: AD group → allowed line accounts, companies, products, channels", "The filter uses is_account_group_member() for the current user", "Enforced for Genie, SQL and dashboards alike", "Groups are synced from Entra ID with SCIM"] },
    mv: { tag: ["gold", "5 · Metric View"], h: "pnl_metrics: certified definitions", p: "The Metric View sits on the filtered gold tables and defines the KPIs once.",
      li: ["Measures: revenue, COGS, gross margin, variance vs budget and forecast", "Dimensions: the four RLS dimensions, period and scenario", "Also feeds Genie Ontology as modeled context"] },
    consume: { tag: ["violet", "6 · Consume"], h: "A Genie space on a serverless SQL warehouse", p: "Genie queries the Metric View. The warehouse scales with the number of users.",
      li: ["Serverless SQL warehouse with autoscaling", "Query results are cached, so repeated questions are fast", "Sized for 200+ users today and 1,000 planned"] },
    identity: { tag: ["blue", "7 · Identity flow"], h: "Every query runs as the user", p: "Genie passes the signed-in user's identity to the warehouse, so the row filter always sees who is asking.",
      li: ["No shared service account in the query path", "The same rules apply in Genie, SQL editor and dashboards", "Audit logs show who saw which data"] },
  };
  hotspots("#bizSvg", "#bizDetail", BIZ, "sources");
  hotspots("#techSvg", "#techDetail", TECH, "sources");

  /* ---------------- Metric view tabs ---------------- */
  $$("[data-mv]").forEach(b => b.addEventListener("click", () => {
    $$("[data-mv]").forEach(x => x.classList.toggle("active", x === b));
    $$("[data-mvp]").forEach(p => (p.hidden = p.dataset.mvp !== b.dataset.mv));
  }));

  /* ---------------- OntoRank simulator ---------------- */
  // kind: mod = modeled, lrn = learned. allowed: user may see it. rel: relevant to the question. score: authority × usefulness (illustrative).
  const SNIPS = [
    { id: "a", kind: "mod", icon: "book", text: "First ride: a new member completes a ride within 14 days of joining.", meta: ["Page", "cert:Certified", "Growth team"], allowed: true, rel: true, score: 96 },
    { id: "b", kind: "mod", icon: "bars", text: "Metric View first_ride_rate: members with a first ride ÷ new members, by join cohort.", meta: ["Metric View", "cert:Certified", "Used by 85 people"], allowed: true, rel: true, score: 93 },
    { id: "c", kind: "mod", icon: "bars", text: "Metric View new_memberships: new members by channel (app, partner, corporate).", meta: ["Metric View", "cert:Certified", "Growth team"], allowed: true, rel: true, score: 90 },
    { id: "d", kind: "lrn", icon: "sparkle", text: "Corporate memberships are activated in bulk by the employer, often before the bikes are delivered.", meta: ["Learned", "from a team notebook", "B2B team"], allowed: true, rel: true, score: 79 },
    { id: "e", kind: "lrn", icon: "sparkle", text: "Monthly growth reports use calendar months, not fiscal periods.", meta: ["Learned", "from dashboards"], allowed: true, rel: true, score: 70 },
    { id: "f", kind: "lrn", icon: "sparkle", text: "First ride (legacy, 30-day window), from a retired 2024 dashboard.", meta: ["Learned", "rarely used", "superseded"], allowed: true, rel: true, score: 22 },
    { id: "g", kind: "lrn", icon: "sparkle", text: "Churn metrics exclude paused memberships.", meta: ["Learned", "Customer Care"], allowed: true, rel: false, score: 74 },
    { id: "h", kind: "mod", icon: "book", text: "Certified billing figures are in gold_billing.monthly.", meta: ["Page", "cert:Certified", "Finance"], allowed: true, rel: false, score: 92 },
    { id: "i", kind: "lrn", icon: "sparkle", text: "fleet_status_final_v3_REAL has the current bike locations.", meta: ["Learned", "tribal knowledge"], allowed: true, rel: false, score: 36 },
    { id: "j", kind: "mod", icon: "lock", text: "Salary bands by role.", meta: ["Page", "HR domain"], allowed: false, rel: false, score: 0 },
    { id: "k", kind: "lrn", icon: "lock", text: "Investor update draft: membership targets.", meta: ["Learned", "restricted document"], allowed: false, rel: true, score: 0 },
  ];
  const NARR = [
    "<b>Gather.</b> Genie looks through all the knowledge <b>this user is allowed to see</b>. Restricted content drops out before anything else happens, so context never widens access.",
    "<b>Rank.</b> The remaining knowledge is ranked by <b>authority and usefulness</b>, using signals such as certification, popularity and who wrote it.",
    "<b>Filter.</b> Only what's <b>relevant to this question</b> is kept: the certified First ride Page, the corporate-membership rule learned from a team notebook, the Metric Views that calculate both numbers, and the calendar-month rule. The legacy definition is relevant but outranked.",
    "<b>Answer.</b> The selected context goes to the agent, which answers <b>in the company's own terms</b> and shows which definitions it used.",
  ];
  const pool = $("#orPool"), narr = $("#orNarr"), ans = $("#orAnswer");
  const metaHtml = m => m.map(x => x.startsWith("cert:") ? `<i class="cert">✓ ${x.slice(5)}</i>` : `<i>${x}</i>`).join("");
  const snipHtml = s => `<div class="sn ${s.kind}" data-id="${s.id}">
      <span class="k"><svg class="i" aria-hidden="true"><use href="#i-${s.icon}"/></svg></span>
      <div><p>${s.text}</p><small>${metaHtml(s.meta)}</small></div>
      <span class="sc">${s.allowed ? `score ${s.score}<span class="bar"><i></i></span>` : `<span class="lock">no access</span>`}</span></div>`;
  let orStep = -1;

  function setOR(step) {
    orStep = step;
    pool.dataset.step = step;
    $$(".or-step").forEach(b => { const n = +b.dataset.step; b.classList.toggle("active", n === step); b.classList.toggle("done", n < step); });
    $("#orNext").textContent = step >= 3 ? "Replay ↺" : step < 0 ? "Start →" : "Next step →";
    narr.innerHTML = step < 0 ? "Press <b>Start</b> to see what Genie can draw on for this question." : NARR[step];

    let list = SNIPS.slice();
    if (step >= 1) list = list.filter(s => s.allowed).sort((a, b) => b.score - a.score);
    pool.innerHTML = list.map(snipHtml).join("");
    list.forEach(s => {
      const el = $(`[data-id="${s.id}"]`, pool);
      if (step === 0 && !s.allowed) el.classList.add("denied");
      if (step >= 2) el.classList.add(s.rel && s.score >= 60 ? "kept" : "drop");
    });
    requestAnimationFrame(() => list.forEach(s => {
      const bar = $(`[data-id="${s.id}"] .bar i`, pool);
      if (bar && step >= 1) bar.style.width = `${s.score}%`;
    }));
    if (step >= 1) $$(".sn", pool).forEach((el, i) => { el.style.animation = `fadeUp .45s ${i * 0.04}s both`; });

    ans.innerHTML = step >= 3 ? `<div class="or-answer"><p><b>New memberships rose 22% in May</b>, mostly corporate sign-ups from one large employer deal. Corporate members are activated before their bikes arrive, so fewer of them ride within 14 days, and <b>the overall first-ride rate fell from 63% to 52%</b>. The rate for app sign-ups was flat.</p>
      <div class="chip-row"><span class="chip ok">✓ First ride (Page)</span><span class="chip ok">✓ first_ride_rate</span><span class="chip ok">✓ new_memberships</span><span class="chip ok">✓ Corporate activation rule</span><span class="chip ok">✓ Calendar month</span></div></div>` : "";
  }
  $("#orNext").addEventListener("click", () => setOR(orStep >= 3 ? 0 : orStep + 1));
  $("#orReset").addEventListener("click", () => setOR(-1));
  $$(".or-step").forEach(b => b.addEventListener("click", () => setOR(+b.dataset.step)));
  setOR(-1);

  /* ---------------- Demo: build the context layer step by step ---------------- */
  const KNOWS = [
    { t: "Raw tables only", d: "Genie sees cryptic names like <code>ord_sts_cd</code> and <code>c_rgn</code>, and has to guess what they mean.", tone: "bad" },
    { t: "Knows what the data means", d: "Columns are described, codes like <code>'X'</code> are documented, and keys show how orders join to customers and products.", tone: "mid" },
    { t: "Knows how KPIs are calculated", d: "Revenue, active customers and return rate come from one metric view that excludes cancelled orders and test accounts.", tone: "mid" },
    { t: "Speaks the business language", d: "Glossary pages define terms like \"active customer\" and \"segment\" the way the business agreed.", tone: "mid" },
    { t: "Answers for this audience", d: "Instructions and example questions set the tone, the defaults and the expected format.", tone: "ok" },
  ];
  let built = 0;
  const setBuild = n => {
    built = n;
    $$("#buildSteps .bs").forEach(b => { const k = +b.dataset.b; b.classList.toggle("done", k <= n); b.classList.toggle("active", k === n); });
    $$("#stack .lay[data-l]").forEach(l => l.classList.toggle("on", +l.dataset.l <= n));
    const k = KNOWS[n], box = $("#knows");
    box.className = `knows ${k.tone}`;
    box.innerHTML = `<small>${n === 0 ? "BEFORE agent" : `AFTER agent · step ${n} of 4`}</small><b>${k.t}</b><p>${k.d}</p>`;
    restartAnim(box);
    $("#buildNext").textContent = n >= 4 ? "Show results →" : `Add step ${n + 1} →`;
  };
  $$("#buildSteps .bs").forEach(b => b.addEventListener("click", () => setBuild(+b.dataset.b)));
  $("#buildReset").addEventListener("click", () => setBuild(0));
  $("#buildNext").addEventListener("click", () => { if (built < 4) setBuild(built + 1); else step(1); });
  setBuild(0);

  // Count up the accuracy score whenever the results section is shown.
  const countScores = () => $$(".ba .big").forEach(el => {
    const to = +el.dataset.to, t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(to * k); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) countScores(); }), { threshold: 0.4 }).observe($(".ba"));

  render();
})();
