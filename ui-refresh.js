// Share button (frontend only)
(function () {
  var btn = document.getElementById("shareBtn");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var data = { title: "Notebook Dost Purnia", text: "Fair copy, diagram, chart aur project — ghar se pickup, ghar par delivery. Payment delivery ke baad hi.", url: location.origin + "/" };
    if (navigator.share) { navigator.share(data).catch(function () {}); }
    else if (navigator.clipboard) {
      navigator.clipboard.writeText(data.url).then(function () {
        btn.setAttribute("aria-label", "Link copy ho gaya");
        btn.style.borderColor = "#17b267";
        setTimeout(function () { btn.style.borderColor = ""; }, 1600);
      });
    }
  });
})();
