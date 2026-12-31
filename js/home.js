/* ============================================================================
   home.js — the Overview page (index.html): a scroll-driven film.
   ----------------------------------------------------------------------------
   One fixed WebGL scene (js/stage.js) sits behind the whole page. Every published call from
   Ledger becomes a ridge in a 3D landscape (x = time since the call, height = return since
   the call, depth = order of publication). Scrolling moves a camera through
   it and changes the colour of the world:
     intro     wide view, then a dive toward the horizon as the headline
               grows and passes
     calls     one full-screen chapter per call; the camera flies to that
               call's ridge and the world takes the colour of its rating
     record    top-down view with the live track-record numbers
     the rest  the landscape dims and drifts behind tools, deals and the CV
   Text comes from js/data.js (hero.headline, models, tools…).
   If WebGL or the motion libraries are unavailable, or the visitor prefers
   reduced motion, every chapter is shown as an ordinary stacked section.
   three.js, GSAP and Lenis are free and served from js/vendor/ on this site.
   ========================================================================== */
// The 3D stage is loaded on demand (see boot). Everything readable renders first, without it,
// so a blocked or slow network still shows the whole page.
let S = null;
const ST = () => S ? S.stage : { ok: false, ridges: [], views: {} };
function goView(v) { if (S && v) S.goView(v); }
function blendView(a, b, t) { if (S && a && b) S.blendView(a, b, t); }
function focusRidge(i) { if (S) S.focusRidge(i); }
function setWorld(name, dur) {
  if (S) return S.setWorld(name, dur);
  const w = DM.WORLDS[name] || DM.WORLDS.calm;
  document.documentElement.style.setProperty("--w1", w[0]); document.documentElement.style.setProperty("--w2", w[1]);
}

const DM = window.DM;
const D = DM.D, hero = D.hero || {}, esc = DM.esc, pct = DM.pct, cls = DM.cls;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const MOTION = DM.HAS_GSAP;
const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const root = document.documentElement;
const ARROW = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6" stroke="currentColor" stroke-width="1.4"/></svg>';

/* ---------- content -------------------------------------------------------- */
// The five chapters are the calls that have moved furthest from their benchmark since publication,
// right or wrong, so the home page shows the misses beside the hits. Before prices load, the
// colour rotation below stands in (same count, so the scroll scene never changes length).
function moved(m) { const c = (DM.led() || {})[m.tk]; return c && c.rating === m.rating && c.return_pct != null && c.benchmark_return_pct != null ? c.return_pct - c.benchmark_return_pct : null; }
function chapters() {
  const byMove = DM.RATED.filter(m => m.tk && moved(m) != null).sort((a, b) => Math.abs(moved(b)) - Math.abs(moved(a)));
  if (byMove.length >= 5) return byMove.slice(0, 5);
  return rotation();
}
function verdict(m) {
  const x = moved(m); if (x == null) return "";
  const c = DM.led()[m.tk], pts = (x > 0 ? "+" : "−") + Math.abs(x).toFixed(1) + " pts against the " + (c.benchmark || "index");
  const dir = m.rating === "REDUCE" ? -1 : (m.rating === "BUY" || m.rating === "ACCUMULATE") ? 1 : 0;
  if (dir) return pts + (x * dir > 0 ? ". The call was right." : ". The call was wrong.");
  return pts + ". A HOLD expects roughly the market, so this one " + (Math.abs(x) > 10 ? "missed." : "is close.");
}
function rotation() {
  // two rounds of REDUCE → BUY-rated → HOLD, newest first within each, so the world keeps changing colour
  const withCall = DM.RATED.filter(m => m.tk);     // US notes; Indian notes carry no rating
  const g = { R: withCall.filter(m => m.rating === "REDUCE"), B: withCall.filter(m => m.rating === "BUY" || m.rating === "ACCUMULATE"), H: withCall.filter(m => m.rating === "HOLD") };
  const out = []; for (let k = 0; k < 2; k++) ["R", "B", "H"].forEach(x => { if (g[x][k]) out.push(g[x][k]); });
  return out;
}
function renderIntro() {
  const h = hero.headline || [hero.tagline || ""];
  $("#h-word").innerHTML = esc(hero.name || "").split(" ").map(w => "<span>" + esc(w) + "</span>").join(" ");
  $("#h-line").innerHTML = h.map((l, i) => '<span class="hl' + (i === h.length - 1 ? " em" : "") + '"><span>' + esc(l) + "</span></span>").join("");
  // one primary action, one secondary, then plain links (the CV link repeats as text on phones)
  $("#h-cta").innerHTML = '<a class="btn btn-solid" href="research">Read the research <span class="arr">↗</span></a>' +
    '<a class="btn btn-ghost" href="' + esc(hero.resumeUrl) + '" target="_blank" rel="noopener">Download CV</a>' +
    '<span class="h-links"><a class="h-cv-link" href="' + esc(hero.resumeUrl) + '" target="_blank" rel="noopener">CV</a><a href="mailto:' + esc(hero.email) + '">Email</a><a href="' + esc(hero.linkedinUrl) + '" target="_blank" rel="noopener">LinkedIn</a></span>';
  // proof before prose: the counts come from data.js, so they stay true as coverage grows
  const proof = [[DM.COVERED.length, "companies covered"], [DM.RATED.filter(m => m.tk).length, "rated US calls"], [(D.deals || []).filter(DM.isOut).length, "M&A breakdowns"], [(D.tools || []).length + (D.workbench || []).length, "tools and calculators"]].filter(p => p[0]);
  $("#h-status").innerHTML = '<p class="h-legend" hidden><i aria-hidden="true"></i>Each ridge is one of my US calls. The gold sheet is the S&amp;P 500 over the same days: a crest above it beat the market.</p><p class="h-proof">' + proof.map(p => "<span><b>" + esc(String(p[0])) + "</b> " + esc(p[1]) + "</span>").join("") + '</p><p class="h-who">' + esc(hero.status || "") + '</p>' + (hero.statusShort ? '<p class="h-who-s">' + esc(hero.statusShort) + "</p>" : "") + '<p class="h-seek">' + esc(hero.seeking || "Open to opportunities") + "</p>";
  fitWord();
}
function fitWord() {
  const el = $("#h-word"); if (!el) return;
  const avail = el.parentNode.clientWidth - 2 * parseFloat(getComputedStyle(el).left || 0);
  el.style.fontSize = "100px"; el.style.right = "auto"; el.style.width = "max-content";
  const w = el.offsetWidth;
  el.style.right = ""; el.style.width = "";
  // the name is a signature, not the headline: fit the width on phones, cap it on wider screens
  const cap = Math.max(44, Math.min(84, innerWidth * 0.052));
  if (w) el.style.fontSize = Math.floor(Math.min(cap, 100 * avail / w * 0.985)) + "px";
}
function renderCalls(list) {
  const host = $("#h-calls-inner"), LED = DM.led() || {};
  host.innerHTML = list.map((m, i) => {
    const s = m.src;
    return '<article class="call-ch" data-i="' + i + '" data-rating="' + esc(m.rating) + '" aria-labelledby="cc-h' + i + '">' +
      '<h3 class="sr-only" id="cc-h' + i + '">Call ' + (i + 1) + " of " + list.length + ": " + esc(m.name) + " (" + esc(m.tk) + "), " + esc(m.rating) + "</h3>" +
      '<p class="cc-top mono"><b>Call ' + ("0" + (i + 1)).slice(-2) + " / " + ("0" + list.length).slice(-2) + "</b><span>" + esc([m.sector, m.market, m.date].join(" · ")) + '</span><span class="cc-why">' + (moved(m) != null ? "Picked by size of move since the call, right or wrong" : "") + "</span></p>" +
      '<div class="cc-tk" aria-hidden="true" style="--n:' + m.tk.length + '">' + esc(m.tk).split("").map(ch => '<span><i>' + esc(ch) + "</i></span>").join("") + "</div>" +
      '<div class="cc-side glass"><span class="cc-stamps"><span class="stamp s-' + m.rating.toLowerCase() + '">' + esc(m.rating) + '</span><span class="cc-asof mono" data-asof="' + esc(m.id) + '">' + esc(m.date ? "Published " + m.date : "") + "</span></span>" +
      '<p class="cc-name">' + esc(m.name) + "</p>" +
      '<p class="cc-thesis">' + esc(s.thesis) + "</p>" +
      '<dl class="cc-nums"><div><dt>Fair value</dt><dd>' + esc(m.fv || "—") + "</dd></div><div><dt>Against price</dt><dd>" + (m.upside == null ? "—" : pct(m.upside)) + "</dd></div>" +
      '<div class="cc-live" hidden><dt>Since the call</dt><dd data-since="' + esc(m.id) + '">—</dd></div><div class="cc-live" hidden><dt data-bench-l="' + esc(m.id) + '">Benchmark</dt><dd data-bench="' + esc(m.id) + '">—</dd></div></dl>' +
      (verdict(m) ? '<p class="cc-verdict">' + esc(verdict(m)) + "</p>" : "") +
      '<button class="btn btn-solid" type="button" data-open="' + esc(m.id) + '">Open the note <span class="arr">↗</span></button></div></article>';
  }).join("") +
    '<article class="call-ch call-more" data-i="' + list.length + '" data-rating="open"><p class="cc-top mono"><b>And the rest</b><span>' + DM.MODELS.length + ' notes · every model attached</span></p><h3 class="sr-only">All ' + DM.COVERED.length + ' companies covered</h3><div class="cc-tk cc-tk-sm" aria-hidden="true" style="--n:2"><span><i>' + DM.COVERED.length + '</i></span></div><div class="cc-side"><p class="cc-name">companies covered</p><p class="cc-thesis">Banks on excess return. Conglomerates on sum of the parts. Staples on dividends. US names are rated against the bond yield; Indian notes are shared privately and published in full once their 12-month horizon ends.</p><a class="btn btn-solid" href="research">The full library <span class="arr">↗</span></a></div></article>';
  $("#h-rail").innerHTML = list.map((m, i) => '<button type="button" data-go="' + i + '" aria-label="Call ' + (i + 1) + ": " + esc(m.name) + '">' + esc(m.tk) + "</button>").join("") + '<button type="button" data-go="' + list.length + '" aria-label="All companies covered">ALL</button>';
}
function fillCalls() {
  const LED = DM.led() || {};
  list.forEach(m => {
    const c = LED[m.tk]; if (!c) return;
    const set = (sel, v) => { const n = $(sel); if (n) n.textContent = v; };
    set('[data-since="' + m.id + '"]', pct(c.return_pct)); set('[data-bench="' + m.id + '"]', pct(c.benchmark_return_pct)); set('[data-bench-l="' + m.id + '"]', c.benchmark);
    set('[data-asof="' + m.id + '"]', DM.asOf(m));
    const art = $('.call-ch[data-i="' + list.indexOf(m) + '"]');
    if (art) { $$(".cc-live", art).forEach(n => { n.hidden = false; }); if (DM.review(m)) { const st = $(".cc-stamps", art); if (st && !$(".r-review", st)) { const rv = DM.review(m); st.insertAdjacentHTML("beforeend", '<span class="pill r-review" title="Today\'s price implies ' + pct(rv.implied) + ' on the published fair value. A follow-up note will re-rate it.">Price moved · ' + pct(rv.implied, 0) + ' to fair value</span>'); } } }
  });
}
function renderRecord() {
  const CALLS = DM.logged(), host = $("#h-record"); if (!host) return;
  if (!CALLS.length) { host.closest("section").style.display = "none"; return; }
  const first = CALLS.map(c => c.call_date).sort()[0], updated = DM.led()._updated;
  const months = Math.max(1, Math.round((Date.now() - Date.parse(first + "T00:00:00Z")) / (30.44 * 864e5)));
  const companies = new Set(CALLS.map(c => c.ticker)).size;
  // call alpha as the Ledger defines it: return minus the index, signed by the call (BUY/ACCUMULATE +1, REDUCE −1); HOLDs excluded
  const dirOf = r => r === "REDUCE" ? -1 : (r === "BUY" || r === "ACCUMULATE") ? 1 : 0;
  const dirn = CALLS.filter(c => dirOf(c.rating) && c.return_pct != null && c.benchmark_return_pct != null).map(c => ({ a: (c.return_pct - c.benchmark_return_pct) * dirOf(c.rating), closed: c.status === "closed" }));
  const mean = xs => xs.length ? xs.reduce((t, x) => t + x.a, 0) / xs.length : null;
  const alpha = mean(dirn), right = dirn.filter(x => x.a > 0).length;
  // the same average for closed and open calls: new calls start near zero and pull the overall figure down
  const split = [["Closed", dirn.filter(x => x.closed)], ["Open", dirn.filter(x => !x.closed)]];
  const splitTile = ([name, xs]) => { const m = mean(xs); return m == null ? "" : "<div><dt>" + name + " directional calls, average</dt><dd>" + (m < 0 ? "−" : "+") + Math.abs(m).toFixed(1) + "<small>pts · " + xs.length + (xs.length === 1 ? " call" : " calls") + "</small></dd></div>"; };
  const closed = CALLS.filter(c => c.status === "closed"), hits = closed.filter(c => c.hit).length;
  const big = alpha == null ? '<span class="count" data-to="' + CALLS.length + '">' + CALLS.length + "</span>"
    : (alpha < 0 ? "−" : "+") + '<span class="count" data-to="' + Math.abs(alpha).toFixed(1) + '">' + Math.abs(alpha).toFixed(1) + "</span><em>pts</em>";
  host.innerHTML = '<p class="rec-big">' + big + "</p>" +
    '<p class="rec-cap">' + (alpha == null ? "calls logged in public at the price on the day, including the ones that went wrong." : "average call alpha against the index. " + right + " of " + dirn.length + " directional calls have moved the way I said.") + "</p>" +
    '<dl class="rec-row">' + split.map(splitTile).join("") + '<div><dt>Calls logged</dt><dd>' + CALLS.length + "</dd></div><div><dt>Closed calls that hit target</dt><dd>" + hits + " of " + closed.length + "</dd></div><div><dt>First call</dt><dd>" + esc(DM.fmtDate(first)) + "</dd></div><div><dt>Target horizon</dt><dd>12 months</dd></div></dl>" +
    '<p class="note" style="margin-inline:auto;text-align:center;max-width:62ch">Early days: targets are 12-month and the oldest call is ' + months + " months old. HOLDs carry no direction, so they are left out of call alpha, as on the Ledger. A new call starts near zero, so logging several at once lowers the overall average. Every call stays on the log, " + companies + " companies so far, each compared with its local index; Indian calls join once they are a year old. " +
    '<a href="https://debjitmukherjee.com/ledger/" target="_blank" rel="noopener" style="text-decoration:underline">Open the log</a>' + (updated ? " · prices updated " + esc(updated) : "") + ".</p>";
  const lv = $("#h-live"); if (lv) lv.textContent = CALLS.length + " calls logged in public";
}
function renderTools() {
  const host = $("#h-tools-track"); if (!host) return;
  const tools = (D.tools || []), bench = (D.workbench || []);
  // Three tools shown large; the rest are listed on the closing card and on tools.html.
  const FEATURED = ["Ledger", "Abacus", "Covenant"];
  const feat = FEATURED.map(n => tools.find(t => t.name === n)).filter(Boolean);
  const rest = tools.filter(t => feat.indexOf(t) < 0);
  const total = tools.length + bench.length;
  host.innerHTML = '<div class="tp tp-lead"><p class="sec-label mono">Tools</p><h2>I also build<br>the <em>software.</em></h2><p>' + tools.length + " live apps and " + bench.length + ' calculators. Free, in the browser, no sign-up.</p><p class="mono mute tp-hint">Three to start. Keep scrolling →</p></div>' +
    feat.map((t, i) => '<a class="tp" href="' + esc(t.url) + '" target="_blank" rel="noopener"><div class="tp-shot"><div class="tp-bar"><i></i><i></i><i></i><span>' + esc(t.url.replace("https://", "")) + '</span></div><img src="assets/images/tools/' + esc(t.name.toLowerCase()) + '.jpg" alt="Screenshot of ' + esc(t.name) + '" width="1440" height="900" loading="lazy" decoding="async" data-fallback="self"></div><div class="tp-meta"><span class="mono">' + ("0" + (i + 1)).slice(-2) + " · " + esc(t.type) + "</span><h3>" + esc(t.name) + "</h3><p>" + esc(t.summary) + "</p></div></a>").join("") +
    '<div class="tp tp-bench tp-all"><p class="sec-label mono">And ' + (total - feat.length) + ' more</p><h3>' + rest.length + ' more apps and ' + bench.length + ' calculators.</h3><ul>' +
    rest.map(t => '<li><a href="' + esc(t.url) + '" target="_blank" rel="noopener"><span class="mono">App</span><b>' + esc(t.name) + "</b><i>" + esc(t.type) + "</i>" + ARROW + "</a></li>").join("") +
    '<li><a href="lab"><span class="mono">Lab</span><b>Workbench</b><i>' + bench.length + " calculators</i>" + ARROW + "</a></li>" +
    '</ul><a class="btn btn-solid tp-allbtn" href="tools">See all ' + total + " tools" + ARROW + "</a></div>";
}
function renderDeals() {
  const host = $("#h-deals"); if (!host) return;
  const list = (D.deals || []).filter(DM.isOut).sort((a, b) => b.series - a.series);
  host.innerHTML = list.map(d => '<button class="deal-x" type="button" data-deal-open="' + esc(d.id) + '"><span class="mono dx-top"><span>Deal Decoded #' + d.series + " · " + esc(d.sector) + '</span><span class="pill ' + (d.status === "Pending" ? "live r-accumulate" : "r-hold") + '">' + esc(d.status) + "</span></span>" +
    '<h3>' + esc(d.acquirer) + '<em>×</em>' + esc(d.target.replace(/\s*\(.*\)/, "")) + "</h3>" +
    '<p class="dx-hook">' + esc(d.hook) + "</p>" +
    '<span class="dx-keys">' + (d.keyNumbers || []).slice(0, 3).map(k => "<span><b>" + esc(k.value) + "</b>" + esc(k.label) + "</span>").join("") + "</span>" +
    '<span class="mono dx-live" data-live="' + esc(d.id) + '">' + esc(d.size) + "</span></button>").join("");
  host.addEventListener("click", e => { const b = e.target.closest("[data-deal-open]"); if (b) DM.openDeal(list.find(d => d.id === b.getAttribute("data-deal-open"))); });
  DM.trackReady.then(T => { if (!T || !T.deals) return; list.forEach(d => { const t = T.deals[d.id], n = $('[data-live="' + d.id + '"]'); if (t && n) n.textContent = "LIVE · " + DM.liveLine(t); }); });
}
function renderAbout() {
  const exp = $("#h-exp");
  if (exp) exp.innerHTML = (D.experience || []).map(x => '<a class="xp" href="about#experience"><span class="mono">' + esc(x.dates) + "</span><h3>" + esc(x.company) + '</h3><span class="xp-role">' + esc(x.role) + "</span>" + ARROW + "</a>").join("");
  const sk = $("#h-skills");
  if (sk && D.skills) sk.innerHTML = '<div class="wrap"><h3 class="sec-label mono">Skills</h3><div class="chips">' + (D.skills.technical || []).map(s => '<span class="chip">' + esc(s) + "</span>").join("") + "</div></div>";
}

/* ---------- choreography --------------------------------------------------- */
let list = [], activeCh = -1;
function aim(i, dur) {
  const m = list[i];
  setWorld(m ? m.rating : "open", dur);
  if (m) { const ri = ST().ridges.findIndex(r => r.call === (DM.led() || {})[m.tk]); if (ri > -1) { goView(ST().views.call(ri)); focusRidge(ri); } }
  else { goView(ST().views.hero); focusRidge(-1); }
}
function showChapter(i) {
  if (i === activeCh) return; const prev = activeCh; activeCh = i;
  const chs = $$(".call-ch"), ch = chs[i];
  $$("#h-rail button").forEach((b, j) => { b.classList.toggle("on", j === i); if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  chs.forEach((c, j) => c.classList.toggle("on", j === i));
  if (!ch) return;
  aim(i, 1.1);
  if (!MOTION) return;
  if (chs[prev]) gsap.to(chs[prev], { autoAlpha: 0, duration: .3, overwrite: true });
  const dir = i > prev ? 1 : -1;
  gsap.set(ch, { autoAlpha: 1 });
  gsap.fromTo($$(".cc-tk i", ch), { yPercent: 115 * dir }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: .05, overwrite: true });
  gsap.fromTo($$(".cc-top, .cc-side > *", ch).filter(n => !n.classList.contains("cc-side")), { y: 36 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: "power3.out", stagger: .06, delay: .12, overwrite: true });
  $$(".cc-nums dd", ch).forEach(dd => {
    const full = dd.getAttribute("data-v") || dd.textContent; dd.setAttribute("data-v", full);
    const m = /^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/.exec(full); if (!m) return;
    const to = parseFloat(m[2].replace(/,/g, "")), dp = (m[2].split(".")[1] || "").length, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.1, delay: .25, ease: "power3.out", overwrite: true, onUpdate: () => { dd.textContent = m[1] + o.v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp }) + m[3]; }, onComplete: () => { dd.textContent = full; } });
  });
  gsap.fromTo($(".cc-side", ch), { y: 60 * dir, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .9, ease: "power3.out", overwrite: true });
}
// Weak device? The pinned scroll scenes need a reasonably fast phone; below that the plain layout stays smooth.
// A ~5 ms check on a laptop: about 16 ms at 6x slower, 21 ms at 8x (the point where scenes start to stutter).
function weakDevice() {
  try {
    const n = navigator;
    if (n.connection && n.connection.saveData) return true;
    if (n.deviceMemory && n.deviceMemory <= 2) return true;
    const run = () => { const t = performance.now(); let x = 0; for (let i = 0; i < 400000; i++) x += Math.sqrt(i) * Math.sin(i); const el = document.createElement("div"); for (let i = 0; i < 300; i++) el.appendChild(document.createElement("span")); el.textContent = ""; return performance.now() - t + (x > Infinity ? 1 : 0); };
    return Math.min(run(), run()) > 18;
  } catch (e) { return false; }
}
function choreograph() {
  if (!MOTION || innerHeight < 560 || weakDevice()) { root.classList.add("static-home"); setWorld("open", 0); return; }
  gsap.registerPlugin(ScrollTrigger);
  // intro: the headline grows and passes as the camera dives
  // One continuous move, no hold and no 9x zoom (huge scaled text re-rasterises and stutters).
  // The calls section is pulled up under the intro, so the first call arrives as the headline
  // leaves, instead of after a screen of empty scrolling.
  // First scroll: the text clears first (a slight lift and fade, no big zoom), then the camera dives.
  const small = innerWidth < 760;
  const intro = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".h-intro", start: "top top", end: "+=60%", pin: true, scrub: .4,
    onUpdate: s => { if (ST().ok) blendView(ST().views.hero, ST().views.dive, gsap.parseEase("power2.inOut")(Math.max(0, (s.progress - .3) / .7))); },
    onEnterBack: () => { setWorld("open"); focusRidge(-1); } } });
  intro.to("#h-word", { yPercent: -40, opacity: 0, ease: "power2.out", duration: .3 }, 0)
    .to(".h-foot, .h-status", { autoAlpha: 0, y: 16, ease: "power2.out", duration: .25 }, 0)
    .to("#h-line", { scale: small ? 1 : 1.15, y: () => -innerHeight * .04, opacity: 0, ease: "power2.out", duration: .35 }, 0)
    .to({}, { duration: .65 }, .35);
  const tuck = () => gsap.set(".h-calls", { marginTop: -$(".h-intro").offsetHeight });
  tuck(); ScrollTrigger.addEventListener("refreshInit", tuck);
  // calls: one chapter per step
  const n = list.length + 1;
  gsap.set(".call-ch", { autoAlpha: 0 });
  ScrollTrigger.create({ trigger: ".h-calls", start: "top top", end: "+=" + n * 55 + "%", pin: true,
    onUpdate: s => showChapter(Math.min(n - 1, Math.floor(s.progress * n))),
    onEnter: () => { root.classList.add("in-calls"); showChapter(0); }, onEnterBack: () => { root.classList.add("in-calls"); showChapter(n - 1); },
    onLeave: () => root.classList.remove("in-calls"), onLeaveBack: () => { root.classList.remove("in-calls"); const c = $$(".call-ch")[activeCh]; if (c) gsap.to(c, { autoAlpha: 0, duration: .3 }); activeCh = -1; setWorld("open"); focusRidge(-1); } });
  $("#h-rail").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (!b) return; const st = ScrollTrigger.getAll().find(t => t.trigger && t.trigger.classList.contains("h-calls")); if (!st) return; const y = st.start + (st.end - st.start) * ((+b.getAttribute("data-go") + .5) / n); DM.lenis() ? DM.lenis().scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: "smooth" }); });
  // record: from above
  ScrollTrigger.create({ trigger: ".h-rec", start: "top 70%", end: "bottom 30%", onEnter: toRecord, onEnterBack: toRecord });
  function toRecord() { if (S) ST().quiet = false; setWorld("record"); goView(ST().views.record); focusRidge(-1); ST().canHover = true; gsap.to("#stage", { opacity: 1, duration: .8 }); }
  gsap.from(".rec-big > *", { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: .08, scrollTrigger: { trigger: ".h-rec", start: "top 55%", once: true } });
  $$(".rec-big .count").forEach(c => { const o = { v: 0 }; gsap.to(o, { v: +c.getAttribute("data-to"), duration: 1.6, ease: "power3.out", onUpdate: () => { const to = c.getAttribute("data-to"), dp = (to.split(".")[1] || "").length; c.textContent = o.v.toFixed(dp); }, scrollTrigger: { trigger: ".h-rec", start: "top 55%", once: true } }); });
  // everything after: the landscape dims and drifts
  ScrollTrigger.create({ trigger: ".h-deals-sec", start: "top 75%", onEnter: toCalm, onEnterBack: toCalm, onLeaveBack: toRecord });
  function toCalm() { if (S) ST().quiet = true; setWorld("calm"); goView(ST().views.calm); focusRidge(-1); ST().canHover = false; if (ST().hoverOff) ST().hoverOff(); gsap.to("#stage", { opacity: .55, duration: 1 }); }
  // tools: sideways
  const track = $("#h-tools-track");
  if (track && innerWidth > 760) {
    const dist = () => track.scrollWidth - innerWidth + 48;
    gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".h-tools", start: "top top", end: () => "+=" + dist(), pin: true, scrub: .5, invalidateOnRefresh: true } });
  } else if (track) root.classList.add("tools-swipe");
  gsap.from(".deal-x, .xp", { opacity: 0, y: 40, duration: .9, ease: "power3.out", stagger: { each: .06, from: "start" }, scrollTrigger: { trigger: ".h-deals-sec", start: "top 70%", once: true } });
  $$(".h-title").forEach(t => gsap.from(t, { yPercent: 60, opacity: 0, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: t, start: "top 88%", once: true } }));
  ScrollTrigger.refresh();
}
function introIn() {
  if (!MOTION) return;
  gsap.from("#h-word span", { yPercent: 105, duration: 1.3, ease: "power4.out", stagger: .09 });
  gsap.from("#h-line .hl > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: .09, delay: .35 });
  gsap.from(".h-foot > *, .h-status > *", { opacity: 0, y: 18, duration: .8, stagger: .07, delay: .8 });
}
function tactile() {
  if (!MOTION || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  // (the pointer tilt on tool screenshots was cut in the motion trim; hover now only lifts them)
}

/* ---------- boot ----------------------------------------------------------- */
// "Skip to the research": jump past the intro to the first report chapter
const skipBtn = $("#h-skip");
if (skipBtn) skipBtn.addEventListener("click", () => {
  const st = window.ScrollTrigger && ScrollTrigger.getAll().find(t => t.trigger && t.trigger.classList.contains("h-calls"));
  const y = st ? st.start + Math.min(60, (st.end - st.start) * .02) : $("#research").getBoundingClientRect().top + scrollY;
  DM.lenis() ? DM.lenis().scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: "smooth" });
});
setWorld("open", 0);
renderIntro(); renderTools(); renderDeals(); renderAbout();
list = chapters(); renderCalls(list);
choreograph(); tactile();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWord);
let fitT; addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(fitWord, 120); });
if (DM.introDone) introIn(); else addEventListener("dm:intro", introIn, { once: true });
Promise.race([DM.ledgerReady, new Promise(r => setTimeout(r, 6000))]).then(() => {
  const picked = chapters();
  if (picked.length === list.length && picked.some((m, i) => m !== list[i])) {
    list = picked; renderCalls(list);
    if (MOTION && !root.classList.contains("static-home")) { gsap.set(".call-ch", { autoAlpha: 0 }); const a = activeCh; activeCh = -1; if (a > -1) showChapter(a); }
  }
  fillCalls(); renderRecord();
  if (window.ScrollTrigger) ScrollTrigger.refresh();
  const calls = DM.calls().slice().sort((a, b) => a.call_date < b.call_date ? 1 : -1);   // newest nearest the camera
  if (!calls.length || DM.REDUCED) return;
  // phones asking to save data, or with very little memory, keep the flat page and skip the 650 KB 3D library
  const nc = navigator.connection; if ((nc && nc.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return;
  import("./stage.js?v=123").then(mod => {
    S = mod; S.buildStage(calls);
    if (!ST().ok) { S = null; return; }
    if (ST().index) { const lg = $(".h-legend"); if (lg) lg.hidden = false; }
    if (activeCh > -1) aim(activeCh, 0); else setWorld("open", 0);
  }).catch(() => {});   // no 3D: the page is complete without it
});
