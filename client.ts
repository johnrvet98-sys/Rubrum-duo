// Aplicativo que roda no navegador. O servidor envia esta função como texto, então ela não pode usar nada de fora.
export function client(CATS: any, agente: any, RUB: any) {
  const $ = (s: string, r: any = document) => r.querySelector(s);
  const esc = (s: any) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const ico = (n: string) => `<i class="ph-duotone ph-${n}" aria-hidden="true"></i>`;
  const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const day = (s: string) => new Date(s + "T12:00:00");
  const plus = (s: string, n: number) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const fmt = (s: string, o: any) => day(s).toLocaleDateString("pt-BR", o);
  const sum = (l: any[]) => l.reduce((a, t) => a + t.amount, 0);
  const pct = (a: number, b: number) => Math.round((a / b) * 100);
  const mark = `<img class="mk" src="/logo.webp" alt="Rubrum Finance" width="480" height="480">`;
  const R = (x: number) => `M${x} 2h15.5a5 5 0 0 1 0 10H${x + 2}v12M${x + 10} 12l11 11`, U = (x: number) => `M${x} 0v14a8 8 0 0 0 8 8h4a8 8 0 0 0 8-8V0`;
  const word = `<svg class="wd" viewBox="-2 -1 228 56" aria-hidden="true"><path fill="none" style="stroke:var(--ink)" stroke-width="4" d="${R(0)}${U(40)}M82 2h15a5 5 0 0 1 0 10a5 5 0 0 1 0 10h-15zM82 12h15${R(122)}${U(162)}M202 24V4l9 10l9-10v20"/><path fill="none" style="stroke:var(--ink)" stroke-width="2.3" d="M38 53V43.2h8M38 48.2h7M62 42v11M78 53V44l8.5 8.2V42M102 53l5-10l5 10M104 50h6M127.5 53V44l8.5 8.2V42M161 44.8a5 4.7 0 1 0 0 5.6M185 43.2h-7.5v8.7h7.5M177.5 47.5h6.5"/></svg>`;
  const KEYS = Object.keys(CATS), MAIN = KEYS.slice(0, 8);
  // Tema: o aro dos símbolos é azul no claro e vermelho no escuro
  const light = () => document.documentElement.dataset.theme === "light";
  const XC: any = { pix: ["Pix e saques", "arrows-left-right"], taxas: ["Tarifas e juros", "bank"], fatura: ["Pagamento de fatura", "credit-card"], guardado: ["Guardado", "piggy-bank"], renda: ["Recebido", "wallet"], assinaturas: ["Assinaturas", "television-simple"] };
  const label = (cat: string) => (CATS[cat] || XC[cat])[0];
  const badge = (cat: string) => (CATS[cat] ? `<img class="bd" src="/icones/${light() ? "" : "escuro/"}${CATS[cat][1]}.webp" alt="" width="256" height="256">` : `<span class="bd">${ico(XC[cat]?.[1] || "wallet")}</span>`);

  let S: any = null, page = "inicio", ref = today(), who = 0, rep = "semana", pick = "", query = "", es: any = null, toastT: any;

  async function call(path: string, body?: any) {
    let r: Response;
    try { r = await fetch("/api" + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}); }
    catch { throw new Error("Sem conexão. Confira a internet e tente de novo."); }
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && S) { S = null; es?.close(); auth(); }
    if (!r.ok) throw Object.assign(new Error(d.error || "Não deu certo. Tente de novo em instantes."), { status: r.status });
    return d;
  }
  function toast(msg: string, icon = "check-circle") {
    const t = $("#toast"); t.innerHTML = ico(icon) + `<span>${esc(msg)}</span>`; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 4200);
  }
  // Liga um formulário: mostra o erro no próprio formulário e trava o botão enquanto envia
  function onForm(f: any, fn: (v: any) => any) {
    f.onsubmit = async (e: any) => {
      e.preventDefault(); const er = $(".err", f), b = $("[type=submit]", f); er.textContent = ""; b.disabled = true;
      try { await fn(Object.fromEntries(new FormData(f) as any)); } catch (x: any) { er.textContent = x.message; }
      b.disabled = false;
    };
  }
  // Campo de dinheiro: digita só números e os centavos entram sozinhos
  const money = (v: number, label: string) => `<input class="amt" inputmode="numeric" autocomplete="off" aria-label="${label}" placeholder="${brl(0)}" value="${v ? brl(v) : ""}">`;
  function onMoney(el: any, fn: (v: number) => void) {
    const end = () => el.setSelectionRange(99, 99);
    el.oninput = () => { const v = Math.min(Number(el.value.replace(/\D/g, "")) || 0, 9999999999); el.value = v ? brl(v) : ""; end(); fn(v); };
    el.onfocus = () => setTimeout(end);
  }

  // ── Entrar e criar conta ──
  async function auth(mode?: string) {
    LOG.length = 0;
    const code = new URLSearchParams(location.search).get("convite") || "";
    let from = ""; if (code) try { from = (await call("/invite", { code })).name || ""; } catch {}
    const up = (mode || (from ? "up" : "in")) === "up";
    document.querySelectorAll("dialog").forEach((d: any) => d.open && d.close());
    $("#app").innerHTML = `<div class="auth"><div class="top">${mark}${word}<p class="mut">${from ? `Convite de <b style="color:var(--ink)">${esc(from)}</b> para acompanharem os gastos juntos.` : code ? "Esse convite não existe ou já foi usado. Peça um novo link." : "Os gastos de vocês, no mesmo lugar e na hora."}</p></div>
    <form><div class="seg"><button type="button" data-m="in" aria-pressed="${!up}">Entrar</button><button type="button" data-m="up" aria-pressed="${up}">Criar conta</button></div>
    ${up ? `<label class="field"><span>Seu nome</span><input name="name" autocomplete="given-name" maxlength="30" required></label>` : ""}
    <label class="field"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
    <label class="field"><span>Senha${up ? " (pelo menos 8 caracteres)" : ""}</span><input name="password" type="password" autocomplete="${up ? "new" : "current"}-password" ${up ? 'minlength="8"' : ""} required></label>
    ${up ? `<p class="sm mut">No grupo, todos veem os gastos e o saldo uns dos outros. Dá para esconder o seu saldo em Conta.</p>` : ""}
    <p class="err" role="alert"></p><button class="btn pri wide" type="submit">${up ? "Criar conta" : "Entrar"}</button></form></div>`;
    document.querySelectorAll("[data-m]").forEach((b: any) => (b.onclick = () => auth(b.dataset.m)));
    onForm($("form"), async (v) => {
      await call(up ? "/signup" : "/login", up && from ? { ...v, code } : v);
      if (!up && from) try { await call("/join", { code }); } catch (x: any) { toast(x.message, "warning-circle"); }
      history.replaceState(null, "", "/"); await boot();
    });
  }

  // ── Dados ──
  const person = (id: number) => S.people.find((p: any) => p.id === id);
  const me = () => person(S.me);
  const others = () => S.people.filter((p: any) => p.id !== S.me);
  const idx = (id: number) => S.people.findIndex((p: any) => p.id === id);
  const sees = (p: any) => p.id === S.me || p.shares;
  const range = (l: any[], a: string, z: string) => l.filter((t) => t.date >= a && t.date <= z);
  const outs = (uid?: number) => S.tx.filter((t: any) => t.kind === "out" && (!uid || t.user === uid));
  const ins = (uid: number) => S.tx.filter((t: any) => t.cat === "renda" && t.user === uid);
  // Saldo: parte do último valor que a pessoa informou e soma só o que veio depois dele
  const fixed = (uid: number) => S.tx.filter((t: any) => t.cat === "saldo" && t.user === uid).sort((a: any, b: any) => b.created - a.created)[0];
  const counts = (t: any, f: any) => t.cat !== "saldo" && t.date <= today() && (!f || t.date > f.date || (t.date === f.date && t.created > f.created));
  const balance = (uid: number, skip = 0) => { const f = fixed(uid); return S.tx.reduce((a: number, t: any) => (t.user === uid && t.id !== skip && counts(t, f) ? a + (t.kind === "in" ? t.amount : -t.amount) : a), f?.amount || 0); };
  const month = (s: string) => { const d = day(s); return [iso(new Date(d.getFullYear(), d.getMonth(), 1, 12)), iso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))]; };
  const week = (s: string) => { const a = plus(s, -((day(s).getDay() + 6) % 7)); return [a, plus(a, 6)]; };
  const shift = (s: string, n: number) => { const d = day(s); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1, 12)); };
  const mName = (s: string) => fmt(s, { month: "long", year: "numeric" });
  const inMonth = (l: any[], s = today()) => { const [a, z] = month(s); return range(l, a, z); };
  function byCat(l: any[]) {
    const m: any = {};
    for (const t of l) { const k = (m[t.cat] ||= { cat: t.cat, total: 0, n: 0, by: S.people.map(() => 0) }); k.total += t.amount; k.n++; k.by[idx(t.user)] += t.amount; }
    return Object.values(m).sort((x: any, y: any) => y.total - x.total) as any[];
  }
  // Resultado do período, com os três nomes que os guias de finanças usam no dia a dia
  function result(got: number, out: number) {
    if (!got) return "";
    const d = got - out;
    return d > 0 ? `<span class="st azul">${ico("trend-up")}No azul: sobram ${brl(d)}</span>` : d < 0 ? `<span class="st verm">${ico("trend-down")}No vermelho: faltam ${brl(-d)}</span>` : `<span class="st lim">${ico("equals")}No limite: gastou tudo o que recebeu</span>`;
  }

  // ── Peças de tela ──
  const period = (label: string, next: boolean) => `<div class="per"><button class="ib" data-go="-1" aria-label="Período anterior">${ico("caret-left")}</button><b>${label}</b><button class="ib" data-go="1" aria-label="Próximo período" ${next ? "" : 'disabled style="opacity:.25"'}>${ico("caret-right")}</button></div>`;
  // A cauda do panda: inteira é o que entrou no mês, as listras são o que já saiu
  function tail(cats: any[], total: number, i: number) {
    let x = -6, bands = "";
    cats.forEach((k, n) => { const w = (k.total / total) * 612; bands += `<path style="fill:var(--${n % 2 ? "q" : "p"}${i})" d="M${x} -5h${w}q16 50 0 100h${-w}q16 -50 0 -100z"/>`; x += w; });
    return `<svg class="tail" viewBox="0 0 600 90" role="img" aria-label="Parte da renda do mês já gasta"><clipPath id="t"><path d="M4 46C110 40 200 8 360 4C500 0 596 14 596 44C596 76 500 90 360 86C200 82 110 62 4 54C0 53 0 47 4 46z"/></clipPath><g clip-path="url(#t)"><path style="fill:var(--tr)" d="M0 0h600v90H0z"/>${bands}</g></svg>`;
  }
  const split = (by: number[], total: number) => by.map((v, i) => (v ? `<i class="c${i}" style="width:${(v / total) * 100}%"></i>` : "")).join("");
  const catRows = (l: any[]) => {
    const cs = byCat(l), top = cs[0]?.total || 1, tot = sum(l);
    return cs.map((k) => `<div class="row">${badge(k.cat)}<div><div class="hd" style="margin:0"><b>${label(k.cat)}</b><span class="num">${brl(k.total)}</span></div><div class="bar" style="width:${Math.max(3, (k.total / top) * 100)}%">${split(k.by, k.total)}</div><span class="sm mut">${pct(k.total, tot)}% em ${k.n} ${k.n > 1 ? "gastos" : "gasto"}</span></div></div>`).join("");
  };
  // Aba de um lançamento: símbolo no canto, nome e valor debitado
  function tab(t: any, right: string) {
    const own = t.user === S.me, inc = t.kind === "in", tag = own || t.buy ? "button" : "div";
    return `<${tag} class="tab c${idx(t.user)}" ${t.buy ? `data-buy="${t.id}"` : own ? `data-edit="${t.id}"` : ""}>${badge(t.cat)}<span class="who">${esc(right)}</span><b>${esc(t.descr)}</b><span class="num ${inc ? "in" : ""}">${inc ? "+" : "−"} ${brl(t.amount)}</span></${tag}>`;
  }
  const shortDay = (d: string) => (d === today() ? "Hoje" : d === plus(today(), -1) ? "Ontem" : fmt(d, { day: "numeric", month: "short" }).replace(/\.| de/g, ""));
  const tabs = (l: any[], right: (t: any) => string) => `<div class="tabs">${l.map((t) => tab(t, right(t))).join("")}</div>`;
  const nameOf = (t: any) => (S.people.length < 2 ? "" : t.user === S.me ? "Você" : person(t.user).name);
  function byDay(l: any[]) {
    const g: any = {}; for (const t of l) (g[t.date] ||= []).push(t);
    return Object.keys(g).sort().reverse().map((d) => `<div style="margin-top:26px"><div class="hd mut sm"><span>${d === today() ? "Hoje" : d === plus(today(), -1) ? "Ontem" : fmt(d, { weekday: "long", day: "numeric", month: "long" })}</span><span>${brl(sum(g[d]))}</span></div>${tabs(g[d], nameOf)}</div>`).join("");
  }
  const inviteBox = () => `<button class="note" data-invite>${`<span class="ic">${ico("user-plus")}</span>`}<div><b>${others().length ? "Convidar mais uma pessoa" : "Convide quem divide com você"}</b><p class="sm mut">Cada convite vale para uma pessoa.</p></div>${ico("caret-right")}</button>`;

  // ── Dicas: regras calculadas só com os gastos da própria pessoa ──
  const SRC: any = {
    serasa: ["Serasa", "https://www.serasa.com.br/blog/economizar-com-delivery/"], mercado: ["Serasa", "https://www.serasa.com.br/blog/economizar-no-supermercado/"],
    info: ["InfoMoney", "https://www.infomoney.com.br/minhas-financas/ifood-uber-99-e-mais-como-impedir-que-gastos-invisiveis-corroam-o-salario-em-2027/"],
    ibge: ["IBGE, orçamento das famílias", "https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/48781-despesas-com-alimentacao-e-saude-ganham-espaco-no-orcamento-das-familias"], ipca: ["Peso da gasolina no IPCA", "https://www.contabeis.com.br/noticias/81357/ipca-muda-cesta-de-produtos-e-servicos-em-2027/"], petpct: ["Gastos com pets, Serasa", "https://www.band.com.br/pets/gastos-com-pets-chegam-a-8-do-orcamento-dos-brasileiros"], pet: ["Serasa", "https://www.serasa.com.br/blog/guia-pets"],
    klavi: ["Gasto médio com delivery, Klavi", "https://centraldovarejo.com.br/ifood-domina-mercado-de-delivery-no-brasil-diz-pesquisa/"], nyu: ["Estudo da NYU", "https://www.stern.nyu.edu/experience-stern/about/departments-centers-initiatives/centers-of-research/fubon-center-technology-business-and-innovation/research/research-papers/doctoral-fellow-research/fintech-nudges"], meta: ["Journal of Consumer Research", "https://research-portal.st-andrews.ac.uk/en/publications/the-influence-of-budgets-on-consumer-spending-2/"],
    trap: ["Estudo de Ghosh e Huang", "https://www.behavioraleconomics.com/the-budgeting-app-trap-when-spending-information-backfires/"], columbia: ["Universidade Columbia", "https://business.columbia.edu/insights/chazen-global-insights/payday-consumers-feel-license-spend"], nber: ["American Economic Review", "https://www.aeaweb.org/doi/10.1257/aer.20231612"], lista: ["Marketing Letters", "https://link.springer.com/article/10.1007/s11002-013-9255-0"], reserva: ["Serasa, reserva financeira", "https://www.serasa.com.br/ensina/suas-economias/reserva-financeira/"],
    idec: ["Idec", "https://idec.org.br/print/24832"], gov: ["Ministério da Fazenda", "https://www.gov.br/fazenda/pt-br/acesso-a-informacao/acoes-e-programas/desenrola-brasil/educacao-financeira/guia-guardar-dinheiro_atualizacao-ago2023.pdf"],
  };
  const ADVICE: any = {
    delivery: [["Escolha um dia da semana para pedir e cozinhe nos outros.", "serasa"], ["Se o restaurante for perto, retire no local e fuja da taxa de entrega.", "serasa"], ["Tire o cartão salvo do aplicativo. Ter que digitar o número dá tempo de pensar.", "serasa"], ["Deixe porções congeladas para os dias sem tempo de cozinhar.", "info"], ["Compare o preço direto com o restaurante antes de pedir pelo aplicativo.", "serasa"]],
    mercado: [["Monte o cardápio da semana antes de ir e compre só o que está na lista.", "idec"], ["Vá alimentado e sem pressa: com fome, a gente compra mais.", "mercado"], ["Frutas e verduras da estação costumam sair mais baratas.", "idec"], ["Defina um valor máximo antes de entrar no mercado.", "mercado"]],
    gasolina: [["Carro flex? Divida o preço do álcool pelo da gasolina. Se der menos de 0,7, abasteça com álcool.", "idec"], ["Combine carona e divida o combustível.", "idec"], ["Em trajetos curtos, vá a pé ou de bicicleta.", "idec"]],
    restaurante: [["Faça um lanche em casa antes de sair para o bar.", "idec"], ["Leve marmita para o trabalho em alguns dias da semana.", "idec"]],
    compras: [["Espere 24 horas antes de fechar uma compra que não é essencial.", "info"], ["Compare o preço em lojas físicas e virtuais e pergunte pelo desconto à vista.", "idec"]],
    lazer: [["Procure programas gratuitos na cidade e o dia em que o cinema é mais barato.", "idec"]],
    saude: [["Pergunte pelo genérico: costuma custar menos que o remédio de referência.", "idec"]],
    casa: [["Tire da tomada os aparelhos que não está usando.", "idec"], ["Ligue para a operadora de vez em quando e pergunte por um plano mais barato.", "idec"]],
    assinaturas: [["Veja o que você usou nos últimos 30 dias e cancele o que ficou parado.", "info"], ["Faça rodízio: assine um serviço por vez e vá alternando.", "info"]],
    outros: [["Anote até os gastos pequenos: somados, eles pesam no fim do mês.", "gov"], ["Divida o valor do mês em quatro e use uma parte por semana.", "info"]],
    renda: [["Separe a reserva assim que receber, antes de gastar.", "gov"], ["Programe uma transferência automática para a reserva.", "gov"], ["Dê um objetivo ao dinheiro guardado, como uma viagem. Ajuda a manter a disciplina.", "info"]],
  };
  const SUBS = ["spotify", "crunchyroll"], WANTS = ["delivery", "restaurante", "padaria", "compras", "lazer", "beleza", "outros", ...SUBS];
  const advice = (k: string) => { const l = ADVICE[SUBS.includes(k) ? "assinaturas" : k] || ADVICE.outros; return l[Math.floor(+day(today()) / 864e5) % l.length]; };
  function tips() {
    const [a, z] = month(today()), len = +z.slice(8), gone = +today().slice(8), pm = shift(today(), -1), pz = month(pm)[1];
    const now = range(outs(S.me), a, today()), cut = pm.slice(0, 8) + String(Math.min(gone, +pz.slice(8))).padStart(2, "0");
    const before = range(outs(S.me), month(pm)[0], cut), got = sum(inMonth(ins(S.me))), spent = sum(now), l: any[] = [];
    const name = (k: string) => (k === "delivery" ? "delivery" : k === "outros" ? "gastos aleatórios" : CATS[k][0].toLowerCase());
    const add = (w: number, cat: string, t: string, x: string, adv: any, good = false) => l.push({ w, cat, t, x, adv, good });
    for (const k of KEYS) {
      if (SUBS.includes(k)) continue;
      const g = now.filter((t: any) => t.cat === k), d = sum(g), n = g.length, p = sum(before.filter((t: any) => t.cat === k)), lim = S.budgets[k], want = WANTS.includes(k), one = Math.round(d / (n || 1));
      const save = n >= 3 && want ? ` Vamos reduzir um pouco? Cortar ${n >= 6 ? 2 : 1} ${k === "delivery" ? (n >= 6 ? "pedidos" : "pedido") : n >= 6 ? "gastos desses" : "gasto desses"} economiza cerca de ${brl(one * (n >= 6 ? 2 : 1))}.` : want ? " Vamos reduzir um pouco?" : "";
      if (lim && d > lim) add(100 + d / lim, k, `Você passou do previsto com ${name(k)}`, `Foram ${brl(d)}, ${brl(d - lim)} acima dos ${brl(lim)} que você planejou.${save}`, advice(k));
      else if (lim && d >= lim * 0.8 && gone < len - 2) add(80, k, `Falta pouco para o limite de ${name(k)}`, `Restam ${brl(lim - d)} para ${len - gone} dias.`, advice(k));
      else if (p >= 2000 && d > p * 1.2 && d - p >= 2000) add(70 + Math.min(9, d / p), k, `Você gastou mais com ${name(k)} neste mês`, `Já são ${brl(d)}. No mês passado, até este dia, eram ${brl(p)}.${save}`, advice(k));
      else if (want && n >= 3 && d >= 5000 && d / spent >= 0.15) add(60 + (d / spent) * 9, k, `Você gastou muito com ${name(k)} neste mês`, `${n} vezes, ${brl(d)} no total: ${pct(d, spent)}% dos seus gastos.${save}`, advice(k));
      else if (want && gone >= 10 && p >= 5000 && d <= p * 0.8) add(30, k, `Boa! Você gastou menos com ${name(k)}`, `São ${brl(p - d)} a menos que no mesmo ponto do mês passado. Que tal guardar essa diferença?`, ADVICE.renda[0], true);
    }
    const subs = sum(now.filter((t: any) => SUBS.includes(t.cat))), ns = now.filter((t: any) => SUBS.includes(t.cat)).length;
    if (ns >= 2) add(50, "assinaturas", "Quanto suas assinaturas custam por ano", `${brl(subs)} neste mês viram ${brl(subs * 12)} em um ano. Você usa todas?`, advice("assinaturas"));
    // O agente fala primeiro; as dicas de cada tipo entram só onde ele ainda não falou
    const A = think(), said = new Set(A.cards.map((c: any) => c.cat)), rest = l.filter((t) => t.w >= 98 || !said.has(t.cat));
    l.length = 0; l.push(...A.cards, ...rest);
    l.sort((x, y) => y.w - x.w);
    if (!l.length) { const ks = ["delivery", "mercado", "renda", "gasolina", "compras"], k = ks[Math.floor(+day(today()) / 864e5) % ks.length]; l.push({ cat: k, t: "Dica do dia", x: advice(k)[0], adv: ["", advice(k)[1]] }); }
    return l;
  }
  const tipCard = (t: any) => `<article class="tip ${t.good ? "good" : ""}">${badge(t.cat)}<div><b>${t.t}</b><p>${t.x}</p>${t.adv[0] ? `<p class="how">${ico("lightbulb")}<span>${t.adv[0]}</span></p>` : ""}<a class="sm mut" href="${SRC[t.adv[1]][1]}" target="_blank" rel="noopener">Fonte: ${SRC[t.adv[1]][0]}</a></div></article>`;
  // O que foi ensinado, com a próxima data. Se o dinheiro daquele mês já foi lançado, passa para o mês seguinte
  function soon(own = false) {
    const l: any[] = [], t0 = today();
    for (const m of S.mems || []) {
      if (own && m.user !== S.me) continue; if (m.kind !== "renda" && m.kind !== "conta") { l.push(m); continue; }
      let d = m.date; const dd = Number(m.date.slice(8)), on = (s: string) => { const z = month(s)[1]; return s.slice(0, 8) + String(Math.min(dd, Number(z.slice(8)))).padStart(2, "0"); };
      if (m.every) while (d < t0) d = on(shift(d, 1));
      const came = m.kind === "renda" && S.tx.some((t: any) => t.user === m.user && t.cat === "renda" && t.date <= t0 && t.date > plus(d, -12) && Math.abs(t.amount - m.amount) <= m.amount * 0.3);
      if (came) { if (!m.every) { if (own) l.push({ ...m, done: true }); continue; } d = on(shift(d, 1)); }
      if (d < t0) { if (own) l.push({ ...m, done: true }); continue; } l.push({ ...m, date: d });
    }
    return l;
  }
  // ── Agente: junta os números do grupo (ou só os meus, se alguém não soma o saldo) e pede a análise ──
  function think() {
    const has = (p: any) => S.tx.some((t: any) => t.user === p.id && t.kind === "in"), group = others().length > 0 && S.people.every((p: any) => sees(p) && has(p)) && me().shares, ids = group ? S.people.map((p: any) => p.id) : [S.me], mine = (t: any) => ids.includes(t.user);
    const hist: any = {};
    for (let i = 1; i <= 12 && Object.keys(hist).length < 3; i++) { // os 3 meses mais novos com dados, no último ano
      const k = shift(today(), -i).slice(0, 7), out: any = {}; let got = 0;
      for (const id of ids) {
        // O mesmo mês pode estar no app e no extrato: vale o maior, para não contar duas vezes
        const a: any = {}, b: any = {}; let ga = 0, gb = 0, sal = 0;
        for (const t of S.tx) if (t.user === id && t.date.startsWith(k) && t.cat !== "saldo") { if (t.kind === "in") ga += t.amount; else a[t.cat] = (a[t.cat] || 0) + t.amount; }
        for (const t of S.hist) if (t.user === id && t.m === k) { if (t.kind === "in") { gb += t.total; sal += t.sal || 0; } else { const c = CATS[t.cat] ? t.cat : "outros"; b[c] = (b[c] || 0) + t.total; } }
        for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) out[c] = (out[c] || 0) + Math.max(a[c] || 0, b[c] || 0);
        got += Math.max(ga, sal || gb);
      }
      if (Object.keys(out).length) hist[k] = { out, got };
    }
    const known = S.people.filter((p: any) => ids.includes(p.id)).every(has);
    return agente({ expect: soon().filter((m: any) => ids.includes(m.user) && m.amount), today: today(), d: +today().slice(8), len: +month(today())[1].slice(8), brl, group, people: ids.length, hist, known, balance: ids.reduce((a: number, id: number) => a + balance(id), 0), budgets: group ? {} : S.budgets, outs: outs().filter(mine), ins: S.tx.filter((t: any) => t.cat === "renda" && mine(t)) });
  }
  const FACE: any = { go: ["thumbs-up", "Tranquilo"], slow: ["hand-palm", "Maneirar"], stop: ["warning-octagon", "Freio"], ask: ["chat-circle-dots", "Para começar"] };
  const agentBox = (A: any) => `<section class="ag ${A.level}" aria-label="R.U.B"><div class="rb"><img src="/logo.webp" alt="" width="40" height="40"><b>R.U.B</b><span class="st">${ico(FACE[A.level][0])}${FACE[A.level][1]}</span></div><h2>${A.title}</h2><p>${A.text}</p>${A.level === "ask" ? `<div class="acts"><button class="btn pri" data-fix>Informar saldo</button><button class="btn" data-new="in">Lançar o que recebi</button></div>` : ""}${page === "inicio" && A.level !== "ask" ? `<form id="ask"><input id="aq" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Pergunte à R.U.B" placeholder="Vou comer uma empada hoje"><button class="ib" type="submit" aria-label="Perguntar">${ico("paper-plane-right")}</button></form>` : ""}</section>`;
  const TAG: any = { none: "", low: "Abaixo", ok: "Na média", high: "Acima", top: "Bem acima" };
  const compare2 = (A: any) => (A.refs.length ? `<section><h2>${A.group ? "Vocês" : "Você"} e a média</h2><p class="sm mut" style="margin-bottom:6px">O risco marca quanto costuma gastar uma família com renda de ${brl(A.income)}. É uma referência, não uma regra: quem paga aluguel ou roda muito de carro passa dela com motivo.</p>${A.refs.map((r: any) => { const top = Math.max(r.v, r.r) * 1.15; return `<div class="row">${badge(r.cat)}<div style="flex:1"><div class="rf"><b>${r.name}</b><span class="num">${brl(r.v)}</span></div><div class="mk ${r.level}"><i style="width:${(r.v / top) * 100}%"></i><u style="left:${(r.r / top) * 100}%"></u></div><div class="rf sm mut"><span>${TAG[r.level] ? `<b class="${r.level}">${TAG[r.level]}</b>, ` : ""}${r.from}</span><span>média ${brl(Math.round(r.r / 100) * 100).replace(/,00$/, "")}</span></div></div></div>`; }).join("")}</section>` : "");
  const dicas = () => { const A: any = think(); return `${agentBox(A)}<section><h2 style="margin-bottom:14px">Para você, com base nos seus gastos</h2><div class="tips all">${tips().map(tipCard).join("")}</div></section>${compare2(A)}<section><h2>De onde vêm os números</h2><p class="sm mut">As médias são da pesquisa do IBGE de 2024 e 2025 com famílias de todo o país, ajustadas para a sua renda. Gasolina usa o peso dela na inflação oficial, e pet, uma pesquisa do Serasa. As regras dos avisos seguem estudos sobre aplicativos de finanças.</p><p class="srcs">${["ibge", "ipca", "petpct", "klavi", "nyu", "meta", "trap", "columbia", "nber", "lista", "reserva"].map((k) => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`).join("")}</p></section><section><h2>Para o dia a dia</h2>${Object.keys(ADVICE).map((k) => `<div class="row" style="align-items:flex-start">${badge(k)}<div><b>${k === "renda" ? "Guardar dinheiro" : k === "delivery" ? "Delivery" : k === "assinaturas" ? "Assinaturas" : CATS[k][0]}</b>${ADVICE[k].map(([t, s]: any) => `<p class="sm" style="margin-top:6px">${t} <a class="mut" href="${SRC[s][1]}" target="_blank" rel="noopener">${SRC[s][0]}</a></p>`).join("")}</div></div>`).join("")}</section>`; };

  // ── Início: quanto tenho, quanto nós temos e quanto foi gasto ──
  function inicio() {
    const has = S.tx.some((t: any) => t.user === S.me && t.kind === "in"), bal = balance(S.me), sharing = S.people.filter((p: any) => p.shares || p.id === S.me);
    const mineOut = sum(inMonth(outs(S.me))), allOut = sum(inMonth(outs())), out = S.people.filter((p: any) => !p.shares), we = sum(sharing.map((p: any) => ({ amount: balance(p.id) })));
    const got = sum(inMonth(ins(S.me)));
    const recent = S.tx.filter((t: any) => t.cat !== "saldo").slice(0, 6), group = others().length > 0;
    return `${agentBox(think())}<section class="b0"><div class="hd" style="margin-bottom:12px"><h2>Dicas para ${group ? "vocês" : "você"}</h2><a class="lk sm" href="#dicas">Ver todas</a></div><div class="tips">${tips().slice(0, 4).map(tipCard).join("")}</div></section>
      <section><p class="mut">Eu tenho</p>${has ? `<p class="hero ${bal < 0 ? "neg" : ""}" style="margin-bottom:4px">${brl(bal)}</p><button class="lk sm" data-fix>Acertar saldo</button>` : `<p class="hero" style="margin-bottom:14px">${brl(0)}</p><button class="btn pri" data-fix>${ico("wallet")}Informar quanto eu tenho</button>`}
      <div class="fig" style="margin-top:20px"><div><span class="sm mut">Nós temos</span>${group ? `<span class="num ${we < 0 ? "neg" : ""}">${brl(we)}</span><span class="sm mut">${out.length ? `Sem o saldo de ${out.map((p: any) => (p.id === S.me ? "você" : esc(p.name))).join(" e ")}` : `${sharing.length} pessoas somadas`}</span>` : `<button class="lk sm" data-invite style="display:block">Convidar alguém</button>`}${group && !me().shares ? `<br><button class="lk sm" data-sum>Somar o meu</button>` : ""}</div>
      <div><span class="sm mut">Gasto em ${fmt(today(), { month: "long" })}</span><span class="num">${brl(group ? allOut : mineOut)}</span>${group ? `<span class="sm mut">${brl(mineOut)} são meus</span>` : ""}</div></div></section>
      <section><div class="hd" style="margin-bottom:12px"><h2>Com o que você gastou?</h2><button class="lk sm" data-pick="">Ver mais</button></div>${picks("home")}</section>
      <section><div class="hd"><h2>Meu mês</h2><a class="lk sm" href="#painel">Ver detalhes</a></div>${tail(byCat(inMonth(outs(S.me))), Math.max(got, mineOut, 1), idx(S.me))}<p style="margin-top:12px">${result(got, mineOut) || `<button class="lk sm" data-new="in">Lançar o que recebi neste mês</button>`}</p></section>
      ${recent.length ? `<section><div class="hd"><h2>Últimos lançamentos</h2><button class="lk sm" data-all="0">Ver gastos</button></div>${tabs(recent, (t) => [t.user === S.me || !group ? "" : person(t.user).name, shortDay(t.date)].filter(Boolean).join(", "))}</section>` : ""}`;
  }
  const picks = (cls = "", all = false) => `<div class="picks ${cls}">${(all ? KEYS : MAIN).map((k) => `<button type="button" data-pick="${k}">${badge(k)}${CATS[k][0]}</button>`).join("")}</div>`;

  // ── O mês de cada pessoa ──
  function panel(p: any) {
    const own = p.id === S.me, l = inMonth(S.tx, ref).filter((t: any) => t.user === p.id && t.cat !== "saldo"), spent = l.filter((t: any) => t.kind === "out"), out = sum(spent), got = sum(l.filter((t: any) => t.kind === "in"));
    return `${period(mName(month(ref)[0]), month(ref)[0] < month(today())[0])}<div class="two"><section><p class="mut">${own ? "Gastei" : "Gastou"}</p><p class="hero">${brl(out)}</p>${tail(byCat(spent), Math.max(got, out, 1), idx(p.id))}
      ${sees(p) ? `<div class="fig" style="margin:18px 0 14px"><div><span class="sm mut">${own ? "Recebi" : "Recebeu"}</span><span class="num">${brl(got)}</span>${own ? `<button class="lk sm" data-new="in">Lançar renda</button>` : ""}</div><div><span class="sm mut">Da renda</span><span class="num">${got ? pct(out, got) + "%" : "0%"}</span><span class="sm mut">já gasta</span></div></div>${result(got, out)}` : `<p class="sm mut" style="margin-top:14px">${esc(p.name)} não mostra renda nem saldo.</p>`}</section>
      <section><h2>Para onde foi</h2>${catRows(spent) || `<p class="empty">Nenhum gasto neste mês.</p>`}</section></div>
      ${l.length ? `<section><div class="hd"><h2>Lançamentos do mês</h2></div>${tabs(l, (t) => shortDay(t.date))}</section>` : ""}`;
  }

  // ── Gastos ──
  function gastosBody() {
    const q = plain(query), l = inMonth(outs(who || undefined), ref).filter((t: any) => !q || plain(t.descr + " " + CATS[t.cat][0]).includes(q));
    return `<div class="hd"><span class="mut">${l.length} ${l.length === 1 ? "gasto" : "gastos"}</span><span class="num" style="font-size:22px">${brl(sum(l))}</span></div>${byDay(l) || `<p class="empty">${query ? "Nenhum gasto com esse nome neste mês." : "Nenhum gasto neste mês."}</p>`}`;
  }
  const seg = (k: string, cur: any, o: any[]) => `<div class="seg">${o.map(([v, t]) => `<button data-${k}="${v}" aria-pressed="${v === cur}">${esc(t)}</button>`).join("")}</div>`;
  const gastos = () => `${period(mName(month(ref)[0]), month(ref)[0] < month(today())[0])}<div style="display:grid;gap:14px">${others().length ? seg("who", who, [[0, "Todos"], [S.me, "Meus"], ...others().map((p: any) => [p.id, p.name])]) : ""}<label class="srch">${ico("magnifying-glass")}<input type="search" id="q" placeholder="Buscar pelo nome" aria-label="Buscar gasto" value="${esc(query)}"></label></div><section id="gl">${gastosBody()}</section>`;

  // ── Orçamento: previsto e realizado ──
  function orcamento() {
    const mine = inMonth(outs(S.me), ref), last = inMonth(outs(S.me), shift(ref, -1)), done = (k: string) => sum(mine.filter((t: any) => t.cat === k));
    const plan = sum(Object.values(S.budgets).map((amount) => ({ amount }))), got = sum(inMonth(ins(S.me), ref)), spent = sum(mine);
    const keys = KEYS.filter((k) => S.budgets[k] || done(k)).sort((a, b) => done(b) - done(a)), rest = KEYS.filter((k) => !keys.includes(k));
    const row = (k: string) => {
      const lim = S.budgets[k] || 0, d = done(k), prev = sum(last.filter((t: any) => t.cat === k));
      return `<button class="row" data-bud="${k}">${badge(k)}<div><div class="hd" style="margin:0"><b>${CATS[k][0]}</b><span class="num">${brl(d)}</span></div>${lim ? `<div class="bar"><i class="${d > lim ? "over" : "c" + idx(S.me)}" style="width:${Math.min(100, (d / lim) * 100)}%"></i></div><span class="sm mut">${d > lim ? `<span class="neg">${brl(d - lim)} acima</span> dos ${brl(lim)} previstos` : `Restam ${brl(lim - d)} de ${brl(lim)}`}</span>` : `<span class="sm mut">${prev ? `Sem previsão. Mês passado: ${brl(prev)}` : "Sem previsão"}</span>`}</div></button>`;
    };
    // Custo de vida: média dos meses fechados com gastos, até seis
    const full = [1, 2, 3, 4, 5, 6].map((n) => sum(inMonth(outs(S.me), shift(today(), -n)))).filter(Boolean), cost = full.length ? sum(full.map((amount) => ({ amount }))) / full.length : 0;
    return `${period(mName(month(ref)[0]), month(ref)[0] < month(today())[0])}<section><div class="fig"><div><span class="sm mut">Previsto</span><span class="num">${brl(plan)}</span></div><div><span class="sm mut">Gasto</span><span class="num ${plan && spent > plan ? "neg" : ""}">${brl(spent)}</span></div></div>${got && plan ? `<p style="margin-top:14px">${plan > got ? `<span class="neg">O previsto passa ${brl(plan - got)} do que você recebeu no mês.</span>` : `Cumprindo o previsto, sobram ${brl(got - plan)} da sua renda.`}</p>` : ""}</section>
      <section><h2>Quanto pretendo gastar por mês</h2><p class="sm mut">Toque em um item para definir o valor. Vale para todos os meses.</p>${keys.map(row).join("")}${rest.map(row).join("")}</section>
      ${cost ? `<section class="b0"><h2>Reserva para emergências</h2><p>De ${brl(Math.round(cost * 6))} a ${brl(Math.round(cost * 12))}</p><p class="sm mut">São 6 a 12 meses do seu gasto médio de ${brl(Math.round(cost))}, como sugere o guia da CVM.</p></section>` : ""}`;
  }
  function budgetSheet(k: string) {
    const d = $("#sheet"), last = sum(inMonth(outs(S.me), shift(today(), -1)).filter((t: any) => t.cat === k)); let v = S.budgets[k] || 0;
    d.innerHTML = `<form><div class="hd" style="align-items:center;margin:0"><h2>Previsto por mês</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div><div class="slip"><span class="pk">${badge(k)}</span><div class="ttl"><b>${CATS[k][0]}</b></div>${money(v, "Valor previsto por mês")}${last ? `<p class="sm mut">No mês passado você gastou ${brl(last)}.</p>` : ""}</div><p class="err" role="alert"></p><button class="btn pri wide" type="submit">Salvar previsto</button>${v ? `<button type="button" class="btn wide" data-del>Tirar previsão</button>` : ""}</form>`;
    const save = async () => { await call("/budget", { cat: k, amount: v }); d.close(); toast(v ? "Previsto salvo" : "Previsão retirada"); await load(); };
    onMoney($(".amt", d), (x) => (v = x)); $("[data-x]", d).onclick = () => d.close();
    if ($("[data-del]", d)) $("[data-del]", d).onclick = () => { v = 0; save().catch((x) => ($(".err", d).textContent = x.message)); };
    onForm($("form", d), async () => { if (!v) throw new Error("Digite o valor."); await save(); });
    d.showModal(); $(".amt", d).focus();
  }

  // ── Relatórios ──
  function report() {
    const wk = rep === "semana", [a, z] = wk ? week(ref) : month(ref), l = range(outs(), a, z), now = today(), running = now >= a && now <= z;
    const [pa, pz] = wk ? [plus(a, -7), plus(a, -1)] : month(shift(a, -1));
    // Período em andamento é comparado só até o mesmo dia do anterior
    const gone = Math.round((+day(now) - +day(a)) / 864e5), cut = running && plus(pa, gone) < pz ? plus(pa, gone) : pz;
    const prev = sum(range(outs(), pa, cut)), tot = sum(running ? range(l, a, now) : l);
    const label = wk ? `${fmt(a, { day: "numeric", month: "short" })} a ${fmt(z, { day: "numeric", month: "short" })}`.replace(/\./g, "") : mName(a);
    const d = tot - prev, vs = `${wk ? "a semana" : "o mês"} anterior${running ? " até o mesmo dia" : ""}`;
    const delta = prev ? (d ? `${brl(Math.abs(d))} ${d > 0 ? "a mais" : "a menos"} que n${vs}` : `Igual ${vs.replace(/^a /, "à ").replace(/^o /, "ao ")}`) : `Sem gastos n${vs} para comparar`;
    const days: any[] = []; for (let x = a; x <= z; x = plus(x, 1)) { const t = l.filter((k: any) => k.date === x); days.push({ x, t: sum(t), by: S.people.map((p: any) => sum(t.filter((k: any) => k.user === p.id))) }); }
    const people = S.people.map((p: any) => ({ p, l: l.filter((t: any) => t.user === p.id), inc: sees(p) ? sum(range(ins(p.id), a, z)) : 0 }));
    return { wk, l, total: sum(l), label, delta, days, people, next: z < now, avg: tot / (running ? gone + 1 : days.length) };
  }
  function relatorios() {
    const r = report(), max = Math.max(...r.days.map((d) => d.t), 1), sel = r.days.find((d) => d.x === pick), group = others().length > 0;
    return `<div style="display:grid;gap:14px">${seg("rep", rep, [["semana", "Semanal"], ["mes", "Mensal"]])}${period(r.label, r.next)}</div>
    <div class="two"><section><p class="mut">${group ? "Nós gastamos" : "Gastei"}</p><p class="hero" style="margin-bottom:8px">${brl(r.total)}</p><p>${r.delta}</p><p class="mut">Média de ${brl(Math.round(r.avg))} por dia</p></section>
    <section>${r.people.map(({ p, l, inc }: any) => { const big = [...l].sort((x: any, y: any) => y.amount - x.amount)[0]; return `<div class="row" style="align-items:flex-start"><span class="key" style="padding-top:6px"><i class="c${idx(p.id)}"></i></span><div><div class="hd" style="margin:0"><b>${p.id === S.me ? "Você" : esc(p.name)}</b><span class="num">${brl(sum(l))}</span></div>${group ? `<div class="bar"><i class="c${idx(p.id)}" style="width:${r.total ? (sum(l) / r.total) * 100 : 0}%"></i></div>` : ""}<p class="sm mut">${big ? `Maior gasto: ${esc(big.descr)}, ${brl(big.amount)}` : "Nenhum gasto"}</p>${!r.wk && inc ? `<p class="sm">${result(inc, sum(l))}</p>` : ""}</div></div>`; }).join("")}</section></div>
    ${r.l.length ? `<section><h2 style="margin-bottom:4px">Dia a dia</h2><p class="sm mut" style="margin-bottom:12px" aria-live="polite">${sel ? `${fmt(sel.x, { weekday: "long", day: "numeric", month: "long" })}: ${brl(sel.t)}${group && sel.t ? ` (${S.people.map((p: any, i: number) => (sel.by[i] ? `${p.id === S.me ? "você" : esc(p.name)} ${brl(sel.by[i])}` : "")).filter(Boolean).join(", ")})` : ""}` : "Toque em um dia para ver o valor."}</p>
    <div class="chart ${sel ? "" : "none"}">${r.days.map((d, i) => `<button data-day="${d.x}" aria-pressed="${d.x === pick}" aria-label="${fmt(d.x, { day: "numeric", month: "long" })}: ${brl(d.t)}">${d.t ? d.by.map((v: number, n: number) => (v ? `<i class="c${n}" style="height:${Math.max(3, (v / max) * 140)}px"></i>` : "")).reverse().join("") : '<i class="z"></i>'}<span>${r.wk ? fmt(d.x, { weekday: "short" }).replace(".", "") : i % 5 === 0 ? i + 1 : ""}</span></button>`).join("")}</div></section>
    <section><h2>Por tipo de gasto</h2>${catRows(r.l)}</section>
    <div class="acts"><button class="btn" data-share>${ico("share-network")}Compartilhar</button><button class="btn" data-print>${ico("file-pdf")}Salvar PDF</button></div>` : `<p class="empty">Nenhum gasto ${r.wk ? "nesta semana" : "neste mês"}.</p>`}`;
  }
  function shareText() {
    const r = report();
    return [`Relatório ${r.wk ? "semanal" : "mensal"}: ${r.label}`, "", `Total: ${brl(r.total)}`, ...r.people.map(({ p, l }: any) => `${p.name}: ${brl(sum(l))}`), r.delta, "", ...byCat(r.l).map((k) => `${CATS[k.cat][0]}: ${brl(k.total)}`)].join("\n");
  }
  async function share(t: string) {
    if (navigator.share) { try { await navigator.share({ text: t }); } catch {} return; }
    try { await navigator.clipboard.writeText(t); toast("Copiado. É só colar na conversa."); } catch { prompt("Copie o texto:", t); }
  }

  // ── Conta ──
  const conta = () => `<div style="max-width:560px;display:grid;gap:30px"><form id="fn"><label class="field"><span>Seu nome</span><input name="name" maxlength="30" required value="${esc(me().name)}"></label><p class="sm mut">Você entra com ${esc(S.email)}</p><p class="err" role="alert"></p><button class="btn" type="submit">Salvar nome</button></form>
    <section class="b0"><label class="sw"><div><b>Somar meu saldo em "Nós temos"</b><p class="sm mut">Ligado, o grupo vê quanto você tem e recebe. Desligado, vê só os seus gastos.</p></div><input type="checkbox" id="si" role="switch" ${me().shares ? "checked" : ""}></label></section>
    <section class="b0"><h2>Grupo</h2>${others().map((p: any) => `<div class="row"><span class="key"><i class="c${idx(p.id)}"></i></span><div><b>${esc(p.name)}</b></div></div>`).join("")}${S.code ? inviteBox() : ""}${others().length ? `<p class="mut sm">Se sair do grupo, vocês deixam de ver os gastos uns dos outros. Os seus lançamentos continuam guardados.</p><button class="btn" data-leave>Sair do grupo</button>` : `<form id="fj"><label class="field"><span>Recebeu um código?</span><input name="code" required autocapitalize="characters" autocomplete="off" placeholder="Código do convite"></label><p class="err" role="alert"></p><button class="btn" type="submit">Entrar no grupo</button></form>`}</section>
    <section class="b0"><h2>Trocar senha</h2><form id="fp"><input type="email" autocomplete="username" value="${esc(S.email)}" hidden><label class="field"><span>Senha atual</span><input name="current" type="password" autocomplete="current-password" required></label><label class="field"><span>Nova senha (pelo menos 8 caracteres)</span><input name="password" type="password" minlength="8" autocomplete="new-password" required></label><p class="err" role="alert"></p><button class="btn" type="submit">Trocar senha</button></form></section></div>`;

  // ── Lançar ou editar: escolhe o símbolo e preenche a aba dele ──
  function sheet(t: any) {
    const ed = !!t.id, f: any = { kind: "out", amount: 0, descr: "", cat: "", date: today(), ...t }, d = $("#sheet"), before = balance(S.me, t.id);
    const head = (h: string) => `<div class="hd" style="align-items:center;margin:0"><h2>${h}</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div>`;
    const kinds = () => `<div class="seg"><button type="button" data-k="out" aria-pressed="${f.kind === "out"}">Gastei</button><button type="button" data-k="in" aria-pressed="${f.kind === "in"}">Recebi</button></div>`;
    const wire = () => {
      $("[data-x]", d).onclick = () => d.close();
      d.querySelectorAll("[data-k]").forEach((b: any) => (b.onclick = () => { f.kind = b.dataset.k; f.cat = f.kind === "in" ? "renda" : ""; f.descr = ""; draw(); }));
    };
    const draw = () => {
      const inc = f.kind === "in"; if (inc) f.cat = "renda";
      if (!f.cat) {
        d.innerHTML = `<form>${head(ed ? "Editar lançamento" : "Novo lançamento")}${kinds()}<p class="mut">Com o que foi?</p>${picks("", true)}</form>`; wire();
        d.querySelectorAll("[data-pick]").forEach((b: any) => (b.onclick = (e: any) => { e.stopPropagation(); f.cat = b.dataset.pick; draw(); $(".amt", d).focus(); }));
        return;
      }
      const label = inc ? "Recebido" : CATS[f.cat][0], any = f.cat === "outros";
      const freq = () => { const m: any = {}; for (const x of outs(S.me).filter((x: any) => x.cat === f.cat).slice(0, 100)) if (x.descr !== label) m[x.descr] = (m[x.descr] || 0) + 1; return Object.keys(m).sort((a, b) => m[b] - m[a]).slice(0, 5); };
      const chips = inc ? ["Salário", "Renda extra", "13º salário", "Férias"] : freq();
      d.innerHTML = `<form>${head(ed ? "Editar lançamento" : inc ? "Novo recebimento" : "Novo gasto")}${inc || ed ? kinds() : ""}
      <div class="slip">${inc ? `<span class="pk">${badge("renda")}</span>` : `<button type="button" class="pk" data-swap aria-label="Trocar símbolo">${badge(f.cat)}</button>`}<div class="ttl"><b>${esc(f.descr || label)}</b>${inc ? "" : `<button type="button" class="lk sm" data-swap>Trocar</button>`}</div>
      ${money(f.amount, "Valor")}
      <label class="field"><span>${inc ? "De onde veio" : "O que foi gasto"}</span><input name="descr" maxlength="60" autocomplete="off" placeholder="${inc ? "Salário" : any ? "Escreva o que foi" : label}" value="${esc(f.descr)}"></label>
      ${chips.length ? `<div class="chips">${chips.map((c) => `<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""}
      <label class="field"><span>Data</span><input type="date" name="date" required value="${f.date}"></label><p class="sm mut" id="left" aria-live="polite"></p></div>
      <p class="err" role="alert"></p><button class="btn pri wide" type="submit">${ed ? "Salvar" : inc ? "Lançar recebimento" : "Lançar gasto"}</button>${ed ? `<button type="button" class="btn wide" data-del>${ico("trash")}<span>Apagar</span></button>` : ""}</form>`;
      wire();
      const amt = $(".amt", d), ds = $("[name=descr]", d);
      const left = () => {
        const has = S.tx.some((x: any) => x.user === S.me && x.kind === "in"), lines: string[] = [], lim = !inc && S.budgets[f.cat];
        if (f.amount && f.date > today()) lines.push("Entra no saldo no dia escolhido.");
        else if (f.amount && !counts({ ...f, created: t.created || Infinity }, fixed(S.me))) lines.push(`Não muda o que você tem: o saldo foi acertado depois, em ${fmt(fixed(S.me).date, { day: "numeric", month: "long" })}.`);
        else if (f.amount && (has || inc)) lines.push(`Eu tenho: ${brl(before)} → ${brl(before + (inc ? f.amount : -f.amount))}`);
        if (lim) { const r = lim - sum(inMonth(outs(S.me), f.date).filter((x: any) => x.cat === f.cat && x.id !== t.id)) - f.amount; lines.push(r < 0 ? `Passa ${brl(-r)} do previsto para ${label} no mês.` : `Ainda restam ${brl(r)} do previsto para ${label}.`); }
        $("#left", d).innerHTML = lines.join("<br>");
      };
      onMoney(amt, (v) => { f.amount = v; left(); });
      const setD = (v: string) => { f.descr = v; $(".ttl b", d).textContent = v.trim() || label; };
      ds.oninput = () => { setD(ds.value); $(".err", d).textContent = ""; }; $("[name=date]", d).oninput = (e: any) => { f.date = e.target.value; left(); };
      d.querySelectorAll("[data-c]").forEach((b: any) => (b.onclick = () => { ds.value = b.dataset.c; setD(ds.value); }));
      d.querySelectorAll("[data-swap]").forEach((b: any) => (b.onclick = () => { f.cat = ""; draw(); }));
      left();
      const del = $("[data-del]", d); let sure = false;
      if (del) del.onclick = async () => { if (!sure) { sure = true; $("span", del).textContent = "Toque de novo para apagar"; return; } try { await call("/tx/delete", { id: t.id }); d.close(); toast("Lançamento apagado", "trash"); await load(); } catch (x: any) { $(".err", d).textContent = x.message; } };
      onForm($("form", d), async () => {
        if (!f.amount) { amt.focus(); throw new Error("Digite o valor."); }
        if (any && !f.descr.trim()) { ds.focus(); throw new Error("Escreva o que foi gasto."); }
        await call("/tx", { ...f, descr: f.descr.trim() || (inc ? "Salário" : label) }); d.close(); toast(ed ? "Lançamento salvo" : inc ? "Recebimento lançado" : `${brl(f.amount)} debitados: ${f.descr.trim() || label}`); await load();
      });
    };
    draw(); d.showModal(); if (!ed && f.cat) $(".amt", d).focus();
  }
  // Acertar saldo: a pessoa diz quanto tem e o app passa a contar dali
  function fixSheet() {
    const d = $("#sheet"); let v = 0, typed = false;
    d.innerHTML = `<form><div class="hd" style="align-items:center;margin:0"><h2>Quanto você tem hoje?</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div><p class="mut">Some o que está na conta e na carteira. Isso não conta como recebimento nem como gasto do mês.</p>${money(0, "Quanto você tem")}<p class="err" role="alert"></p><button class="btn pri wide" type="submit">Salvar saldo</button></form>`;
    onMoney($(".amt", d), (x) => { v = x; typed = true; }); $("[data-x]", d).onclick = () => d.close();
    onForm($("form", d), async () => { if (!typed) throw new Error("Digite o valor."); await call("/tx", { kind: "in", cat: "saldo", amount: v, descr: "Acerto de saldo", date: today() }); d.close(); toast("Saldo salvo"); await load(); });
    d.showModal(); $(".amt", d).focus();
  }

  // ── Lista de compras ──
  const STARTERS = ["Arroz", "Feijão", "Leite", "Café", "Ovos", "Açúcar", "Óleo", "Macarrão", "Frango", "Banana", "Papel higiênico", "Detergente"];
  let stale = false, drawn = ""; const pend: any = {}, timers: any = {};
  const known = (key: string) => S.products.find((p: any) => p.key === key);
  const inCart = () => S.items.filter((i: any) => i.price || i.done);
  const cartTotal = () => S.items.reduce((a: number, i: any) => a + (i.price || 0) * i.qty, 0);
  // Compara com o último preço pago pelo mesmo produto
  function compare(i: any) {
    const last = known(i.key)?.price; if (!last) return "";
    if (!i.price) return `Última compra: ${brl(last)}`;
    const d = i.price - last;
    return d ? `<span class="${d > 0 ? "neg" : "pos"}">${ico(d > 0 ? "trend-up" : "trend-down")}Está ${brl(Math.abs(d))} mais ${d > 0 ? "caro" : "barato"} que na última compra</span>` : "Mesmo preço da última compra";
  }
  const sub = (i: any) => (i.price && i.qty > 1 ? `= ${brl(i.price * i.qty)}` : "");
  const itemRow = (i: any) => `<li class="it ${i.done ? "ok" : ""}" data-it="${i.id}"><button class="ck" data-ck aria-pressed="${!!i.done}" aria-label="Peguei ${esc(i.name)}">${ico(i.done ? "check-circle" : "circle")}</button>
    <div class="nm"><b>${esc(i.name)}</b><span class="sm mut cmp">${compare(i)}</span></div>
    <input class="pr" inputmode="numeric" autocomplete="off" placeholder="${brl(0)}" aria-label="Valor de ${esc(i.name)}" value="${i.price ? brl(i.price) : ""}">
    <div class="qt"><button data-q="-1" aria-label="Diminuir quantidade" ${i.qty < 2 ? "disabled" : ""}>${ico("minus")}</button><span class="num">${i.qty}</span><button data-q="1" aria-label="Aumentar quantidade">${ico("plus")}</button><span class="sm mut sb">${sub(i)}</span></div>
    <button class="ib rm" data-rm aria-label="Tirar ${esc(i.name)} da lista">${ico("trash")}</button></li>`;
  function suggest() {
    const q = plain($("#np")?.value || ""), on = new Set(S.items.map((i: any) => i.key)), mine = S.products.map((p: any) => p.name);
    const all = [...mine, ...(mine.length < 12 ? STARTERS.filter((s) => !known(plain(s))) : [])].filter((n) => !on.has(plain(n)) && (!q || plain(n).includes(q)));
    return all.length ? `<p class="sm mut">${mine.length ? "Toque para colocar na lista" : "Sugestões para começar"}</p><div class="chips">${all.slice(0, q ? 12 : 24).map((n) => `<button type="button" data-np="${esc(n)}">${ico("plus")}${esc(n)}</button>`).join("")}</div>` : "";
  }
  const foot = () => { const c = S.items.filter((i: any) => i.done).length; return `<div><span class="sm mut">${c} de ${S.items.length} no carrinho</span><span class="num">${brl(cartTotal())}</span></div><button class="btn pri" data-fin ${inCart().length ? "" : "disabled"}>Finalizar compra</button>`; };
  const lista = () => `<section style="display:grid;gap:14px"><form id="nf"><div class="addp"><input id="np" maxlength="50" autocomplete="off" enterkeyhint="done" placeholder="Nome do produto" aria-label="Nome do produto"><button class="btn pri" type="submit" aria-label="Colocar na lista">${ico("plus")}</button></div><p class="err" role="alert"></p></form><div id="sg"></div></section><section id="lb"></section><div id="ft"></div>`;
  // O mais novo fica em cima, à vista de quem está digitando; quem já foi pego desce para o fim
  const listHtml = () => { const l = [...S.items].sort((a: any, b: any) => a.done - b.done || b.id - a.id); return l.length ? `<ul class="list">${l.map(itemRow).join("")}</ul>` : `<p class="empty">A lista está vazia. Escreva um produto ou toque em uma sugestão.</p>`; };
  function drawList() {
    stale = false; $("#sg").innerHTML = suggest();
    $("#ft").innerHTML = S.items.length ? foot() : ""; $("#ft").hidden = !S.items.length; placeRub();
    // Sem mudança, não mexe na tela: evita perder o toque de quem está marcando
    const html = listHtml(); if (html === drawn && $("#lb").firstChild) return;
    $("#lb").innerHTML = drawn = html;
    document.querySelectorAll("#lb .pr").forEach((el: any) => { const id = Number(el.closest("li").dataset.it); onMoney(el, (v) => { const i = setItem(id, { price: v || null }); const li = el.closest("li"); $(".cmp", li).innerHTML = compare(i); $(".sb", li).textContent = sub(i); $("#ft").innerHTML = foot(); drawn = listHtml(); }); el.onfocus = () => { if (el.value) setTimeout(() => el.select()); }; });
  }
  // Mostra na hora e envia logo depois, juntando toques seguidos
  function setItem(id: number, patch: any) {
    const i = S.items.find((x: any) => x.id === id); if (!i) return null;
    Object.assign(i, patch); pend[id] = { ...pend[id], ...patch };
    clearTimeout(timers[id]); timers[id] = setTimeout(() => sendItem(id).catch((x) => toast(x.message, "warning-circle")), 450);
    return i;
  }
  async function sendItem(id: number) {
    clearTimeout(timers[id]); const p = pend[id]; if (!p) return;
    try { await call("/list/set", { id, ...p }); } finally { if (pend[id] === p) delete pend[id]; }
  }
  function wireList() {
    drawList();
    const add = async (name: string) => { await call("/list/add", { name }); await load(); };
    onForm($("#nf"), async () => { const el = $("#np"), v = el.value.trim(); if (!v) throw new Error("Escreva o nome do produto."); await add(v); el.value = ""; $("#sg").innerHTML = suggest(); el.focus(); });
    // Arrastar a tela fecha o teclado, que escondia a lista
    const np = $("#np"); let y0 = 0; $("main").ontouchstart = (e: any) => { y0 = e.touches[0].clientY; }; $("main").ontouchmove = (e: any) => { if (document.activeElement === np && e.target !== np && Math.abs(e.touches[0].clientY - y0) > 12) np.blur(); };
    $("#np").oninput = () => { $("#sg").innerHTML = suggest(); $("#nf .err").textContent = ""; };
    $("#sg").onclick = async (e: any) => { const b = e.target.closest("[data-np]"); if (!b) return; b.disabled = true; $("#np").value = ""; try { await add(b.dataset.np); } catch (x: any) { toast(x.message, "warning-circle"); } };
    $("#lb").onclick = async (e: any) => {
      const b = e.target.closest("button"); if (!b) return; const id = Number(b.closest("li").dataset.it), i = S.items.find((x: any) => x.id === id), d = b.dataset;
      if ("ck" in d) { setItem(id, { done: i.done ? 0 : 1 }); drawList(); }
      else if (d.q) { setItem(id, { qty: Math.max(1, Math.min(99, i.qty + Number(d.q))) }); drawList(); }
      else { try { clearTimeout(timers[id]); delete pend[id]; await call("/list/remove", { id }); await load(); } catch (x: any) { toast(x.message, "warning-circle"); } }
    };
    $("#lb").onfocusout = () => setTimeout(() => { if (stale && page === "lista" && !document.activeElement?.closest("#lb input")) drawList(); }, 120);
    $("#ft").onclick = (e: any) => { if (e.target.closest("[data-fin]")) finishSheet(); };
  }
  // Diminui a foto antes de enviar; PDF vai como está
  async function packFile(f: File): Promise<Blob> {
    if (f.type === "application/pdf") { if (f.size > 7.5e6) throw new Error("Esse PDF é grande demais. Use um de até 7 MB."); return f; }
    const url = URL.createObjectURL(f), img = new Image();
    try {
      await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("Não consegui abrir essa imagem. Tente outra foto ou um PDF.")); img.src = url; });
      const k = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("Não consegui preparar essa foto."))), "image/jpeg", 0.82));
    } finally { URL.revokeObjectURL(url); }
  }
  async function sendReceipt(id: number, blob: Blob) {
    const r = await fetch("/api/receipt/" + id, { method: "POST", headers: { "content-type": blob.type }, body: blob });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "O cupom não foi enviado.");
  }
  const fileBox = (t: string) => `<label class="note file">${ico("camera")}<div><b>${t}</b><p class="sm mut">Foto ou PDF</p></div><input type="file" accept="image/*,application/pdf"></label>`;
  function finishSheet() {
    const d = $("#sheet"), got = inCart(), none = got.filter((i: any) => !i.price).length, stay = S.items.length - got.length; let total = cartTotal(), file: Blob | null = null;
    d.innerHTML = `<form><div class="hd" style="align-items:center;margin:0"><h2>Finalizar compra</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div>
      <div class="slip"><span class="pk">${badge("mercado")}</span><div class="ttl"><b>Mercado</b><span class="sm mut">${got.length} ${got.length > 1 ? "produtos" : "produto"}</span></div>${money(total, "Total pago")}<p class="sm mut">Se o cupom deu outro valor, corrija aqui.</p>
      ${none ? `<p class="sm neg">${none} ${none > 1 ? "produtos estão sem valor e não entraram" : "produto está sem valor e não entrou"} na soma.</p>` : ""}${stay ? `<p class="sm mut">${stay} ${stay > 1 ? "produtos que você não pegou continuam" : "produto que você não pegou continua"} na lista.</p>` : ""}
      <label class="field"><span>Data</span><input type="date" name="date" required value="${today()}"></label></div>
      ${fileBox("Anexar cupom fiscal")}<p class="err" role="alert"></p><button class="btn pri wide" type="submit">Salvar sem cupom</button></form>`;
    onMoney($(".amt", d), (v) => (total = v)); $("[data-x]", d).onclick = () => d.close();
    const go = $("[type=submit]", d);
    $("[type=file]", d).onchange = async (e: any) => {
      const f = e.target.files[0]; if (!f) return; $(".err", d).textContent = ""; go.disabled = true;
      try { file = await packFile(f); $(".file b", d).textContent = "Cupom anexado"; $(".file p", d).textContent = f.name; go.textContent = "Salvar com cupom"; }
      catch (x: any) { file = null; $(".err", d).textContent = x.message; go.textContent = "Salvar sem cupom"; }
      go.disabled = false;
    };
    onForm($("form", d), async (v) => {
      if (!total) throw new Error("Digite o total da compra.");
      await Promise.all(Object.keys(pend).map((k) => sendItem(Number(k))));
      const { id } = await call("/list/finish", { total, date: v.date }); d.close();
      let ok = true; if (file) try { await sendReceipt(id, file); } catch { ok = false; }
      toast(ok ? `${brl(total)} debitados: Mercado` : "Compra salva, mas o cupom não foi. Abra a compra em Gastos para anexar.", ok ? "check-circle" : "warning-circle");
      await load();
    });
    d.showModal();
  }
  // Compra já feita: produtos, cupom e edição
  async function buySheet(id: number) {
    const t = S.tx.find((x: any) => x.id === id), d = $("#sheet"); let items: any[];
    try { items = (await call("/buy/" + id)).items; } catch (x: any) { return toast(x.message, "warning-circle"); }
    const own = t.user === S.me;
    d.innerHTML = `<form><div class="hd" style="align-items:center;margin:0"><h2>${esc(t.descr)}</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div>
      <div class="slip"><span class="pk">${badge(t.cat)}</span><div class="ttl"><b class="num" style="font-size:22px">${brl(t.amount)}</b><span class="sm mut">${shortDay(t.date)}</span></div><div>${items.map((i) => `<div class="ln"><span>${i.qty > 1 ? i.qty + " × " : ""}${esc(i.name)}</span><span class="num">${i.price ? brl(i.price * i.qty) : "sem valor"}</span></div>`).join("")}</div></div>
      ${t.receipt ? `<a class="note" href="/api/receipt/${id}" target="_blank" rel="noopener">${ico("receipt")}<div><b>Ver cupom fiscal</b></div>${ico("caret-right")}</a>` : ""}${own ? fileBox(t.receipt ? "Trocar cupom fiscal" : "Anexar cupom fiscal") : ""}<p class="err" role="alert"></p>${own ? `<button type="button" class="btn wide" data-ed>Editar lançamento</button>` : ""}</form>`;
    $("[data-x]", d).onclick = () => d.close();
    if (own) {
      $("[data-ed]", d).onclick = () => { d.close(); sheet(t); };
      $("[type=file]", d).onchange = async (e: any) => { const f = e.target.files[0]; if (!f) return; try { await sendReceipt(id, await packFile(f)); d.close(); toast("Cupom anexado"); await load(); } catch (x: any) { $(".err", d).textContent = x.message; } };
    }
    if (!d.open) d.showModal();
  }

  // ── R.U.B: conversa. Fica só na memória do aparelho, some ao fechar ──
  const LOG: any[] = [];
  function rubData() {
    const A: any = think(), mine = (t: any) => A.group || t.user === S.me, now = range(outs(), month(today())[0], today()).filter(mine), top = byCat(now).map((c) => ({ name: CATS[c.cat][0], total: c.total }));
    const t0 = today(), spentIn = (k: string) => { const [a, z] = k === "hoje" ? [t0, t0] : k === "ontem" ? [plus(t0, -1), plus(t0, -1)] : k === "semana" ? [plus(t0, -6), t0] : month(shift(t0, -1)), l = range(outs(), a, z).filter(mine); return { total: sum(l), top: byCat(l).slice(0, 3).map((c) => ({ name: CATS[c.cat][0], total: c.total })) }; };
    // Meses que só existem no extrato do banco
    const bank = (m: string, uid: number, cats?: string[]) => S.hist.filter((h: any) => h.m === m && h.kind === "out" && (uid ? h.user === uid : mine(h)) && (!cats || cats.includes(h.cat))).reduce((a: number, h: any) => a + h.total, 0), hist = (c: string) => Math.round(Math.max(0, ...[1, 2, 3].map((i) => bank(shift(t0, -i).slice(0, 7), A.group ? 0 : S.me, [c]))));
    return { A, brl, esc, today: t0, bank, hist, tx: S.tx, me: S.me, people: S.people, items: S.items, products: S.products, code: S.code, spentIn, mems: soon(true).filter((m: any) => !m.done), otherNames: others().map((p: any) => p.name), name: esc(me().name), budgets: S.budgets, own: balance(S.me), others: others().map((p: any) => esc(p.name)).join(" e "), top, total: sum(now), label: (c: string) => CATS[c][0],
      // Preço de costume: o que já foi pago por algo com esse nome
      price: (w: string, cat: string) => { const k = plain(w).split(" ").pop()!.slice(0, 6), l = outs().filter((t: any) => t.cat === cat && k.length > 3 && plain(t.descr).includes(k)).slice(0, 5); return l.length ? Math.round(sum(l) / l.length) : 0; } };
  }
  // Executa o que foi pedido na conversa e devolve se dá para desfazer
  let back: (() => Promise<any>) | null = null;
  async function doAct(a: any): Promise<boolean> {
    if (a.type === "undo") { if (!back) throw new Error("Não há nada para desfazer."); const f = back; back = null; await f(); await load(); return false; }
    if (a.type === "theme") { const was = document.documentElement.dataset.theme; (window as any).setTheme(a.v); render(); back = async () => { (window as any).setTheme(was); render(); }; return true; }
    if (a.type === "go") { location.hash = a.v; openRub(false); return false; }
    const had = new Set(S.tx.map((t: any) => t.id)), body = (t: any) => ({ id: t.id, kind: t.kind, cat: t.cat, amount: t.amount, descr: t.descr, date: t.date });
    if (a.type === "tx") { for (const t of a.list) await call("/tx", t); await load(); const made = S.tx.filter((t: any) => !had.has(t.id) && t.user === S.me && a.list.some((x: any) => x.descr === t.descr && x.amount === t.amount)).map((t: any) => t.id); back = async () => { for (const id of made) await call("/tx/delete", { id }); }; }
    else if (a.type === "edit") { await call("/tx", { ...body(a.tx), ...a.set }); back = () => call("/tx", body(a.tx)); await load(); }
    else if (a.type === "deltx") { await call("/tx/delete", { id: a.id }); const plainTx = !a.tx.buy && !a.tx.receipt; back = plainTx ? () => call("/tx", { ...body(a.tx), id: undefined }) : null; await load(); return plainTx; }
    else if (a.type === "budget") { await call("/budget", { cat: a.cat, amount: a.amount }); back = () => call("/budget", { cat: a.cat, amount: a.was }); await load(); }
    else if (a.type === "listadd") { for (const name of a.names) await call("/list/add", { name }); await load(); const made = S.items.filter((i: any) => a.names.some((x: string) => plain(x) === plain(i.name))).map((i: any) => i.id); back = async () => { for (const id of made) await call("/list/remove", { id }); }; }
    else if (a.type === "listrm") { for (const i of a.items) await call("/list/remove", { id: i.id }); back = async () => { for (const i of a.items) await call("/list/add", { name: i.name }); }; await load(); }
    else if (a.type === "listset") { await call("/list/set", { id: a.id, ...a.set }); back = () => call("/list/set", { id: a.id, done: a.was.done, price: a.was.price || 0 }); await load(); }
    return true;
  }
  async function askRub(q: string) {
    q = q.trim().slice(0, 200); if (!q) return;
    const last = [...LOG].reverse().find((m) => m.r)?.r; LOG.push({ me: true, t: q }, { wait: true });
    openRub(true); drawRub();
    const slot = LOG[LOG.length - 1]; let med = null, r: any;
    try { const cue = /rem[eé]dio|medicamento|farm[aá]cia|comprimido|receita|\dmg|\d mg/i.test(q) || (last?.hold?.cat === "saude" && !last.hold.med); med = (await call("/med", { q, loose: cue })).med; } catch { /* sem a lista, responde com o que sabe */ }
    let app = rubData(); r = RUB.reply(q, app, last, med);
    // Aprendeu algo: guarda, recarrega os números e refaz a conta
    if (r.save) { try { await call("/mem", { list: r.save }); await load(); app = rubData(); r = { ...RUB.after(app, r.save, r.then), q }; } catch (x: any) { r = { level: "chat", title: "Não consegui guardar", text: esc(x.message) }; } const m = LOG.find((x) => x === slot); if (m) { delete slot.wait; slot.r = r; } return drawRub(); }
    r.q = q;
    if (r.act) { try { r.undo = await doAct(r.act); } catch (x: any) { r = { level: "chat", title: "Não consegui", text: esc(x.message), q }; } delete slot.wait; slot.r = r; return drawRub(); }
    if (S.ai && r.level !== "care" && !r.hold?.teach && !r.hold?.ask && !r.mems && !r.mine && (r.level === "chat" || q.length > 60)) try {
      const A = app.A, facts = [A.num ? `Saldo ${brl(A.num.B)}; livre até ${A.num.next}: ${brl(A.num.free)}; renda do mês ${brl(A.num.M)}; meta de lanches ${brl(A.num.lim)}, já gastos ${brl(A.num.oS)}` : "Saldo não informado", `Situação: ${A.title}. ${A.text}`, `O que a pessoa contou: ${app.mems.map((m: any) => (m.amount ? `${m.kind === "renda" ? "vai receber" : "vai pagar"} ${brl(m.amount)} em ${m.date}` : m.kind === "nota" ? m.text : "")).filter(Boolean).slice(0, 20).join("; ") || "nada"}`, `Gastos do mês: ${app.top.map((c: any) => `${c.name} ${brl(c.total)}`).join(", ") || "nenhum"}`, r.level !== "chat" ? `RESPOSTA DAS CONTAS: ${r.title}. ${r.text}` : ""].join("\n");
      const x = await call("/rub", { q, facts, log: LOG.slice(0, -2).map((m) => ({ me: m.me, t: m.t || `${m.r?.title}. ${m.r?.text}` })) }); if (x.text) r = { ...r, title: r.level === "chat" ? "" : r.title, text: esc(x.text) };
    } catch { /* fica com a resposta das contas */ }
    delete slot.wait; slot.r = r; drawRub();
  }
  const memList = () => { const l = soon(true); return l.length ? `<div class="mm">${l.map((m: any) => `<div class="row">${ico(({ renda: "arrow-down-left", conta: "receipt", nota: "note", resposta: "chat-circle-dots" } as any)[m.kind])}<div><b>${esc(m.kind === "resposta" ? m.ask : m.text)}</b><span class="sm mut">${m.amount ? `${brl(m.amount)}, ${m.every ? `todo dia ${Number(m.date.slice(8))}` : shortYear(m.date)}${m.done ? ", já passou" : ""}` : m.kind === "resposta" ? esc(m.text) : "Lembrete"}</span></div><button class="ib" data-mem="${m.id}" aria-label="Esquecer ${esc(m.kind === "resposta" ? m.ask : m.text)}">${ico("trash")}</button></div>`).join("")}</div>` : `<p class="sm mut">Nada guardado.</p>`; };
  const bubble = (m: any, i: number) => {
    if (m.me) return `<p class="me">${esc(m.t)}</p>`; if (m.wait) return `<p class="an dots" aria-label="R.U.B está pensando"><i></i><i></i><i></i></p>`;
    const r = m.r, f = ({ go: ["thumbs-up", "Pode"], slow: ["hand-palm", "Com cuidado"], stop: ["hand-palm", "Evite"], care: ["heart", "Agora"] } as any)[r.level], now = i === LOG.length - 1;
    return `<article class="an ag ${r.level}">${f ? `<span class="st">${ico(f[0])}${f[1]}</span>` : ""}${r.title ? `<h2>${r.title}</h2>` : ""}<p>${r.text}</p>${r.mine ? `<span class="sm mut">Você me ensinou isso</span>` : ""}${r.mems ? memList() : ""}${r.med ? `<div class="md"><b>${esc(r.med.name)}</b><span class="sm mut">${esc(r.med.sub)}${r.med.pack ? `. ${esc(r.med.pack)}` : ""}</span><span>Preço máximo por lei: <b>${brl(r.med.price)}</b></span>${r.med.save.map((s: string) => `<span class="ok">${ico("piggy-bank")}<span>${esc(s)}</span></span>`).join("")}</div>` : ""}
      ${r.line && r.line.from > 0 ? `<p class="ln num">${brl(r.line.from)} ${ico("arrow-right")} <b class="${r.line.to < 0 ? "neg" : ""}">${brl(r.line.to)}</b><span class="sm mut">livre ${r.line.until}</span></p>` : ""}${r.call ? `<div class="acts">${r.call.map(([t, n]: any) => `<a class="btn pri" href="tel:${n}">${ico("phone")}${t}</a>`).join("")}</div>` : ""}${r.src ? `<a class="sm mut" href="${r.src[1]}" target="_blank" rel="noopener">Fonte: ${r.src[0]}</a>` : ""}
      ${now && (r.launch || r.fix || r.chips || r.undo || r.invite) ? `<div class="chs">${r.undo ? `<button data-say="Desfazer">${ico("arrow-u-up-left")}Desfazer</button>` : ""}${r.invite ? `<button data-invite>${ico("share-network")}Enviar convite</button>` : ""}${r.launch ? `<button data-put="${i}">${ico("plus-circle")}Lançar${r.launch.amount ? ` ${brl(r.launch.amount)}` : ""}</button>` : ""}${r.fix ? `<button data-fix>${ico("wallet")}Informar saldo</button>` : ""}${(r.chips || []).map((c: string) => `<button data-say="${esc(c)}">${c}</button>`).join("")}</div>` : ""}</article>`;
  };
  const rubBody = () => (LOG.length ? LOG.map(bubble).join("") : `<div class="hi"><h2>Oi, eu sou a R.U.B</h2><p class="mut">Me conte o que pensa em comprar. Eu olho o que ${others().length ? "vocês têm" : "você tem"} e digo se dá.</p><div class="chs">${["Vou comer uma empada hoje", "Vou comprar um remédio", "Ainda vou receber", "Quanto posso gastar?", "Ver comandos"].map((c) => `<button data-say="${c}">${c}</button>`).join("")}</div><p class="sm mut">A conversa não fica salva, só o que você me ensinar. ${S.ai ? "As perguntas abertas e o resumo do mês passam pela Claude, da Anthropic. " : ""}Posso errar: sobre saúde, fale com médico ou farmacêutico.</p></div>`);
  // Bolinha: arrasta para os cantos, toca para abrir. O canto fica guardado neste aparelho.
  const BALL = 60, GAP = 16; let corner = "br", rubOn = false, rec: any = null;
  try { const c = localStorage.getItem("rub-canto") || ""; if (/^[tb][lr]$/.test(c)) corner = c; } catch { /* modo privado */ }
  const Voice = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const rubShell = () => `<section id="rp" role="dialog" aria-label="R.U.B" hidden><div class="rh"><img src="/logo.webp" alt="" width="38" height="38"><div><b>R.U.B</b><span>Sua auxiliar de finanças</span></div><button class="ib" id="rc" aria-label="Limpar conversa" hidden>${ico("trash")}</button><button class="ib" id="rx" aria-label="Fechar">${ico("x")}</button></div>
    <div id="rl" aria-live="polite"></div><form id="rf">${Voice ? `<button class="ib" type="button" id="rm" aria-label="Falar">${ico("microphone")}</button>` : ""}<input id="rq" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Mensagem para a R.U.B" placeholder="Peça algo à R.U.B"><button class="btn pri" type="submit" aria-label="Enviar">${ico("paper-plane-right")}</button></form></section>
    <button id="rb" aria-label="Abrir a R.U.B, sua auxiliar de finanças" aria-expanded="false"><span class="pg"></span><span class="fc"><img src="/logo.webp" alt="" width="60" height="60" draggable="false"><b>R.U.B</b></span><span class="cl">${ico("x")}</span></button>`;
  function placeRub() {
    const b = $("#rb"), p = $("#rp"); if (!b) return;
    // Sobe acima da barra de baixo (lista de compras, conferência do extrato)
    const ft = $("#ft"), foot = ft && !ft.hidden ? ft.offsetHeight : 0, W = document.documentElement.clientWidth, H = innerHeight, top = corner[0] === "t", y = top ? 84 : H - BALL - GAP - 6 - foot;
    b.style.left = (corner[1] === "l" ? GAP : W - BALL - GAP) + "px"; b.style.top = y + "px";
    const vv = window.visualViewport, kb = vv ? H - vv.height - vv.offsetTop : 0, typing = kb > 120; // teclado do celular aberto
    b.classList.toggle("off", rubOn && typing);
    p.style.cssText = typing ? `top:${vv!.offsetTop + 8}px;bottom:auto;height:${vv!.height - 16}px` : top ? `top:${y + BALL + 10}px;bottom:auto;height:${Math.min(620, H - y - BALL - 26)}px` : `bottom:${H - y + 10}px;top:auto;height:${Math.min(620, y - 26)}px`;
    p.classList.toggle("lf", corner[1] === "l");
  }
  function openRub(on: boolean) {
    const b = $("#rb"); if (!b) return; if (on !== rubOn && !on) hush();
    rubOn = on; $("#rp").hidden = !on; b.classList.toggle("on", on); b.setAttribute("aria-expanded", String(on)); b.setAttribute("aria-label", on ? "Fechar a R.U.B" : "Abrir a R.U.B, sua auxiliar de finanças"); placeRub(); if (on) drawRub();
  }
  const hush = () => { const r = rec; rec = null; if (r) { r.onresult = r.onend = r.onerror = null; try { r.abort(); } catch { /* já parado */ } } $("#rm")?.classList.remove("on"); };
  function listenRub() {
    if (rec) { rec.stop(); return; }
    const r = new Voice(), q = $("#rq"), m = $("#rm"); r.lang = "pt-BR"; r.interimResults = true; rec = r; m.classList.add("on"); q.placeholder = "Ouvindo…";
    const end = () => { rec = null; m.classList.remove("on"); q.placeholder = "Peça algo à R.U.B"; };
    r.onresult = (e: any) => { let t = ""; for (const x of e.results) t += x[0].transcript; q.value = t.slice(0, 200); };
    r.onend = () => { end(); const t = q.value; if (t.trim()) { q.value = ""; askRub(t); } };
    r.onerror = (e: any) => { const c = e.error; end(); r.onend = null; if (c !== "aborted" && c !== "no-speech") toast(c === "not-allowed" || c === "service-not-allowed" ? "O microfone está bloqueado. Libere nas permissões do navegador ou use o do teclado" : "Não consegui ouvir. Use o microfone do teclado", "microphone-slash"); };
    try { r.start(); } catch { end(); }
  }
  function wireRub() {
    rubOn = false; const b = $("#rb"), f = $("#rf"); let s: any = null, last = -9999;
    const lim = (v: number, m: number) => Math.min(Math.max(4, v), m - BALL - 4);
    b.onpointerdown = (e: any) => { b.setPointerCapture(e.pointerId); s = { x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop, go: false }; };
    b.onpointermove = (e: any) => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.go && Math.hypot(dx, dy) < 7) return; if (!s.go && rubOn) openRub(false); s.go = true; b.classList.add("mv"); b.style.left = lim(s.l + dx, document.documentElement.clientWidth) + "px"; b.style.top = lim(s.t + dy, innerHeight) + "px"; };
    b.onpointerup = b.onpointercancel = (e: any) => {
      const t = s; s = null; last = e.timeStamp; b.classList.remove("mv"); if (!t) return;
      if (!t.go) { if (e.type === "pointerup") openRub(!rubOn); return; }
      corner = (b.offsetTop + BALL / 2 < innerHeight / 2 ? "t" : "b") + (b.offsetLeft + BALL / 2 < document.documentElement.clientWidth / 2 ? "l" : "r"); placeRub(); try { localStorage.setItem("rub-canto", corner); } catch { /* modo privado */ }
    };
    // Teclado e leitor de tela mandam só o clique, sem o toque
    b.onclick = (e: any) => { if (e.detail === 0 && e.timeStamp - last > 500) openRub(!rubOn); };
    $("#rx").onclick = () => { openRub(false); b.focus(); }; $("#rc").onclick = () => { LOG.length = 0; drawRub(); }; if (Voice) $("#rm").onclick = listenRub;
    $("#rp").onkeydown = (e: any) => { if (e.key === "Escape") { openRub(false); b.focus(); } };
    f.onsubmit = (e: any) => { e.preventDefault(); const q = $("#rq").value; hush(); $("#rq").value = ""; askRub(q); }; placeRub();
  }
  addEventListener("resize", () => placeRub()); window.visualViewport?.addEventListener("resize", () => placeRub()); window.visualViewport?.addEventListener("scroll", () => { if (rubOn) placeRub(); });
  const drawRub = () => { const l = $("#rl"); if (!l) return; l.innerHTML = rubBody(); l.scrollTop = LOG.length ? l.scrollHeight : 0; $("#rc").hidden = !LOG.length; };
  const wireAsk = () => { $("#ask").onsubmit = (e: any) => { e.preventDefault(); const q = $("#aq").value; $("#aq").value = ""; $("#aq").blur(); askRub(q); }; };

  // ── Extrato passado ──
  let P: any = null, RV: any = null, pper = "mes", pref = "", pwho = 0, more = false, busy = "";
  const NOSPEND = ["fatura", "guardado"];
  const pOut = (uid = pwho) => P.entries.filter((e: any) => e.kind === "out" && !NOSPEND.includes(e.cat) && (!uid || e.user === uid));
  const yearOf = (s: string) => [s.slice(0, 4) + "-01-01", s.slice(0, 4) + "-12-31"];
  const pRange = (s: string) => (pper === "semana" ? week(s) : pper === "mes" ? month(s) : yearOf(s));
  const pMove = (s: string, n: number) => (pper === "semana" ? plus(s, 7 * n) : shift(s, pper === "mes" ? n : 12 * n));
  const fileNote = `<label class="btn pri wide up">${ico("file-arrow-up")}<span>Enviar extratos</span><input type="file" id="pf" multiple accept=".pdf,.ofx,.csv,.txt,application/pdf,text/csv,application/x-ofx"></label>`;

  // Último ano: mostra de quais meses já há lançamentos meus e quais faltam
  function yearCard() {
    const mine = new Set(P.entries.filter((e: any) => e.user === S.me).map((e: any) => e.date.slice(0, 7))), ms = Array.from({ length: 12 }, (_, i) => shift(today(), i - 12)), miss = ms.filter((m) => !mine.has(m.slice(0, 7))), nm = (m: string) => fmt(m, { month: "short" }).replace(".", "").slice(0, 3);
    return `<section style="display:grid;gap:12px"><h2>Seu último ano</h2><p class="mut">${miss.length ? `De ${mName(ms[0])} a ${mName(ms[11])}. ${miss.length === 12 ? "Envie um arquivo com o ano todo ou vários de uma vez." : miss.length === 1 ? `Falta ${mName(miss[0])}.` : `Faltam ${miss.length} meses.`}` : "Os 12 meses têm lançamentos."}</p>
      <ul class="yr">${ms.map((m) => { const on = mine.has(m.slice(0, 7)); return `<li class="${on ? "on" : ""}" aria-label="${mName(m)}: ${on ? "enviado" : "falta"}">${ico(on ? "check-circle" : "circle-dashed")}<b>${nm(m)}</b><span>${m.slice(2, 4)}</span></li>`; }).join("")}</ul>${miss.length ? `<p class="sm mut">Se o seu banco só libera 3 meses por vez, baixe um período de cada vez e selecione todos os arquivos juntos. O que se repetir entra uma vez só.</p>` : ""}</section>`;
  }
  function extratoPage() {
    if (!P) return `<p class="empty">Carregando…</p>`;
    if (RV) return reviewPage();
    const up = `<section style="display:grid;gap:12px">${fileNote}<p class="err" id="pe" role="alert">${esc(busy)}</p></section>`;
    if (!P.entries.length) return `<section style="display:grid;gap:10px"><h2>Veja para onde foi o dinheiro</h2><p class="mut">Envie o extrato da conta ou a fatura do cartão. O app reconhece as empresas, separa por tipo e mostra onde dá para economizar.</p></section>${up}${yearCard()}<section><h2 style="margin-bottom:6px">Como pegar o extrato</h2><p class="mut">No app do banco, abra o extrato ou a fatura, toque em exportar ou compartilhar e salve em <b>PDF, OFX ou CSV</b>. OFX e CSV são os mais precisos.</p></section><section class="note">${ico("lock-simple")}<div><p class="sm mut">O arquivo é lido no seu aparelho e não é enviado. Só os lançamentos que você confirmar ficam salvos, e eles não mudam o seu saldo.</p></div></section>`;
    const todo = yearCard().includes("circle-dashed"); // faltam meses: o envio fica no topo
    return (todo ? yearCard() + up : "") + pastReport() + (todo ? "" : yearCard()) + `<section class="b0"><h2>Extratos enviados</h2>${todo ? "" : up}${P.files.map((f: any) => `<div class="row">${ico("file-text")}<div><b>${esc(f.name)}</b><span class="sm mut">${f.n} lançamentos, ${shortYear(f.a)} a ${shortYear(f.z)}</span></div><button class="ib" data-past="drop" data-id="${f.id}" aria-label="Apagar ${esc(f.name)}">${ico("trash")}</button></div>`).join("")}</section>`;
  }
  const shortYear = (s: string) => fmt(s, { day: "2-digit", month: "2-digit", year: "2-digit" });

  // Conferência antes de salvar: agrupa por empresa
  function groups() {
    const m: any = {}; for (const r of RV.rows) { const k = r.kind + "|" + r.name, g = (m[k] ||= { k, name: r.name, kind: r.kind, cat: r.cat, known: r.known, on: !RV.off[k], n: 0, total: 0 }); g.n++; g.total += r.amount; }
    const rank = (g: any) => (g.kind === "in" ? 2 : NOSPEND.includes(g.cat) ? 3 : g.known ? 1 : 0);
    return Object.values(m).sort((a: any, b: any) => rank(a) - rank(b) || b.total - a.total) as any[];
  }
  function reviewPage() {
    const gs = groups(), dates = RV.rows.map((r: any) => r.date).sort(), spend = gs.filter((g) => g.kind === "out" && g.on && !NOSPEND.includes(g.cat)), un = gs.filter((g) => !g.known && g.kind === "out");
    const line = (g: any) => `<div class="row rv ${g.on ? "" : "off"}"><button class="bb" data-past="type" data-k="${esc(g.k)}" aria-label="Trocar o tipo de ${esc(g.name)}" ${g.kind === "in" ? "disabled" : ""}>${badge(g.cat)}</button><div><b>${esc(g.name)}</b><span class="sm mut">${label(g.cat)}${g.n > 1 ? `, ${g.n} vezes` : ""}</span></div><span class="num">${g.kind === "in" ? "+ " : ""}${brl(g.total)}</span><button class="ck" data-past="tick" data-k="${esc(g.k)}" aria-pressed="${g.on}" aria-label="Salvar ${esc(g.name)}">${ico(g.on ? "check-circle" : "circle")}</button></div>`;
    const part = (t: string, x: string, l: any[]) => (l.length ? `<section><h2>${t}</h2>${x ? `<p class="sm mut">${x}</p>` : ""}${l.map(line).join("")}</section>` : "");
    return `<section><p class="mut">${esc(RV.name)}</p><p class="hero" style="margin-bottom:8px">${brl(sum(spend.map((g) => ({ amount: g.total }))))}</p><p>${RV.rows.length} lançamentos, de ${shortYear(dates[0])} a ${shortYear(dates[dates.length - 1])}</p>${others().length ? `<p class="sm mut" style="margin-top:8px">Os gastos salvos aparecem para o seu grupo. Desmarque o que não quiser mostrar.</p>` : ""}</section>
      ${part("Não reconheci estes", "Toque no símbolo para escolher o tipo. O app lembra na próxima vez.", un)}${part("Gastos reconhecidos", "", gs.filter((g) => g.known && g.kind === "out" && !NOSPEND.includes(g.cat)))}${part("Recebidos", "", gs.filter((g) => g.kind === "in" && !NOSPEND.includes(g.cat)))}${part("Não contam como gasto", "Fatura e dinheiro guardado ficam fora da soma, para nada ser contado duas vezes.", gs.filter((g) => NOSPEND.includes(g.cat)))}
      <div id="ft"><button class="btn" data-past="cancel">Cancelar</button><button class="btn pri" style="flex:1" data-past="save">Salvar no histórico</button></div>`;
  }

  // O que os gastos mostram e o que dá para melhorar
  function insights(o: any[], before: any[], got: number, months: number) {
    const tot = sum(o), l: any[] = [], we = !pwho && others().length > 0, other = pwho && pwho !== S.me, V = we ? "vocês" : other ? person(pwho).name : "você", pl = we ? "am" : "a", per = pper === "semana" ? "na semana" : pper === "mes" ? "no mês" : "por mês";
    const add = (cat: string, t: string, x: string, adv: any) => l.push({ cat, t, x, adv }), cs = byCat(o), m: any = {};
    for (const e of o) { const g = (m[e.name] ||= { name: e.name, cat: e.cat, n: 0, total: 0 }); g.n++; g.total += e.amount; }
    const names = Object.values(m) as any[], top = cs.find((c) => !["pix", "outros"].includes(c.cat)) || cs[0];
    if (top) add(top.cat, `Onde ${V} mais gast${pl}: ${label(top.cat)}`, `${brl(top.total)} em ${top.n} ${top.n > 1 ? "compras" : "compra"}, ${pct(top.total, tot)}% de tudo.`, (ADVICE[SUBS.includes(top.cat) ? "assinaturas" : top.cat] || ADVICE.outros)[top.cat === "casa" ? 1 : 0]);
    const fees = cs.find((c) => c.cat === "taxas");
    if (fees) add("taxas", "Dinheiro perdido com tarifas e juros", `Foram ${brl(fees.total)}. É um gasto que dá para zerar.`, ["Peça ao banco o pacote de serviços essenciais, que é gratuito, e deixe as contas no débito automático.", "idec"]);
    const habit = names.filter((n) => WANTS.includes(n.cat) && !SUBS.includes(n.cat) && n.n >= 4).sort((a, b) => b.total - a.total)[0];
    if (habit) add(habit.cat, `${esc(habit.name)} aparece ${habit.n} vezes`, `Soma ${brl(habit.total)}, média de ${brl(Math.round(habit.total / habit.n))} por vez. Cortar 1 a cada 4 libera cerca de ${brl(Math.round(habit.total / 4 / months))} ${per}.`, advice(habit.cat));
    if (before.length) {
      const pb: any = {}; for (const c of byCat(before)) pb[c.cat] = c.total;
      const up = cs.map((c) => ({ ...c, d: c.total - (pb[c.cat] || 0) })).filter((c) => pb[c.cat] && c.d >= 3000 && c.total > pb[c.cat] * 1.2).sort((a, b) => b.d - a.d)[0];
      if (up) add(up.cat, `${label(up.cat)} subiu`, `De ${brl(pb[up.cat])} para ${brl(up.total)}: ${brl(up.d)} a mais que ${pper === "semana" ? "na semana" : pper === "mes" ? "no mês" : "no ano"} anterior.`, (ADVICE[up.cat] || ADVICE.outros)[0]);
    }
    const small = o.filter((e) => e.amount < 3000 && !SUBS.includes(e.cat));
    if (small.length >= 8 && sum(small) >= tot * 0.05) add("outros", "Gastos pequenos que somam", `${small.length} compras de menos de R$ 30 viraram ${brl(sum(small))}.`, ADVICE.outros[0]);
    // Cobranças que se repetem: mesmo nome em três meses ou mais, com valor parecido
    const rep: any = {}; for (const e of pOut()) if (!["pix", "mercado", "gasolina", "padaria", "casa", "saude", "taxas"].includes(e.cat)) (rep[e.name] ||= []).push(e);
    const subs = Object.values(rep).map((r: any) => { const ms = new Set(r.map((e: any) => e.date.slice(0, 7))), v = r.map((e: any) => e.amount); return ms.size >= 3 && r.length <= ms.size + 1 && Math.max(...v) <= Math.min(...v) * 1.25 ? r[0] : null; }).filter((e: any) => e && e.date >= plus(pref, -75)) as any[];
    if (subs.length) add("assinaturas", "Cobranças que se repetem todo mês", `${subs.slice(0, 6).map((e) => `${esc(e.name)} (${brl(e.amount)})`).join(", ")}. Juntas, ${brl(sum(subs) * 12)} por ano.`, ADVICE.assinaturas[0]);
    const pix = cs.find((c) => c.cat === "pix");
    if (pix && pix.total >= tot * 0.2) add("pix", "Muito dinheiro saiu por Pix", `${brl(pix.total)}, ${pct(pix.total, tot)}% do total. O banco não diz com o que foi: toque neles no histórico e escolha o tipo.`, ADVICE.outros[0]);
    if (got && tot > got) add("renda", `Saiu mais do que entrou`, `A diferença foi de ${brl(tot - got)}.`, ADVICE.outros[1]);
    return l;
  }
  function pastReport() {
    const all = pOut(), last = P.entries[0].date; if (!pref) pref = P.entries.reduce((a: string, e: any) => (e.date > a ? e.date : a), last);
    const [a, z] = pRange(pref), [pa, pz] = pRange(pMove(pref, -1)), o = range(all, a, z), before = range(all, pa, pz), tot = sum(o), pt = sum(before), group = others().length > 0;
    const incs = range(P.entries.filter((e: any) => e.kind === "in" && !NOSPEND.includes(e.cat) && (!pwho || e.user === pwho)), a, z), got = sum(incs), months = pper === "ano" ? Math.max(1, new Set(o.map((e) => e.date.slice(0, 7))).size) : 1;
    const text = pper === "semana" ? `${shortDay2(a)} a ${shortYear(z)}` : pper === "mes" ? mName(a) : a.slice(0, 4), ed = P.entries.map((e: any) => e.date).sort();
    const bars: any[] = []; if (pper === "ano") for (let i = 0; i < 12; i++) { const k = a.slice(0, 5) + String(i + 1).padStart(2, "0"); bars.push({ t: fmt(k + "-01", { month: "short" }).replace(".", "").slice(0, 3), full: mName(k + "-01"), l: o.filter((e) => e.date.startsWith(k)) }); } else for (let x = a, i = 0; x <= z; x = plus(x, 1), i++) bars.push({ t: pper === "semana" ? fmt(x, { weekday: "short" }).replace(".", "") : i % 5 === 0 ? i + 1 : "", full: fmt(x, { day: "numeric", month: "long" }), l: o.filter((e) => e.date === x) });
    const max = Math.max(...bars.map((b) => sum(b.l)), 1), sel = bars[Number(pick)] && pick !== "" ? bars[Number(pick)] : null, comp: any = {};
    for (const e of o) { const g = (comp[e.name] ||= { name: e.name, cat: e.cat, n: 0, total: 0 }); g.n++; g.total += e.amount; }
    const firms = (Object.values(comp) as any[]).sort((x, y) => y.total - x.total), hist = [...o, ...incs].sort((x, y) => (x.date < y.date ? 1 : -1)), d = tot - pt;
    return `<div style="display:grid;gap:14px">${pseg("per", pper, [["semana", "Semanal"], ["mes", "Mensal"], ["ano", "Anual"]])}${group ? pseg("who", pwho, [[0, "Todos"], [S.me, "Meu"], ...others().map((p: any) => [p.id, p.name])]) : ""}
      <div class="per"><button class="ib" data-past="go" data-n="-1" aria-label="Período anterior" ${pz < ed[0] ? 'disabled style="opacity:.25"' : ""}>${ico("caret-left")}</button><b>${text}</b><button class="ib" data-past="go" data-n="1" aria-label="Próximo período" ${z >= ed[ed.length - 1] ? 'disabled style="opacity:.25"' : ""}>${ico("caret-right")}</button></div></div>
      <section><p class="mut">Saiu no período</p><p class="hero" style="margin-bottom:8px">${brl(tot)}</p>${pt ? `<p>${d ? `${brl(Math.abs(d))} ${d > 0 ? "a mais" : "a menos"} que no período anterior` : "Igual ao período anterior"}</p>` : ""}${got ? `<p class="mut">Entrou ${brl(got)}</p>` : ""}${pper === "ano" && o.length ? `<p class="mut">Média de ${brl(Math.round(tot / months))} por mês</p>` : ""}</section>
      ${o.length ? `<section><h2 style="margin-bottom:14px">O que os gastos mostram</h2><div class="tips all">${insights(o, before, got, months).map(tipCard).join("")}</div></section>
      <section><h2 style="margin-bottom:4px">${pper === "ano" ? "Mês a mês" : "Dia a dia"}</h2><p class="sm mut" style="margin-bottom:12px" aria-live="polite">${sel ? `${sel.full}: ${brl(sum(sel.l))}` : "Toque em uma barra para ver o valor."}</p><div class="chart ${sel ? "" : "none"}">${bars.map((b, i) => `<button data-past="bar" data-n="${i}" aria-pressed="${String(i) === pick}" aria-label="${b.full}: ${brl(sum(b.l))}">${b.l.length ? S.people.map((p: any, n: number) => { const v = sum(b.l.filter((e: any) => e.user === p.id)); return v ? `<i class="c${n}" style="height:${Math.max(3, (v / max) * 140)}px"></i>` : ""; }).reverse().join("") : '<i class="z"></i>'}<span>${b.t}</span></button>`).join("")}</div></section>
      <section><h2>Por tipo de gasto</h2>${catRows(o)}</section>
      <section><h2>Por empresa</h2>${firms.slice(0, 10).map((f) => `<div class="row">${badge(f.cat)}<div><b>${esc(f.name)}</b><span class="sm mut">${f.n} ${f.n > 1 ? "vezes" : "vez"}</span></div><span class="num">${brl(f.total)}</span></div>`).join("")}</section>` : `<p class="empty">Nenhum gasto neste período.</p>`}
      ${hist.length ? `<section><h2>Histórico</h2><p class="sm mut">Tipo errado? Toque no gasto para corrigir.</p>${hist.slice(0, more ? 3000 : 20).map((e) => { const own = e.user === S.me && e.kind === "out"; return `<${own ? "button" : "div"} class="row" ${own ? `data-past="fix" data-name="${esc(e.name)}"` : ""}>${badge(e.cat)}<div><b>${esc(e.name)}</b><span class="sm mut">${shortYear(e.date)}${group ? `, ${e.user === S.me ? "você" : esc(person(e.user)?.name || "")}` : ""}</span></div><span class="num">${e.kind === "in" ? "+ " : ""}${brl(e.amount)}</span></${own ? "button" : "div"}>`; }).join("")}${hist.length > 20 && !more ? `<button class="btn wide" style="margin-top:12px" data-past="more">Ver os ${hist.length}</button>` : ""}</section>
      <div class="acts"><button class="btn" data-print>${ico("file-pdf")}Salvar PDF</button></div>` : ""}`;
  }
  const shortDay2 = (s: string) => fmt(s, { day: "2-digit", month: "2-digit" });
  const pseg = (k: string, cur: any, o: any[]) => `<div class="seg">${o.map(([v, t]) => `<button data-past="${k}" data-v="${v}" aria-pressed="${v === cur}">${esc(t)}</button>`).join("")}</div>`;

  function typeSheet(name: string, done: (cat: string) => any) {
    const d = $("#sheet"), all = [...KEYS, "pix", "taxas", "guardado"];
    d.innerHTML = `<form><div class="hd" style="align-items:center;margin:0"><h2>${esc(name)}</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div><p class="mut">Com o que foi? Vale para todos os lançamentos com esse nome.</p><div class="picks">${all.map((k) => `<button type="button" data-t="${k}">${badge(k)}${k === "guardado" ? "Não é gasto" : label(k)}</button>`).join("")}</div><p class="err" role="alert"></p></form>`;
    $("[data-x]", d).onclick = () => d.close();
    d.querySelectorAll("[data-t]").forEach((b: any) => (b.onclick = async () => { try { await done(b.dataset.t); d.close(); } catch (x: any) { $(".err", d).textContent = x.message; } }));
    d.showModal();
  }
  async function pastAct(d: any, b: any) {
    const y = scrollY, redraw = () => { render(); scrollTo(0, y); };
    if (d.past === "per") { pper = d.v; pick = ""; more = false; redraw(); }
    else if (d.past === "who") { pwho = Number(d.v); redraw(); }
    else if (d.past === "go") { pref = pMove(pref, Number(d.n)); pick = ""; more = false; redraw(); }
    else if (d.past === "bar") { pick = pick === d.n ? "" : d.n; redraw(); }
    else if (d.past === "more") { more = true; redraw(); }
    else if (d.past === "tick") { RV.off[d.k] = !RV.off[d.k]; redraw(); }
    else if (d.past === "cancel") { RV = null; render(); scrollTo(0, 0); }
    else if (d.past === "type") { const [kind, ...n] = d.k.split("|"), name = n.join("|"); typeSheet(name, (cat) => { for (const r of RV.rows) if (r.kind === kind && r.name === name) { r.cat = cat; r.known = true; } RV.rules[name] = cat; redraw(); }); }
    else if (d.past === "fix") typeSheet(d.name, async (cat) => { await call("/past/cat", { name: d.name, cat }); P = await call("/past"); redraw(); toast("Tipo corrigido"); });
    else if (d.past === "drop") { if (!d.sure) { d.sure = "1"; b.classList.add("neg"); toast("Toque de novo na lixeira para apagar esse extrato", "trash"); return; } try { await call("/past/remove", { stmt: Number(d.id) }); P = await call("/past"); pref = ""; render(); toast("Extrato apagado", "trash"); } catch (x: any) { toast(x.message, "warning-circle"); } }
    else if (d.past === "save") {
      const rows = RV.rows.filter((r: any) => !RV.off[r.kind + "|" + r.name]).map(({ date, name, cat, kind, amount, key }: any) => ({ date, name, cat, kind, amount, key }));
      if (!rows.length) return toast("Marque pelo menos um lançamento", "warning-circle");
      b.disabled = true;
      try { const r = await call("/past/add", { name: RV.name, rows, rules: RV.rules }); const ds = rows.map((r: any) => r.date).sort(), yrs: any = {}; for (const x of ds) yrs[x.slice(0, 4)] = (yrs[x.slice(0, 4)] || 0) + 1;
        // Mais de dois meses de uma vez: abre direto no ano com mais lançamentos
        const long = ds[ds.length - 1] > plus(ds[0], 62), y = Object.keys(yrs).sort((a, c) => yrs[c] - yrs[a])[0]; RV = null; pref = long ? ds.filter((x: string) => x.startsWith(y)).pop() : ""; pper = long ? "ano" : "mes"; P = await call("/past"); render(); scrollTo(0, 0); toast(r.added ? `${r.added} lançamentos salvos${r.repeated ? `. ${r.repeated} já estavam no histórico` : ""}` : "Esse extrato já estava no histórico"); }
      catch (x: any) { toast(x.message, "warning-circle"); b.disabled = false; }
    }
  }
  const askPass = (name: string, msg: string) => new Promise<string | null>((ok) => {
    const d = $("#sheet"); let v: string | null = null;
    d.innerHTML = `<form><div class="hd" style="align-items:center;margin:0"><h2>PDF com senha</h2><button type="button" class="ib" data-x aria-label="Fechar">${ico("x")}</button></div><p class="mut">${esc(name)}: ${esc(msg)} Os bancos costumam usar os primeiros números do CPF. A senha só abre o arquivo neste aparelho.</p><label class="field"><span>Senha do PDF</span><input id="pw" type="text" autocomplete="off" autocapitalize="off" required></label><p class="err" role="alert"></p><button class="btn pri wide" type="submit">Abrir extrato</button></form>`;
    $("[data-x]", d).onclick = () => d.close(); $("form", d).onsubmit = (e: any) => { e.preventDefault(); v = $("#pw", d).value; d.close(); };
    d.addEventListener("close", () => ok(v), { once: true }); d.showModal();
  });
  async function readFiles(files: File[], step: (x: string) => void) {
    const w: any = window; if (!w.Extrato) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/extrato.js"; s.onload = ok; s.onerror = () => no(new Error("Sem conexão. Confira a internet e tente de novo.")); document.head.append(s); });
    let rows: any[] = [], i = 0;
    for (const f of files) {
      const at = files.length > 1 ? `arquivo ${++i} de ${files.length}` : ""; step(at);
      if (f.size > 80e6) throw new Error(`${f.name} é grande demais. Envie períodos menores.`);
      const data = await f.arrayBuffer(); let pass: string | undefined;
      for (;;) try { rows.push(...(await w.Extrato.read(data, f.name, pass, (x: string) => step([at, x].filter(Boolean).join(", "))))); break; } catch (x: any) { if (!x.locked) throw new Error(files.length > 1 ? `${f.name}: ${x.message}` : x.message); const p = await askPass(f.name, x.message); if (p === null) throw new Error("O PDF continua fechado. Envie de novo quando tiver a senha."); pass = p; }
    }
    // Períodos que se cruzam trazem o mesmo lançamento em dois arquivos
    const keys = new Set(); rows = rows.filter((r) => !keys.has(r.key) && keys.add(r.key));
    for (const r of rows) if (r.kind === "out" && P.rules[r.name]) { r.cat = P.rules[r.name]; r.known = true; }
    return rows;
  }
  function wirePast() {
    if (!P) { call("/past").then((d) => { P = d; if (page === "extrato") render(); }).catch((x) => { $("main").innerHTML = `<p class="empty">${esc(x.message)}</p>`; }); return; }
    const f = $("#pf"); if (!f) return;
    f.onchange = async () => {
      const files = [...f.files] as File[]; if (!files.length) return; const t = $(".up span"), e = $("#pe"); e.textContent = ""; t.textContent = "Lendo…"; f.disabled = true;
      try { const rows = await readFiles(files, (x) => { t.textContent = x ? `Lendo ${x}…` : "Lendo…"; }); RV = { rows, name: files.map((x) => x.name).join(", ").slice(0, 80), off: {}, rules: {} }; render(); scrollTo(0, 0); }
      catch (x: any) { e.textContent = x.message; t.textContent = "Enviar extratos"; f.disabled = false; f.value = ""; }
    };
  }

  // ── Menu, navegação e eventos ──
  const PAGES: any = { inicio: ["Início", "house"], rub: ["R.U.B", "chat-circle-dots"], painel: ["Meu mês", "user-circle"], gastos: ["Gastos", "receipt"], orcamento: ["Orçamento", "target"], lista: ["Lista de compras", "list-checks"], extrato: ["Extrato passado", "clock-counter-clockwise"], dicas: ["Dicas", "lightbulb"], relatorios: ["Relatórios", "chart-bar"], conta: ["Conta e grupo", "gear-six"] };
  const other = () => (page.startsWith("p") ? others().find((p: any) => "p" + p.id === page) : null);
  function shell() {
    $("#app").innerHTML = `<header>${mark}<h1></h1><button class="ib" id="mb" aria-label="Abrir menu">${ico("list")}</button></header><main></main><button class="btn pri" id="add">${ico("plus-circle")}Lançar</button>${rubShell()}`; wireRub();
    $("#mb").onclick = () => $("#menu").showModal(); $("#add").onclick = () => sheet({});
  }
  function render() {
    if (!S) return; if (!$("main")) shell();
    page = location.hash.slice(1); if (!PAGES[page] && !other()) page = "inicio";
    if (who && !person(who)) who = 0;
    const links = [["inicio", ...PAGES.inicio], ["rub", ...PAGES.rub], ["painel", ...PAGES.painel], ...others().map((p: any) => ["p" + p.id, `Mês de ${p.name}`, "user"]), ...["lista", "gastos", "orcamento", "dicas", "relatorios", "extrato", "conta"].map((k) => [k, ...PAGES[k]])];
    const title = links.find((l) => l[0] === page)![1];
    $("h1").textContent = title; document.title = title + " | Rubrum Finance";
    $("#menu").innerHTML = `<div class="logo">${mark}${word}</div><nav>${links.map(([k, n, i]) => `<a href="#${k}" ${k === page ? 'aria-current="page"' : ""}>${ico(i)}${esc(n)}</a>`).join("")}</nav><hr><div class="seg" role="group" aria-label="Aparência"><button data-theme-set="light" aria-pressed="${light()}">${ico("sun")}Claro</button><button data-theme-set="dark" aria-pressed="${!light()}">${ico("moon")}Escuro</button></div><hr><button class="mi" data-out>${ico("sign-out")}Sair</button>`;
    const views: any = { inicio, painel: () => panel(me()), gastos, lista, extrato: extratoPage, orcamento, dicas, relatorios, conta };
    $("main").innerHTML = other() ? panel(other()) : views[page]();
    $("#add").style.display = ["conta", "lista", "extrato"].includes(page) ? "none" : "";
    if (page === "lista") wireList();
    if (page === "extrato") wirePast();
    if ($("#ask")) wireAsk(); placeRub();
    if (page === "gastos") $("#q").oninput = (e: any) => { query = e.target.value; $("#gl").innerHTML = gastosBody(); };
    if (page === "conta") {
      onForm($("#fn"), async (v) => { await call("/me", v); toast("Nome salvo"); await load(); });
      onForm($("#fp"), async (v) => { await call("/password", v); $("#fp").reset(); toast("Senha trocada"); });
      if ($("#fj")) onForm($("#fj"), async (v) => { await call("/join", v); toast("Você entrou no grupo"); await load(); });
      $("#si").onchange = async (e: any) => { try { await call("/me", { shares: e.target.checked }); await load(); } catch (x: any) { e.target.checked = !e.target.checked; toast(x.message, "warning-circle"); } };
    }
  }
  document.addEventListener("click", async (e: any) => {
    if (e.target.tagName === "DIALOG") return e.target.close();
    const b = e.target.closest("button,a"); if (!b || !S) return; const d = b.dataset;
    if (d.themeSet) { (window as any).setTheme(d.themeSet); return render(); }
    if (b.closest("#menu")) $("#menu").close();
    if (b.getAttribute("href") === "#rub") { e.preventDefault(); return openRub(true); }
    if (b.tagName === "A" && b.getAttribute("href")?.startsWith("#") && innerWidth < 640) openRub(false);
    if (d.go) { const n = Number(d.go), wk = page === "relatorios" && rep === "semana"; ref = wk ? plus(ref, 7 * n) : shift(ref, n); pick = ""; if (!wk && month(ref)[0] === month(today())[0]) ref = today(); render(); }
    else if (d.who) { who = Number(d.who); render(); } else if (d.rep) { rep = d.rep; ref = today(); pick = ""; render(); }
    else if (d.day) { pick = pick === d.day ? "" : d.day; render(); }
    else if (d.all) { who = Number(d.all); query = ""; location.hash = "gastos"; }
    else if (d.buy) buySheet(Number(d.buy));
    else if (d.edit) sheet(S.tx.find((t: any) => t.id === Number(d.edit)));
    else if (d.new) sheet({ kind: d.new });
    else if ("pick" in d && b.closest("main")) sheet({ cat: d.pick });
    else if (d.past) pastAct(d, b);
    else if (d.say) askRub(d.say);
    else if (d.mem) { b.disabled = true; call("/mem/remove", { id: Number(d.mem) }).then(load).then(() => { drawRub(); toast("Esqueci", "trash"); }).catch((x) => { b.disabled = false; toast(x.message, "warning-circle"); }); }
    else if (d.put) { const l = LOG[Number(d.put)].r.launch; sheet({ ...(l.kind ? { kind: l.kind } : {}), cat: l.cat, amount: l.amount, descr: l.descr }); }
    else if (d.bud) budgetSheet(d.bud);
    else if ("fix" in d) fixSheet();
    else if ("sum" in d) { try { await call("/me", { shares: true }); toast("Seu saldo entrou na soma"); await load(); } catch (x: any) { toast(x.message, "warning-circle"); } }
    else if ("invite" in d) share(`Vamos acompanhar nossos gastos juntos no Rubrum Finance? Crie sua conta por aqui: ${location.origin}/?convite=${S.code}`);
    else if ("share" in d) share(shareText()); else if ("print" in d) window.print();
    else if ("leave" in d) { if (!d.sure) { d.sure = "1"; b.textContent = "Toque de novo para sair do grupo"; } else { try { await call("/leave", {}); toast("Você saiu do grupo"); await load(); } catch (x: any) { toast(x.message, "warning-circle"); } } }
    else if ("out" in d) { await call("/logout", {}).catch(() => {}); es?.close(); S = null; location.hash = ""; auth(); }
  });
  addEventListener("hashchange", () => { RV = null; more = false; if (location.hash === "#extrato") P = null; ref = today(); pick = ""; render(); scrollTo(0, 0); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S) { load().catch(() => {}); if (es?.readyState === 2) listen(); } });

  // Quem ainda não escolheu acompanha a aparência do celular
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { (window as any).setTheme(); render(); });

  let asked = 0;
  async function load() {
    const n = ++asked, d = await call("/state"); if (n !== asked) return; S = d; for (const i of S.items) Object.assign(i, pend[i.id]);
    // Não redesenha por cima de quem está digitando na conta ou na busca
    const el: any = document.activeElement;
    if (page === "extrato" && $("main")) { if (!RV) { P = await call("/past").catch(() => P); if (page === "extrato" && !RV) render(); } return; }
    if (page === "inicio" && el?.id === "aq") return;
    if (page === "lista" && $("#lb")) { if (el?.closest?.("#lb input")) stale = true; else drawList(); }
    else if (el?.id === "q") $("#gl").innerHTML = gastosBody(); else if (!(page === "conta" && el?.closest?.("main form input") && $("main"))) render();
  }
  function listen() {
    es?.close(); es = new EventSource("/api/events");
    es.onmessage = (e: any) => {
      const m = JSON.parse(e.data); if (m.type === "ping" || !S) return; load().catch(() => {});
      if (m.note?.type === "spent") toast(`${m.note.name} gastou ${brl(m.note.amount)}: ${m.note.descr}`, "bell-ringing");
      if (m.note?.type === "joined") toast(`${m.note.name} entrou no grupo`, "users");
    };
  }
  async function boot() {
    try { S = await call("/state"); } catch (x: any) {
      if (x.status === 401) return auth();
      $("#app").innerHTML = `<div class="auth"><div class="top">${mark}<p>${esc(x.message)}</p><button class="btn pri">Tentar de novo</button></div></div>`; $("#app button").onclick = () => location.reload(); return;
    }
    const code = new URLSearchParams(location.search).get("convite");
    if (code) { history.replaceState(null, "", "/" + location.hash); if (!others().length && code !== S.code) try { await call("/join", { code }); S = await call("/state"); toast("Você entrou no grupo"); } catch (x: any) { toast(x.message, "warning-circle"); } }
    shell(); render(); listen();
  }
  boot();
}
