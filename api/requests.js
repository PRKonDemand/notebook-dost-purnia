// Notebook Dost Purnia backend (Vercel Serverless Function + Supabase)
// Env vars needed in Vercel: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD
// Optional instant alert: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID

const STATUSES = ["new", "pickup_fix", "working", "done", "cancelled"];

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(obj));
}

function supabaseHeaders() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

function tableUrl(query = "") {
  return `${process.env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/notebook_requests${query}`;
}

function isAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD || "";
  const given = req.headers["x-admin-password"] || "";
  return expected.length >= 6 && given === expected;
}

async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  } catch (_) { /* request is saved anyway */ }
}

module.exports = async (req, res) => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return send(res, 503, { ok: false, error: "backend_not_configured" });
  }

  try {
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const name = String(b.studentName || "").trim().slice(0, 80);
      const mobile = String(b.mobile || "").replace(/\s/g, "").slice(0, 15);
      if (!name || !/^[6-9]\d{9}$/.test(mobile)) {
        return send(res, 400, { ok: false, error: "Naam aur sahi 10 digit mobile zaroori hai." });
      }
      const row = {
        request_id: String(b.requestId || ("ND" + Date.now().toString().slice(-6))).slice(0, 20),
        student_name: name,
        student_class: String(b.studentClass || "").slice(0, 30),
        school: String(b.school || "").slice(0, 120),
        subject: String(b.subject || "").slice(0, 80),
        work_type: String(b.workType || "").slice(0, 60),
        copy_size: String(b.copySize || "").slice(0, 60),
        pages: Math.max(0, parseInt(b.pages, 10) || 0),
        diagrams: Math.max(0, parseInt(b.diagrams, 10) || 0),
        charts: Math.max(0, parseInt(b.charts, 10) || 0),
        details: String(b.details || "").slice(0, 1800000),
        address: String(b.address || "").slice(0, 500),
        distance: String(b.distance || "").slice(0, 10),
        mobile,
        parent_mobile: String(b.parentMobile || "").slice(0, 15),
        social: String(b.social || "").slice(0, 80),
        pickup_when: String(b.pickupWhen || "").slice(0, 60),
        urgent: !!b.urgent,
        estimated_total: String(b.estimatedTotal || "").slice(0, 30),
        estimated_days: Math.max(0, parseInt(b.estimatedDays, 10) || 0),
        status: "new",
      };
      const r = await fetch(tableUrl(), {
        method: "POST",
        headers: { ...supabaseHeaders(), Prefer: "return=representation" },
        body: JSON.stringify(row),
      });
      if (!r.ok) return send(res, 502, { ok: false, error: "save_failed" });
      const saved = await r.json();
      const alertType = row.work_type === "Complaint" ? "Nayi Complaint"
        : row.school === "Writer Team Join" ? "Nayi Writer Application"
        : "Naya Order";
      const alertTime = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
      await notifyTelegram(
        `Notebook Dost - ${alertType} (${row.request_id})\nTime: ${alertTime}\nAdmin panel me dekho: https://notebook-dost-purnia.vercel.app/admin`
      );
      return send(res, 201, { ok: true, requestId: row.request_id, id: saved[0] && saved[0].id });
    }

    if (req.method === "GET") {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: "wrong_password" });
      const r = await fetch(tableUrl("?select=*&order=created_at.desc&limit=200"), {
        headers: supabaseHeaders(),
      });
      if (!r.ok) return send(res, 502, { ok: false, error: "load_failed" });
      return send(res, 200, { ok: true, requests: await r.json() });
    }

    if (req.method === "PATCH") {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: "wrong_password" });
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      if (!b.id || !STATUSES.includes(b.status)) {
        return send(res, 400, { ok: false, error: "bad_status" });
      }
      const r = await fetch(tableUrl(`?id=eq.${encodeURIComponent(b.id)}`), {
        method: "PATCH",
        headers: { ...supabaseHeaders(), Prefer: "return=representation" },
        body: JSON.stringify({ status: b.status }),
      });
      if (!r.ok) return send(res, 502, { ok: false, error: "update_failed" });
      return send(res, 200, { ok: true });
    }

    if (req.method === "DELETE") {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: "wrong_password" });
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const id = b.id || (req.query && req.query.id);
      if (!id) return send(res, 400, { ok: false, error: "bad_id" });
      const r = await fetch(tableUrl(`?id=eq.${encodeURIComponent(id)}`), {
        method: "DELETE",
        headers: supabaseHeaders(),
      });
      if (!r.ok) return send(res, 502, { ok: false, error: "delete_failed" });
      return send(res, 200, { ok: true });
    }

    return send(res, 405, { ok: false, error: "method_not_allowed" });
  } catch (e) {
    return send(res, 500, { ok: false, error: "server_error" });
  }
};
