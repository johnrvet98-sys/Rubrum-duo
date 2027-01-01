import { Database } from "bun:sqlite";
import { deflateSync } from "node:zlib";
import { RUST, BONE } from "./marca";
import { client } from "./client";

// Desenha o ícone do celular em PNG a partir dos mesmos traços
function iconPng(size: number) {
  const k = 3, n = size * k, px = new Uint8Array(n * n * 3).fill(5);
  const scale = (n * 0.72) / 300, off = n * 0.14;
  const fill = (d: string, rgb: number[]) => {
    const edges: number[][] = [];
    for (const sub of d.split("Z").filter(Boolean)) {
      const pts: number[][] = [];
      for (const [, c, a] of sub.matchAll(/([MLC])([^MLC]*)/g)) {
        const v = a.trim().split(/\s+/).map(Number);
        if (c !== "C") for (let i = 0; i < v.length; i += 2) pts.push([v[i], v[i + 1]]);
        else for (let i = 0; i < v.length; i += 6) {
          const [x0, y0] = pts[pts.length - 1];
          for (let s = 1; s <= 12; s++) {
            const t = s / 12, u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
            pts.push([b[0] * x0 + b[1] * v[i] + b[2] * v[i + 2] + b[3] * v[i + 4], b[0] * y0 + b[1] * v[i + 1] + b[2] * v[i + 3] + b[3] * v[i + 5]]);
          }
        }
      }
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; edges.push([p[0], p[1], q[0], q[1]].map((z) => z * scale + off)); });
    }
    for (let y = 0; y < n; y++) {
      const xs: number[] = [], m = y + 0.5;
      for (const [x1, y1, x2, y2] of edges) if (y1 <= m !== y2 <= m) xs.push(x1 + ((m - y1) / (y2 - y1)) * (x2 - x1));
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) px.set(rgb, (y * n + x) * 3);
    }
  };
  fill(RUST, [176, 72, 48]); fill(BONE, [230, 221, 208]);
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let c = 0; c < 3; c++) {
    let s = 0;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += px[((y * k + j) * n + x * k + i) * 3 + c];
    raw[y * (size * 3 + 1) + 1 + x * 3 + c] = s / (k * k);
  }
  const chunk = (t: string, d: Buffer) => {
    const body = Buffer.concat([Buffer.from(t), d]), len = Buffer.alloc(4), crc = Buffer.alloc(4);
    len.writeUInt32BE(d.length); crc.writeUInt32BE(Bun.hash.crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const h = Buffer.alloc(13); h.writeUInt32BE(size, 0); h.writeUInt32BE(size, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", h), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const ICONS: Record<string, Buffer> = { "/icon-180.png": iconPng(180), "/icon-512.png": iconPng(512) };

// ───────── Com o que foi gasto: nome e imagem em public/icones (os oito primeiros ficam na tela inicial) ─────────
const CATS: Record<string, [string, string]> = {
  delivery: ["iFood", "ifood"], spotify: ["Spotify", "spotify"], crunchyroll: ["Crunchyroll", "crunchyroll"], mercado: ["Mercado", "mercado"],
  gasolina: ["Gasolina", "gasolina"], pet: ["Pet", "pet"], padaria: ["Padaria", "padaria"], outros: ["Aleatório", "outros"],
  restaurante: ["Comer fora", "restaurante"], casa: ["Casa e contas", "casa"], saude: ["Saúde", "saude"],
  compras: ["Compras on-line", "compras"], lazer: ["Lazer", "lazer"], beleza: ["Cabelo e Barba", "beleza"],
};
const MAX_PEOPLE = 6;

// ───────── Banco ─────────
const dir = process.env.RAILWAY_VOLUME_MOUNT_PATH || process.env.DATA_DIR || ".";
const db = new Database(dir + "/duo.sqlite", { create: true });
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS houses(id INTEGER PRIMARY KEY, code TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, house INTEGER NOT NULL REFERENCES houses(id), name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, pass TEXT NOT NULL, show_income INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tx(id INTEGER PRIMARY KEY, user INTEGER NOT NULL REFERENCES users(id), kind TEXT NOT NULL, amount INTEGER NOT NULL, descr TEXT NOT NULL, cat TEXT NOT NULL, date TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS budgets(user INTEGER NOT NULL REFERENCES users(id), cat TEXT NOT NULL, amount INTEGER NOT NULL, PRIMARY KEY(user, cat));
CREATE INDEX IF NOT EXISTS tx_user_date ON tx(user, date);`);
// Gastos de tipos que saíram do app passam para Aleatório, com o mesmo nome e valor
const kept = Object.keys(CATS).map((k) => `'${k}'`).join();
db.exec(`UPDATE tx SET cat='outros' WHERE kind='out' AND cat NOT IN (${kept}); DELETE FROM budgets WHERE cat NOT IN (${kept});`);
const one = (q: string, ...a: any[]) => db.query(q).get(...a) as any;
const all = (q: string, ...a: any[]) => db.query(q).all(...a) as any[];
const run = (q: string, ...a: any[]) => db.query(q).run(...a);

const sha = (s: string) => new Bun.CryptoHasher("sha256").update(s).digest("hex");
const newCode = () => { const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return [...crypto.getRandomValues(new Uint8Array(10))].map((b) => A[b % A.length]).join(""); };
const newHouse = () => Number(run("INSERT INTO houses(code) VALUES(?)", newCode()).lastInsertRowid);
const members = (h: number) => all("SELECT * FROM users WHERE house=? ORDER BY id", h);
const houseByCode = (c: any) => one("SELECT * FROM houses WHERE code=?", String(c || "").trim().toUpperCase());

class Fail extends Error { constructor(msg: string, public status = 400) { super(msg); } }
const text = (v: any, max: number, msg: string) => { const s = String(v ?? "").trim().slice(0, max); if (!s) throw new Fail(msg); return s; };
const goodPass = (v: any) => { const s = String(v ?? ""); if (s.length < 8 || s.length > 200) throw new Fail("Use uma senha com pelo menos 8 caracteres."); return s; };

// Limite de tentativas por endereço
const hits = new Map<string, number[]>();
function limit(key: string, max: number) {
  const now = Date.now(), h = (hits.get(key) || []).filter((t) => now - t < 600000);
  if (h.length >= max) throw new Fail("Muitas tentativas. Espere 10 minutos e tente de novo.", 429);
  h.push(now); hits.set(key, h);
  if (hits.size > 5000) hits.clear();
}

// ───────── Tempo real ─────────
const live = new Map<number, Set<ReadableStreamDefaultController>>();
const enc = new TextEncoder();
function push(uid: number, data: any) {
  for (const c of live.get(uid) || []) try { c.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`)); } catch { live.get(uid)?.delete(c); }
}
setInterval(() => { for (const uid of live.keys()) push(uid, { type: "ping" }); }, 20000);
// Avisa a casa; "note" só vai para a outra pessoa
function announce(u: any, note?: any) { for (const m of members(u.house)) push(m.id, { type: "sync", note: m.id !== u.id ? note : undefined }); }

// ───────── Rotas ─────────
const json = (d: any, status = 200, headers: any = {}) => Response.json(d, { status, headers: { "cache-control": "no-store", ...headers } });
const cookieOf = (req: Request) => /(?:^|; )duo=([\w-]+)/.exec(req.headers.get("cookie") || "")?.[1];
function userOf(req: Request) {
  const t = cookieOf(req);
  return t && one("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user WHERE s.token=? AND s.expires>?", sha(t), Date.now());
}
function setCookie(req: Request, t: string, age: number) {
  const secure = req.headers.get("x-forwarded-proto") === "https" ? "; Secure" : "";
  return { "set-cookie": `duo=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure}` };
}
function openSession(req: Request, uid: number) {
  const t = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url"), age = 180 * 86400;
  run("DELETE FROM sessions WHERE expires<?", Date.now());
  run("INSERT INTO sessions VALUES(?,?,?)", sha(t), uid, Date.now() + age * 1000);
  return json({ ok: true }, 200, setCookie(req, t, age));
}
function enterHouse(code: any) {
  const h = houseByCode(code);
  if (!h) throw new Fail("Esse convite não existe ou já foi usado. Peça um novo link.");
  const n = members(h.id).length;
  if (!n) throw new Fail("Esse convite não vale mais. Peça um novo link.");
  if (n >= MAX_PEOPLE) throw new Fail(`Esse grupo já tem ${MAX_PEOPLE} pessoas.`);
  return h.id as number;
}

async function api(req: Request, path: string, server: any): Promise<Response> {
  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || server.requestIP(req)?.address || "?").trim();
  const post = req.method === "POST";
  let b: any = {};
  if (post) {
    if (!req.headers.get("content-type")?.startsWith("application/json")) throw new Fail("Pedido inválido.", 415);
    b = await req.json().catch(() => null);
    if (!b || typeof b !== "object") throw new Fail("Pedido inválido.");
  }

  if (path === "/invite" && post) {
    limit("inv" + ip, 30);
    const h = houseByCode(b.code), m = h ? members(h.id) : [];
    return json({ name: m.length && m.length < MAX_PEOPLE ? m.map((x) => x.name).join(", ").replace(/, ([^,]*)$/, " e $1") : null });
  }
  if (path === "/signup" && post) {
    limit("new" + ip, 12);
    const name = text(b.name, 30, "Escreva seu nome."), email = text(b.email, 120, "Escreva seu e-mail.").toLowerCase(), pass = goodPass(b.password);
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Fail("Confira o e-mail digitado.");
    const hash = await Bun.password.hash(pass);
    if (one("SELECT id FROM users WHERE email=?", email)) throw new Fail("Já existe uma conta com esse e-mail. Entre com a sua senha.");
    const id = db.transaction(() => {
      const house = b.code ? enterHouse(b.code) : newHouse();
      if (b.code) run("UPDATE houses SET code=? WHERE id=?", newCode(), house);
      return Number(run("INSERT INTO users(house,name,email,pass,show_income) VALUES(?,?,?,?,1)", house, name, email, hash).lastInsertRowid);
    })();
    announce(one("SELECT * FROM users WHERE id=?", id), { type: "joined", name });
    return openSession(req, id);
  }
  if (path === "/login" && post) {
    const email = String(b.email || "").trim().toLowerCase();
    limit("in" + ip, 30); limit("in" + email, 12);
    const u = one("SELECT * FROM users WHERE email=?", email);
    const ok = await Bun.password.verify(String(b.password || "").slice(0, 200), u?.pass || DUMMY);
    if (!u || !ok) throw new Fail("E-mail ou senha não conferem.", 401);
    return openSession(req, u.id);
  }

  const u = userOf(req);
  if (!u) throw new Fail("Entre na sua conta.", 401);

  if (path === "/state") {
    const ms = members(u.house), cols = "id, user, kind, amount, descr, cat, date, created";
    // Renda e saldo de alguém só saem do servidor se a pessoa aceitou somar ao grupo
    const tx = ms.flatMap((m) => all(`SELECT ${cols} FROM tx WHERE user=? AND (kind='out' OR ?)`, m.id, m.id === u.id || m.show_income ? 1 : 0));
    tx.sort((a, c) => (a.date < c.date ? 1 : a.date > c.date ? -1 : c.created - a.created));
    return json({
      me: u.id, email: u.email, people: ms.map((m) => ({ id: m.id, name: m.name, shares: !!m.show_income })),
      code: ms.length < MAX_PEOPLE ? one("SELECT code FROM houses WHERE id=?", u.house).code : null,
      budgets: Object.fromEntries(all("SELECT cat, amount FROM budgets WHERE user=?", u.id).map((x) => [x.cat, x.amount])), tx,
    });
  }
  if (path === "/events") {
    server.timeout(req, 0);
    let ctl: ReadableStreamDefaultController;
    const close = () => { live.get(u.id)?.delete(ctl); if (!live.get(u.id)?.size) live.delete(u.id); };
    return new Response(new ReadableStream({
      start(c) { ctl = c; if (!live.has(u.id)) live.set(u.id, new Set()); live.get(u.id)!.add(c); c.enqueue(enc.encode("retry: 2000\ndata: {\"type\":\"hello\"}\n\n")); req.signal.addEventListener("abort", close); },
      cancel: close,
    }), { headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" } });
  }
  if (path === "/tx" && post) {
    const kind = b.kind === "in" ? "in" : "out", amount = Number(b.amount), date = String(b.date);
    const fix = kind === "in" && b.cat === "saldo"; // saldo informado pela pessoa: pode ser zero
    if (!Number.isInteger(amount) || amount < (fix ? 0 : 1) || amount > 1e10) throw new Fail("Digite um valor maior que zero.");
    if (!/^20\d\d-\d\d-\d\d$/.test(date) || isNaN(+new Date(date + "T12:00:00Z")) || new Date(date + "T12:00:00Z").toISOString().slice(0, 10) !== date) throw new Fail("Confira a data.");
    const descr = text(b.descr, 60, kind === "in" ? "Escreva de onde veio." : "Escreva com o que foi.");
    const cat = fix ? "saldo" : kind === "in" ? "renda" : Object.hasOwn(CATS, b.cat) ? b.cat : "outros";
    let was: any = null;
    if (b.id) {
      was = one("SELECT * FROM tx WHERE id=? AND user=?", Number(b.id), u.id);
      if (!was) throw new Fail("Esse lançamento não existe mais.", 404);
      run("UPDATE tx SET kind=?, amount=?, descr=?, cat=?, date=? WHERE id=?", kind, amount, descr, cat, date, was.id);
    } else run("INSERT INTO tx(user,kind,amount,descr,cat,date,created) VALUES(?,?,?,?,?,?,?)", u.id, kind, amount, descr, cat, date, Date.now());
    announce(u, kind === "out" && !was ? { type: "spent", name: u.name, amount, descr } : undefined);
    return json({ ok: true });
  }
  if (path === "/tx/delete" && post) { run("DELETE FROM tx WHERE id=? AND user=?", Number(b.id), u.id); announce(u); return json({ ok: true }); }
  if (path === "/budget" && post) {
    const amount = Number(b.amount);
    if (!Object.hasOwn(CATS, b.cat) || !Number.isInteger(amount) || amount < 0 || amount > 1e10) throw new Fail("Confira o valor.");
    if (amount) run("INSERT INTO budgets VALUES(?,?,?) ON CONFLICT(user, cat) DO UPDATE SET amount=excluded.amount", u.id, b.cat, amount);
    else run("DELETE FROM budgets WHERE user=? AND cat=?", u.id, b.cat);
    push(u.id, { type: "sync" }); return json({ ok: true });
  }
  if (path === "/me" && post) {
    run("UPDATE users SET name=?, show_income=? WHERE id=?", b.name === undefined ? u.name : text(b.name, 30, "Escreva seu nome."), b.shares === undefined ? u.show_income : b.shares ? 1 : 0, u.id);
    announce(u); return json({ ok: true });
  }
  if (path === "/password" && post) {
    limit("pw" + u.id, 10);
    if (!(await Bun.password.verify(String(b.current || ""), u.pass))) throw new Fail("A senha atual não confere.");
    run("UPDATE users SET pass=? WHERE id=?", await Bun.password.hash(goodPass(b.password)), u.id);
    run("DELETE FROM sessions WHERE user=? AND token<>?", u.id, sha(cookieOf(req)!));
    return json({ ok: true });
  }
  if (path === "/join" && post) {
    limit("join" + u.id, 15);
    if (members(u.house).length > 1) throw new Fail("Você já está em um grupo. Saia dele antes de entrar em outro.");
    db.transaction(() => {
      const h = enterHouse(b.code);
      if (h === u.house) throw new Fail("Esse é o seu próprio convite. Mande para a outra pessoa.");
      run("UPDATE users SET house=? WHERE id=?", h, u.id);
      run("DELETE FROM houses WHERE id=?", u.house);
      run("UPDATE houses SET code=? WHERE id=?", newCode(), h);
    })();
    announce(one("SELECT * FROM users WHERE id=?", u.id), { type: "joined", name: u.name });
    return json({ ok: true });
  }
  if (path === "/leave" && post) {
    if (members(u.house).length > 1) run("UPDATE users SET house=? WHERE id=?", newHouse(), u.id);
    announce(u); push(u.id, { type: "sync" }); return json({ ok: true });
  }
  if (path === "/logout" && post) { run("DELETE FROM sessions WHERE token=?", sha(cookieOf(req)!)); return json({ ok: true }, 200, setCookie(req, "", 0)); }
  throw new Fail("Página não encontrada.", 404);
}
const DUMMY = await Bun.password.hash("conta-que-nao-existe");

const CDN = "https://cdn.jsdelivr.net/npm/";
// Aplica o tema antes de a tela aparecer, para não piscar
const THEME = `window.setTheme = (v) => {
  try { if (v) localStorage.setItem("tema", v); else v = localStorage.getItem("tema"); } catch {}
  if (v !== "light" && v !== "dark") v = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  document.documentElement.dataset.theme = v;
  document.querySelector("[name=theme-color]").content = v === "light" ? "#f2f7fc" : "#050505";
}; setTheme();`;
const HTML = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Rubrum Duo</title><meta name="description" content="Os gastos de vocês, no mesmo lugar e na hora."><meta name="robots" content="noindex"><meta name="theme-color" content="#050505"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="Rubrum Duo"><link rel="manifest" href="/manifest.json"><link rel="icon" href="/icon-180.png"><link rel="apple-touch-icon" href="/icon-180.png">
<link rel="stylesheet" href="${CDN}@phosphor-icons/web@2.1.1/src/duotone/style.css"><link rel="stylesheet" href="${CDN}@fontsource-variable/red-hat-display@6.0.1/index.css"><link rel="stylesheet" href="${CDN}@fontsource-variable/red-hat-text@6.0.1/index.css"><link rel="stylesheet" href="/app.css"><script src="/tema.js"></script></head><body><div id="app"></div><dialog id="menu" aria-label="Menu"></dialog><dialog id="sheet" aria-label="Lançamento"></dialog><div id="toast" role="status"></div><script src="/app.js"></script></body></html>`;
const JS = `(${client})(${JSON.stringify(CATS)},${JSON.stringify(RUST)},${JSON.stringify(BONE)})`;
const MANIFEST = JSON.stringify({ name: "Rubrum Duo", short_name: "Rubrum Duo", lang: "pt-BR", start_url: "/", display: "standalone", background_color: "#050505", theme_color: "#050505", icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] });
const FILES: Record<string, [any, string]> = { "/": [HTML, "text/html"], "/app.css": [await Bun.file(import.meta.dir + "/style.css").text(), "text/css"], "/tema.js": [THEME, "text/javascript"], "/app.js": [JS, "text/javascript"], "/manifest.json": [MANIFEST, "application/manifest+json"], "/icon-180.png": [ICONS["/icon-180.png"], "image/png"], "/icon-512.png": [ICONS["/icon-512.png"], "image/png"] };
for (const [, k] of Object.values(CATS)) for (const f of [`/icones/${k}.webp`, `/icones/escuro/${k}.webp`]) FILES[f] = [await Bun.file(`${import.meta.dir}/public${f}`).bytes(), "image/webp"];
const SAFE = { "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "strict-transport-security": "max-age=31536000", "content-security-policy": "default-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" };

Bun.serve({
  port: Number(process.env.PORT) || 3000, hostname: "0.0.0.0", maxRequestBodySize: 20000,
  async fetch(req, server) {
    const path = new URL(req.url).pathname;
    if (path.startsWith("/api/")) {
      try { return await api(req, path.slice(4), server); }
      catch (e: any) { if (e instanceof Fail) return json({ error: e.message }, e.status); console.error(e); return json({ error: "Não deu certo. Tente de novo em instantes." }, 500); }
    }
    const f = FILES[path];
    return f ? new Response(f[0], { headers: { "content-type": f[1] + (f[1].startsWith("image") ? "" : "; charset=utf-8"), "cache-control": f[1].startsWith("image") ? "public, max-age=86400" : "no-cache", ...SAFE } }) : Response.redirect("/", 302);
  },
});
console.log("Rubrum Duo no ar, dados em " + dir);
