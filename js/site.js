/* Security (23-Nov-2026): the site's Content-Security-Policy blocks inline
   event handlers, so images that should disappear when they fail to load carry
   data-fallback="self" | "<selector of the ancestor to remove>" instead of
   onerror="...", and this one capturing listener does the removing. */
document.addEventListener("error", function (e) {
  var t = e.target, f = t && t.getAttribute && t.getAttribute("data-fallback");
  if (!f || t.tagName !== "IMG") return;
  var el = f === "self" ? t : t.closest(f);
  if (el) el.remove();
}, true);
/* Clickjacking guard: GitHub Pages cannot send X-Frame-Options or a
   frame-ancestors header, so refuse to render inside another site's frame. */
if (window.top !== window.self) {
  try { window.top.location.replace(window.self.location.href); }
  catch (err) { document.documentElement.style.display = "none"; }
}
/* ============================================================================
   site.js — renders every page from js/data.js and runs all behaviour.
   ----------------------------------------------------------------------------
   Content lives in data.js; this file never needs editing for content.
   Each page sets <body data-page="home|research|deals|tools|lab">. The shared
   chrome (nav, menu, detail sheet, command palette, contact, footer) is
   injected here so the five HTML files stay small.
   Live data: Ledger (/ledger/data/calls.json) for prices and the track record,
   data/deal-tracker.json for merger spreads. If either fails to load, the
   parts that need it simply don't appear.
   Motion: GSAP + ScrollTrigger + Lenis from a CDN. If they fail to load, or
   the visitor prefers reduced motion, everything is shown at rest.
   ========================================================================== */
(function () {
  "use strict";

  var D = (typeof siteData !== "undefined" && siteData) || {};   // data.js declares a top-level const
  var PAGE = document.body.getAttribute("data-page") || "home";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HAS_GSAP = !!(window.gsap && window.ScrollTrigger) && !REDUCED;
  var root = document.documentElement;
  var lenis = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function pct(v, dp) { if (v == null || isNaN(v)) return "—"; return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(dp == null ? 1 : dp) + "%"; }
  function cls(v) { return v > 0 ? "up" : v < 0 ? "down" : ""; }
  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00Z"); if (isNaN(d)) return iso;
    return d.getUTCDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  var ARROW = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6" stroke="currentColor" stroke-width="1.4"/></svg>';

  /* ---------- models: derive ticker, name, fair value, upside ---------- */
  var MODELS = (D.models || []).map(function (m, i) {
    var tk = (/\(([A-Z0-9.&-]+)\)/.exec(m.title || "") || [])[1] || null;
    var parts = (m.title || "").split(" — ");
    var name = parts[0].replace(/\s*\([^)]*\)\s*$/, "").trim();
    var raw = m.targetPrice || m.impliedValue || "";
    var um = /\(([~+−-]?)\s*([\d.]+)%\)/.exec(raw);
    var upside = um ? (um[1] === "−" || um[1] === "-" ? -1 : 1) * parseFloat(um[2]) : null;
    var fv = m.rating ? ((/~?[$₹][\d,]+/.exec(raw) || [""])[0]) : "";
    // Notes on Indian listed companies are published as valuation exercises: no rating, no price target
    // (SEBI treats ratings and targets on listed securities as research-analyst activity).
    var note = m.market === "India" && m.access === "private";      // full note shared privately until revealAfter
    var matured = m.access === "matured";                             // horizon ended: published in full, with its outcome
    return { i: i, src: m, id: tk || slug(name), tk: tk, name: name, kind: (parts[1] || "").trim(),
      fv: note ? "" : fv, upside: note ? null : upside, note: note, matured: matured, revealAfter: m.revealAfter || "",
      rating: note ? "NOTE" : (m.rating || ""), market: m.market || "", sector: m.sector || "", date: m.date || "", macro: !m.rating && !note };
  });
  var COVERED = MODELS.filter(function (m) { return !m.macro; });                 // every company with a note
  var RATED = MODELS.filter(function (m) { return !m.macro && !m.note; });        // companies that carry a rating (US)
  // inner-page titles: a line with a fact in it instead of the page's name (built from the data, so counts stay true)
  (function pageTitles() {
    var h = document.querySelector(".page-head h1[data-say]"); if (!h) return;
    var k = h.getAttribute("data-say"), n = { research: MODELS.length, tools: (D.tools || []).length, lab: (D.workbench || []).length }[k];
    var t = { research: n + " notes. Every US call marked to market.", tools: n + " apps I built for my own research. Free to use.", lab: n + " calculators. Your numbers, worked out live." }[k];
    if (n && t) h.textContent = t;
  })();
  function rClass(r) { return "r-" + (r && r !== "NOTE" ? r.toLowerCase() : "macro"); }
  function pill(r) { return '<span class="pill ' + rClass(r) + '">' + esc(r === "NOTE" ? "Valuation note" : (r || "Macro")) + "</span>"; }
  function num(sv) { var x = parseFloat(String(sv || "").replace(/[^\d.]/g, "")); return isFinite(x) ? x : null; }
  // When was the rating set, and at what price (from Ledger's latest call on that ticker)
  function asOf(m) {
    var c = LED && m.tk && LED[m.tk];
    if (c && c.rating === m.rating) return "Rated " + fmtDate(c.call_date) + " at " + (c.currency === "INR" ? "₹" : "$") + Number(c.price_at_call).toLocaleString();
    return m.date ? "Published " + m.date : "";
  }
  // Has the price moved through the rating since it was set? Compares the published fair value with today's price.
  function review(m) {
    var c = LED && m.tk && LED[m.tk], fvn = num(m.fv);
    if (!c || !fvn || m.note || m.matured || m.macro || c.rating !== m.rating || !c.live_price) return null;
    var implied = (fvn / c.live_price - 1) * 100, r = m.rating, out = false;
    if (r === "BUY" || r === "ACCUMULATE") out = implied < 5;
    else if (r === "HOLD") out = implied < -5 || implied > 15;
    else if (r === "REDUCE") out = implied > 5;
    return out ? { implied: implied, price: c.live_price, cur: c.currency === "INR" ? "₹" : "$", asof: c.as_of } : null;
  }
  function reviewPill(m) { var rv = review(m); return rv ? '<span class="pill r-review" title="Since this ' + esc(m.rating) + ' was set the price has moved to ' + rv.cur + Number(rv.price).toLocaleString() + ', where the published fair value implies ' + pct(rv.implied) + '. A follow-up note will re-rate it.">Price moved · ' + pct(rv.implied, 0) + ' to fair value</span>' : ""; }

  /* ---------- live data ------------------------------------------------- */
  var LED = null, CALLS = [], LOGGED = [];   // LOGGED: every public call, as the Ledger counts them; CALLS: those with enough prices to chart
  function getJSON(urls) {
    var u = urls.shift();
    var ctl = window.AbortController ? new AbortController() : null, timer = ctl ? setTimeout(function () { ctl.abort(); }, 5000) : 0;
    return fetch(u, { cache: "no-cache", signal: ctl ? ctl.signal : undefined }).then(function (r) { clearTimeout(timer); if (!r.ok) throw 0; return r.json(); })
      .catch(function (e) { if (urls.length) return getJSON(urls); throw e; });
  }
  var ledgerReady = window.fetch ? getJSON(["/ledger/data/calls.json", "https://debjitmukherjee.com/ledger/data/calls.json"]).then(function (d) {
    var yearAgo = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
    LOGGED = (d.calls || []).filter(function (c) { return !(c.market === "India" && c.call_date > yearAgo); });
    CALLS = LOGGED.filter(function (c) { return c.series && c.series.length > 1; });
    LED = {};
    CALLS.forEach(function (c) { var p = LED[c.ticker]; if (!p || c.call_date > p.call_date) LED[c.ticker] = c; });
    LED._updated = d.updated_at;
    return LED;
  }).catch(function () { LED = null; return null; }) : Promise.resolve(null);
  var TRACK = null;
  // A deal shows once its LinkedIn post has gone out: published is an ISO date or date-time (UTC); a future value keeps it hidden until then.
  function isOut(d) { var t = d && d.published ? Date.parse(d.published) : NaN; return isFinite(t) && t <= Date.now(); }
  var trackReady = window.fetch && (D.deals || []).length ? getJSON(["data/deal-tracker.json"]).then(function (j) { TRACK = j; return j; }).catch(function () { return null; }) : Promise.resolve(null);

  /* ---------- charts (SVG, pixel-space, themeable) ---------------------- */
  function sparkSVG(call) {
    if (!call) return "";
    var s = call.series.map(function (p) { return p.c; }), mn = Math.min.apply(0, s), mx = Math.max.apply(0, s), w = 110, h = 30;
    var d = s.map(function (v, i) { return (i ? "L" : "M") + (i / (s.length - 1) * w).toFixed(1) + " " + (h - 3 - (v - mn) / (mx - mn || 1) * (h - 6)).toFixed(1); }).join("");
    return '<svg class="spark" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" vector-effect="non-scaling-stroke" stroke="' + (s[s.length - 1] >= s[0] ? "var(--pos)" : "var(--neg)") + '"/></svg>';
  }
  function bigChart(call, host) {
    function draw() {
      var w = host.clientWidth || 600, h = 220, pr = 58, pb = 18, pt = 8;
      var s = call.series, vals = s.map(function (p) { return p.c; }).concat([call.price_at_call, call.target].filter(function (v) { return typeof v === "number"; }));
      var mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals), pad = (mx - mn) * .08 || 1; mn -= pad; mx += pad;
      var X = function (i) { return i / (s.length - 1) * (w - pr); }, Y = function (v) { return pt + (1 - (v - mn) / (mx - mn)) * (h - pt - pb); };
      var d = s.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.c).toFixed(1); }).join("");
      var cur = call.currency === "INR" ? "₹" : "$";
      var refs = "";
      if (typeof call.target === "number") refs += '<line class="ref t" x1="0" x2="' + (w - pr) + '" y1="' + Y(call.target) + '" y2="' + Y(call.target) + '"/><text class="t" x="' + (w - pr + 8) + '" y="' + (Y(call.target) + 3) + '">FV ' + cur + call.target.toLocaleString() + "</text>";
      refs += '<line class="ref c" x1="0" x2="' + (w - pr) + '" y1="' + Y(call.price_at_call) + '" y2="' + Y(call.price_at_call) + '"/><text x="' + (w - pr + 8) + '" y="' + (Y(call.price_at_call) + (Math.abs(Y(call.price_at_call) - Y(call.target || 0)) < 12 ? 14 : 3)) + '">CALL</text>';
      host.innerHTML = '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Price since the call">' +
        '<path class="a" d="' + d + "L" + X(s.length - 1) + " " + (h - pb) + "L0 " + (h - pb) + 'Z"/>' + refs + '<path class="p" d="' + d + '"/>' +
        '<text x="0" y="' + (h - 2) + '">' + esc(fmtDate(s[0].d)) + '</text><text x="' + (w - pr) + '" y="' + (h - 2) + '" text-anchor="end">' + esc(fmtDate(s[s.length - 1].d)) + "</text></svg>";
    }
    draw();
  }

  /* ---------- shared chrome -------------------------------------------- */
  var NAV = [["./", "Overview", "home"], ["research", "Research", "research"], ["deals", "Deals", "deals"], ["tools", "Tools", "tools"], ["thurro", "Data stories", "thurro"], ["lab", "Workbench", "lab"], ["about", "Profile", "about"]];
  var hero = D.hero || {};
  function buildChrome() {
    var links = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] === (PAGE === "method" ? "research" : PAGE === "desk" ? "tools" : PAGE) ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("");
    var nav = document.createElement("header");
    nav.className = "nav"; nav.id = "nav";
    nav.innerHTML =
      '<a class="brand" href="./" aria-label="' + esc(hero.name) + ' — home"><span class="brand-mark" aria-hidden="true">dm</span><span>' + esc(hero.name) + "<small>Independent equity research</small></span></a>" +
      '<nav class="nav-links" aria-label="Site pages">' + links + "</nav>" +
      '<div class="nav-right">' +
      '<button class="icon-btn pal-btn" id="pal-btn" type="button" aria-label="Search the site (Ctrl or Command K)"><svg viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.4"/><path d="m10.5 10.5 3.5 3.5" stroke="currentColor" stroke-width="1.4"/></svg><span>Search</span><kbd>' + (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K") + '</kbd></button>' +
      '<button class="icon-btn menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu">Menu</button></div>';
    document.body.insertBefore(nav, document.body.firstChild);

    var skip = document.createElement("a"); skip.className = "skip"; skip.href = "#main"; skip.textContent = "Skip to content";
    document.body.insertBefore(skip, nav);

    var mm = document.createElement("div"); mm.className = "mobile-menu"; mm.id = "mobile-menu";
    mm.innerHTML = "<div>" + NAV.map(function (n, i) { return '<a class="big" href="' + n[0] + '">' + n[1] + "<span>0" + (i + 1) + "</span></a>"; }).join("") + "</div>" +
      '<div class="mm-foot"><a class="btn btn-solid" href="' + esc(hero.resumeUrl) + '" target="_blank" rel="noopener">Download CV</a><a class="btn" href="mailto:' + esc(hero.email) + '">Email</a><a class="btn" href="' + esc(hero.linkedinUrl) + '" target="_blank" rel="noopener">LinkedIn</a></div>';
    document.body.appendChild(mm);

    var tail = document.createElement("div");
    tail.innerHTML =
      '<div class="scrim" id="scrim"></div>' +
      '<aside class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-lenis-prevent><div class="sheet-bar"><span class="mono" id="sheet-kicker"></span><button class="icon-btn" id="sheet-close" type="button" aria-label="Close">Close ✕</button></div><div class="sheet-body" id="sheet-body"></div></aside>' +
      '<div class="pal" id="pal" role="dialog" aria-modal="true" aria-label="Search the site" data-lenis-prevent><input id="pal-in" type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-label="Search the site" placeholder="Search a ticker, a deal, a tool, a page…" autocomplete="off" spellcheck="false" aria-controls="pal-list"><div class="pal-list" id="pal-list" role="listbox" aria-label="Results"></div><div class="pal-foot mono"><span>↑↓ move</span><span>↵ open</span><span>esc close</span></div></div>';
    while (tail.firstChild) document.body.appendChild(tail.firstChild);
    // liquid glass: a displacement map bends whatever sits behind the dock and panels (Chromium only; others keep the frosted look)
    if (window.chrome && !REDUCED && window.innerWidth > 820 && window.CSS && CSS.supports("backdrop-filter", "blur(1px)")) {
      var lg = document.createElement("div");
      lg.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lg" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="2" seed="11" result="n"/><feGaussianBlur in="n" stdDeviation="3" result="nb"/><feDisplacementMap in="SourceGraphic" in2="nb" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
      document.body.appendChild(lg.firstChild); root.classList.add("lg-ok");
    }

    // contact + footer close every page
    var first = (hero.name || "").split(" ")[0], last = (hero.name || "").split(" ").slice(1).join(" ");
    var c = document.createElement("section");
    c.className = "contact"; c.id = "contact"; c.setAttribute("aria-labelledby", "contact-title");
    var coffee = "Let’s get coffee.";
    c.innerHTML = '<div class="ct-marquee" aria-hidden="true"><div class="ct-track">' + new Array(7).join('<span>' + coffee.replace("coffee.", "<em>coffee.</em>") + '</span>') + '</div></div>' +
      '<div class="wrap"><div class="contact-top">' +
      '<div class="ct-copy"><h2 class="ct-title" id="contact-title">Get in touch.</h2>' +
      '<p class="ct-lede">I’m looking for equity research and investment banking internships. If you have twenty minutes, I’d like to hear how you would have rated one of my calls.</p>' +
      '<div class="contact-links" data-r>' +
      '<a href="mailto:' + esc(hero.email) + '">' + esc(hero.email) + "<span>EMAIL ↗</span></a>" +
      '<a href="' + esc(hero.linkedinUrl) + '" target="_blank" rel="noopener">LinkedIn<span>CONNECT ↗</span></a>' +
      '<a href="' + esc(hero.resumeUrl) + '" target="_blank" rel="noopener">Curriculum vitae<span>PDF ↓</span></a>' +
      '<a href="https://debjitmukherjee.com/ledger/" target="_blank" rel="noopener">Public track record<span>LEDGER ↗</span></a>' +
      '<a href="access">Request the Indian notes<span>RECRUITERS</span></a></div></div>' +
      '<div class="ec-stage" id="ec-stage">' +
        '<button class="ecard" id="ecard" type="button" aria-pressed="false" aria-label="Calling card for ' + esc(hero.name) + '. Press to turn it over.">' +
        '<span class="ec-in">' +
          '<span class="ec-face ec-front"><svg class="ec-guil" id="ec-guil-f" viewBox="0 0 856 540" preserveAspectRatio="none" aria-hidden="true"></svg><span class="ec-micro" aria-hidden="true"></span>' +
            '<span class="ec-top"><span>Independent equity research</span><span>No. ' + ("000" + COVERED.length).slice(-4) + '</span></span>' +
            '<span class="ec-chip" aria-hidden="true"></span><span class="ec-mono" aria-hidden="true">' + esc((first[0] || "") + (last[0] || "")) + '</span>' +
            '<span class="ec-name">' + esc(hero.name) + '</span><span class="ec-role">Equity research · Kolkata</span><span class="ec-glare" aria-hidden="true"></span></span>' +
          '<span class="ec-face ec-back"><svg class="ec-guil" id="ec-guil-b" viewBox="0 0 856 540" preserveAspectRatio="none" aria-hidden="true"></svg>' +
            '<span class="ec-rows"><span><i>Coverage</i>' + COVERED.length + ' companies · ' + RATED.length + ' rated</span><span><i>Email</i>' + esc(hero.email) + '</span><span><i>LinkedIn</i>in/debjit-mukherjee101</span><span><i>Study</i>B.Com (Hons), Amity Kolkata · CFA L1</span></span>' +
            '<span class="ec-sig">On the record.</span><span class="ec-glare" aria-hidden="true"></span></span>' +
        '</span></button>' +
        '<p class="ec-hint mono">' + (matchMedia("(pointer: fine)").matches ? "Tilt it · click to turn it over" : "Tap to turn it over") + '</p>' +
        '<p class="ec-note">The engraving is drawn from the coverage: ' + COVERED.length + ' loops for ' + COVERED.length + ' companies, ' + RATED.length + ' petals for ' + RATED.length + ' rated calls.</p>' +
      '</div></div></div>' +
      '<footer class="foot"><div class="wrap" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 32px"><p>© ' + new Date().getFullYear() + " " + esc(hero.name) + ". Student valuation work from public filings, published for learning and discussion. Nothing on this site is a recommendation to buy, sell or hold any security, or investment advice. I am not registered with SEBI as a research analyst or investment adviser, or with any other regulator. Notes on Indian listed companies carry no public rating or price target until their 12-month horizon has ended. Check each note for its holdings disclosure. Visits are counted with Google Analytics, without advertising features.</p><p>My research is AI-powered, and every call is mine. <a href='method#ai' style='text-decoration:underline;text-underline-offset:3px'>How I work</a></p><p>" + esc(hero.personalLine || "") + "</p></div></footer>";
    document.body.appendChild(c);
    engraveCard(COVERED.length, RATED.length);
  }


  /* ---------- the engraved calling card (contact, every page) ------------
     Guilloché bands are hypotrochoids drawn from the coverage counts: one loop
     per company in the outer rosette, one petal per rated call inside. The card
     tilts toward the pointer on a spring and turns over when pressed. */
  function engraveCard(nLoops, nPetals) {
    var card = $("#ecard"), stage = $("#ec-stage"); if (!card) return;
    var NS = "http://www.w3.org/2000/svg";
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function hypo(R, r, d, cx, cy, rot) {
      var k = (R - r) / r, turns = r / gcd(Math.round(R), Math.round(r)), N = Math.max(700, Math.round(turns * 180)), out = "";
      for (var i = 0; i <= N; i++) { var t = i / N * Math.PI * 2 * turns;
        out += (i ? "L" : "M") + (cx + (R - r) * Math.cos(t + rot) + d * Math.cos(k * t + rot)).toFixed(1) + " " + (cy + (R - r) * Math.sin(t + rot) - d * Math.sin(k * t + rot)).toFixed(1); }
      return out;
    }
    function el(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var a in attrs) n.setAttribute(a, attrs[a]); if (parent) parent.appendChild(n); return n; }
    function draw(svg, cx, cy, sc, dense) {
      var gid = "ecg-" + svg.id, defs = el("defs", {}, svg), g = el("linearGradient", { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      [["0", "#e9dfc6", ".6"], [".5", "#9db0c6", ".38"], ["1", "#c7aa6f", ".55"]].forEach(function (st) { el("stop", { offset: st[0], "stop-color": st[1], "stop-opacity": st[2] }, g); });
      var L = Math.max(nLoops, 5), P = Math.max(nPetals, 5), stroke = "url(#" + gid + ")";
      for (var j = 0; j < (dense ? 9 : 6); j++) el("path", { d: hypo(230 * sc, 230 * sc / L * 4, (58 + j * 7) * sc, cx, cy, j * .012), stroke: stroke, "stroke-width": j % 3 ? .35 : .6 }, svg);
      for (j = 0; j < 5; j++) el("path", { d: hypo(96 * sc, 96 * sc / P * 5, (30 + j * 5) * sc, cx, cy, j * .02), stroke: stroke, "stroke-width": .4 }, svg);
      var w = "";
      for (j = 0; j < 3; j++) { w += "M24 " + (40 + j * 5); for (var x = 24; x <= 832; x += 4) w += "L" + x + " " + (40 + j * 5 + Math.sin(x / 14 + j) * 3).toFixed(1); }
      for (j = 0; j < 3; j++) { w += "M24 " + (500 - j * 5); for (x = 24; x <= 832; x += 4) w += "L" + x + " " + (500 - j * 5 + Math.sin(x / 14 + j + 1) * 3).toFixed(1); }
      el("path", { d: w, stroke: stroke, "stroke-width": .4, opacity: .7 }, svg);
    }
    draw($("#ec-guil-f"), 640, 270, 1, true);
    draw($("#ec-guil-b"), 690, 300, .8, false);
    $(".ec-micro", card).textContent = new Array(41).join("ON THE RECORD \u00b7 " + (D.hero.name || "").toUpperCase() + " \u00b7 EQUITY RESEARCH \u00b7 ");
    // tilt on a spring (no library needed, so it works on every page)
    var cur = { rx: 0, ry: 0, mx: 50, my: 50 }, goal = { rx: 0, ry: 0, mx: 50, my: 50 }, vel = { rx: 0, ry: 0, mx: 0, my: 0 }, running = false, fine = matchMedia("(pointer: fine)").matches, t0 = performance.now();
    function tick(now) {
      var idle = !fine && !card.classList.contains("active");
      if (idle && !REDUCED) { var t = (now - t0) / 1000; goal.ry = Math.sin(t * .9) * 8; goal.rx = Math.cos(t * .7) * 4; goal.mx = 50 + Math.sin(t * .9) * 20; goal.my = 40 + Math.cos(t * .7) * 10; }
      var moving = false;
      for (var k in cur) { var f = (goal[k] - cur[k]) * .09; vel[k] = vel[k] * .78 + f; cur[k] += vel[k]; if (Math.abs(vel[k]) > .01 || Math.abs(goal[k] - cur[k]) > .02) moving = true; }
      card.style.setProperty("--rx", cur.rx.toFixed(2) + "deg"); card.style.setProperty("--ry", cur.ry.toFixed(2) + "deg");
      card.style.setProperty("--mx", cur.mx.toFixed(1) + "%"); card.style.setProperty("--my", cur.my.toFixed(1) + "%");
      if (moving || idle) requestAnimationFrame(tick); else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }
    if (!REDUCED) {
      stage.addEventListener("pointermove", function (e) {
        var b = card.getBoundingClientRect(), px = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), py = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
        card.classList.add("active"); goal.rx = (.5 - py) * 16; goal.ry = (px - .5) * 22; goal.mx = px * 100; goal.my = py * 100; kick();
      });
      stage.addEventListener("pointerleave", function () { card.classList.remove("active"); goal.rx = goal.ry = 0; goal.mx = goal.my = 50; kick(); });
      if (!fine && "IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) kick(); }).observe(stage);
    }
    card.addEventListener("click", function () { var on = card.getAttribute("aria-pressed") !== "true"; card.setAttribute("aria-pressed", on); card.classList.toggle("flipped", on); });
    // the coffee line drifts, and leans into the scroll
    var mq = $(".ct-track");
    // (the scroll skew on the marquee was cut in the motion trim)
  }

  /* ---------- theme, nav behaviour, clocks ------------------------------ */
  function setupNav() {
    var nav = $("#nav"), last = 0, mm = $("#mobile-menu"), mb = $("#menu-btn");
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      nav.classList.toggle("scrolled", y > 30);
      nav.classList.toggle("hide", PAGE !== "lab" && y > last && y > 400 && !mm.classList.contains("open"));
      last = y;
    }, { passive: true });
    function setMenu(open) {
      mm.classList.toggle("open", open);
      mb.setAttribute("aria-expanded", open); mb.textContent = open ? "Close" : "Menu";
      lock(open);
      if (open) { var a = $("a", mm); if (a) setTimeout(function () { a.focus(); }, 60); } else mb.focus();
    }
    mb.addEventListener("click", function () { setMenu(!mm.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mm.classList.contains("open")) setMenu(false); });
  }
  function lock(on) { if (lenis) { on ? lenis.stop() : lenis.start(); } document.body.style.overflow = on ? "hidden" : ""; }
  /* ---------- detail sheet ---------------------------------------------- */
  var sheetReturn = null;
  function openSheet(kicker, html, after) {
    var sh = $("#sheet"), body = $("#sheet-body");
    if (!sh.classList.contains("on")) { sheetReturn = document.activeElement; if (!(history.state && history.state.sheet)) history.pushState({ sheet: 1 }, ""); }
    $("#sheet-kicker").textContent = kicker;
    body.innerHTML = html; body.scrollTop = 0;
    sh.classList.add("on"); $("#scrim").classList.add("on"); lock(true);
    if (after) after(body);
    setTimeout(function () { $("#sheet-close").focus(); }, 60);
  }
  function closeSheet(fromHistory) {
    var sh = $("#sheet"); if (!sh.classList.contains("on")) return;
    sh.classList.remove("on"); $("#scrim").classList.remove("on"); lock(false);
    if (fromHistory !== true && history.state && history.state.sheet) history.back();
    else if (PAGE === "research" && location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (sheetReturn && sheetReturn.focus) sheetReturn.focus();
  }
  function setupSheet() {
    $("#sheet-close").addEventListener("click", closeSheet);
    window.addEventListener("popstate", function () {
      closeSheet(true);
      if (PAGE === "research" && location.hash) history.replaceState(null, "", location.pathname + location.search);
    });
    $("#scrim").addEventListener("click", function () { closeSheet(); closePal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closePal(); closeSheet(); }
      if (e.key === "Tab" && $("#pal").classList.contains("on")) { e.preventDefault(); $("#pal-in").focus(); return; }
      if (e.key === "Tab" && $("#sheet").classList.contains("on")) {
        var f = $$("a[href],button,input", $("#sheet")); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  function bullets(list) { return list && list.length ? '<ul class="bul">' + list.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" : ""; }
  function photos(list) {
    return list && list.length ? '<h4>Photos</h4><div class="photos">' + list.map(function (p) { return '<figure><img src="' + esc(p.src) + '" alt="' + esc(p.caption) + '" loading="lazy" data-fallback="figure"><figcaption>' + esc(p.caption) + "</figcaption></figure>"; }).join("") + "</div>" : "";
  }
  function paras(text) {
    // long research blurbs read better in short paragraphs: break every ~3 sentences
    var t = String(text || ""), out = [], start = 0, last = 0, re = /[.!?]["”)]?\s+(?=[A-Z0-9$₹“"(])/g, m;
    while ((m = re.exec(t))) { var end = m.index + m[0].length; if (end - start > 300) { out.push(t.slice(start, end).trim()); start = end; } last = end; }
    if (start < t.length) out.push(t.slice(start).trim());
    return out.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  function openResearch(m) {
    var s = m.src, call = LED && m.tk && LED[m.tk];
    var html = '<p class="mono mute">' + esc([m.sector, m.market, m.date].filter(Boolean).join(" · ")) + "</p>" +
      '<h2 id="sheet-title">' + esc(m.name) + "</h2>" +
      '<div class="sheet-meta">' + pill(m.rating) + reviewPill(m) +
        (m.matured ? '<span class="pill r-macro">Matured call</span>' : "") +
        (m.note ? '<span class="fv">Full note on request · public from ' + esc(fmtDate(m.revealAfter)) + "</span>" : (s.targetPrice || s.impliedValue ? '<span class="fv">' + esc(s.targetPrice || s.impliedValue) + "</span>" : "")) +
        (!m.note && !m.macro && asOf(m) ? '<span class="mono mute">' + esc(asOf(m)) + "</span>" : "") + (m.kind ? '<span class="mono mute">' + esc(m.kind) + "</span>" : "") + "</div>" +
      (call ? '<div class="big-chart"><div id="bc"></div><div class="chart-stats"><div><small>Since the call</small><b class="' + cls(call.return_pct) + '">' + pct(call.return_pct) + "</b></div><div><small>" + esc(call.benchmark) + '</small><b>' + pct(call.benchmark_return_pct) + "</b></div><div><small>Called " + esc(fmtDate(call.call_date)) + "</small><b>" + (call.currency === "INR" ? "₹" : "$") + Number(call.price_at_call).toLocaleString() + "</b></div></div></div>" : "") +
      (review(m) ? (function (rv) { return '<p class="sheet-flag">Price moved. Since this rating was set the price has moved to ' + rv.cur + Number(rv.price).toLocaleString() + " (" + esc(fmtDate(rv.asof)) + "), where the published fair value implies " + pct(rv.implied) + ". That is outside the " + esc(m.rating) + " band; the rating changes only through a published follow-up note.</p>"; })(review(m)) : "") +
      (m.note ? '<p class="sheet-flag">The full note on this Indian listed company, with its valuation, price target and Excel model, is shared privately with recruiters and employers on request. It is published here, with its outcome, once its 12-month horizon ends on ' + esc(fmtDate(m.revealAfter)) + '. Until then it carries no public rating or target. I am not registered with SEBI as a research analyst.</p>' : "") +
      (m.matured ? '<p class="sheet-flag">Matured call. This note was shared privately while it was live and published once its 12-month horizon ended on ' + esc(fmtDate(m.revealAfter)) + '. It is a historical record, not a current view or a recommendation.</p>' : "") +
      '<p class="quote">' + esc(s.thesis) + "</p>" +
      (m.note ? '' : '<div class="body">' + paras(s.detail) + '</div>') +
      (s.methodologyNote ? "<h4>How it's valued</h4><div class=\"body\"><p>" + esc(s.methodologyNote) + "</p></div>" : "") +
      (s.methods ? bullets(s.methods.map(function (x) { return x.role + " — " + x.method + (x.detail ? ": " + x.detail : ""); })) : "") +
      '<div class="sheet-actions">' +
      (m.note ? '<a class="btn btn-solid" href="access?note=' + encodeURIComponent(m.tk || "") + '">Request the full note <span class="arr">↗</span></a>' : "") +
      (s.fileUrl ? '<a class="btn btn-solid" href="' + esc(s.fileUrl) + '" target="_blank" rel="noopener">' + esc(s.fileLabel || "Read the report") + ' <span class="arr">↗</span></a>' : "") +
      (s.fileUrl2 ? '<a class="btn" href="' + esc(s.fileUrl2) + '" download>' + esc(s.fileLabel2 || "Download the model") + " ↓</a>" : "") +
      (m.market === "US" && m.rating && m.rating !== "NOTE" && m.tk ? '<a class="btn" href="calls/' + encodeURIComponent(m.tk) + '">One-page sheet</a>' : "") +
      (call ? '<a class="btn" href="https://debjitmukherjee.com/ledger/" target="_blank" rel="noopener">Track record ↗</a>' : "") + "</div>" +
      '<p class="note">' + esc("Student valuation work from public filings, published for learning and discussion. Nothing on this site is a recommendation to buy, sell or hold any security, or investment advice. I am not registered with SEBI as a research analyst or investment adviser, or with any other regulator. Notes on Indian listed companies carry no public rating or price target until their 12-month horizon has ended. Check each note for its holdings disclosure.") + " Prices are daily closes from Ledger.</p>";
    openSheet("Research · " + (m.tk || "Macro"), html, function () { if (call) bigChart(m.note ? Object.assign({}, call, { target: null }) : call, $("#bc")); });
    if (PAGE === "research") history.replaceState(null, "", "#" + m.id);
  }
  function liveLine(t) {
    return t.ticker + " $" + t.price.toFixed(2) + " against a $" + t.offer.toFixed(2) + " offer · spread " + pct(t.gross_spread * 100, 2) + " (" + (t.annualised * 100).toFixed(1) + "% annualised) · implied odds of closing " + Math.round(t.implied_prob * 100) + "%";
  }
  function arbLink(t) {
    return "lab#arb?offer=" + t.offer + "&price=" + t.price + "&div=" + (t.dividends_expected || 0) + "&days=" + t.days_to_close + "&brk=" + t.break_price.toFixed(2) + "&rf=" + ((TRACK.risk_free || 0) * 100).toFixed(2);
  }
  function openDeal(d) {
    var t = TRACK && d.live && TRACK.deals && TRACK.deals[d.id];
    var html = '<p class="mono mute">' + esc("Deal Decoded #" + d.series + " · " + d.market + " · " + d.sector) + "</p>" +
      '<h2 id="sheet-title">' + esc(d.title) + "</h2>" +
      '<div class="sheet-meta"><span class="pill ' + (d.status === "Pending" ? "live r-accumulate" : "r-hold") + '">' + esc(d.status) + '</span><span class="fv">' + esc(d.size) + "</span></div>" +
      '<dl class="keys">' + (d.keyNumbers || []).map(function (k) { return "<div><dt>" + esc(k.label) + "</dt><dd>" + esc(k.value) + "</dd></div>"; }).join("") + "</dl>" +
      '<p class="quote">' + esc(d.hook) + "</p>" +
      "<h4>Verdict</h4><div class=\"body\"><p>" + esc(d.verdict) + "</p></div>" +
      '<h4>Timeline</h4><div class="body"><p>' + esc("Announced " + fmtDate(d.announced) + " · " + d.closeLabel + " · " + d.acquirer + " → " + d.target + " · figures as of " + fmtDate(d.asOf)) + "</p></div>" +
      (t ? '<h4>Live spread</h4><p class="live-line">' + esc(liveLine(t)) + " · prices at the " + esc(fmtDate(t.as_of)) + " close</p>" : "") +
      '<div class="sheet-actions">' +
      (d.fileUrl ? '<a class="btn btn-solid" href="' + esc(d.fileUrl) + '" target="_blank" rel="noopener">' + esc((d.fileLabel || "Read the note").replace(" ↗", "")) + ' <span class="arr">↗</span></a>' : "") +
      (d.fileUrl2 ? '<a class="btn" href="' + esc(d.fileUrl2) + '" download>' + esc(d.fileLabel2 || "Download model") + " ↓</a>" : "") +
      (t ? '<a class="btn" href="' + esc(arbLink(t)) + '">Open in the spread calculator</a>' : "") + "</div>" +
      '<p class="note">Independent analysis from public filings; the author had no involvement in this transaction. Spread figures are informational, not a recommendation.</p>';
    openSheet("Deal Decoded #" + d.series, html);
  }
  function openGeneric(kicker, meta, title, sub, summary, list, pics, link) {
    openSheet(kicker, '<p class="mono mute">' + esc(meta) + '</p><h2 id="sheet-title">' + esc(title) + "</h2>" +
      (sub ? '<div class="sheet-meta"><span class="fv">' + esc(sub) + "</span></div>" : "") +
      (summary ? '<p class="quote">' + esc(summary) + "</p>" : "") + bullets(list) + photos(pics) +
      (link ? '<div class="sheet-actions"><a class="btn btn-solid" href="' + esc(link[0]) + '" target="_blank" rel="noopener">' + esc(link[1]) + "</a></div>" : ""));
  }

  /* ---------- command palette ------------------------------------------ */
  var palItems = [], palSel = 0, palShown = [];
  function buildPalIndex() {
    palItems = [];
    NAV.forEach(function (n) { palItems.push({ g: "Pages", k: "GO", t: n[1], h: "Page", run: function () { location.href = n[0]; } }); });
    MODELS.forEach(function (m) { palItems.push({ g: "Research", k: m.tk || "MACRO", t: m.name + (m.note ? " — valuation note" : m.rating ? " — " + m.rating + (m.fv ? " · FV " + m.fv : "") : ""), h: m.sector, q: m.src.thesis, run: function () { openResearch(m); } }); });
    (D.deals || []).filter(isOut).forEach(function (d) { palItems.push({ g: "Deals", k: "DEAL #" + d.series, t: d.title, h: d.status, run: function () { openDeal(d); } }); });
    (D.workbench || []).forEach(function (w) { palItems.push({ g: "Workbench", k: "CALC", t: w.name + " — " + w.type, h: "Open", run: function () { location.href = "lab#" + w.id; if (PAGE === "lab") location.reload(); } }); });
    (D.tools || []).filter(function (t) { return t.url; }).forEach(function (t) { palItems.push({ g: "Live tools", k: "APP", t: t.name + " — " + t.type, h: "Launch ↗", run: function () { window.open(t.url, "_blank", "noopener"); } }); });
    palItems.push({ g: "Actions", k: "ACCESS", t: "Request the private Indian notes", h: "Recruiters", run: function () { location.href = "access"; } });
    palItems.push({ g: "Actions", k: "CV", t: "Download the CV (PDF)", h: "File", run: function () { window.open(hero.resumeUrl, "_blank", "noopener"); } });
    palItems.push({ g: "Actions", k: "MAIL", t: "Email " + hero.email, h: "Contact", run: function () { location.href = "mailto:" + hero.email; } });
    palItems.push({ g: "Actions", k: "IN", t: "Open LinkedIn", h: "Contact", run: function () { window.open(hero.linkedinUrl, "_blank", "noopener"); } });
  }
  function renderPal(q) {
    q = (q || "").trim().toLowerCase();
    var words = q.split(/\s+/).filter(Boolean);
    palShown = palItems.filter(function (it) {
      var hay = (it.k + " " + it.t + " " + it.h + " " + it.g + " " + (it.q || "")).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
    if (!q) palShown = palShown.filter(function (it) { return it.g !== "Research" || MODELS.filter(function (m) { return m.src.featured; }).slice(0, 6).some(function (m) { return it.k === (m.tk || "MACRO") && it.t.indexOf(m.name) === 0; }); });
    palSel = 0;
    var list = $("#pal-list"), g = "";
    list.innerHTML = palShown.length ? palShown.map(function (it, i) {
      var head = it.g !== g ? '<p class="pal-group mono">' + esc(g = it.g) + "</p>" : "";
      return head + '<button class="pal-item' + (i === 0 ? " sel" : "") + '" type="button" role="option" id="pal-o' + i + '" aria-selected="' + (i === 0) + '" tabindex="-1" data-i="' + i + '"><span class="k">' + esc(it.k) + '</span><span class="t">' + esc(it.t) + '</span><span class="h">' + esc(it.h) + "</span></button>";
    }).join("") : '<p class="pal-empty">Nothing matches “' + esc(q) + "”.</p>";
    var inp = $("#pal-in"); if (palShown.length) inp.setAttribute("aria-activedescendant", "pal-o0"); else inp.removeAttribute("aria-activedescendant");
  }
  var palReturn = null;
  function openPal() { palReturn = document.activeElement; var p = $("#pal"); p.classList.add("on"); $("#scrim").classList.add("on"); lock(true); var i = $("#pal-in"); i.value = ""; renderPal(""); i.focus(); }
  function closePal() { var p = $("#pal"); if (!p.classList.contains("on")) return; p.classList.remove("on"); if (!$("#sheet").classList.contains("on")) { $("#scrim").classList.remove("on"); lock(false); } if (palReturn && palReturn.focus && document.contains(palReturn)) palReturn.focus(); }
  function runPal(i) { var it = palShown[i]; if (!it) return; closePal(); it.run(); }
  function setupPal() {
    buildPalIndex();
    $("#pal-btn").addEventListener("click", openPal);
    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#pal").classList.contains("on") ? closePal() : openPal(); }
    });
    var inp = $("#pal-in"), list = $("#pal-list");
    inp.addEventListener("input", function () { renderPal(inp.value); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (!palShown.length) return;
        palSel = (palSel + (e.key === "ArrowDown" ? 1 : -1) + palShown.length) % palShown.length;
        $$(".pal-item", list).forEach(function (b, i) { b.classList.toggle("sel", i === palSel); b.setAttribute("aria-selected", i === palSel); if (i === palSel) b.scrollIntoView({ block: "nearest" }); });
        inp.setAttribute("aria-activedescendant", "pal-o" + palSel);
      } else if (e.key === "Enter") { e.preventDefault(); runPal(palSel); }
    });
    list.addEventListener("click", function (e) { var b = e.target.closest(".pal-item"); if (b) runPal(+b.getAttribute("data-i")); });
  }

  /* ---------- tape ------------------------------------------------------ */
  function renderTape() {
    var host = $("#tape"); if (!host || !(D.ticker || []).length) return;
    var glyph = { up: "▲", down: "▼", flat: "■" };
    var items = D.ticker.map(function (t) {
      var page = (t.page || "index.html").replace(".html", ""); if (page === "index") page = "./";
      var m = MODELS.filter(function (x) { return x.tk === t.label; })[0];
      if (m && m.note) t = { label: t.label, value: "VALUATION NOTE · " + m.date.toUpperCase(), direction: "flat" };
      else if (m && review(m)) t = { label: t.label, value: t.value + " · PRICE MOVED", direction: t.direction };
      return '<a href="' + esc(m ? "research#" + m.id : page + (t.sectionId ? "#" + t.sectionId : "")) + '"' + (m ? ' data-open="' + esc(m.id) + '"' : "") + '><i class="' + esc(t.direction) + '">' + (glyph[t.direction] || "■") + "</i><b>" + esc(t.label) + "</b>" + esc(t.value) + "</a>";
    }).join("");
    var paused = host.classList.contains("paused");
    host.innerHTML = '<button class="tape-pause" type="button" aria-pressed="' + paused + '">' + (paused ? "Play" : "Pause") + '<span class="sr-only"> the moving ticker</span></button><div class="tape-track">' + items + '</div><div class="tape-track" aria-hidden="true">' + items.replace(/<a /g, '<a tabindex="-1" ') + "</div>";
    if (!host._pz) { host._pz = 1; host.addEventListener("click", function (e) { var b = e.target.closest(".tape-pause"); if (!b) return; var on = host.classList.toggle("paused"); b.setAttribute("aria-pressed", on); b.firstChild.textContent = on ? "Play" : "Pause"; }); }
  }
  // any [data-open="TICKER"] opens the research sheet in place
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-open]"); if (!a) return;
    var m = MODELS.filter(function (x) { return x.id === a.getAttribute("data-open"); })[0];
    if (m) { e.preventDefault(); openResearch(m); }
  });

  /* ---------- hero ------------------------------------------------------ */
  function splitWords(node, emLast) {
    var words = node.textContent.trim().split(/\s+/);
    node.setAttribute("aria-label", words.join(" "));
    node.innerHTML = words.map(function (w, i) { var inner = emLast && i === words.length - 1 ? "<em>" + esc(w) + "</em>" : esc(w); return '<span class="w" aria-hidden="true"><span>' + inner + "</span></span>"; }).join(" ");
    return $$(".w > span", node);
  }
  /* ---------- home sections --------------------------------------------- */
  function distHTML(list) {
    var order = ["BUY", "ACCUMULATE", "HOLD", "REDUCE"], n = {};
    list.forEach(function (m) { n[m.rating] = (n[m.rating] || 0) + 1; });
    return '<div class="dist" role="img" aria-label="' + order.map(function (r) { return (n[r] || 0) + " " + r; }).join(", ") + '">' + order.filter(function (r) { return n[r]; }).map(function (r) { return '<span class="d-' + r.toLowerCase() + '" style="flex:' + n[r] + '">' + n[r] + "</span>"; }).join("") + "</div>" +
      '<div class="dist-legend mono">' + order.filter(function (r) { return n[r]; }).map(function (r) { return "<span>" + r + " " + n[r] + "</span>"; }).join("") + "</div>";
  }
  var GLYPHS = {
    line: '<path class="g-m" d="M0 90h400M0 60h400M0 30h400"/><path class="g-s" d="M0 96 40 80 80 86 120 58 160 66 200 40 240 50 280 26 320 34 360 14 400 20"/>',
    bars: '<g class="g-d">' + [50, 72, 38, 84, 60, 92, 46, 70, 30, 64, 80, 54].map(function (h, j) { return '<rect x="' + (14 + j * 32) + '" y="' + (108 - h) + '" width="18" height="' + h + '" rx="2"' + (j === 5 ? ' class="g-f"' : "") + "/>"; }).join("") + "</g>",
    curve: '<path class="g-m" d="M20 100 380 100M20 20v80"/><path class="g-s" d="M20 96C120 92 160 30 380 22"/><circle class="g-f" cx="186" cy="56" r="4"/>',
    heat: '<g class="g-d">' + Array.apply(0, Array(40)).map(function (_, j) { var on = [3, 12, 13, 22, 23, 24, 33].indexOf(j) > -1; return '<rect x="' + (16 + (j % 10) * 37) + '" y="' + (14 + Math.floor(j / 10) * 24) + '" width="33" height="20" rx="3"' + (on ? ' class="g-f"' : ' opacity="' + (.25 + ((j * 7) % 10) / 14) + '"') + "/>"; }).join("") + "</g>",
    flow: [0, 1, 2, 3, 4].map(function (j) { return '<path class="' + (j === 2 ? "g-s" : "g-m") + '" d="M0 ' + (20 + j * 20) + "C100 " + (10 + j * 26) + " 200 " + (60 - j * 6) + " 400 " + (16 + j * 22) + '"/>'; }).join(""),
    ten: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { return '<path class="' + (j === 3 ? "g-s" : "g-m") + '" d="M0 ' + (104 - j * 6) + " C140 " + (100 - j * 7) + " 260 " + (90 - j * 9) + " 400 " + (84 - j * 8) + '"/>'; }).join(""),
    field: '<g class="g-d">' + [[60, 220], [120, 180], [90, 150], [150, 190]].map(function (b, j) { return '<rect x="' + b[0] + '" y="' + (18 + j * 24) + '" width="' + b[1] + '" height="14" rx="3"' + (j === 1 ? ' class="g-f"' : "") + "/>"; }).join("") + '</g><path class="g-s" d="M228 8v104" stroke-dasharray="3 4"/>',
    sweep: '<g class="g-d">' + [92, 78, 63, 47, 30, 14].map(function (h, j) { return '<rect x="' + (40 + j * 58) + '" y="' + (108 - h) + '" width="30" height="' + h + '" rx="3"/>'; }).join("") + '</g><path class="g-s" d="M40 96 98 84 156 70 214 54 272 38 330 20 370 10"/>',
    merge: '<circle class="g-m" cx="160" cy="60" r="44"/><circle class="g-s" cx="240" cy="60" r="44"/><path class="g-f" d="M200 41.700000000000003a44 44 0 0 1 0 36.6a44 44 0 0 1 0-36.6Z" opacity=".7"/>',
    spread: '<path class="g-m" d="M0 30H400"/><path class="g-s" d="M0 96C80 92 120 60 180 52S300 38 400 32"/><path class="g-m" d="M300 30v9" /><circle class="g-f" cx="400" cy="32" r="4"/><circle class="g-f" cx="180" cy="52" r="3"/>',
    band: '<rect class="g-d" x="30" y="48" width="90" height="24" rx="4" opacity=".5"/><rect class="g-d" x="124" y="48" width="110" height="24" rx="4"/><rect class="g-f" x="238" y="48" width="60" height="24" rx="4" opacity=".55"/><rect class="g-f" x="302" y="48" width="68" height="24" rx="4"/><path class="g-s" d="M212 34v52"/>'
  };
  var GLYPH_FOR = { Meridian: "flow", MarketPulse: "bars", Ledger: "line", Abacus: "heat", Tenline: "ten", Tenor: "curve", Covenant: "sweep", Redline: "band", rdcf: "curve", lbo: "sweep", merger: "merge", arb: "spread", ff: "field", hurdle: "band" };
  function glyph(key, i) {
    var keys = Object.keys(GLYPHS), g = GLYPHS[GLYPH_FOR[key]] || GLYPHS[keys[i % keys.length]];
    return '<div class="tool-glyph" aria-hidden="true"><svg viewBox="0 0 400 120" preserveAspectRatio="none">' + g + "</svg></div>";
  }
  function toolCard(t, i) {
    return '<button class="card" type="button" data-tool="' + i + '" data-r>' + glyph(t.name, i) + '<div class="card-top mono"><span>' + esc(t.type) + '</span><span class="pill ' + (t.status === "live" ? "live r-accumulate" : "r-macro") + '">' + esc(t.status) + "</span></div><h3>" + esc(t.name) + "</h3><p>" + esc(t.summary) + '</p><div class="card-foot mono"><span>How it works</span><span class="go">' + ARROW + "</span></div></button>";
  }
  function benchCard(w, i) {
    return '<a class="card" href="lab#' + esc(w.id) + '" data-r>' + glyph(w.id, i) + '<div class="card-top mono"><span>' + esc(w.type) + '</span><span class="pill r-hold">In-site</span></div><h3>' + esc(w.name) + "</h3><p>" + esc(w.summary) + '</p><div class="card-foot mono"><span>Open calculator</span><span class="go">' + ARROW + "</span></div></a>";
  }
  function renderTools() {
    var a = $("#tools-grid"), b = $("#bench-grid");
    if (a) {
      var list = (D.tools || []); if (a.hasAttribute("data-limit")) list = list.slice(0, +a.getAttribute("data-limit"));
      a.innerHTML = list.map(toolCard).join("");
      a.addEventListener("click", function (e) {
        var c = e.target.closest("[data-tool]"); if (!c) return; var t = D.tools[+c.getAttribute("data-tool")];
        openGeneric("Live tool", t.type, t.name, t.status === "live" ? "Live — runs in the browser, no sign-up" : "In build", t.summary, t.features, null, t.url ? [t.url, "Launch " + t.name + " ↗"] : null);
      });
    }
    if (b) b.innerHTML = (D.workbench || []).map(benchCard).join("");
  }
  function dealCard(d) {
    return '<button class="card deal" type="button" data-deal="' + esc(d.id) + '" data-r><div class="card-top mono"><span>' + esc("Deal Decoded #" + d.series + " · " + d.market + " · " + d.sector) + '</span><span class="pill ' + (d.status === "Pending" ? "live r-accumulate" : "r-hold") + '">' + esc(d.status) + "</span></div>" +
      '<div class="deal-grid"><div style="display:flex;flex-direction:column;gap:16px"><h3>' + esc(d.title) + '</h3><p class="mono mute">' + esc(d.size) + '</p><p class="hook">' + esc(d.hook) + '</p><p class="live-line" data-live></p></div>' +
      '<dl class="keys">' + (d.keyNumbers || []).map(function (k) { return "<div><dt>" + esc(k.label) + "</dt><dd>" + esc(k.value) + "</dd></div>"; }).join("") + "</dl></div>" +
      '<div class="card-foot mono"><span>' + esc(d.closeLabel) + ' · read the verdict</span><span class="go">' + ARROW + "</span></div></button>";
  }
  function renderDeals() {
    var host = $("#deals-grid"); if (!host) return;
    var list = (D.deals || []).filter(isOut).sort(function (a, b) { return b.series - a.series; });
    host.innerHTML = list.map(dealCard).join("");
    host.addEventListener("click", function (e) { var c = e.target.closest("[data-deal]"); if (!c) return; openDeal(list.filter(function (d) { return d.id === c.getAttribute("data-deal"); })[0]); });
    var cnt = $("#deals-count"); if (cnt) cnt.textContent = list.length + " breakdowns · " + list.filter(function (d) { return d.status === "Pending"; }).length + " live";
    trackReady.then(function (T) {
      var body = $("#tracker-body"), sec = $("#tracker");
      var rows = list.filter(function (d) { return d.live && T && T.deals && T.deals[d.id]; });
      rows.forEach(function (d) { var t = T.deals[d.id], n = $('[data-deal="' + d.id + '"] [data-live]'); if (n) n.textContent = "LIVE · " + liveLine(t); });
      if (!body || !sec) return;
      if (!rows.length) { sec.hidden = true; return; }
      sec.hidden = false;
      body.innerHTML = rows.map(function (d) {
        var t = T.deals[d.id];
        return '<tr tabindex="0" data-deal-row="' + esc(d.id) + '"><td class="nm">' + esc(d.title) + "<small>" + esc(t.ticker) + '</small></td><td class="r" data-label="Offer">$' + t.offer.toFixed(2) + '</td><td class="r" data-label="Price">$' + t.price.toFixed(2) + '</td><td class="r up" data-label="Gross spread">' + pct(t.gross_spread * 100, 2) + '</td><td class="r" data-label="Annualised">' + (t.annualised * 100).toFixed(1) + '%</td><td class="r" data-label="Implied odds">' + Math.round(t.implied_prob * 100) + '%</td><td class="r" data-label="Expected close">' + esc(fmtDate(t.expected_close)) + '</td><td class="r" data-label="To go">' + t.days_to_close + 'd</td><td class="r" data-label="Model it"><a class="btn btn-sm" href="' + esc(arbLink(t)) + '">Calculator</a></td></tr>';
      }).join("");
      var u = $("#tracker-updated"); if (u && T.updated_at) u.textContent = "Updated " + T.updated_at + ".";
      body.addEventListener("click", function (e) { if (e.target.closest("a")) return; var r = e.target.closest("[data-deal-row]"); if (r) openDeal(list.filter(function (d) { return d.id === r.getAttribute("data-deal-row"); })[0]); });
    });
  }
  function renderExperience() {
    if (PAGE === "home" || PAGE === "about") return;   // drawn by js/home.js and js/about.js
    var host = $("#experience"); if (!host) return;
    host.innerHTML = (D.experience || []).map(function (x, i) {
      return '<button class="tl-item" type="button" data-x="' + i + '" data-r><span class="mono mute">' + esc(x.dates) + "<br>" + esc(x.location || "") + "</span><span><h3>" + esc(x.company) + '</h3><p class="mono">' + esc(x.role) + '</p></span><span class="tl-sum">' + esc(x.summary) + '</span><span class="row-go" aria-hidden="true">' + ARROW + "</span></button>";
    }).join("");
    host.addEventListener("click", function (e) { var b = e.target.closest("[data-x]"); if (!b) return; var x = D.experience[+b.getAttribute("data-x")]; openGeneric("Experience", x.dates + " · " + (x.location || ""), x.company, x.role, x.summary, x.bullets, x.photos, x.link ? [x.link, x.linkLabel || "Open ↗"] : null); });
  }
  function renderLeadership() {
    if (PAGE === "home" || PAGE === "about") return;   // drawn by js/home.js and js/about.js
    var f = $("#lead-feature"), g = $("#lead-grid"); if (!g) return;
    var feat = (D.leadership || []).filter(function (l) { return l.featured; })[0], rest = (D.leadership || []).filter(function (l) { return !l.featured; });
    if (f && feat) f.innerHTML = '<div class="feature" data-r><div><span class="pill live r-accumulate">' + esc(feat.years) + "</span><h3>" + esc(feat.role + ", " + feat.organization) + '</h3><p style="color:var(--ink-2)">' + esc(feat.summary) + "</p></div><ul>" + (feat.bullets || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></div>";
    g.innerHTML = rest.map(function (l, i) {
      var p = (l.photos || [])[0];
      return '<button class="card" type="button" data-l="' + i + '" data-r>' + (p ? '<div class="photos" style="grid-template-columns:1fr"><figure style="border:0"><img src="' + esc(p.src) + '" alt="' + esc(p.caption) + '" loading="lazy" data-fallback=".photos"></figure></div>' : "") +
        '<div class="card-top mono"><span>' + esc(l.years) + "</span></div><h3>" + esc(l.role) + '</h3><p class="mono mute" style="font-size:11px">' + esc(l.organization) + "</p><p>" + esc(l.summary) + '</p><div class="card-foot mono"><span>Details</span><span class="go">' + ARROW + "</span></div></button>";
    }).join("");
    g.addEventListener("click", function (e) { var b = e.target.closest("[data-l]"); if (!b) return; var l = rest[+b.getAttribute("data-l")]; openGeneric("Leadership", l.years, l.role, l.organization, l.summary, l.bullets, l.photos); });
  }
  function renderEducation() {
    if (PAGE === "home" || PAGE === "about") return;   // drawn by js/home.js and js/about.js
    var host = $("#education"); if (!host) return;
    host.innerHTML = (D.education || []).map(function (x, i) {
      return '<button class="tl-item" type="button" data-e="' + i + '" data-r><span class="mono mute">' + esc(x.years) + "</span><span><h3>" + esc(x.institution) + '</h3><p class="mono">' + esc(x.degree) + '</p></span><span class="tl-sum">' + esc(x.focus) + '</span><span class="row-go" aria-hidden="true">' + ARROW + "</span></button>";
    }).join("");
    host.addEventListener("click", function (e) { var b = e.target.closest("[data-e]"); if (!b) return; var x = D.education[+b.getAttribute("data-e")]; openGeneric("Education", x.years, x.institution, x.degree, x.detail, x.bullets); });
    var c = $("#credentials");
    if (c) c.innerHTML = (D.credentials || []).map(function (x) {
      return '<div class="cred" data-r><div><b>' + esc(x.name) + "</b><small>" + esc(x.detail) + '</small></div><div class="mono mute">' + esc(x.issuer) + '</div><div><span class="mono">' + esc(x.status) + "</span>" + (x.progress != null && x.progress < 100 ? '<div class="bar" style="margin-top:8px"><i style="width:' + x.progress + '%"></i></div>' : "") + "</div></div>";
    }).join("");
    var s = $("#skills");
    if (s && D.skills) s.innerHTML = (D.skills.technical || []).concat(D.skills.soft || []).map(function (x) { return '<span class="chip">' + esc(x) + "</span>"; }).join("");
  }

  /* ---------- research library ------------------------------------------ */
  function renderLibrary() {
    var host = $("#library"); if (!host) return;
    var st = { q: "", market: "All", rating: "All", sector: "All", sort: "date", dir: 1, view: window.innerWidth < 700 ? "cards" : "table" };
    $$('[data-f="view"]').forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === st.view); });
    var sectors = ["All"]; MODELS.forEach(function (m) { if (sectors.indexOf(m.sector) < 0) sectors.push(m.sector); });
    $("#sector-row").innerHTML = sectors.map(function (s) { return '<button type="button" data-f="sector" data-v="' + esc(s) + '" aria-pressed="' + (s === "All") + '">' + esc(s) + "</button>"; }).join("");
    function grp(r) { return r === "ACCUMULATE" ? "BUY" : r; }
    function list() {
      var q = st.q.toLowerCase();
      var out = MODELS.filter(function (m) {
        return (st.market === "All" || m.market === st.market) && (st.rating === "All" || grp(m.rating) === st.rating) && (st.sector === "All" || m.sector === st.sector) &&
          (!q || (m.name + " " + (m.tk || "") + " " + m.sector + " " + m.src.thesis).toLowerCase().indexOf(q) > -1);
      });
      var key = { date: function (m) { return m.i; }, name: function (m) { return m.name.toLowerCase(); }, tk: function (m) { return (m.tk || "zzz"); }, sector: function (m) { return m.sector; }, rating: function (m) { return ["BUY", "ACCUMULATE", "HOLD", "REDUCE", ""].indexOf(m.rating); },
        upside: function (m) { return m.upside == null ? -1e9 : m.upside; }, since: function (m) { var c = LED && m.tk && LED[m.tk]; return c ? c.return_pct : -1e9; } }[st.sort];
      return out.sort(function (a, b) { var x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * st.dir; });
    }
    function draw() {
      var L = list(); $("#lib-count").textContent = L.length + " of " + MODELS.length + " notes";
      if (!L.length) { host.innerHTML = '<p class="pal-empty">No notes match those filters.</p>'; return; }
      if (st.view === "table") {
        var th = function (k, label, r) { return '<th scope="col"' + (r ? ' class="r"' : "") + (st.sort === k ? ' aria-sort="' + (st.dir > 0 ? "ascending" : "descending") + '"' : "") + '><button type="button" data-sort="' + k + '">' + label + "</button></th>"; };
        host.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + th("tk", "Ticker") + th("name", "Company") + th("rating", "Rating") + th("upside", "Fair value", 1) + th("upside", "vs price", 1) + '<th scope="col">Since call</th>' + th("since", "Return", 1) + th("date", "Published", 1) + "</tr></thead><tbody>" +
          L.map(function (m) {
            var c = LED && m.tk && LED[m.tk];
            return '<tr tabindex="0" data-open="' + esc(m.id) + '"><td class="tk">' + esc(m.tk || "—") + '</td><td class="nm">' + esc(m.name) + "<small>" + esc(m.sector + " · " + m.market) + "</small></td><td>" + pill(m.rating) + reviewPill(m) + '</td><td class="r">' + esc(m.fv || "—") + '</td><td class="r ' + cls(m.upside) + '">' + (m.upside == null ? "—" : pct(m.upside)) + "</td><td>" + sparkSVG(c) + '</td><td class="r ' + (c ? cls(c.return_pct) : "") + '">' + (c ? pct(c.return_pct) : "—") + '</td><td class="r mute">' + esc(m.date) + "</td></tr>";
          }).join("") + "</tbody></table></div>";
      } else {
        host.innerHTML = '<div class="grid g-3 r-cards">' + L.map(function (m) {
          var c = LED && m.tk && LED[m.tk];
          return '<button class="card" type="button" data-open="' + esc(m.id) + '"><div class="card-top mono"><span>' + esc(m.sector + " · " + m.date) + "</span><span>" + pill(m.rating) + reviewPill(m) + "</span></div><h3>" + esc(m.name) + '</h3><p class="thesis">' + esc(m.src.thesis) + "</p>" + sparkSVG(c) +
            '<div class="card-foot mono"><span>' + esc(m.fv ? "FV " + m.fv : m.kind) + (m.upside != null ? ' · <span class="' + cls(m.upside) + '">' + pct(m.upside) + "</span>" : "") + '</span><span class="go">' + ARROW + "</span></div></button>";
        }).join("") + "</div>";
      }
      // animate only what's on screen; the rest appears at once (a staggered fade on every row grows without limit)
      if (HAS_GSAP) { var first = Array.prototype.slice.call(host.querySelectorAll("tbody tr, .card"), 0, 24); if (first.length) gsap.from(first, { opacity: 0, y: 14, duration: .45, stagger: .015, ease: "power2.out", clearProps: "all" }); }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
    $("#lib-search").addEventListener("input", function (e) { st.q = e.target.value; draw(); });
    $("#lib-tools").addEventListener("click", function (e) {
      var b = e.target.closest("[data-f]"); if (!b) return;
      st[b.getAttribute("data-f")] = b.getAttribute("data-v");
      $$('[data-f="' + b.getAttribute("data-f") + '"]').forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      draw();
    });
    host.addEventListener("click", function (e) { var s = e.target.closest("[data-sort]"); if (!s) return; var k = s.getAttribute("data-sort"); st.dir = st.sort === k ? -st.dir : (k === "upside" || k === "since" ? -1 : 1); st.sort = k; draw(); });
    draw(); ledgerReady.then(draw);

    // coverage dashboard
    var dist = $("#lib-dist"); if (dist) {
      var india = COVERED.filter(function (m) { return m.market === "India"; }).length;
      dist.innerHTML = '<h3 class="mono mute say">Ratings across ' + RATED.length + " US companies · India notes carry no rating</h3>" + distHTML(RATED) +
        '<dl class="keys" style="margin-top:22px"><div><dt>India</dt><dd>' + india + "</dd></div><div><dt>United States</dt><dd>" + (COVERED.length - india) + "</dd></div><div><dt>Sectors</dt><dd>" + (sectors.length - 1) + "</dd></div><div><dt>Macro notes</dt><dd>" + (MODELS.length - RATED.length) + "</dd></div></dl>";
    }
    var lad = $("#lib-ladder"); if (lad) {
      var drawLad = function () {
        var L = RATED.filter(function (m) { return m.upside != null; }).sort(function (a, b) { return b.upside - a.upside; });
        var w = lad.clientWidth || 700, h = 300, pt = 20, pb = 20, mx = Math.max.apply(0, L.map(function (m) { return m.upside; }).concat([5])), mn = Math.min.apply(0, L.map(function (m) { return m.upside; }).concat([-5]));
        var Y = function (v) { return pt + (mx - v) / (mx - mn) * (h - pt - pb); }, bw = w / L.length;
        var out = '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Fair value against price at publication, by company"><line x1="0" x2="' + w + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="var(--line-2)"/>';
        L.forEach(function (m, i) {
          var y0 = Y(Math.max(m.upside, 0)), hh = Math.max(2, Math.abs(Y(m.upside) - Y(0))), x = i * bw + bw * .18, col = m.rating === "REDUCE" ? "var(--neg)" : m.rating === "HOLD" ? "var(--mute)" : "var(--accent-text)";
          out += '<g class="bar" data-open="' + esc(m.id) + '"><title>' + esc(m.name + " — " + m.rating + " — " + pct(m.upside)) + '</title><rect x="' + (i * bw) + '" y="0" width="' + bw + '" height="' + h + '" fill="transparent"/><rect x="' + x + '" y="' + y0 + '" width="' + (bw * .64) + '" height="' + hh + '" rx="3" fill="' + col + '"/>' +
            (function () { var cx = i * bw + bw / 2 + 3.5, cy = m.upside >= 0 ? Y(0) + 7 : Y(0) - 7; return '<text class="lbl" transform="rotate(-90 ' + cx + ' ' + cy + ')" x="' + cx + '" y="' + cy + '" text-anchor="' + (m.upside >= 0 ? "end" : "start") + '">' + esc(m.tk || "") + "</text>"; })() + "</g>";
        });
        lad.innerHTML = out + '<text x="0" y="12">+' + Math.round(mx) + '%</text><text x="0" y="' + (h - 4) + '">−' + Math.abs(Math.round(mn)) + "%</text></svg>";
      };
      drawLad(); var lt; new ResizeObserver(function () { clearTimeout(lt); lt = setTimeout(drawLad, 120); }).observe(lad);
    }
    var pipe = $("#pipeline"); if (pipe) pipe.innerHTML = (D.pipeline || []).map(function (p) { return '<div class="card ghost" data-r><div class="card-top mono"><span>' + esc(p.label) + '</span><span class="pill r-macro">' + esc(p.tag) + "</span></div><h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + "</p></div>"; }).join("");
    // deep link: research#XOM
    var id = decodeURIComponent(location.hash.slice(1)), dm = MODELS.filter(function (m) { return m.id === id; })[0];
    if (dm) ledgerReady.then(function () { openResearch(dm); });
  }

  /* ---------- motion ---------------------------------------------------- */
  function reveal(scope) {
    if (!HAS_GSAP) return;
    var els = $$("[data-r]", scope).filter(function (n) { return !n._rv; });
    els.forEach(function (n) { n._rv = 1; });
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 34 });
    ScrollTrigger.batch(els, { start: "top 92%", once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .07, overwrite: true, clearProps: "transform" }); } });
  }
  function setupMotion() {
    if (!HAS_GSAP) { root.classList.add("loaded"); window.DM.introDone = true; window.dispatchEvent(new Event("dm:intro")); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      lenis = new Lenis({ lerp: .11, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    }
    // intro: loader wipes up (first page of a visit), then the headline rises word by word
    var words = $$(".display").filter(function (n) { return !n.closest(".contact"); }).reduce(function (a, n) { return a.concat(splitWords(n, n.hasAttribute("data-em-last"))); }, []);
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.add(function () { window.DM.introDone = true; window.dispatchEvent(new Event("dm:intro")); }, 0);
    if (words.length) tl.from(words, { yPercent: 115, duration: 1.15, stagger: .045 }, 0)
      .from(".page-head .lede, .page-head .sec-label", { opacity: 0, y: 18, duration: .8, stagger: .07, clearProps: "transform" }, "<.25");
    $$(".count").forEach(function (c) {
      var o = { v: 0 }, to = +c.getAttribute("data-to"), suf = c.getAttribute("data-suffix") || "";
      tl.to(o, { v: to, duration: 1.6, ease: "power3.out", onUpdate: function () { c.textContent = Math.round(o.v) + suf; } }, "<");
    });
    // section titles rise; contact headline too
    $$(".sec-title, .contact .display, .lab-intro h2").forEach(function (t) {
      gsap.from(t, { opacity: 0, y: 50, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 90%", once: true } });
    });
    if ($("#ec-stage")) gsap.from("#ec-stage", { y: 120, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: "#ec-stage", start: "top 88%" } });
    $$(".dist").forEach(function (d) { gsap.from(d.children, { scaleX: 0, duration: 1, ease: "power3.out", stagger: .08, scrollTrigger: { trigger: d, start: "top 88%", once: true } }); });
    reveal(document);
    setTimeout(function () { root.classList.add("loaded"); }, 3200);
  }
  function setupSpotlight() {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".card, .cc-side, .deal-x, .nav-links, .ld, .tp-bench, .panel, .sheet"); if (!c) return;
      var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }
  function setupAnalytics() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || typeof window.gtag !== "function") return;
      var href = a.getAttribute("href") || "", file = href.split("/").pop();
      if (/\.(pdf|xlsx)(\?|$)/i.test(href)) window.gtag("event", /resume|cv/i.test(file) ? "cv_download" : "file_download", { file_name: file, file_extension: file.split(".").pop(), link_text: (a.textContent || "").trim().slice(0, 80), page: PAGE });
      else if (/^https?:/i.test(href) && href.indexOf(location.host) === -1) window.gtag("event", "outbound_click", { link_url: href, link_text: (a.textContent || "").trim().slice(0, 80), page: PAGE });
    }, true);
  }

  /* ---------- accessibility sweep ---------------------------------------- */
  function a11ySweep(scope) {
    $$('a[target="_blank"]', scope).forEach(function (a) {
      if (a._nt) return; a._nt = 1;
      var s = document.createElement("span"); s.className = "sr-only"; s.textContent = " (opens in a new tab)"; a.appendChild(s);
    });
    $$("[data-open]:not(a):not(button):not(tr), [data-deal-row]", scope).forEach(function (n) {
      if (n.hasAttribute("tabindex")) return; n.setAttribute("tabindex", "0"); n.setAttribute("role", "button");
    });
  }
  function setupA11y() {
    a11ySweep(document);
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { a11ySweep(document); }, 50); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var n = e.target; if (!n.matches || n.matches("a,button,input,textarea,select")) return;
      if (n.matches("[data-open], [data-deal-row]")) { e.preventDefault(); n.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    });
  }

  /* ---------- boot ------------------------------------------------------ */
  var WORLDS = {     // [glow, base] — grey everywhere except inside a call chapter, which takes its rating's colour
    open: ["#6a6e78", "#050505"], BUY: ["#19e68c", "#050907"], ACCUMULATE: ["#1fd8c4", "#05090a"], HOLD: ["#8f7dff", "#07060d"],
    REDUCE: ["#ff5a36", "#0b0605"], record: ["#7c808a", "#050505"], calm: ["#3c3e44", "#050505"]
  };
  window.DM = { D: D, isOut: isOut, MODELS: MODELS, RATED: RATED, COVERED: COVERED, WORLDS: WORLDS, asOf: asOf, review: review, models: MODELS, HAS_GSAP: HAS_GSAP, REDUCED: REDUCED, introDone: false,
    ledgerReady: ledgerReady, trackReady: trackReady, calls: function () { return CALLS; }, logged: function () { return LOGGED; }, led: function () { return LED; }, lenis: function () { return lenis; },
    openResearch: openResearch, openDeal: openDeal, openGeneric: openGeneric, reveal: function (scope) { reveal(scope); }, liveLine: liveLine, pct: pct, cls: cls, esc: esc, fmtDate: fmtDate, pill: pill };
  buildChrome();
  setupNav(); setupSheet(); setupPal(); setupSpotlight(); setupAnalytics();
  renderTape(); ledgerReady.then(renderTape);   // redrawn once prices arrive, to flag stale ratings
  renderDeals(); renderTools();
  renderExperience(); renderLeadership(); renderEducation(); renderLibrary();
  setupMotion();
  setupA11y();

})();
