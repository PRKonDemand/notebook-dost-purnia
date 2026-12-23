// Join Notebook Dost Purnia page
const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="/icons.svg#i-${name}"/></svg>`;
const config = window.NOTEBOOK_DOST_CONFIG || {};

// Join Notebook Dost Purnia (writer team application, 60/40 deal)
const joinForm = document.getElementById("joinForm");
if (joinForm) {
  joinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(joinForm).entries());
    const err = document.getElementById("joinError");
    const mobile = (data.writerMobile || "").replace(/\s/g, "");
    if (!data.writerName?.trim() || !/^[6-9]\d{9}$/.test(mobile)) {
      err.textContent = "Naam aur sahi 10 digit mobile number daalo.";
      err.hidden = false; return;
    }
    err.hidden = true;
    const joinId = "JOIN" + Date.now().toString().slice(-6);
    const details = [
      "Writer team join application (60% writer / 40% Notebook Dost)",
      "Class tak: " + (data.writerClasses || "-"),
      "Pages per day: " + (data.writerPages || "-"),
      "Subjects/kaam: " + (data.writerSubjects || "-"),
      "About: " + (data.writerAbout || "-"),
    ].join(" | ");
    const message = [
      "Notebook Dost Purnia - Writer Team Join Application (" + joinId + ")",
      "Naam: " + data.writerName.trim(),
      "Mobile: " + mobile,
      "Area: " + (data.writerArea || "-"),
      details,
      "Instagram: " + (data.writerSocial || "-"),
      "Deal samajh gaya: writer 60%, Notebook Dost 40%. Confirm hone par team join karunga.",
    ].join("\n");
    let backendOk = false;
    try {
      const r = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: joinId,
          studentName: data.writerName.trim(),
          studentClass: data.writerClasses || "",
          school: "Writer Team Join",
          subject: data.writerSubjects || "",
          workType: "Writer Join Application (60/40)",
          details,
          address: data.writerArea || "",
          mobile,
          social: data.writerSocial || "",
          estimatedTotal: "60/40 deal",
        }),
      });
      backendOk = r.ok;
    } catch (_) { backendOk = false; }
    const box = document.getElementById("joinSuccess");
    const igUser = (String(config.instagramUrl || "").match(/instagram\.com\/([^/?#]+)/) || [])[1] || "";
    box.innerHTML =
      "<h3>" + icon("check", "icon h-icon") + " " + (backendOk ? "Application pahunch gayi!" : "Application taiyaar hai!") + " ID: " + joinId + "</h3>" +
      "<p>Hum call/WhatsApp par baat karke confirm karenge. Confirm hone par tum Notebook Dost team join karoge — deal: <strong>writer 60%, Notebook Dost 40%</strong>.</p>" +
      (backendOk ? "" :
        '<p><button class="btn big" type="button" id="joinCopyBtn"><span class="step-num">1</span> Application Details Copy Karo</button></p>' +
        (igUser ? '<p><a class="btn insta big" href="https://ig.me/m/' + igUser + '" target="_blank" rel="noopener"><span class="step-num">2</span> ' + icon("instagram") + " Instagram DM me Paste Karo (@" + igUser + ")</a></p>" : "") +
        "<pre>" + message.replace(/</g, "&lt;") + "</pre>");
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth" });
    const copyBtn = document.getElementById("joinCopyBtn");
    if (copyBtn) copyBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(message); copyBtn.textContent = "Copy ho gaya! Ab Step 2: Instagram DM me paste karo"; }
      catch (_) { copyBtn.textContent = "Neeche wali details copy kar lo"; }
    });
  });
}
