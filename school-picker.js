// App jaisa custom chooser — website ke saare dropdown isi se bante hain, phone wala purana dropdown kahin nahi.
// Asli select chhupa rehta hai, value aur change event wahi jaata hai.
(function () {
  function enhance(select) {
    if (select.dataset.customPicker) return;
    select.dataset.customPicker = "1";
    var wrap = document.createElement("div");
    wrap.className = "school-picker";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "school-picker-btn";
    var label = document.createElement("span");
    label.className = "school-picker-label";
    var chev = document.createElement("span");
    chev.className = "chev";
    chev.textContent = "▾";
    btn.appendChild(label);
    btn.appendChild(chev);
    var panel = document.createElement("div");
    panel.className = "school-picker-panel";
    panel.hidden = true;
    var optionCount = select.querySelectorAll("option").length;
    var search = null;
    if (optionCount > 8) {
      search = document.createElement("input");
      search.className = "school-picker-search";
      search.type = "search";
      search.placeholder = "Naam likho...";
      panel.appendChild(search);
    }
    var list = document.createElement("div");
    panel.appendChild(list);

    function syncLabel() {
      var opt = select.options[select.selectedIndex];
      label.textContent = opt ? opt.textContent : "Chuno";
    }
    function build(filter) {
      list.innerHTML = "";
      var q = (filter || "").trim().toLowerCase();
      Array.prototype.forEach.call(select.children, function (node) {
        if (node.tagName === "OPTGROUP") {
          var items = Array.prototype.filter.call(node.children, function (o) {
            return o.value !== "" && (!q || o.textContent.toLowerCase().indexOf(q) !== -1);
          });
          if (!items.length) return;
          var g = document.createElement("div");
          g.className = "school-picker-group";
          g.textContent = node.label;
          list.appendChild(g);
          items.forEach(function (o) { list.appendChild(item(o)); });
        } else if (node.tagName === "OPTION" && node.value !== "") {
          if (!q || node.textContent.toLowerCase().indexOf(q) !== -1) list.appendChild(item(node));
        }
      });
      if (!list.children.length) {
        var empty = document.createElement("div");
        empty.className = "school-picker-group";
        empty.textContent = "Kuch nahi mila";
        list.appendChild(empty);
      }
    }
    function item(option) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "school-picker-item" + (select.value === option.value ? " selected" : "");
      b.textContent = option.textContent;
      b.addEventListener("click", function () {
        select.value = option.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        syncLabel();
        close();
      });
      return b;
    }
    function open() {
      document.querySelectorAll(".school-picker.open").forEach(function (w) {
        if (w !== wrap) { w.classList.remove("open"); var p = w.querySelector(".school-picker-panel"); if (p) p.hidden = true; }
      });
      build(search ? search.value : "");
      panel.hidden = false;
      wrap.classList.add("open");
    }
    function close() { panel.hidden = true; wrap.classList.remove("open"); }
    btn.addEventListener("click", function () { panel.hidden ? open() : close(); });
    if (search) search.addEventListener("input", function () { build(search.value); });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) close(); });
    select.addEventListener("change", syncLabel);

    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(btn);
    wrap.appendChild(panel);
    select.style.display = "none";
    select.removeAttribute("required");
    syncLabel();
  }

  function scan() { document.querySelectorAll("select").forEach(enhance); }
  scan();
  // Admin panel jaise page jahan dropdown baad me bante hain
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
