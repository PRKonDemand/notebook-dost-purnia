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
  ]],
  ["Aur schools (Purnia)", [
    "Mastermind The Smart School",
    "Riyal Public School",
    "SNP Kids School",
    "Mother's Angel English School",
    "Mother's Care English School",
    "Star Public School",
    "Indus Public School",
    "Cambridge Foundation School",
    "SR DAV School",
    "Premier School (Madhopara)",
    "Winners Public School",
    "Ryan Public School (Rajni Chowk)",
    "Sona Modern Public School",
    "Gyan Bharti Public School",
    "Purnia Convent English School (Line Bazar)",
    "Ambition Public School"
  ]]
];

const PRICES = { page: 7, diagram: 10, chart: 15, projectMin: 300, projectMax: 800, urgentPercent: 50 };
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
setLink("instagramLink", config.instagramUrl);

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


// PDF sirf tab download hoga jab zaroori (*) wale field bhare hon. Optional khali chalega.
function missingRequiredFields() {
  const form = document.getElementById("requestForm");
  if (!form) return [];
  const fd = new FormData(form);
  const val = (n) => String(fd.get(n) || "").trim();
  const missing = [];
  if (!val("studentName")) missing.push("Student ka naam");
  if (!val("studentClass")) missing.push("Class");
  if (!val("school")) missing.push("School");
  if (!val("address")) missing.push("Ghar ka address");
  const mobile = val("mobile").replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(mobile)) missing.push("Sahi 10 digit mobile number");
  const est = lastEstimate || {};
  if (!est.hasChoice) missing.push("Kaam chuno (pages / diagram / chart / project)");
  return missing;
}
function refreshPdfButton() {
  const btn = document.getElementById("downloadReceiptBtn");
  if (!btn) return;
  const missing = missingRequiredFields();
  btn.disabled = missing.length > 0;
  btn.title = missing.length ? "Pehle ye bharo: " + missing.join(", ") : "";
}

function estimate() {
  const pages = num("pages"), diagrams = num("diagrams"), charts = num("charts");
  const isProject = $("#workType").value === "project";
  const urgentAllowed = pages <= 30;
  const urgentWrap = document.getElementById("urgentWrap");
  const urgentNote = document.getElementById("urgentNote");
  if (urgentWrap) urgentWrap.hidden = !urgentAllowed;
  if (urgentNote) urgentNote.hidden = urgentAllowed;
  if (!urgentAllowed) $("#urgent").checked = false;
  const urgent = urgentAllowed && $("#urgent").checked;
  const distance = $("#distance").value;
  const pickup = PICKUP[distance];
  const hasChoice = pages > 0 || diagrams > 0 || charts > 0 || isProject;
  const pdfBtn = document.getElementById("downloadReceiptBtn");
  if (!hasChoice) {
    document.getElementById("liveBar").hidden = true;
    refreshPdfButton();
    $("#estimateBox").hidden = true;
    $("#estimateBox").innerHTML = "";
    lastEstimate = { pages, diagrams, charts, isProject, urgent, distance, pickup, totalMin: 0, totalMax: 0, totalText: "—", days: 0, rows: [], hasChoice: false };
    refreshPdfButton();
    return lastEstimate;
  }
  refreshPdfButton();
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
    "<small>Ye estimated cost hai. Final price copy/project dekhne ke baad confirm hoga. Payment hum delivery ke baad hi lenge — pehle nahi.</small>";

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
  refreshPdfButton();
  return lastEstimate;
}


["pages", "diagrams", "charts", "workType", "urgent", "distance"].forEach(id =>
  document.getElementById(id).addEventListener("input", estimate));
document.getElementById("requestForm").addEventListener("input", refreshPdfButton);
document.getElementById("requestForm").addEventListener("change", refreshPdfButton);

document.querySelectorAll("[data-step]").forEach(btn => {
  btn.addEventListener("click", () => {
    const [id, delta] = btn.dataset.step.split(":");
    const input = document.getElementById(id);
    input.value = Math.max(0, (parseInt(input.value || "0", 10) || 0) + parseInt(delta, 10));
    estimate();
  });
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
    mobile: data.mobile || "-",
    social: data.social || "-", pickupWhen: data.pickupWhen || "Confirmation par fix hoga",
    details: data.details || "-", est
  };
}


// Christmas style: 3D Santa hat drawn on canvas for the PDF receipt
function santaHatPng() {
  const c = document.createElement("canvas");
  c.width = 480; c.height = 400;
  const x = c.getContext("2d");
  x.clearRect(0, 0, 480, 400);
  // hat body with 3D shading
  const body = new Path2D();
  body.moveTo(70, 310);
  body.bezierCurveTo(90, 170, 190, 70, 330, 55);
  body.bezierCurveTo(405, 48, 445, 95, 420, 145);
  body.bezierCurveTo(400, 185, 345, 190, 320, 165);
  body.bezierCurveTo(300, 215, 315, 265, 335, 310);
  body.closePath();
  const g = x.createLinearGradient(70, 60, 430, 320);
  g.addColorStop(0, "#ff6b5e"); g.addColorStop(0.45, "#e62e2e"); g.addColorStop(1, "#a3121a");
  x.fillStyle = g; x.fill(body);
  // soft highlight for 3D feel
  x.save(); x.clip(body);
  const hl = x.createRadialGradient(190, 120, 10, 190, 120, 230);
  hl.addColorStop(0, "rgba(255,255,255,0.55)"); hl.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = hl; x.fillRect(0, 0, 480, 400);
  const sh = x.createLinearGradient(300, 0, 460, 0);
  sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.28)");
  x.fillStyle = sh; x.fillRect(0, 0, 480, 400);
  x.restore();
  // white fur brim with shading
  const brim = new Path2D();
  if (x.roundRect) brim.roundRect(48, 292, 312, 74, 37); else brim.rect(48, 292, 312, 74);
  const bg = x.createLinearGradient(0, 292, 0, 366);
  bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.7, "#eef1f6"); bg.addColorStop(1, "#cfd8e6");
  x.fillStyle = bg;
  x.shadowColor = "rgba(0,0,0,0.25)"; x.shadowBlur = 18; x.shadowOffsetY = 8;
  x.fill(brim);
  x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetY = 0;
  // pom-pom ball
  const pom = x.createRadialGradient(405, 118, 6, 420, 140, 58);
  pom.addColorStop(0, "#ffffff"); pom.addColorStop(0.75, "#eef1f6"); pom.addColorStop(1, "#c3cede");
  x.fillStyle = pom;
  x.beginPath(); x.arc(420, 140, 54, 0, Math.PI * 2); x.fill();
  return c.toDataURL("image/png");
}

function downloadReceiptPDF(receipt) {
  if (!receipt) {
    const missing = missingRequiredFields();
    if (missing.length) {
      alert("PDF download karne se pehle ye zaroori cheezein bharo:\n\n- " + missing.join("\n- ") + "\n\nOptional wale khali chhod sakte ho.");
      return;
    }
  }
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
  doc.setFillColor(179, 18, 32); doc.rect(0, 0, 210, 30, "F");
  doc.setFillColor(146, 12, 26); doc.rect(0, 22, 210, 8, "F");
  // snow dots
  doc.setFillColor(255, 255, 255);
  [[8,6,1.1],[26,24,0.8],[48,5,0.9],[72,26,0.7],[96,7,1],[118,25,0.8],[140,5,0.9],[196,8,1],[204,24,0.8],[160,26,0.7]].forEach(([sx,sy,sr]) => doc.circle(sx, sy, sr, "F"));
  try { doc.addImage(santaHatPng(), "PNG", 158, 1.5, 34, 28); } catch (_) {}
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
  doc.text("Merry Christmas!", 20, 27.5);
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
  line(`Mobile: ${r.mobile}`);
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
  line("Ye estimated cost hai. Final price copy/project dekhne ke baad confirm hoga. Payment hum delivery ke baad hi lenge — pehle nahi.", 10);
  line("Merry Christmas! Dhanyavaad! - Notebook Dost Purnia", 11, true);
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
    err.textContent = "Pehle pages, diagram ya chart choose karo, phir order bhejo.";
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
    `Mobile: ${data.mobile}`,
    `Social: ${data.social || "-"}`,
    `Pickup time: ${data.pickupWhen || "confirmation par fix karenge"}`,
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
        mobile: data.mobile, social: data.social || "",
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
    actions = `<p><strong>${icon("spark","icon note-icon")} Order Notebook Dost tak pahunch gaya hai!</strong> Hum jald confirmation karke pickup time fix karenge.</p>` +
      (config.whatsappNumber
        ? `<p><a class="btn wa big" href="https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">${icon("chat")} WhatsApp par bhi confirm karo</a></p>`
        : "");
  } else if (config.whatsappNumber) {
    const wa = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    actions = `<p><a class="btn wa big" href="${wa}" target="_blank" rel="noopener">${icon("chat")} WhatsApp par Order Bhejo</a></p>
               <p class="muted small">Button dabate hi poora order Notebook Dost ke WhatsApp par chali jayegi.</p>`;
  } else if (igDmUrl) {
    // No WhatsApp number yet: request still reaches the owner via Instagram DM.
    actions = `<p><strong>Order bhejne ke 2 step:</strong></p>
               <p><button class="btn big" id="copyBtn" type="button"><span class="step-num">1</span> ${icon("clipboard")} Order Details Copy Karo</button></p>
               <p><a class="btn insta big" href="${igDmUrl}" target="_blank" rel="noopener"><span class="step-num">2</span> ${icon("instagram")} Instagram DM me Paste Karo (@${igUser})</a></p>
               <p class="muted small">Pehle copy karo, phir Instagram DM khol kar wahi paste karke bhej do — order seedha Notebook Dost tak pahunch jayegi.</p>`;
  } else {
    actions = `<button class="btn big" id="copyBtn" type="button">${icon("clipboard")} Order Details Copy Karo</button>`;
  }
  box.innerHTML = `<h3>${icon("check","icon h-icon")} ${backendOk ? "Order bhej diya gaya!" : "Order taiyaar hai!"} ID: ${requestId}</h3>
    <p>Estimated total: <strong>${est.totalText}</strong> • Lagbhag <strong>${est.days} din</strong> ka kaam (queue ke hisaab se appointment confirm hoga).</p>
    ${est.distance === "6+" ? `<p>${icon("warning","icon note-icon")} Tum 6 km se bahar ho — pehle Instagram page se schedule fix karna hoga.</p>` : ""}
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

