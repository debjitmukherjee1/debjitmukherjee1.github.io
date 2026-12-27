/* desk.html: the news desk's paper trades. Data: data/desk.json, written by the desk's own exporter.
   Open trades arrive with a number, a fingerprint and a timestamp only, so nothing here can reveal one. */
(function () {
  var host = document.getElementById("desk-sealed"); if (!host) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function day(iso) { var d = new Date(iso); return d.getUTCDate() + " " + M[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function time(iso) { var d = new Date(iso); return day(iso) + ", " + ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2) + " UTC"; }
  function pct(x) { var s = (Math.abs(x) * 100).toFixed(1); return (+s === 0 ? "" : x > 0 ? "+" : "−") + s + "%"; }
  function money(x) { return "$" + Number(x).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function link(u, t) { return /^https:\/\//.test(u) ? '<a class="ulink" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + "</a>" : esc(t); }

  // The seal is drawn from the trade's fingerprint, so no two trades share one.
  function rosette(hash) {
    var b = hash.match(/../g).map(function (h) { return parseInt(h, 16); }), out = "";
    for (var k = 0; k < 5; k++) {
      var petals = 5 + b[k] % 9, r = 30 + k * 13, amp = 5 + b[k + 8] % 9, turn = b[k + 16] / 255 * 6.283, d = "";
      for (var i = 0; i <= 360; i++) { var a = i / 360 * 6.283, q = r + amp * Math.sin(petals * a + turn); d += (i ? "L" : "M") + (110 + q * Math.cos(a)).toFixed(1) + " " + (110 + q * Math.sin(a)).toFixed(1); }
      out += '<path d="' + d + 'Z"/>' + '<path d="' + d + 'Z" transform="rotate(' + (180 / petals).toFixed(2) + ' 110 110)"/>';
    }
    return '<svg class="dk-seal" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="104"/><circle cx="110" cy="110" r="100"/>' + out + "</svg>";
  }

  function files(t) {
    if (!t.stamp) return "";
    return '<p class="dk-files">' + [["txt", "Fingerprint"], ["tsr", "FreeTSA stamp"], ["ots", "Bitcoin stamp"]].filter(function (f) { return t.stamp[f[0]]; })
      .map(function (f) { return '<a class="ulink" href="' + esc(t.stamp[f[0]]) + '" download>' + f[1] + "</a>"; }).join(" ") + "</p>";
  }

  function sealed(t) {
    return '<article class="dk-card">' + rosette(t.hash) + '<div><h3>Trade ' + esc(t.id.replace(/^T0*/, "")) + "</h3>" +
      "<p>" + (t.stamp ? "Sealed " + esc(time(t.stamp.time)) : "This trade has no outside stamp") + "</p>" +
      '<p class="dk-hash" title="SHA-256 fingerprint">' + esc(t.hash.slice(0, 16)) + "…</p>" + files(t) + "</div></article>";
  }

  function row(k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; }
  function shown(t) {
    var c = JSON.parse(t.body), side = c.direction === "long" ? "Long" : "Short", x = t.close, before = t.stamp && t.fill && t.stamp.time < t.fill.price_time;
    var head = '<div class="dk-head"><div><p class="mono mute">Trade ' + esc(t.id.replace(/^T0*/, "")) + " · " + side + "</p><h3>" + esc(c.company) + " <small>" + esc(c.symbol) + "</small></h3></div>" +
      (x ? '<p class="dk-res"><b class="' + (x.alpha > 0 ? "up" : "down") + '">' + pct(x.alpha) + "</b><span>after the hedge and costs</span></p>" : '<p class="dk-res"><b>No trade</b><span>never entered</span></p>') + "</div>";
    var when = '<ol class="dk-time"><li><b>Sealed</b><span>' + (t.stamp ? esc(time(t.stamp.time)) : "No outside stamp") + "</span></li>" +
      (t.fill ? "<li><b>Entered</b><span>" + esc(time(t.fill.price_time)) + "<br>" + money(t.fill.price) + "</span></li>" : "") +
      (x ? "<li><b>Closed</b><span>" + esc(time(x.price_time)) + "<br>" + money(x.price) + "</span></li>" : "") + "</ol>";
    var facts = x ? '<dl class="dk-facts">' + row("Stock leg", pct(x.stock_return)) + row("S&amp;P 500 leg", pct(-x.index_return)) + row("Costs", pct(-c.rules.round_trip_cost)) + row("Why it closed", esc(x.reason.charAt(0).toUpperCase() + x.reason.slice(1))) + "</dl>" : '<p class="dk-why">' + esc(t["void"].reason.charAt(0).toUpperCase() + t["void"].reason.slice(1)) + ".</p>";
    return '<article class="dk-trade" data-id="' + esc(t.id) + '">' + head + when + '<div class="dk-body"><div><h4>The tool’s reason, as sealed</h4><p>' + esc(c.thesis) + "</p><h4>Wrong if</h4><p>" + esc(c.wrong_if) + "</p>" +
      (c.long_term_view ? "<h4>Against my own record</h4><p>" + esc(c.long_term_view) + "</p>" : "") +
      '<p class="dk-src">' + t.sources.map(function (s) { return link(s.url, s.source) + ", " + esc(day(s.published)); }).join(" · ") + "</p></div><div>" + facts +
      '<button class="btn btn-sm" type="button" data-check="' + esc(t.id) + '">Check this trade</button><ul class="dk-check" aria-live="polite"></ul>' + files(t) +
      (x && !before ? '<p class="dk-why">This trade was not stamped before it was entered, so its timing is not proven.</p>' : "") + "</div></div></article>";
  }

  // Recomputes the proof in the visitor's browser: sealed text -> fingerprint -> inside the signed stamp -> its time.
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function sha(s) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(hex); }
  function check(t, list) {
    var out = [];
    function say(ok, text) { out.push('<li class="' + (ok ? "ok" : "bad") + '">' + (ok ? "✓ " : "✗ ") + esc(text) + "</li>"); list.innerHTML = out.join(""); return ok; }
    list.innerHTML = "<li>Checking…</li>";
    return sha(t.body).then(function (h) {
      if (!say(h === t.hash, h === t.hash ? "The trade text above gives the sealed fingerprint." : "The trade text does not match its fingerprint.")) return;
      if (!t.stamp) return say(false, "There is no outside stamp for this trade.");
      return Promise.all([sha("News desk ledger, line " + t.line + "\nsha256 " + t.hash + "\n"), fetch(t.stamp.tsr).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })]).then(function (r) {
        var file = hex(r[1]), text = Array.prototype.map.call(new Uint8Array(r[1]), function (b) { return String.fromCharCode(b); }).join("");
        var g = /(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(?:\.\d+)?Z/.exec(text.slice(Math.max(0, file.indexOf(r[0]) / 2)));
        if (!say(file.indexOf(r[0]) > -1 && g, file.indexOf(r[0]) > -1 && g ? "That fingerprint is inside FreeTSA’s stamp." : "The stamp is for something else.")) return;
        var iso = g[1] + "-" + g[2] + "-" + g[3] + "T" + g[4] + ":" + g[5] + ":" + g[6] + "Z";
        say(iso === t.stamp.time, "The stamp says " + time(iso) + ".");
        if (t.fill) say(iso < t.fill.price_time, iso < t.fill.price_time ? "That is before the trade was entered." : "That is after the trade was entered.");
      });
    }).catch(function () { say(false, "The check could not run in this browser."); });
  }

  fetch("data/desk.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    var open = d.trades.filter(function (t) { return t.state === "sealed"; }), past = d.trades.filter(function (t) { return t.state !== "sealed"; });
    var done = past.filter(function (t) { return t.close; }), a = done.map(function (t) { return t.close.alpha; });
    host.innerHTML = open.map(sealed).join("") || '<p class="sec-note">No trade is open right now.</p>';
    document.getElementById("desk-closed").innerHTML = past.map(shown).join("") || '<p class="dk-empty">No trade has closed yet. Each one lasts ten trading sessions at most, and appears here in full when it ends, win or lose.</p>';
    if (done.length) {
      var win = a.filter(function (x) { return x > 0; }).length, sum = a.reduce(function (x, y) { return x + y; }, 0), pre = done.filter(function (t) { return t.stamp && t.stamp.time < t.fill.price_time; }).length;
      document.getElementById("desk-kpis").innerHTML = [[done.length, "closed trade" + (done.length === 1 ? "" : "s") + ". I make no claim about the method before 100."], [pct(sum / a.length), "average result after the hedge and costs."], [win + " of " + done.length, "beat the index after costs."], [pre + " of " + done.length, "stamped before they were entered."]]
        .map(function (k) { return '<div class="kpi"><b>' + esc(k[0]) + "</b><p>" + k[1] + "</p></div>"; }).join("");
      document.getElementById("desk-kpis").hidden = false;
    }
    document.getElementById("desk-updated").textContent = "Updated " + time(d.updated);
    document.getElementById("desk-closed").addEventListener("click", function (e) {
      var b = e.target.closest("[data-check]"); if (!b) return;
      var t = past.filter(function (x) { return x.id === b.getAttribute("data-check"); })[0];
      b.disabled = true; check(t, b.parentNode.querySelector(".dk-check")).then(function () { b.disabled = false; });
    });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }).catch(function () { host.innerHTML = '<p class="sec-note">The trades could not be loaded. Please reload the page.</p>'; });
})();
