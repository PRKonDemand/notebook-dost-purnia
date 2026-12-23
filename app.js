// Notebook Dost Purnia - schools, pricing and request logic
const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="icons.svg#i-${name}"/></svg>`;
const SCHOOL_GROUPS = [
  ["0–1 km (Rajni Chowk ke paas)", [
    "S K Mission School",
    "Rajni Kids World English School",
    "Maa Sharde English School",
    "G D Goenka Public School",
    "Zila School",
    "Modern English School",
    "Mani's Kindergarten School",
    "Delhi Public School (Khazanchi Hat / Line Bazar)",
    "Divy Bharti Public School",
    "DAPS Purnea (Tatmatoli)"
  ]],
  ["1–3 km", [
    "Bright Career School",
    "Mount Zion School",
    "St. Mary English Medium School",
    "Don Bosco School",
    "International Public School",
    "St. Peter's School",
    "New St. Xavier's School",
    "Millia Convent English School (Rambagh)",
    "Bijendra Public School (Maranga)",
    "Mother Parwati Universal School",
    "Wisdom Convent English School (Rambagh)"
  ]],
  ["3–6 km", [
    "Saraswati Vidya Mandir (Rambagh)",
    "Ursuline Convent English Medium School",
    "Shanti Niketan Residential Public School (Rambagh)",
    "Narayana e-Techno School (Circuit House Road)",
    "B.B.M. Higher Secondary School (Shivpuri)",
    "Raja Prithvi Chand High School (Kali Bari Chowk)",
    "Government Girls Higher Secondary School",
    "Saraswati Shishu Vidya Mandir",
    "Indian Public School (Gulabbagh)"
  ]]
];

const PRICES = { page: 7, diagram: 11, chart: 15, projectMin: 300, projectMax: 800, urgentPercent: 50 };
const PICKUP = { "0-1": 0, "1-2": 10, "2-3": 15, "3-4": 25, "4-6": 50, "6+": null };
const PAGES_PER_DAY = 10;

const $ = (s) => document.querySelector(s);
const config = window.NOTEBOOK_DOST_CONFIG || {};

// Fill school dropdown
const schoolSelect = $("#schoolSelect");
schoolSelect.innerHTML = '<option value="">— Apna school chuno —</option>' +
  SCHOOL_GROUPS.map(([label, schools]) =>
    `<optgroup label="${label}">` + schools.map(s => `<option>${s}</option>`).join("") + "</optgroup>"
  ).join("") +
  '<optgroup label="List me nahi hai?"><option value="Other">Other School</option></optgroup>';

schoolSelect.addEventListener("change", () => {
  $("#otherSchoolWrap").hidden = schoolSelect.value !== "Other";
});

// Social links from config
function setLink(id, url) {
  const el = document.getElementById(id);
  if (url) { el.href = url; } else { el.removeAttribute("href"); el.title = "Link jald aa raha hai"; }
}
setLink("telegramLink", config.telegramUrl);
setLink("instagramLink", config.instagramUrl);
$("#socialLinks").innerHTML = [
  config.telegramUrl ? `<a href="${config.telegramUrl}" target="_blank" rel="noopener">Telegram Channel</a>` : "",
  config.instagramUrl ? `<a href="${config.instagramUrl}" target="_blank" rel="noopener">Instagram Page</a>` : ""
].filter(Boolean).join(" • ");

function num(id) { return Math.max(0, parseInt(document.getElementById(id).value || "0", 10) || 0); }


let lastEstimate = null;
let lastReceipt = null;
let shownTotal = 0;

function animateTotal(target) {
  const el = document.getElementById("liveTotal");
  const bar = document.getElementById("liveBar");
  if (!el) return;
  const from = shownTotal, start = performance.now(), dur = 350;
  bar.classList.remove("pulse"); void bar.offsetWidth; bar.classList.add("pulse");
  function frame(t) {
    const k = Math.min(1, (t - start) / dur);
    const val = Math.round(from + (target - from) * k);
    el.textContent = "₹" + val;
    if (k < 1) requestAnimationFrame(frame); else shownTotal = target;
  }
  requestAnimationFrame(frame);
}

function estimate() {
  const pages = num("pages"), diagrams = num("diagrams"), charts = num("charts");
  const isProject = $("#workType").value === "project";
  const urgent = $("#urgent").checked;
  const distance = $("#distance").value;
  const pickup = PICKUP[distance];
  const hasChoice = pages > 0 || diagrams > 0 || charts > 0 || isProject;
  const pdfBtn = document.getElementById("downloadReceiptBtn");
  if (!hasChoice) {
    document.getElementById("liveBar").hidden = true;
    if (pdfBtn) pdfBtn.disabled = true;
    $("#estimateBox").hidden = true;
    $("#estimateBox").innerHTML = "";
    lastEstimate = { pages, diagrams, charts, isProject, urgent, distance, pickup, totalMin: 0, totalMax: 0, totalText: "—", days: 0, rows: [], hasChoice: false };
    return lastEstimate;
  }
  if (pdfBtn) pdfBtn.disabled = false;
  const rows = []; // [label, amountText]
  let workMin, workMax;

  if (isProject) {
    workMin = PRICES.projectMin; workMax = PRICES.projectMax;
    rows.push(["Full project (size + material par final hoga)", `₹${PRICES.projectMin}–₹${PRICES.projectMax}`]);
  } else {
    const pageCost = pages * PRICES.page;
    const diagramCost = diagrams * PRICES.diagram;
    const chartCost = charts * PRICES.chart;
    workMin = workMax = pageCost + diagramCost + chartCost;
    rows.push([`Fair copy — ${pages} pages × ₹${PRICES.page}`, `₹${pageCost}`]);
    rows.push([`Diagrams — ${diagrams} × ₹${PRICES.diagram}`, `₹${diagramCost}`]);
    rows.push([`Chart/Poster — ${charts} × ₹${PRICES.chart}`, `₹${chartCost}`]);
  }
  const workBeforeUrgentMin = workMin, workBeforeUrgentMax = workMax;
  if (urgent) {
    workMin = Math.round(workMin * 1.5); workMax = Math.round(workMax * 1.5);
    const extra = workMin === workMax ? `₹${workMin - workBeforeUrgentMin}` : `₹${workMin - workBeforeUrgentMin}–₹${workMax - workBeforeUrgentMax}`;
    rows.push(["Same-day urgent (+50%)", `+ ${extra}`]);
  }
  rows.push(["Kaam ka subtotal", workMin === workMax ? `₹${workMin}` : `₹${workMin}–₹${workMax}`]);
  if (pickup === null) {
    rows.push(["Pickup (6 km se bahar)", "Schedule fix hoga"]);
  } else {
    rows.push([`Pickup charge (${distance} km)`, pickup === 0 ? "FREE" : `₹${pickup}`]);
  }
  const totalMin = workMin + (pickup || 0), totalMax = workMax + (pickup || 0);
  const days = Math.max(1, Math.ceil(pages / PAGES_PER_DAY));
  const totalText = totalMin === totalMax ? `₹${totalMin}` : `₹${totalMin}–₹${totalMax}`;

  $("#estimateBox").hidden = false;
  $("#estimateBox").innerHTML =
    `<h3>${icon("receipt","icon h-icon")} Price Breakup (live)</h3>` +
    '<table class="breakup">' +
    rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("") +
    `<tr class="total-row"><td>Estimated Total Cost</td><td>${totalText}</td></tr>` +
    "</table>" +
    `<p>${icon("calendar","icon note-icon")} Estimated time: lagbhag <strong>${days} din</strong> ka kaam (10 pages ≈ 1 din, queue ke hisaab se appointment confirm hoga).</p>` +
    "<small>Ye estimated cost hai. Final price copy/project dekhne ke baad confirm hoga. Payment delivery par.</small>";

  const bar = document.getElementById("liveBar");
  bar.hidden = false;
  document.getElementById("liveMeta").textContent =
    `${pages} pages • ${diagrams} diagrams • ${charts} charts • ~${days} din`;
  if (totalMin === totalMax) {
    animateTotal(totalMin);
  } else {
    shownTotal = totalMin;
    document.getElementById("liveTotal").textContent = totalText;
    bar.classList.remove("pulse"); void bar.offsetWidth; bar.classList.add("pulse");
  }

  lastEstimate = { pages, diagrams, charts, isProject, urgent, distance, pickup, totalMin, totalMax, totalText, days, rows, hasChoice: true };
  return lastEstimate;
}


["pages", "diagrams", "charts", "workType", "urgent", "distance"].forEach(id =>
  document.getElementById(id).addEventListener("input", estimate));

document.querySelectorAll("[data-step]").forEach(btn => {
  btn.addEventListener("click", () => {
    const [id, delta] = btn.dataset.step.split(":");
    const input = document.getElementById(id);
    input.value = Math.max(0, (parseInt(input.value || "0", 10) || 0) + parseInt(delta, 10));
    if (id === "pages") document.getElementById("pagesRange").value = Math.min(100, input.value);
    estimate();
  });
});
document.getElementById("pagesRange").addEventListener("input", (e) => {
  document.getElementById("pages").value = e.target.value;
  estimate();
});
document.getElementById("pages").addEventListener("input", (e) => {
  document.getElementById("pagesRange").value = Math.min(100, num("pages"));
});

function currentReceiptData(requestId) {
  const form = document.getElementById("requestForm");
  const data = Object.fromEntries(new FormData(form).entries());
  const est = estimate();
  const school = data.school === "Other" ? (data.otherSchool || "").trim() : (data.school || "");
  return {
    requestId: requestId || ("ND" + Date.now().toString().slice(-6)),
    date: new Date().toLocaleString("en-IN"),
    name: data.studentName || "-", studentClass: data.studentClass || "-",
    school: school || "-", subject: data.subject || "-",
    workType: form.workType.options[form.workType.selectedIndex].text,
    copySize: data.copySize || "-", address: data.address || "-",
    mobile: data.mobile || "-", parentMobile: data.parentMobile || "-",
    social: data.social || "-", pickupWhen: data.pickupWhen || "Call par fix hoga",
    details: data.details || "-", est
  };
}

function downloadReceiptPDF(receipt) {
  const r = receipt || lastReceipt || currentReceiptData();
  const est = r.est;
  const money = (t) => String(t).replaceAll("₹", "Rs. ");
  if (!window.jspdf) { alert("PDF library load nahi hui. Internet check karke dobara try karo."); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 18;
  const line = (text, size = 11, bold = false, gap = 7) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(String(text), 170);
    doc.text(wrapped, 20, y);
    y += gap * wrapped.length;
  };
  doc.setFillColor(255, 122, 26); doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold"); doc.setFontSize(20);
  doc.text("Notebook Dost Purnia", 20, 14);
  doc.setFontSize(11); doc.setFont("helvetica", "normal");
  doc.text("Fair copy, diagram, chart aur project help | Rajni Chowk, Purnia (6 km)", 20, 22);
  doc.setTextColor(30, 36, 51); y = 40;
  line("RECEIPT / ESTIMATE", 15, true, 9);
  line(`Receipt ID: ${r.requestId}    Date: ${r.date}`);
  line(`Naam: ${r.name}    Class: ${r.studentClass}`);
  line(`School: ${r.school}`);
  line(`Subject: ${r.subject}    Kaam: ${r.workType}`);
  line(`Copy size: ${r.copySize}    Pages: ${est.pages}    Diagrams: ${est.diagrams}    Charts: ${est.charts}`);
  line(`Address: ${r.address}`);
  line(`Mobile: ${r.mobile}    Parent mobile: ${r.parentMobile}`);
  line(`Pickup time: ${r.pickupWhen}    Rajni Chowk se doori: ${est.distance} km`);
  if (r.details && r.details !== "-") line(`Details: ${r.details}`);
  y += 3; doc.setDrawColor(255, 176, 32); doc.setLineWidth(0.6); doc.line(20, y, 190, y); y += 8;
  line("Price Breakup", 13, true, 8);
  est.rows.forEach(([label, amount]) => {
    doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    doc.text(doc.splitTextToSize(money(label), 125), 20, y);
    doc.text(money(amount), 190, y, { align: "right" });
    y += 7;
  });
  doc.line(20, y, 190, y); y += 9;
  doc.setFont("helvetica", "bold"); doc.setFontSize(14);
  doc.text("Estimated Total Cost", 20, y);
  doc.text(money(est.totalText), 190, y, { align: "right" });
  y += 10;
  line(`Estimated time: lagbhag ${est.days} din ka kaam (queue ke hisaab se appointment confirm hoga).`);
  line("Ye estimated cost hai. Final price copy/project dekhne ke baad confirm hoga. Payment delivery par.", 10);
  line("Dhanyavaad! - Notebook Dost Purnia", 11, true);
  doc.save(`Notebook-Dost-Receipt-${r.requestId}.pdf`);
}

document.getElementById("downloadReceiptBtn").addEventListener("click", () => downloadReceiptPDF());

estimate();

$("#requestForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form).entries());
  const est = estimate();
  const err = $("#formError");
  const school = data.school === "Other" ? (data.otherSchool || "").trim() : data.school;

  if (!data.studentName?.trim() || !data.studentClass?.trim() || !school || !data.address?.trim()) {
    err.textContent = "Naam, class, school aur address bharna zaroori hai.";
    err.hidden = false; return;
  }
  if (!est.hasChoice) {
    err.textContent = "Pehle pages, diagram ya chart choose karo, phir request bhejo.";
    err.hidden = false; return;
  }
  if (!/^[6-9]\d{9}$/.test((data.mobile || "").replace(/\s/g, ""))) {
    err.textContent = "Sahi 10 digit mobile number daalo.";
    err.hidden = false; return;
  }
  err.hidden = true;

  const requestId = "ND" + Date.now().toString().slice(-6);
  const lines = [
    `Notebook Dost Purnia - Nayi Request (${requestId})`,
    `Naam: ${data.studentName} | Class: ${data.studentClass}`,
    `School: ${school}`,
    `Subject: ${data.subject || "-"}`,
    `Kaam: ${form.workType.options[form.workType.selectedIndex].text}`,
    `Copy size: ${data.copySize} | Pages: ${est.pages} | Diagrams: ${est.diagrams} | Charts: ${est.charts}`,
    `Details: ${data.details || "-"}`,
    `Address: ${data.address}`,
    `Rajni Chowk se doori: ${data.distance} km`,
    `Mobile: ${data.mobile} | Parent mobile: ${data.parentMobile || "-"}`,
    `Social: ${data.social || "-"}`,
    `Pickup time: ${data.pickupWhen || "call par fix karenge"}`,
    `Urgent same-day: ${est.urgent ? "HAAN (+50%)" : "Nahi"}`,
    `Estimated total: ${est.totalText} | Estimated time: ~${est.days} din`
  ];
  const message = lines.join("\n");
  lastReceipt = currentReceiptData(requestId);

  // Save a local copy so nothing is lost
  try {
    const saved = JSON.parse(localStorage.getItem("notebook_dost_requests") || "[]");
    saved.push({ requestId, at: new Date().toISOString(), data, estimate: est });
    localStorage.setItem("notebook_dost_requests", JSON.stringify(saved));
  } catch (_) {}

  // Send to backend first: request seedha owner ke admin page par jayegi.
  let backendOk = false;
  try {
    const r = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId, studentName: data.studentName, studentClass: data.studentClass,
        school, subject: data.subject || "", workType: form.workType.options[form.workType.selectedIndex].text,
        copySize: data.copySize, pages: est.pages, diagrams: est.diagrams, charts: est.charts,
        details: data.details || "", address: data.address, distance: data.distance,
        mobile: data.mobile, parentMobile: data.parentMobile || "", social: data.social || "",
        pickupWhen: data.pickupWhen || "", urgent: est.urgent,
        estimatedTotal: est.totalText, estimatedDays: est.days
      })
    });
    backendOk = r.ok;
  } catch (_) { backendOk = false; }

  const box = $("#successBox");
  const escapeHtml = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Instagram username from config URL, for a direct DM link (ig.me/m/<username>)
  const igUser = (String(config.instagramUrl || "").match(/instagram\.com\/([^/?#]+)/) || [])[1] || "";
  const igDmUrl = igUser ? `https://ig.me/m/${igUser}` : config.instagramUrl;
  let actions = "";
  if (backendOk) {
    actions = `<p><strong>${icon("spark","icon note-icon")} Request Notebook Dost tak pahunch gayi hai!</strong> Hum jald call/WhatsApp karke pickup time confirm karenge.</p>` +
      (config.whatsappNumber
        ? `<p><a class="btn wa big" href="https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">${icon("chat")} WhatsApp par bhi confirm karo</a></p>`
        : "");
  } else if (config.whatsappNumber) {
    const wa = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    actions = `<p><a class="btn wa big" href="${wa}" target="_blank" rel="noopener">${icon("chat")} WhatsApp par Request Bhejo</a></p>
               <p class="muted small">Button dabate hi poori request Notebook Dost ke WhatsApp par chali jayegi.</p>`;
  } else if (igDmUrl) {
    // No WhatsApp number yet: request still reaches the owner via Instagram DM.
    actions = `<p><strong>Request bhejne ke 2 step:</strong></p>
               <p><button class="btn big" id="copyBtn" type="button"><span class="step-num">1</span> ${icon("clipboard")} Request Details Copy Karo</button></p>
               <p><a class="btn insta big" href="${igDmUrl}" target="_blank" rel="noopener"><span class="step-num">2</span> ${icon("instagram")} Instagram DM me Paste Karo (@${igUser})</a></p>
               <p class="muted small">Pehle copy karo, phir Instagram DM khol kar wahi paste karke bhej do — request seedha Notebook Dost tak pahunch jayegi.</p>`;
  } else {
    actions = `<button class="btn big" id="copyBtn" type="button">${icon("clipboard")} Request Details Copy Karo</button>`;
  }
  box.innerHTML = `<h3>${icon("check","icon h-icon")} ${backendOk ? "Request bhej di gayi!" : "Request taiyaar hai!"} ID: ${requestId}</h3>
    <p>Estimated total: <strong>${est.totalText}</strong> • Lagbhag <strong>${est.days} din</strong> ka kaam (queue ke hisaab se appointment confirm hoga).</p>
    ${est.distance === "6+" ? `<p>${icon("warning","icon note-icon")} Tum 6 km se bahar ho — pehle Telegram channel ya Instagram page se schedule fix karna hoga.</p>` : ""}
    ${actions}
    <p><button class="btn big" type="button" id="successPdfBtn">${icon("receipt")} Download My Receipt as PDF</button></p>
    <pre>${escapeHtml(message)}</pre>`;
  box.hidden = false;
  box.scrollIntoView({ behavior: "smooth" });

  const successPdfBtn = document.getElementById("successPdfBtn");
  if (successPdfBtn) successPdfBtn.addEventListener("click", () => downloadReceiptPDF(lastReceipt));
  const copyBtn = document.getElementById("copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(message); copyBtn.textContent = "Copy ho gaya! Ab Step 2: Instagram DM me paste karo"; }
    catch (_) { copyBtn.textContent = "Neeche wali details copy kar lo"; }
  });
});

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
