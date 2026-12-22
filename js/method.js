/* method.html: the equity-risk-premium toggle on the JPMorgan example.
   Figures are the ones printed in the August 2026 JPMorgan note. */
(function () {
  var seg = document.getElementById("erp-seg"); if (!seg) return;
  var S = [
    { fv: "$323", tr: "−9.2% expected total return", r: "Reduce", c: "r-reduce" },
    { fv: "$348", tr: "−2.3% expected total return", r: "Reduce", c: "r-reduce" },
    { fv: "$399", tr: "+11.8% expected total return", r: "Buy", c: "r-buy" }
  ];
  var fv = document.getElementById("erp-fv"), tr = document.getElementById("erp-tr"), pill = document.getElementById("erp-pill");
  seg.addEventListener("click", function (e) {
    var b = e.target.closest("[data-erp]"); if (!b) return;
    var s = S[+b.getAttribute("data-erp")];
    Array.prototype.forEach.call(seg.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    fv.textContent = s.fv; tr.textContent = s.tr; pill.textContent = s.r; pill.className = "pill " + s.c;
  });
})();
