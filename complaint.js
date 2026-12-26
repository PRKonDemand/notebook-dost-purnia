// Notebook Dost Purnia - complaint form -> same Supabase backend via /api/requests
(function () {
  var form = document.getElementById("complaintForm");
  if (!form) return;

  var photoInput = document.getElementById("cPhotos");
  var preview = document.getElementById("photoPreview");
  var photos = []; // compressed data URLs, max 2
  function compressImage(file) {
    return new Promise(function (resolve) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        URL.revokeObjectURL(url);
        var MAX = 1920; // HD quality: bada size halka ghata do, detail bachi rahe
        var w = img.naturalWidth, hgt = img.naturalHeight;
        if (w > MAX || hgt > MAX) {
          var scale = MAX / Math.max(w, hgt);
          w = Math.round(w * scale); hgt = Math.round(hgt * scale);
        }
        var canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = hgt;
        canvas.getContext("2d").drawImage(img, 0, 0, w, hgt);
        var q = 0.88, out = canvas.toDataURL("image/jpeg", q);
        while (out.length > 820000 && q > 0.5) { // ~600KB tak, quality zyada rakho
          q -= 0.06; out = canvas.toDataURL("image/jpeg", q);
        }
        resolve(out);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }
  if (photoInput) photoInput.addEventListener("change", async function () {
    var err = document.getElementById("complaintError");
    var files = Array.from(photoInput.files || []).filter(function (f) { return f.type.indexOf("image/") === 0; });
    if (files.length > 2) {
      err.textContent = "Zyada se zyada 2 photo hi bhej sakte ho. Pehli 2 li gayi hain.";
      err.hidden = false;
      files = files.slice(0, 2);
    }
    photos = [];
    preview.innerHTML = "<span class='muted small'>Photo chhoti kar rahe hain...</span>";
    for (var i = 0; i < files.length; i++) {
      var small = await compressImage(files[i]);
      if (small) photos.push(small);
    }
    preview.innerHTML = photos.map(function (p) {
      return "<img src='" + p + "' alt='Complaint photo' style='width:96px;height:96px;object-fit:cover;border-radius:12px;border:1px solid var(--line)'>";
    }).join("");
  });
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var err = document.getElementById("complaintError");
    var ok = document.getElementById("complaintSuccess");
    err.hidden = true;
    var fd = new FormData(form);
    var name = String(fd.get("cName") || "").trim();
    var mobile = String(fd.get("cMobile") || "").replace(/\D/g, "").slice(-10);
    var details = String(fd.get("cDetails") || "").trim();
    if (!name || !/^[6-9]\d{9}$/.test(mobile) || !details) {
      err.textContent = "Naam, sahi 10 digit mobile aur complaint ki poori baat zaroori hai.";
      err.hidden = false; return;
    }
    var topic = String(fd.get("cTopic") || "");
    var reqId = String(fd.get("cRequestId") || "").trim();
    var payload = {
      requestId: "NDC" + Date.now().toString().slice(-6),
      studentName: name, mobile: mobile,
      school: "Complaint", subject: topic,
      workType: "Complaint",
      details: (reqId ? "Order ID: " + reqId + "\n" : "") + details + (photos.length ? "\n[PHOTOS]" + photos.join("[PHOTO]") : ""),
      social: String(fd.get("cSocial") || "").trim(),
      address: "-", distance: "0", estimatedTotal: "-", estimatedDays: 0
    };
    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Bhej rahe hain...";
    try {
      var r = await fetch("/api/requests", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload)});
      if (!r.ok) throw new Error("save_failed");
      form.hidden = true;
      ok.hidden = false;
      ok.innerHTML = "<h3>Complaint mil gayi</h3><p>Complaint ID: <strong>" + payload.requestId + "</strong></p><p>Hum confirmation karke masla hal karenge. Dhanyavaad batane ke liye.</p>";
    } catch (ex) {
      err.textContent = "Complaint nahi gayi. Internet check karke dobara try karo, ya Instagram @notebookdost par DM kar do.";
      err.hidden = false;
      btn.disabled = false; btn.textContent = "Complaint Bhejo";
    }
  });
})();
