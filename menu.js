// Three-dot menu in the top right corner: Home, Join Team, Complaint, Social.
(function () {
  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
    career: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7.5" width="18" height="13" rx="2.5"/><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7"/><path d="M3 13h18"/></svg>',
    complaint: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" d="M12 3a8 8 0 0 1 8 8c0 4.4-3.6 8-8 8-1.2 0-2.4-.26-3.44-.74L4 20l.9-3.9A8 8 0 0 1 12 3z"/><path d="M12 7.4v4.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15.4" r="1.3" fill="currentColor"/></svg>',
    social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor" stroke="none"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>'
  };
  function addMenu() {
    var host = document.querySelector(".topbar");
    if (!host || document.getElementById("ndMenuBtn")) return;
    var wrap = document.createElement("div");
    wrap.className = "nd-menu-wrap";
    wrap.innerHTML =
      '<button type="button" id="ndMenuBtn" class="nd-menu-btn" aria-label="Menu kholo" aria-haspopup="true" aria-expanded="false">' + ICONS.dots + '</button>' +
      '<nav class="nd-menu" id="ndMenu" aria-label="Menu">' +
      '<a href="/">' + ICONS.home + 'Home</a>' +
      '<a href="/career/join">' + ICONS.career + 'Join Team</a>' +
      '<a href="/complaint">' + ICONS.complaint + 'Complaint</a>' +
      '<a href="https://www.instagram.com/notebookdost" target="_blank" rel="noopener">' + ICONS.social + 'Instagram</a>' +
      '</nav>';
    host.appendChild(wrap);
    var btn = wrap.querySelector("#ndMenuBtn");
    var menu = wrap.querySelector("#ndMenu");
    function close() { menu.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addMenu);
  else addMenu();
})();
