// Agente do Rubrum Finance: cruza saldo, renda, histórico e ritmo do mês com valores de referência pesquisados.
// São contas, não um modelo de linguagem. As fontes e os limites de cada número estão em PESQUISA.md.
// Enviado como texto para o navegador: não pode usar nada de fora.
export function agente(q: any) {
  const { today, len, d, brl, people, group } = q, g = (a: string, b: string) => (group ? a : b), V = g("vocês", "você"), cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const SUBS = ["spotify", "crunchyroll"], OUT = ["delivery", "restaurante"], cards: any[] = [];
  const add = (w: number, cat: string, t: string, x: string, adv: any, good = false) => cards.push({ w, cat, t, x, adv, good, agent: true });
  // Valores redondos de propósito: saber o centavo que sobra faz a gente gastar até o fim (estudo "trap")
  const about = (c: number) => { const s = c >= 100000 ? 5000 : c >= 20000 ? 1000 : 500; return brl(Math.floor(c / s) * s).replace(/,00$/, ""); };
  const sum = (l: any[]) => l.reduce((a, t) => a + t.amount, 0), days = (a: string, b: string) => Math.round((+new Date(b + "T12:00:00") - +new Date(a + "T12:00:00")) / 864e5);
  const plus = (s: string, n: number) => { const t = new Date(s + "T12:00:00"); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };

  // ── O mês até agora e o costume dos últimos meses ──
  const m0 = today.slice(0, 7), now = q.outs.filter((t: any) => t.date.slice(0, 7) === m0 && t.date <= today), spent: any = {}, count: any = {};
  for (const t of now) { spent[t.cat] = (spent[t.cat] || 0) + t.amount; count[t.cat] = (count[t.cat] || 0) + 1; }
  const S = (...k: string[]) => k.reduce((a, c) => a + (spent[c] || 0), 0), N = (...k: string[]) => k.reduce((a, c) => a + (count[c] || 0), 0), all = sum(now);
  const months = Object.keys(q.hist), H = (...k: string[]) => (months.length ? Math.round(months.reduce((a, m) => a + k.reduce((b, c) => b + (q.hist[m].out[c] || 0), 0), 0) / months.length) : 0);
  const incs = months.map((m) => q.hist[m].got).filter((v) => v > 0), usual = incs.length ? Math.round(incs.reduce((a, b) => a + b, 0) / incs.length) : 0, got = sum(q.ins.filter((t: any) => t.date.slice(0, 7) === m0 && t.date <= today));
  // O que a pessoa contou à R.U.B: dinheiro que ainda vai entrar e contas com dia certo
  const told = (q.expect || []).filter((e: any) => e.date >= today && e.date <= plus(today, 45)), incE = told.filter((e: any) => e.kind === "renda"), billE = told.filter((e: any) => e.kind === "conta"), big = [...incE].sort((a, b) => b.amount - a.amount || (a.date < b.date ? -1 : 1))[0], has0 = Math.max(got, usual);
  const M = Math.max(got + sum(incE.filter((e: any) => e.date.slice(0, 7) === m0)), usual, sum(incE)); // renda do mês: a que entrou ou, antes do pagamento, a de costume

  // ── Referência: parte da despesa das famílias em cada tipo (IBGE, POF 2024-2025; gasolina: peso no IPCA de 2027; pet: Serasa) ──
  // Três faixas de renda mensal da família: até 2 salários mínimos, média do país e acima de 25
  const SHARE: any = { mercado: [15.1, 8.6, 3.7], fora: [4.2, 4.5, 4.1], padaria: [1.6, 0.9, 0.4], casa: [36.2, 24.9, 19.1], saude: [8, 9.6, 9.6], gasolina: [5, 5, 5], lazer: [2, 2, 2], beleza: [1.2, 1.2, 1.2], pet: [5, 5, 5], compras: [5, 4.4, 3.5] };
  const X = [303600, 797700, 3795000], PARTS: any = { fora: OUT, lazer: ["lazer", ...SUBS] }, parts = (k: string) => PARTS[k] || [k];
  const share = (k: string) => { const s = SHARE[k], v = Math.min(Math.max(M, X[0]), X[2]), i = v <= X[1] ? 0 : 1; return s[i] + (s[i + 1] - s[i]) * (Math.log(v / X[i]) / Math.log(X[i + 1] / X[i])); };
  // Abaixo de certa renda a comida não encolhe junto: piso perto do que gastam as famílias de menor renda na pesquisa
  const ref = (k: string) => Math.max(Math.round((M * share(k)) / 100), k === "mercado" ? 19000 * Math.min(2, people) : 0), like = g("uma renda como a de vocês", "uma renda como a sua");
  const NAME: any = { mercado: "Mercado", fora: "iFood e comer fora", padaria: "Padaria", casa: "Casa e contas", saude: "Saúde", gasolina: "Gasolina", lazer: "Lazer e assinaturas", beleza: "Cabelo e Barba", pet: "Pet", compras: "Compras on-line" };
  const refs = M ? Object.keys(SHARE).map((k) => {
    const s = S(...parts(k)), h = H(...parts(k)), pace = ["mercado", "fora", "padaria", "gasolina"].includes(k) && d >= 15 && N(...parts(k)) > 1, v = s > h ? (pace && !h ? Math.round((s / d) * len) : s) : h, r = ref(k), x = v / r;
    return { k, cat: k === "fora" ? "delivery" : k, name: NAME[k], v, r, share: share(k), from: v === h && h ? "média dos últimos meses" : pace && !h ? "ritmo deste mês" : "neste mês", level: !v ? "none" : x < 0.8 ? (h || d >= 15 ? "low" : "none") : x <= 1.3 ? "ok" : x <= 1.6 ? "high" : "top" };
  }).filter((r) => r.v || r.k === "mercado" || r.k === "fora") : [];

  if (!has0 && !q.known) return { level: "ask", title: "Quanto vocês têm para o mês?".replace("vocês têm", g("vocês têm", "você tem")), text: `Com o seu saldo e o que você recebe, eu digo todo dia se dá para pedir um lanche ou se é hora de segurar.`, cards, refs, free: null };

  // ── Até quando o dinheiro precisa durar ──
  const pays = q.ins.filter((t: any) => t.cat === "renda" && t.date <= today && t.date >= plus(today, -95)).sort((a: any, b: any) => b.amount - a.amount), main = pays[0];
  let next = "", pay = false;
  if (main) { const pd = Number(main.date.slice(8)), paid = pays.some((t: any) => t.date.slice(0, 7) === m0 && t.amount >= main.amount * 0.5), y = Number(today.slice(0, 4)), mo = Number(today.slice(5, 7)) + (paid || pd <= d ? 1 : 0), t = new Date(y, mo - 1, Math.min(pd, new Date(y, mo, 0).getDate()), 12); next = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; pay = true; }
  else next = plus(today, len - d + 1);
  // O que foi contado vale mais que o palpite pelo histórico
  if (big && (!main || big.date < next || big.amount >= main.amount * 0.5)) { next = big.date; pay = true; }
  const wait = Math.max(1, days(today, next)), when = pay ? `dia ${Number(next.slice(8))}` : "o fim do mês", until = pay ? `até entrar dinheiro de novo, por volta do dia ${Number(next.slice(8))}` : "até entrar mais dinheiro";

  // ── O que ainda precisa ser pago antes disso ──
  const uses = (k: string) => S(k) > 0 || H(k) > 0, need: any = {}, B = q.known ? q.balance : has0 - all;
  for (const k of ["casa", "mercado", "gasolina", "saude", "pet", "padaria", ...SUBS]) {
    const fixed = k === "casa" || SUBS.includes(k), last = fixed ? q.outs.filter((t: any) => t.cat === k && t.date.slice(0, 7) < m0).sort((a: any, b: any) => (a.date < b.date ? 1 : -1))[0] : null, later = fixed && next.slice(0, 7) === m0 && (!last || last.date.slice(8) >= next.slice(8)), exp = q.budgets[k] || H(k) || (k === "mercado" || (k === "gasolina" && uses(k)) ? ref(k) : 0), rest = Math.max(0, exp - S(k));
    // Mercado e gasolina continuam fazendo falta mesmo depois de passar do valor de costume
    need[k] = fixed ? (later ? 0 : rest) : k === "mercado" || k === "gasolina" ? big ? Math.round((exp * wait) / 30) : Math.round(Math.max(Math.min(rest, (exp * wait) / 30 + rest * 0.3), (exp * wait * 0.5) / 30)) : Math.round(Math.min(rest, (exp * wait) / 30));
  }
  const due0 = sum(billE.filter((e: any) => e.date < next)), paidC = S("casa"); if (due0) need.casa = Math.max(need.casa, Math.min(due0, Math.max(0, sum(billE) - (billE.some((e: any) => e.date.slice(0, 7) === m0) ? paidC : 0))));
  const coming = sum(incE.filter((e: any) => e.date < next));
  const reserve = Object.values(need).reduce((a: any, b: any) => a + b, 0) as number, free = Math.round(Math.min(B, B + coming - reserve * 1.1)); // 10% de folga: a gente esquece gastos ao prever o mês
  const once = ["compras", "saude", "pet", "outros"], vary = now.filter((t: any) => t.cat !== "casa" && !SUBS.includes(t.cat)), rate = sum(vary.filter((t: any) => !once.includes(t.cat))) / d, proj = all + need.casa + rate * (len - d), over = d >= 7 && M > 0 && proj > M * 1.03;

  // ── Lanches: limite do mês e situação ──
  const oS = S(...OUT), oN = N(...OUT), oH = H(...OUT), lim = (q.budgets.delivery || 0) + (q.budgets.restaurante || 0) || (oH > ref("fora") ? Math.max(ref("fora"), Math.round(oH * 0.8)) : ref("fora")), ticket = oN ? Math.round(oS / oN) : 4500 * people;
  const snack = Math.min(lim - oS, free * 0.25, ticket * 1.5), bad = B < 0 || free < 0, tight = !bad && (free < M * 0.06 * (big ? Math.min(1, wait / 30) : 1) || over || oS >= lim);
  const orders = `${oN} ${oN > 1 ? "vezes" : "vez"}`, names = (k: string) => ({ casa: "contas da casa", mercado: "mercado", gasolina: "gasolina", saude: "saúde", pet: "pet", padaria: "padaria", spotify: "Spotify", crunchyroll: "Crunchyroll" } as any)[k];
  const due = Object.entries(need).filter(([, v]: any) => v >= 1500).sort((a: any, b: any) => b[1] - a[1]).slice(0, 3).map(([k, v]: any) => `${names(k)} (${about(v)})`), list = due.length > 1 ? due.slice(0, -1).join(", ") + " e " + due[due.length - 1] : due[0] || "";
  let level = "go", title = "", text = "";
  if (bad) {
    level = "stop"; title = "Hora de pisar no freio";
    text = B < 0 ? `O saldo está ${brl(-B)} no vermelho. Só o essencial ${until}.` : `${g("Vocês têm", "Você tem")} ${brl(B)}, e até ${when} ainda ${due.length > 1 ? "vêm" : "vem"} ${list}. Sem pedir comida nem comprar por impulso ${until}.`;
  } else if (oS >= lim && oN) {
    level = "slow"; title = `${cap(V)} já ${g("gastaram", "gastou")} bastante com lanches`;
    text = `${oN > 1 ? "Foram" : "Foi"} ${orders} neste mês, ${brl(oS)}. Para ${like}, uma boa meta é ficar perto de ${about(lim)}. Melhor não pedir ${until}.`;
  } else if (over) {
    level = "slow"; title = "Hora de maneirar";
    text = `Nesse ritmo, o mês fecha em ${about(proj)}, mais do que os ${brl(M)} que ${g("vocês recebem", "você recebe")}. Segurar uns ${about(Math.max(500, (proj - M) / Math.max(1, len - d)))} por dia resolve.`;
  } else if (tight) {
    level = "slow"; title = "Dá para passar o mês, com cuidado";
    text = `Depois de separar ${list || "o essencial"}, ${free >= 500 ? `sobram cerca de ${about(free)}` : "não sobra quase nada"} até ${when}. Deixe${g("m", "")} o lanche para outro dia.`;
  } else if (snack >= 2000 && !oN && d >= 4) {
    title = "Este mês está tranquilo"; text = `${cap(V)} ainda não ${g("comeram", "comeu")} nada fora. Hoje é um ótimo dia para pedir um lanche! Até uns ${about(snack)} cabe bem.`;
  } else if (snack >= 2000 && oN) {
    title = "Está tudo sob controle"; text = `${cap(V)} ${g("pediram", "pediu")} comida ${orders} neste mês, ${brl(oS)}, dentro do esperado. Se bater vontade hoje, até uns ${about(snack)} cabe. Se não, melhor ainda: o que sobrar fica para o mês que vem.`;
  } else { title = d < 4 ? "O mês começou bem" : "Está tudo sob controle"; text = `O essencial até ${when} está coberto${list ? `: ${list}` : ""}. ${d < 4 ? "Separe agora o que quer guardar, antes de gastar." : "Siga nesse ritmo."}`; }

  // ── Avisos ──
  const gas = need.gasolina, others = reserve - need.mercado, room = B - others * 1.1;
  if (uses("gasolina") && gas >= 2000) {
    const fills = q.outs.filter((t: any) => t.cat === "gasolina" && t.date <= today).map((t: any) => t.date).sort().slice(-6), gap = fills.length > 2 ? Math.round(days(fills[0], fills[fills.length - 1]) / (fills.length - 1)) : 0, due2 = gap >= 3 ? plus(fills[fills.length - 1], gap) : "";
    const soon = due2 && due2 >= today && days(today, due2) <= 5 ? ` Pelo costume, o próximo abastecimento é por volta do dia ${Number(due2.slice(8))}.` : "";
    if (room < need.mercado * 1.6 || S("mercado") >= 0.95 * (q.budgets.mercado || H("mercado") || ref("mercado"))) add(95, "gasolina", `${g("Lembrem-se", "Lembre-se")} da gasolina`, `${g("Separem", "Separe")} ${about(gas)} para o carro até ${when}. ${room > 2000 ? `Se o mercado passar de ${about(room)}, vai faltar para abastecer.` : "Se exagerar no mercado, vai faltar para abastecer."}${soon}`, ["Carro flex? Divida o preço do álcool pelo da gasolina. Se der menos de 0,7, abasteça com álcool.", "idec"]);
    else if (soon) add(58, "gasolina", "O tanque deve estar acabando", `${soon.trim()} Deixe ${about(gas)} separado.`, ["", "idec"]);
  }
  const y = plus(today, -1), base = vary.length || months.length ? q.outs.filter((t: any) => t.date >= plus(today, -61) && t.date < y && t.cat !== "casa" && !SUBS.includes(t.cat)) : [], first = base.length ? base.map((t: any) => t.date).sort()[0] : y, span = days(first, y), yest = sum(q.outs.filter((t: any) => t.date === y && t.cat !== "casa" && !SUBS.includes(t.cat)));
  if (span >= 14 && yest >= 5000 && yest > (sum(base) / span) * 2 && yest > 8000) add(88, "outros", "Ontem foi um dia caro", `Saíram ${brl(yest)}, mais que o dobro de um dia comum. Que tal passar hoje sem gastar?`, ["Num estudo com 55 mil pessoas, um aviso assim reduziu em 5,4% o gasto do dia seguinte.", "nyu"]);
  if (pays.some((t: any) => t.date >= plus(today, -3) && t.date.slice(0, 7) === m0) && free > 5000) add(86, "renda", "Entrou dinheiro. Guarde primeiro", `Separando ${about(free * 0.2)} agora, ainda sobra para o mês.`, ["Mais da metade das pessoas gasta 25% a mais no dia em que recebe. Guardar antes evita isso.", "columbia"], true);
  if (level === "go" && len - d <= 5 && free > 3000) add(60, "renda", "O que sobrar passa para o mês que vem", `Não precisa gastar só porque o mês está acabando. Guardando ${about(free * 0.5)}, o próximo começa mais leve.`, ["Quem lembra que a sobra continua valendo gasta menos no fim do mês.", "trap"], true);
  const ord = q.outs.filter((t: any) => t.cat === "delivery" && t.date >= plus(today, -90) && t.date <= today), wd = [0, 0, 0, 0, 0, 0, 0]; for (const t of ord) wd[new Date(t.date + "T12:00:00").getDay()]++;
  const peak = wd.indexOf(Math.max(...wd));
  if (ord.length >= 6 && wd[peak] / ord.length >= 0.35) add(new Date(today + "T12:00:00").getDay() === peak ? 78 : 34, "delivery", `${["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][peak]} é o dia do iFood`, `${wd[peak]} dos últimos ${ord.length} pedidos foram nesse dia. Deixar algo pronto na véspera já evita a maioria.`, ["Deixe porções congeladas para os dias sem tempo de cozinhar.", "info"]);

  // ── Comparação com a média ──
  const ADV: any = {
    mercado: ["Leve uma lista: sem ela, as compras por impulso aumentam no fim do trajeto.", "lista"], fora: ["Uma meta 20% menor que o gasto atual funciona, mesmo quando não é cumprida à risca.", "meta"], padaria: ["Comprar o pão da semana e congelar reduz as idas, e cada ida traz algo a mais.", "lista"],
    gasolina: ["Combine carona e divida o combustível.", "idec"], saude: ["Saúde não é lugar de cortar. Pergunte pelo genérico e veja se o remédio está no Farmácia Popular.", "idec"], casa: ["Ligue para a operadora e pergunte por um plano mais barato.", "idec"],
    lazer: ["Assinatura esquecida custa caro: por desatenção, as empresas chegam a faturar o dobro.", "nber"], beleza: ["Espaçar uma semana entre os cortes já tira alguns do ano.", "info"], pet: ["Ração em pacote maior costuma sair mais barata por quilo.", "pet"], compras: ["Espere 24 horas antes de fechar uma compra que não é essencial.", "info"],
  };
  for (const r of refs as any[]) {
    if (!(r.level === "high" || r.level === "top") || r.v - r.r < 3000) continue;
    const x = Math.round((r.v / r.r - 1) * 100), much = x >= 100 ? `${(r.v / r.r).toFixed(1).replace(".", ",")} vezes` : `${x}% acima d`;
    add((r.level === "top" ? 72 : 52) + (r.k === "saude" || r.k === "casa" ? -25 : 0) + Math.min(9, r.v / (M || 1) * 10), r.cat, `${r.name} acima da média`, `${r.from === "neste mês" ? "Já são" : "São"} ${brl(r.v)} ${r.from === "neste mês" ? "neste mês" : r.from === "ritmo deste mês" ? "no ritmo atual" : "por mês"}, ${much}${x >= 100 ? " " : ""}a média de ${about(r.r)} para ${like}.`, ADV[r.k]);
  }
  const low = (refs as any[]).filter((r) => r.level === "low" && ["fora", "compras", "lazer"].includes(r.k) && r.r - r.v >= 5000).sort((a, b) => b.r - b.v - (a.r - a.v))[0];
  if (low && level === "go") add(32, low.cat, `${low.name} abaixo da média`, `Parabéns! ${g("Vocês gastam", "Você gasta")} cerca de ${about(low.r - low.v)} a menos que famílias com renda parecida. Que tal guardar essa diferença?`, ["Separe a reserva assim que receber, antes de gastar.", "gov"], true);
  const cost = months.length ? Math.round(months.reduce((a, m) => a + (Object.values(q.hist[m].out) as number[]).reduce((b, c) => b + c, 0), 0) / months.length) : 0;
  if (q.known && cost > 50000 && level !== "stop") { const n = B / cost; if (n < 3) add(28, "renda", "Reserva para imprevistos", `O saldo cobre ${n < 1 ? `cerca de ${Math.max(1, Math.round(n * 30))} dias` : `${n.toFixed(1).replace(".", ",")} meses`} de gastos. A meta recomendada é ter pelo menos 3 meses, ${about(cost * 3)}.`, ["Separe a reserva assim que receber, antes de gastar.", "reserva"]); }
  cards.sort((a, b) => b.w - a.w);
  return { level, title, text, cards, refs, group, free, when, income: M, num: { B, M, free, reserve, need, lim, snack, proj, next, pay, wait, inc: big || null, oS, oN, ticket, spent, count, cost, hist: Object.fromEntries(Object.keys(spent).map((k) => [k, H(k)])) } };
}
