// Notebook Dost theme: light/dark, saved on the device, follows phone setting first time.
(function () {
  var saved = null;
  try { saved = localStorage.getItem("nd_theme"); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = saved === "dark" || saved === "light" ? saved : (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);

  var NIGHT = '<img src="data:image/png;base64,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" alt="" width="21" height="21" style="display:block">';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/></svg>';

  function addButton() {
    var host = document.querySelector(".topbar") || document.querySelector(".admin-head");
    if (!host || document.getElementById("themeBtn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "themeBtn";
    btn.className = "theme-btn";
    function paint() {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      var isAdmin = location.pathname.indexOf('/admin') === 0;
      btn.innerHTML = isAdmin ? (dark ? SUN : MOON) : NIGHT;
      var timg = btn.querySelector('img'); if (timg) timg.style.filter = (!isAdmin && !dark) ? 'invert(1)' : '';
      btn.setAttribute("aria-label", dark ? "Light mode karo" : "Dark mode karo");
      btn.title = dark ? "Light mode" : "Dark mode";
    }
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("nd_theme", next); } catch (e) {}
      paint();
    });
    paint();
    host.appendChild(btn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addButton);
  } else {
    addButton();
  }
})();
