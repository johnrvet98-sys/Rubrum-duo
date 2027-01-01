// Busca na lista CMED/Anvisa (remédios de gente, com preço máximo) e MAPA (remédios de bicho), vindas do Nativa Agenda em julho de 2026.
const D: any = await Bun.file(import.meta.dir + "/remedios.json").json();
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9+ ]+/g, " ").replace(/\s+/g, " ").trim();
// Farmácia Popular: gratuitos com receita, conforme a lista de 2026. Chave: começo da substância; valor: doses da lista (vazio = confira)
const FREE: [RegExp, string][] = [[/salbutamol/, ""], [/ipratropio/, ""], [/beclometasona/, ""], [/metformina/, "500|850"], [/glibenclamida/, "5"], [/insulina humana/, ""], [/dapagliflozina/, "10"], [/atenolol/, "25"], [/anlodipino/, "5"], [/captopril/, "25"], [/propranolol/, "40"], [/hidroclorotiazida/, "25"], [/losartana/, "50"], [/enalapril/, "10"], [/espironolactona/, "25"], [/furosemida/, "40"], [/metoprolol/, "25"], [/sinvastatina/, "10|20|40"], [/alendronato/, "70"], [/levodopa/, ""], [/timolol/, ""], [/budesonida/, ""], [/medroxiprogesterona/, ""], [/noretisterona/, ""], [/levonorgestrel/, ""]];
const FORM: [RegExp, string, string][] = [[/\bCOM\b|\bDRG\b/, "com", "comprimidos"], [/\bCAP\b/, "cap", "cápsulas"], [/\bCREM\b/, "crem", "creme"], [/\bPOM\b/, "pom", "pomada"], [/\bGEL\b/, "gel", "gel"], [/\bXPE\b/, "xpe", "xarope"], [/\bINJ\b/, "inj", "injetável"], [/\bSUS\b/, "sus", "suspensão"], [/\bSOL\b/, "sol", "solução"], [/\bAER\b|\bSPR\b/, "spr", "spray"], [/\bPO\b|\bGRAN\b/, "po", "pó"], [/\bSUP\b/, "sup", "supositório"]];
const pack = (s: string) => {
  const f = FORM.find(([r]) => r.test(s)), at = f ? s.search(f[0]) : -1, conc = (at > 0 ? s.slice(0, at) : "").trim(), q = s.match(/X\s*(\d+(?:[.,]\d+)?)(?:\s*\+\s*(\d+))?\s*(ML|G)?\b(?!.*\bX\s*\d)/);
  const n = q ? Number(q[1].replace(",", ".")) + Number(q[2] || 0) : 0, u = q?.[3] || "", c = conc.toLowerCase().replace(/\s+/g, " ").replace(/[()]/g, "");
  return { form: f?.[1] || "", conc: plain(conc).replace(/ /g, ""), n, u, text: [c, n ? `${n} ${u ? u.toLowerCase() : f?.[2] || "unidades"}` : f?.[2]].filter(Boolean).join(", ") };
};
const ROWS = D.rows.map((r: any) => ({ name: r[0], key: plain(r[0]), sub: r[1], type: r[2], tarja: r[3], cls: r[4], price: r[6], sold: r[7], ...pack(r[5]) }));
const NAMES = new Map<string, any[]>(), FIRST = new Map<string, string>();
for (const r of ROWS) { if (!NAMES.has(r.key)) NAMES.set(r.key, []); NAMES.get(r.key)!.push(r); }
const SUBS = D.subs.map((s: string) => plain(s.replace(/;/g, " + ")));
const WORDS = new Map<string, number[]>(); // palavra de substância → índices
SUBS.forEach((s: string, i: number) => s.split(" ").forEach((w) => { if (w.length >= 5) { if (!WORDS.has(w)) WORDS.set(w, []); WORDS.get(w)!.push(i); } }));
for (const k of [...NAMES.keys(), ...WORDS.keys()]) { const w = k.split(" ")[0]; if (w.length >= 6 && !FIRST.has(w)) FIRST.set(w, k); }
const PET = new Map<string, any>(D.pet.map((p: any) => [plain(p[0]), p]));
// Palavras comuns que também são nome de produto ou sal químico
const COMMON = new Set("acido sodico sodica potassica potassio sodio calcio cloridrato sulfato maleato acetato fosfato citrato succinato besilato valerato extrato complexo composto solucao creme pomada vitamina vitaminas hidratada anidra agua alcool comprar remedio medicamento farmacia comprimido comprimidos receita medico tomar preciso quero posso hoje amanha agora minha minhas gente dinheiro cartao mercado lanche empada pizza cinema gasolina presente cachorro gatinho caixa barato genericos generico dor cabeca febre gripe garganta barriga sangue pressao casa vida sono alivio calma digestao zinco ferro oleo mel banho comer comprando comprei gastar gastei quanto reais".split(" "));
const lev = (a: string, b: string) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
const nice = (s: string) => s.toLowerCase().replace(/(^|[\s+;(-])([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase()).replace(/;/g, " + ").replace(/\b(De|Da|Do|E|Com)\b/g, (w) => w.toLowerCase());

export function findMed(text: string, loose: boolean) {
  const t = plain(text), ws = t.split(" ").filter(Boolean); let rows: any[] = [], guess = false, pet: any = null;
  for (let n = Math.min(4, ws.length); n && !rows.length && !pet; n--) for (let i = 0; i + n <= ws.length; i++) {
    const g = ws.slice(i, i + n).join(" "); if (g.length < 4 || (n === 1 && COMMON.has(g))) continue;
    if (PET.has(g) || (n === 1 && g.length >= 6 && [...PET.keys()].some((k) => k.startsWith(g + " ")))) { pet = PET.get(g) || PET.get([...PET.keys()].find((k) => k.startsWith(g + " "))!); if (!NAMES.has(g)) break; pet = null; }
    if (NAMES.has(g)) { rows = NAMES.get(g)!; break; }
  }
  if (pet) return { pet: true, name: nice(pet[0]), sub: pet[1], cls: pet[2] };
  if (!rows.length) { // por substância: "dipirona", "losartana"
    const ids = ws.filter((w) => w.length >= 5 && !COMMON.has(w) && WORDS.has(w)).map((w) => WORDS.get(w)!);
    if (ids.length) { let s = ids[0]; for (const x of ids.slice(1)) { const y = s.filter((i) => x.includes(i)); if (y.length) s = y; } const min = Math.min(...s.map((i) => SUBS[i].split("+").length)), set = new Set(s.filter((i) => SUBS[i].split("+").length === min)); rows = ROWS.filter((r: any) => set.has(r.sub)); }
  }
  if (!rows.length && loose) { // erro de digitação
    let best = 9, key = ""; for (const w of ws) if (w.length >= 6 && !COMMON.has(w)) for (const [f, k] of FIRST) { const x = lev(w, f); if (x < best && x <= (w.length > 7 ? 2 : 1)) { best = x; key = k; } }
    if (key) { guess = true; rows = NAMES.get(key) || ROWS.filter((r: any) => WORDS.get(key)?.includes(r.sub) && !SUBS[r.sub].includes("+")); }
  }
  if (!rows.length) return null;
  const mg = text.match(/(\d+(?:[.,]\d+)?)\s*(mg|mcg|g)\b/i), qty = text.match(/(\d+)\s*(comprimidos|comp|capsulas|cápsulas|cps|ml)/i);
  const retail = rows.filter((r) => r.price), hosp = !retail.length; let pool = retail.length ? retail : rows;
  if (mg) { const m = plain(mg[1] + mg[2]).replace(/ /g, ""), y = pool.filter((r) => r.conc.startsWith(m)); if (y.length) pool = y; }
  if (qty) { const y = pool.filter((r) => r.n === Number(qty[1])); if (y.length) pool = y; }
  if (!mg && !qty) { const y = pool.filter((r) => r.sold && r.form !== "inj" && r.n >= 4 && r.n <= 60); if (y.length) pool = y; else { const w = pool.filter((r) => r.n >= 4 && r.n <= 60); if (w.length) pool = w; } const z = pool.filter((r) => r.form === "com" || r.form === "cap"); if (z.length) pool = z; }
  // Sem marca definida, mostra um caso comum (preço do meio)
  pool = [...pool].sort((a, b) => a.price - b.price); const r = pool[Math.floor((pool.length - 1) / 2)], brand = NAMES.get(r.key)!.length === rows.length || rows.every((x) => x.key === r.key);
  const same = ROWS.filter((x: any) => x.type === "G" && x.sub === r.sub && x.form === r.form && x.conc === r.conc && x.price && x.n && x.sold), eq = same.filter((x: any) => x.n === r.n).sort((a: any, b: any) => a.price - b.price)[0], sub = SUBS[r.sub], combo = sub.includes("+");
  const free = !combo || /levodopa|levonorgestrel|noretisterona/.test(sub) ? FREE.find(([x]) => x.test(sub)) : undefined, dose = r.conc.match(/^(\d+)/)?.[1];
  const count: any = {}, strict = rows.filter((x) => x.conc === r.conc && x.form === r.form); for (const x of strict.length ? strict : rows) count[x.tarja] = (count[x.tarja] || 0) + 1;
  return { pet: false, guess, brand, hosp, name: nice(r.name), sub: nice(D.subs[r.sub]), type: r.type, tarja: Object.entries(count).sort((a: any, b: any) => (a[0] === "?" ? 1 : 0) - (b[0] === "?" ? 1 : 0) || b[1] - a[1])[0][0], cls: r.cls, pack: r.text.replace(/\s+/g, " ").replace(" ,", ","), price: r.price, cheap: eq && eq.price < r.price * 0.97 ? { name: nice(eq.name), type: eq.type, price: eq.price } : null, free: !!free && (!free[1] || !dose || free[1].split("|").includes(dose) || !mg), paracetamol: /paracetamol/.test(sub), twoIn: combo };
}
