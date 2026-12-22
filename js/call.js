/* calls/*.html: adds live figures from Ledger (price since the call, the S&P 500, a price line,
   earlier calls on the same name) and the print button. Built with DOM methods only (Trusted Types). */
(function () {
  var root = document.querySelector("[data-tk]"); if (!root) return;
  var tk = root.getAttribute("data-tk");
  var pb = document.getElementById("print"); if (pb) pb.addEventListener("click", function () { window.print(); });
  function el(t, cls, txt) { var n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function pct(v) { return (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%"; }
  function money(v) { return "$" + Number(v).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function fdate(s) { var d = new Date(s + "T00:00:00Z"); return isNaN(d) ? s : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
  fetch("/ledger/data/calls.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.calls) return;
    var mine = d.calls.filter(function (c) { return c.ticker === tk; }).sort(function (a, b) { return a.call_date < b.call_date ? -1 : 1; });
    if (!mine.length) return;
    var c = mine[mine.length - 1];
    var st = document.getElementById("stats");
    [["Price at the call · " + fdate(c.call_date), money(c.price_at_call), ""],
     ["Latest close · " + fdate(c.as_of), money(c.live_price), ""],
     ["Since the call", pct(c.return_pct), c.return_pct >= 0 ? "up" : "down"],
     [c.benchmark + " over the same days", pct(c.benchmark_return_pct), ""]].forEach(function (x) {
      var dv = el("div"); dv.appendChild(el("small", "", x[0])); dv.appendChild(el("b", x[2], x[1])); st.appendChild(dv);
    });
    st.hidden = false;
    if (c.target && c.live_price) { var imp = (c.target / c.live_price - 1) * 100; st.insertAdjacentElement("afterend", el("p", "mono mute now", "At the latest close, the published fair value of " + money(c.target) + " implies " + pct(imp) + " (price only). The rating changes only through a published follow-up note.")); }
    var s = (c.series || []).map(function (p) { return p.c; });
    if (s.length > 1) {
      var NS = "http://www.w3.org/2000/svg", W = 800, H = 120, lo = Math.min.apply(null, s.concat([c.target || s[0]])), hi = Math.max.apply(null, s.concat([c.target || s[0]]));
      var y = function (v) { return H - 8 - (v - lo) / ((hi - lo) || 1) * (H - 16); };
      var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Daily closes since the call, with the fair value as a dashed line");
      if (c.target) { var t = document.createElementNS(NS, "line"); t.setAttribute("x1", 0); t.setAttribute("x2", W); t.setAttribute("y1", y(c.target)); t.setAttribute("y2", y(c.target));
        t.setAttribute("stroke", "currentColor"); t.setAttribute("stroke-opacity", ".45"); t.setAttribute("stroke-dasharray", "4 5"); t.setAttribute("vector-effect", "non-scaling-stroke"); svg.appendChild(t); }
      var pl = document.createElementNS(NS, "polyline");
      pl.setAttribute("points", s.map(function (v, i) { return (i / (s.length - 1) * W).toFixed(1) + "," + y(v).toFixed(1); }).join(" "));
      pl.setAttribute("fill", "none"); pl.setAttribute("stroke", "currentColor"); pl.setAttribute("stroke-width", "1.6"); pl.setAttribute("vector-effect", "non-scaling-stroke");
      svg.appendChild(pl);
      var sp = document.getElementById("spark"); sp.appendChild(svg); sp.appendChild(el("p", "mono mute cap", "Daily closes since the call" + (c.target ? " · dashed line: fair value" : ""))); sp.hidden = false;
    }
    if (mine.length > 1) {
      var h = document.getElementById("hist"), ul = el("ul");
      mine.forEach(function (x) { var li = el("li"); li.appendChild(el("span", "", fdate(x.call_date))); li.appendChild(el("span", "", x.rating + " at " + money(x.price_at_call) + (x.target ? ", fair value " + money(x.target) : "") + (x === c ? " (current)" : ""))); ul.appendChild(li); });
      h.appendChild(ul); h.hidden = false;
    }
  }).catch(function () {});
})();
