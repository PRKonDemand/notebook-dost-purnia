// Notebook Dost — halki si Christmas barf (existing style me koi change nahi)
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function start() {
    if (document.getElementById("snowLayer")) return;
    var style = document.createElement("style");
    style.textContent =
      "#snowLayer{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}" +
      "body>section,body>main,body>footer,body>div:not(.live-bar):not(#snowLayer){position:relative;z-index:1}" +
      "#snowLayer i{position:absolute;top:-12px;border-radius:50%;background:#fff;opacity:.85;animation:snowfall linear infinite}" +
      "html[data-theme='light'] #snowLayer i{background:#bcd6f5;opacity:.7}" +
      "@keyframes snowfall{to{transform:translate3d(var(--drift),105vh,0)}}";
    document.head.appendChild(style);
    var layer = document.createElement("div");
    layer.id = "snowLayer";
    layer.setAttribute("aria-hidden", "true");
    for (var n = 0; n < 26; n++) {
      var flake = document.createElement("i");
      var size = 3 + Math.random() * 5;
      flake.style.width = size + "px";
      flake.style.height = size + "px";
      flake.style.left = Math.random() * 100 + "vw";
      flake.style.setProperty("--drift", (Math.random() * 60 - 30) + "px");
      flake.style.animationDuration = 7 + Math.random() * 8 + "s";
      flake.style.animationDelay = -Math.random() * 12 + "s";
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
