// Notebook Dost Purnia - complaint form -> same Supabase backend via /api/requests
(function () {
  var form = document.getElementById("complaintForm");
  if (!form) return;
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
      details: (reqId ? "Request ID: " + reqId + "\n" : "") + details,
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
