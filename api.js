/* Vintage 7 backend: one Vercel function, no packages to install.
   Storage: Upstash Redis over REST (Vercel dashboard > Storage > Upstash).
   Until storage is connected, bookings are handed to WhatsApp and nothing is lost. */
const crypto = require("crypto");

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const PASSWORD = process.env.ADMIN_PASSWORD || "";
const hasStore = Boolean(KV_URL && KV_TOKEN);
const DAY = 86400000;
const STATUSES = ["new", "confirmed", "seated", "cancelled", "no-show"];
const AREAS = ["Rooftop", "Indoors", "Near the dance floor", "No preference"];

async function kv(...command) {
  const r = await fetch(KV_URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + KV_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(command)
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error("storage: " + (j.error || r.status));
  return j.result;
}

const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const istNow = () => new Date(Date.now() + 5.5 * 3600000);
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;

function sign(exp) {
  return crypto.createHmac("sha256", PASSWORD).update("v7:" + exp).digest("hex");
}
function same(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function authed(req) {
  if (!PASSWORD) return false;
  const [exp, mac] = String(req.headers.authorization || "").replace(/^Bearer /, "").split(".");
  return Boolean(exp && mac) && Number(exp) > Date.now() && same(mac, sign(exp));
}
async function limited(req, name, max, seconds) {
  if (!hasStore) return false;
  const ip = clean(String(req.headers["x-forwarded-for"] || "").split(",")[0], 60) || "unknown";
  const key = `v7:rl:${name}:${ip}:${Math.floor(Date.now() / (seconds * 1000))}`;
  const n = await kv("INCR", key);
  if (n === 1) await kv("EXPIRE", key, seconds);
  return n > max;
}

function readBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body !== "string") return Promise.resolve(req.body || {});
    try { return Promise.resolve(JSON.parse(req.body || "{}")); } catch { return Promise.resolve(null); }
  }
  return new Promise((resolve) => {
    let s = "";
    req.on("data", (c) => { s += c; if (s.length > 100000) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(s || "{}")); } catch { resolve(null); } });
    req.on("error", () => resolve(null));
  });
}

function checkBooking(b) {
  const out = {
    name: clean(b.name, 60),
    phone: String(b.phone || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""),
    date: clean(b.date, 10),
    time: clean(b.time, 5),
    guests: Math.floor(Number(b.guests)),
    area: AREAS.includes(b.area) ? b.area : "No preference",
    occasion: clean(b.occasion, 40),
    note: clean(b.note, 300),
    round: Array.isArray(b.round) ? b.round.slice(0, 60).map((r) => ({
      name: clean(r && r.name, 80), qty: Math.min(99, Math.max(1, Math.floor(Number(r && r.qty)) || 1))
    })).filter((r) => r.name) : []
  };
  const today = istNow().toISOString().slice(0, 10);
  const last = new Date(Date.parse(today) + 60 * DAY).toISOString().slice(0, 10);
  if (out.name.length < 2) return { error: "Enter the name for the table.", field: "name" };
  if (!/^[6-9]\d{9}$/.test(out.phone)) return { error: "Enter a 10-digit Indian mobile number.", field: "phone" };
  if (!isDate(out.date) || out.date < today || out.date > last) return { error: "Pick a date within the next 60 days.", field: "date" };
  if (!/^(1[7-9]|2[0-3]|00):(00|30)$/.test(out.time)) return { error: "Pick a time between 5 PM and 12:30 AM.", field: "time" };
  if (!(out.guests >= 1 && out.guests <= 60)) return { error: "Tables can be requested for 1 to 60 guests.", field: "guests" };
  return { booking: out };
}

const EMPTY = { soldOut: [], prices: {}, banner: "", events: [] };
function cleanState(s) {
  const prices = {};
  for (const [k, v] of Object.entries(s.prices || {}).slice(0, 600)) {
    const n = Math.round(Number(v));
    if (/^[a-z0-9-]{1,90}:\d$/.test(k) && n > 0 && n < 100000) prices[k] = n;
  }
  return {
    soldOut: (Array.isArray(s.soldOut) ? s.soldOut : []).map((x) => clean(x, 90)).filter((x) => /^[a-z0-9-]+$/.test(x)).slice(0, 300),
    prices,
    banner: clean(s.banner, 120),
    events: (Array.isArray(s.events) ? s.events : []).map((e) => ({
      date: clean(e && e.date, 10), title: clean(e && e.title, 60), detail: clean(e && e.detail, 140)
    })).filter((e) => isDate(e.date) && e.title).slice(0, 30)
  };
}
async function getState() {
  if (!hasStore) return EMPTY;
  const raw = await kv("GET", "v7:state");
  return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
}

module.exports = async (req, res) => {
  const url = new URL(req.url, "http://x");
  const route = (url.searchParams.get("route") || url.pathname.replace(/^\/api\/?/, "")).replace(/\/$/, "");
  const send = (code, data) => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
  };
  try {
    if (req.method === "GET" && route === "state") {
      return send(200, { ...(await getState()), storage: hasStore });
    }

    const body = req.method === "POST" ? await readBody(req) : {};
    if (body === null || typeof body !== "object") return send(400, { error: "The request could not be read." });

    if (req.method === "POST" && route === "booking") {
      if (body.website) return send(200, { ok: true, ref: "V7-0000", stored: true }); // bot trap
      const { booking, error, field } = checkBooking(body);
      if (error) return send(422, { error, field });
      const ref = "V7-" + crypto.randomBytes(3).toString("hex").toUpperCase();
      if (!hasStore) return send(200, { ok: true, ref, stored: false });
      if (await limited(req, "book", 6, 3600)) return send(429, { error: "Too many requests from this connection. Call the bar instead." });
      const record = { ...booking, ref, status: "new", created: new Date().toISOString() };
      await kv("HSET", "v7:bookings", ref, JSON.stringify(record));
      return send(200, { ok: true, ref, stored: true });
    }

    if (req.method === "POST" && route === "login") {
      if (!PASSWORD) return send(503, { error: "Set ADMIN_PASSWORD in Vercel first.", setup: true });
      if (await limited(req, "login", 8, 900)) return send(429, { error: "Too many attempts. Wait 15 minutes." });
      if (!same(body.password || "", PASSWORD)) {
        await new Promise((r) => setTimeout(r, 600));
        return send(401, { error: "Wrong password." });
      }
      const exp = Date.now() + DAY / 2;
      return send(200, { token: exp + "." + sign(exp), storage: hasStore });
    }

    // Everything below is for staff only.
    if (["bookings", "status", "save"].includes(route)) {
      if (!authed(req)) return send(401, { error: "Sign in again." });
      if (!hasStore) return send(503, { error: "Connect Upstash Redis in Vercel to save bookings and changes.", setup: true });

      if (req.method === "GET" && route === "bookings") {
        const flat = (await kv("HVALS", "v7:bookings")) || [];
        return send(200, { bookings: flat.map((s) => JSON.parse(s)) });
      }
      if (req.method === "POST" && route === "status") {
        const ref = clean(body.ref, 12);
        const raw = await kv("HGET", "v7:bookings", ref);
        if (!raw) return send(404, { error: "That booking no longer exists." });
        if (body.status === "delete") { await kv("HDEL", "v7:bookings", ref); return send(200, { ok: true }); }
        if (!STATUSES.includes(body.status)) return send(422, { error: "Unknown status." });
        await kv("HSET", "v7:bookings", ref, JSON.stringify({ ...JSON.parse(raw), status: body.status }));
        return send(200, { ok: true });
      }
      if (req.method === "POST" && route === "save") {
        const state = cleanState(body);
        await kv("SET", "v7:state", JSON.stringify(state));
        return send(200, state);
      }
    }
    return send(404, { error: "Not found." });
  } catch (e) {
    console.error(e);
    return send(500, { error: "Something failed on our side. Call the bar to book." });
  }
};
