import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { brandName } from "@/lib/brand";
import { db } from "@/lib/db";
import { gifts } from "@/lib/gifts";
import { styles } from "./styles";

export const dynamic = "force-dynamic";

const sessionCookie = "gifutori_admin";
const lifetime = 8 * 60 * 60;
const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function sessionId(token: string, password: string) {
  return digest(token + ":" + password).toString("hex");
}

async function sessions() {
  return (await db()).collection<{ _id: string; expiresAt: Date }>("giftly_admin_sessions");
}

const paths = {
  user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  lock:"M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2",
  arrow:"M4 12h16m-6-6 6 6-6 6",
  logout:"M10 4H4v16h6 M10 12h11m-5-5 5 5-5 5",
  refresh:"M20 10a8 8 0 1 0-1 7 M20 4v6h-6",
  link:"M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
  clock:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2",
  photo:"M3 3h18v18H3z M3 17l6-6 5 5 3-3 4 4 M17 8h-.5",
  sales:"M6 4h12M6 9h12M6 4h4a5 5 0 0 1 0 10H6l8 7",
  mail:"M3 5h18v14H3z M3 6l9 7 9-7",
  down:"M6 9l6 6 6-6",
};
function icon(key: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}
const brand = `<div class="brand"><img src="/gifutori-mark.png" alt="">${brandName}<small>ADMIN</small></div>`;
function page(content: string, status = 200) {
  return new NextResponse(`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow"><title>${brandName} · Admin</title>
    <style>${styles}</style></head><body>${content}</body></html>`, { headers, status });
}

function login(error = "") {
  return page(`<main class="login"><div class="panel">
    <div class="art" aria-hidden="true"><p>Little moments,<br>beautifully kept.</p></div>
    <form class="signin" action="/admin" method="post">${brand}
    <h1>Welcome back</h1><p class="sub">Sign in to manage your gifts and support requests.</p>
    <label for="user">Username</label><div class="field">${icon("user")}<input id="user" name="username" autocomplete="username" required></div>
    <label for="password">Password</label><div class="field">${icon("lock")}<input id="password" type="password" name="password" autocomplete="current-password" required></div>
    ${error ? `<p role="alert" class="error">${error}</p>` : ""}
    <button class="submit" type="submit">Sign in ${icon("arrow")}</button></form>
    </div></main>`, error ? 401 : 200);
}

export async function POST(req: NextRequest) {
  const password = process.env.GIFTLY_ADMIN_PASSWORD;
  if (!password) return page("Not found", 404);
  // Next may construct nextUrl with an internal hostname. Check the browser's
  // exact origin against the incoming host (including its port) instead.
  const host = req.headers.get("host")?.toLowerCase();
  const protocol = req.nextUrl.protocol;
  if (!host || req.headers.get("origin") !== protocol + "//" + host) {
    return page('<main class="login"><a class="refresh" href="/admin">Return to admin sign-in</a></main>', 403);
  }
  const form = await req.formData().catch(() => null);
  if (!form) return page("Invalid request", 400);
  const logout = form.get("action") === "logout";
  const response = new NextResponse(null, { status: 303, headers: { ...headers, Location: "/admin" } });
  let token = "";
  const previous = req.cookies.get(sessionCookie)?.value;
  if (!logout) {
    if (form.get("username") !== "admin" || !timingSafeEqual(digest(String(form.get("password") ?? "")), digest(password))) {
      return login("Incorrect username or password. Please try again.");
    }
    token = randomBytes(32).toString("hex");
    const store = await sessions();
    await store.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await store.insertOne({ _id: sessionId(token, password), expiresAt: new Date(Date.now() + lifetime * 1000) });
  }
  if (previous) await (await sessions()).deleteOne({ _id: sessionId(previous, password) });
  response.cookies.set(sessionCookie, token, {
    path: "/admin", httpOnly: true, sameSite: "strict", secure: req.nextUrl.protocol === "https:",
    maxAge: logout ? 0 : lifetime,
  });
  return response;
}

export async function GET(req: NextRequest) {
  const password = process.env.GIFTLY_ADMIN_PASSWORD;
  if (!password) return page("Not found", 404);
  const token = req.cookies.get(sessionCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return login();
  const session = await (await sessions()).findOne({ _id: sessionId(token, password), expiresAt: { $gt: new Date() } });
  if (!session) return login();

  const now = new Date();
  const [stats] = await (await gifts()).aggregate<{
    active: number; expired: number; revenue: number; storage: number;
  }>([{
    $group: {
      _id: null,
      active: { $sum: { $cond: [{ $and: [{ $ne: [{ $type: "$paidAt" }, "missing"] }, { $gt: ["$expiresAt", now] }] }, 1, 0] } },
      expired: { $sum: { $cond: [{ $lte: ["$expiresAt", now] }, 1, 0] } },
      revenue: { $sum: { $cond: [{ $eq: [{ $type: "$paidAt" }, "missing"] }, 0, "$price"] } },
      storage: { $sum: { $sum: "$photos.bytes" } },
    },
  }]).toArray();
  const requests = await (await db()).collection("giftly_support")
    .find().sort({ createdAt: -1 }).limit(50).toArray();
  const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const date = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const inbox = requests.map(item => `<details>
    <summary><span><strong>${escapeHtml(item.topic)}</strong><br><small>${escapeHtml(item.name || item.email)}</small></span>
    <time>${date.format(item.createdAt)} IST</time>${icon("down")}</summary>
    <div class="details"><a href="mailto:${encodeURIComponent(item.email)}">${escapeHtml(item.email)}</a>
    ${item.giftLink ? `<p>Gift link — ${escapeHtml(item.giftLink)}</p>` : ""}
    <p dir="auto">${escapeHtml(item.details)}</p></div></details>`).join("");
  const format = new Intl.NumberFormat("en-IN");
  const cards = [
    ["link", "Active links", format.format(stats?.active ?? 0)],
    ["clock", "Expired gifts", format.format(stats?.expired ?? 0)],
    ["photo", "Photo storage", `${format.format((stats?.storage ?? 0) / (1024 * 1024))} MB`],
    ["sales", "Captured sales", `₹${format.format((stats?.revenue ?? 0) / 100)}`],
  ] as const;
  return page(`<header><div class="wrap bar">${brand}
    <form action="/admin" method="post"><button name="action" value="logout">${icon("logout")} Sign out</button></form>
    </div></header><main class="wrap">
    <div class="heading"><div><h1>Overview</h1><p class="sub">Updated ${date.format(now)} IST</p></div>
    <div class="tools"><a class="refresh" href="/admin">${icon("refresh")} Refresh</a></div></div>
    <dl class="cards">${cards.map(([key,label,value]) => `<div><dt><i>${icon(key)}</i>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <section class="inbox"><div class="heading"><h2>Support inbox</h2><small>Latest 50 requests</small></div>
    ${inbox || `<div class="empty"><i>${icon("mail")}</i><h3>No requests yet</h3><p class="sub">Messages from the contact form will appear here.</p></div>`}</section>
    </main>`);
}
