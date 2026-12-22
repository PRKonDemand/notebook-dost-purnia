// Notebook Dost Purnia - schools, pricing and request logic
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

const PRICES = { page: 8, diagram: 11, chart: 15, projectMin: 300, projectMax: 800, urgentPercent: 50 };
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

function estimate() {
  const pages = num("pages"), diagrams = num("diagrams"), charts = num("charts");
  const isProject = $("#workType").value === "project";
  const urgent = $("#urgent").checked;
  const distance = $("#distance").value;
  const pickup = PICKUP[distance];

  let workMin, workMax, lines = [];
  if (isProject) {
    workMin = PRICES.projectMin; workMax = PRICES.projectMax;
    lines.push(`Full project: ₹${PRICES.projectMin}–₹${PRICES.projectMax} (size + material par final hoga)`);
  } else {
    const work = pages * PRICES.page + diagrams * PRICES.diagram + charts * PRICES.chart;
    workMin = workMax = work;
    if (pages) lines.push(`Fair copy ${pages} pages × ₹${PRICES.page} = ₹${pages * PRICES.page}`);
    if (diagrams) lines.push(`Diagrams ${diagrams} × ₹${PRICES.diagram} = ₹${diagrams * PRICES.diagram}`);
    if (charts) lines.push(`Chart/Poster ${charts} × ₹${PRICES.chart} = ₹${charts * PRICES.chart}`);
  }
  if (urgent) {
    workMin = Math.round(workMin * 1.5); workMax = Math.round(workMax * 1.5);
    lines.push("Same-day urgent: +50% extra lag gaya");
  }
  if (pickup === null) {
    lines.push("Pickup: 6 km se bahar — pehle Telegram/Instagram se schedule fix hoga");
  } else {
    lines.push(pickup === 0 ? "Pickup: FREE (0–1 km)" : `Pickup charge: ₹${pickup}`);
  }
  const totalMin = workMin + (pickup || 0), totalMax = workMax + (pickup || 0);
  const days = Math.max(1, Math.ceil(pages / PAGES_PER_DAY));
  lines.push(`Estimated time: lagbhag ${days} din ka kaam (queue ke hisaab se appointment milega)`);
  const totalText = totalMin === totalMax ? `₹${totalMin}` : `₹${totalMin}–₹${totalMax}`;
  $("#estimateBox").innerHTML =
    "<strong>🧾 Estimated Total: " + totalText + "</strong><ul>" +
    lines.map(l => `<li>${l}</li>`).join("") + "</ul>" +
    "<small>Final price copy dekhne ke baad confirm hoga.</small>";
  return { pages, diagrams, charts, isProject, urgent, distance, pickup, totalText, days };
}

["pages", "diagrams", "charts", "workType", "urgent", "distance"].forEach(id =>
  document.getElementById(id).addEventListener("input", estimate));
estimate();

$("#requestForm").addEventListener("submit", (e) => {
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
  if (!/^[6-9]\d{9}$/.test((data.mobile || "").replace(/\s/g, ""))) {
    err.textContent = "Sahi 10 digit mobile number daalo.";
    err.hidden = false; return;
  }
  err.hidden = true;

  const requestId = "CK" + Date.now().toString().slice(-6);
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

  // Save a local copy so nothing is lost
  try {
    const saved = JSON.parse(localStorage.getItem("notebook_dost_requests") || "[]");
    saved.push({ requestId, at: new Date().toISOString(), data, estimate: est });
    localStorage.setItem("notebook_dost_requests", JSON.stringify(saved));
  } catch (_) {}

  const box = $("#successBox");
  let actions = "";
  if (config.whatsappNumber) {
    const wa = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    actions = `<a class="btn big" href="${wa}" target="_blank" rel="noopener">💬 WhatsApp par Request Bhejo</a>`;
  } else {
    actions = `<button class="btn big" id="copyBtn" type="button">📋 Request Details Copy Karo</button>
               <p class="muted small">Owner ka WhatsApp number website me lagte hi ye button seedha WhatsApp par bhejega.</p>`;
  }
  box.innerHTML = `<h3>✅ Request taiyaar hai! ID: ${requestId}</h3>
    <p>Estimated total: <strong>${est.totalText}</strong> • Lagbhag <strong>${est.days} din</strong> ka kaam (queue ke hisaab se appointment confirm hoga).</p>
    ${est.distance === "6+" ? "<p>⚠️ Tum 6 km se bahar ho — pehle Telegram channel ya Instagram page se schedule fix karna hoga.</p>" : ""}
    ${actions}
    <pre>${message}</pre>`;
  box.hidden = false;
  box.scrollIntoView({ behavior: "smooth" });

  const copyBtn = document.getElementById("copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(message); copyBtn.textContent = "✅ Copy ho gaya!"; }
    catch (_) { copyBtn.textContent = "Neeche wali details copy kar lo"; }
  });
});
