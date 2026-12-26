// School picker — native select ki jagah app jaisa custom chooser. Asli select chhupa rehta hai, value wahi jaati hai.
(function () {
  var select = document.getElementById("schoolSelect");
  if (!select) return;
  var wrap = document.createElement("div");
  wrap.className = "school-picker";
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "school-picker-btn";
  btn.innerHTML = '<span class="school-picker-label">— Apna school chuno —</span><span class="chev">▾</span>';
  var panel = document.createElement("div");
  panel.className = "school-picker-panel";
  panel.hidden = true;
  var search = document.createElement("input");
  search.className = "school-picker-search";
  search.type = "search";
  search.placeholder = "School ka naam likho...";
  panel.appendChild(search);
  var list = document.createElement("div");
  panel.appendChild(list);

  function build(filter) {
    list.innerHTML = "";
    var q = (filter || "").trim().toLowerCase();
    Array.prototype.forEach.call(select.children, function (node) {
      if (node.tagName === "OPTGROUP") {
        var items = Array.prototype.filter.call(node.children, function (o) {
          return o.value && (!q || o.textContent.toLowerCase().indexOf(q) !== -1);
        });
        if (!items.length) return;
        var g = document.createElement("div");
        g.className = "school-picker-group";
        g.textContent = node.label;
        list.appendChild(g);
        items.forEach(function (o) { list.appendChild(item(o)); });
      } else if (node.tagName === "OPTION" && node.value) {
        if (!q || node.textContent.toLowerCase().indexOf(q) !== -1) list.appendChild(item(node));
      }
    });
    if (!list.children.length) {
      var empty = document.createElement("div");
      empty.className = "school-picker-group";
      empty.textContent = "Koi school nahi mila";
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
      btn.querySelector(".school-picker-label").textContent = option.textContent;
      close();
    });
    return b;
  }
  function open() { build(search.value); panel.hidden = false; wrap.classList.add("open"); }
  function close() { panel.hidden = true; wrap.classList.remove("open"); }
  btn.addEventListener("click", function () { panel.hidden ? open() : close(); });
  search.addEventListener("input", function () { build(search.value); });
  document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) close(); });

  select.parentNode.insertBefore(wrap, select);
  wrap.appendChild(btn);
  wrap.appendChild(panel);
  select.style.display = "none";
  select.removeAttribute("required");
})();
