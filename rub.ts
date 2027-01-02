// R.U.B, a auxiliar do Rubrum Finance. Entende a frase, lê os números do app e responde. Roda no aparelho.
// Enviada como texto: não pode usar nada de fora. `app` traz os números; `med`, o resultado da busca na lista de remédios.
export function rub(BASE: any[], comandos: any) {
  const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // ── Coisas que a gente compra: [como se fala, tipo, preço de partida em reais (estimativa), é essencial?] ──
  const THINGS: [RegExp, string, number, string?][] = [
    [/\b(ifood|delivery|rappi|pedir comida|pedir um lanche|pedir lanche|pedir pizza|pedir uma pizza)/, "delivery", 50],
    [/\b(pizza|rodizio|churrascaria|sushi|japones|temaki|restaurante|jantar|almocar|almoco|jantar fora|barzinho|\bbar\b|balada)/, "restaurante", 55],
    [/\b(hamburguer|burger|podrao|dogao|lanche|x[- ]?(tudo|salada|bacon|burguer)|mc ?donald|\bmc\b|bk\b|batata frita|combo)/, "restaurante", 35],
    [/\b(empadas?|coxinhas?|pastel|pasteis|salgados?|esfihas?|esfirras?|kibe|quibe|pao de queijo|tapioca|cachorro quente|hot ?dog|espetinhos?)\b/, "restaurante", 10],
    [/\b(acai|sorvetes?|picole|milk ?shake|doces?|bolo|brigadeiro|chocolate|brownie|sobremesa)\b/, "restaurante", 15],
    [/\b(cafezinho|cafe|capuccino|suco|refri|coca|coca[- ]cola|refrigerante|agua de coco|energetico)\b/, "restaurante", 8], [/\b(cerveja|chopp?|vinho|drink|bebida)\b/, "restaurante", 30],
    [/\b(padaria|pao|paes|pao frances|sonho de padaria)\b/, "padaria", 12, "e"], [/\b(mercado|supermercado|compras? do mes|sacolao|acougue|carne|arroz|feijao|leite|verduras?|frutas?|hortifruti|fralda)\b/, "mercado", 0, "e"],
    [/\b(gasolina|abastecer|combustivel|etanol|alcool|encher o tanque|diesel|posto)\b/, "gasolina", 0, "e"], [/\b(racao|areia do gato|veterinario|vacina do|pet ?shop|banho e tosa|banho no cachorro|petisco|brinquedo pro cachorro|coleira)\b/, "pet", 0, "e"],
    [/\b(remedios?|medicamentos?|farmacia|comprimidos?|antibiotico|pomada|xarope|colirio|anticoncepcional|vitaminas?|suplemento|antigripal)\b/, "saude", 0, "e"], [/\b(consulta|medico|dentista|exame|psicologo|terapia|oculos|fisioterapia|plano de saude)\b/, "saude", 0, "e"],
    [/\b(aluguel|conta de luz|conta de agua|conta da luz|internet|condominio|iptu|boleto|gas de cozinha|botijao)\b/, "casa", 0, "e"],
    [/\b(cortar o cabelo|corte de cabelo|cabelo|barba|barbeiro|barbearia|manicure|unha|sobrancelha|progressiva|maquiagem|perfume|skincare)\b/, "beleza", 45],
    [/\b(cinema|show|ingresso|teatro|parque|festa|viagem|viajar|hotel|passeio|praia|jogo|videogame|playstation|xbox|steam|streaming|assinar|assinatura|netflix|disney|hbo)\b/, "lazer", 50], [/\b(spotify)\b/, "spotify", 24], [/\b(crunchyroll)\b/, "crunchyroll", 20],
    [/\b(tenis|sapato|roupa|blusa|camisa|camiseta|calca|vestido|bolsa|jaqueta|moletom|relogio|oculos de sol|celular|iphone|notebook|computador|tablet|televisao|\btv\b|fone|airpods|eletrodomestico|geladeira|sofa|movel|moveis|air ?fryer|shopee|shein|mercado livre|amazon|temu|aliexpress|livro|presente|brinquedo|console|cadeira|monitor)\b/, "compras", 0],
    [/\b(cachorro|cachorra|cadela|gatos?|gata|gatinho|meu pet|dog)\b/, "pet", 0, "e"],
    [/\b(uber|99|taxi|corrida|onibus|passagem|estacionamento)\b/, "outros", 20],
  ];
  const ACT = /\b(vou|quero|queria|posso|pode|podemos|vamos|da pra|da para|pensando em|pensei em|afim de|a fim de|to com vontade|estou com vontade|compensa|vale a pena|devo|bora|preciso|precisamos|sera que|comprar|comer|pedir|sair|tomar|assinar|abastecer|pagar)\b/, PAST = /\b(comi|comprei|gastei|paguei|pedi|abasteci|tomei|fui|comemos|compramos|gastamos|pagamos|pedimos|abastecemos|assinei)\b/;

  const num = (a: string, b?: string, k?: string) => Math.round((Number(a.replace(/\./g, "")) + Number(b ? b.padEnd(2, "0") : 0) / 100) * (k ? 1000 : 1) * 100);
  const MONEY = /(r\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?\s*(mil\b)?\s*(reais|real|contos?|pilas?|paus?|dinheiros?)?/g;
  function money(t: string) {
    const s = t.replace(/\b\d+(?:[.,]\d+)?\s*(mg|mcg|ml|g|kg|km|litros?|l|comprimidos?|capsulas?|horas?|h|dias?|mes(?:es)?|anos?|semanas?|%)\b/g, " # ").replace(/\bdia \d+\b/g, " # ").replace(/\b\d{1,2}\s*(x|vezes|parcelas)\b/g, " @ "), l: { v: number; sure: boolean }[] = [];
    for (const m of s.matchAll(MONEY)) { const before = s.slice(0, m.index).trimEnd(), sure = !!(m[1] || m[3] || m[4] || m[5] || /\b(de|por|custa|custando|uns|e|vale|deu|foi|gastar|gastei|paguei|sao|saiu|tenho|recebo|ganho|ate|preco|valor|da|@)$/.test(before) || /@$/.test(before)); l.push({ v: num(m[2], m[3], m[4]), sure }); }
    return l.filter((x) => x.v > 0);
  }
  const WORDN: any = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 };

  function thing(t: string) { let best: any = null; for (const [r, cat, price, e] of THINGS) { const m = t.match(r); if (m && (!best || (m.index || 0) < best.at)) best = { cat, price: price * 100, ess: !!e, word: m[0].trim(), at: m.index }; } return best; }
  const isMed = (t: string) => /\b(remedios?|medicamentos?|farmacia|comprimidos?|antibiotico|pomada|xarope|colirio|mg|receita|receitou|genericos?|bula|antigripal|anticoncepcional|vitaminas?|dor de|febre|gripe)\b/.test(t);

  function say(level: string, title: string, text: string, x: any = {}) { return { level, title, text: text.replace(/\s+/g, " ").trim(), ...x }; }
  function topic(t: string) {
    let best: any = null, top = 0;
    if (/\b(cripto\w*|bitcoin|acoes|bolsa de valores|dolar)\b/.test(t)) return BASE.find((b) => b[0].includes("bitcoin"));
    for (const b of BASE) { let s = 0; for (const k of b[0].split("|")) if (k.split("+").every((w: string) => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(t))) s = Math.max(s, k.length + (k.includes(" ") ? 6 : 0)); if (s > top) { top = s; best = b; } }
    return best;
  }

  // ── Decisão de compra ──
  function decide(app: any, it: any) {
    const A = app.A, brl = app.brl, g = (a: string, b: string) => (A.group ? a : b), R = (v: number) => brl(v).replace(/,00$/, ""), about = (c: number) => { const s = c >= 100000 ? 5000 : c >= 20000 ? 1000 : 500; return R(Math.floor(c / s) * s); };
    const p = it.total, pay = it.each || p, n = A.num, after = n.free - pay, cat = it.cat, food = cat === "delivery" || cat === "restaurante", until = n.pay ? `até o dia ${Number(n.next.slice(8))}` : "até o fim do mês";
    const guess = it.guess ? it.used ? ` Contei ${R(p)}, o que costuma custar nos seus lançamentos.` : ` Contei ${R(p)}, que é um chute; me diga o preço certo e eu refaço.` : "", launch = { cat, amount: p, descr: it.descr };
    const lim = food ? n.lim : app.budgets[cat] || (A.refs.find((r: any) => r.k === cat || r.cat === cat)?.r ?? 0), used = food ? n.oS : n.spent[cat] || 0, left = lim - used, over = lim > 0 && pay > left;
    const order = Math.max(n.ticket, 2500), skip = Math.max(1, Math.ceil(pay / order)), comp = skip <= 4 ? `deixe de pedir comida ${skip === 1 ? "uma vez" : `${skip} vezes`} ${until}` : `corte lanches, lazer e compras ${until}`;
    const own = app.own !== null && A.group && pay > app.own && pay <= n.B ? ` O seu saldo sozinho não cobre: combine com ${app.others} antes.` : "", line = { from: n.free, to: after, until }, later = n.inc ? `a gente revê no dia ${Number(n.inc.date.slice(8))}, quando ${n.inc.amount ? `entrarem os ${R(n.inc.amount)}` : "entrar dinheiro"}` : "a gente revê quando entrar dinheiro", more = n.inc ? undefined : ["Ainda vou receber"];
    if (it.parts > 1) {
      const end = it.parts, share = n.M ? pay / n.M : 0;
      if (after < 0 || share > 0.15) return say("stop", "Melhor não assumir essa parcela", `São ${end} vezes de ${R(pay)}, ${R(p)} no total. ${after < 0 ? `O que está livre ${until} não cobre nem a primeira.` : `Sozinha, ela levaria ${Math.round(share * 100)}% da renda todo mês.`}${guess}`, { line });
      if (!n.M) return say("slow", "A primeira cabe, as outras dependem da renda", `São ${end} vezes de ${R(pay)}, ${R(p)} no total. Ainda não sei quanto entra por mês, então não dá para garantir as próximas. Me conte o valor e o dia, e eu refaço.${own}${guess}`, { line, launch: { ...launch, amount: pay }, chips: more });
      if (!it.ess && p > n.M * 0.1) return say("slow", "Cabe, mas espere alguns dias", `${end} vezes de ${R(pay)} prende o dinheiro por ${end} meses, ${R(p)} no total. Some com as parcelas que já existem e espere pelo menos 24 horas. Se houver desconto no Pix, compare.${own}${guess}`, { line, launch: { ...launch, amount: pay } });
      return say("go", "Cabe no mês", `${end} vezes de ${R(pay)}. Lembre que o dinheiro dos próximos ${end - 1} meses já nasce comprometido.${own}${guess}`, { line, launch: { ...launch, amount: pay } });
    }
    if (it.ess) {
      if (cat === "mercado" || cat === "gasolina") {
        const gas = n.need.gasolina || 0, room = n.B - (n.reserve - n.need.mercado) * 1.1;
        if (pay > n.B) return say("stop", "Não cobre tudo", `${g("Vocês têm", "Você tem")} ${R(n.B)}. Leve só o essencial.`, { line: null });
        if (cat === "mercado" && gas > 2000 && pay > room) return say("slow", "Pode ir, mas com teto", `Fique em até ${about(Math.max(room, 0))}. Passando disso, falta para a gasolina, que precisa de ${about(gas)} ${until}.`, { launch });
        const need = n.need[cat] || 0;
        if (need && pay > need * 1.25) return say("slow", "Pode, mas passa do costume", `O previsto ${until} é ${about(need)}. Com ${R(pay)}, ${comp} para compensar.${guess}`, { launch });
        return say("go", "Pode ir tranquilo", `Isso já está separado nas contas do mês.${cat === "mercado" ? " Leve a lista de compras do app, que ela soma e compara os preços." : ""}`, { launch });
      }
      if (pay > n.B) return say("slow", cat === "saude" ? "Saúde vem primeiro" : "É importante, mas o saldo não cobre", `${g("Vocês têm", "Você tem")} ${R(n.B)} e isso custa ${R(pay)}. ${cat === "saude" ? "Se for necessário, não deixe de tratar: veja o posto de saúde, o Farmácia Popular e o genérico." : "Negocie o prazo ou divida com alguém."}${guess}`, {});
      if (after < 0) return say("slow", "Pode, e a gente economiza em outra área", `É importante, então vá em frente. Depois dessa compra, ${comp} para fechar o mês.${own}${guess}`, { line, launch });
      if (after < n.M * 0.06 || over) return say("go", "Pode comprar", `Depois disso o mês fica mais justo, então ${comp}.${own}${guess}`, { line, launch });
      return say("go", "Pode comprar", `Cabe sem apertar o resto do mês.${own}${guess}`, { line, launch });
    }
    // Desejos
    if (n.free < 0 || A.level === "stop") return say("stop", "Hoje é melhor evitar", `${n.B < 0 ? "O saldo está no vermelho" : "O que tem já está comprometido com as contas"} ${until}. ${food ? "Que tal fazer algo em casa? " : ""}Anote a vontade e ${later}.${guess}`, { line: null, chips: more });
    if (pay > n.free) return say("stop", "Melhor evitar", `Custa ${R(pay)} e, tirando o que já está reservado, ${g("vocês têm", "você tem")} ${n.free >= 500 ? `cerca de ${about(n.free)}` : "quase nada"} livre ${until}.${n.inc ? ` Se der para esperar, ${later}.` : ""}${guess}`, { line, chips: more });
    if ((n.M > 0 && pay > n.M * 0.5) || pay > n.free * 0.6) return say("slow", "Dá, mas não compre hoje", `${R(pay)} leva quase tudo o que está livre ${until}. Espere alguns dias, compare preços e veja se dá para juntar antes.${own}${guess}`, { line, launch });
    if (over) return say("slow", pay <= 1500 ? "Dá, mas com moderação" : "Melhor maneirar", `${food ? "Os lanches" : "Os gastos desse tipo"} já somam ${R(used)} neste mês, e a meta é ficar perto de ${about(lim)}. ${food ? "Se for hoje, pule o próximo pedido." : "Se não for urgente, deixe para o mês que vem."}${own}${guess}`, { line, launch });
    if (!food && pay > Math.max(n.M * 0.05, 15000)) return say("slow", "Cabe, mas espere 24 horas", `Não aperta o mês. Como não é uma compra pequena, durma com a ideia: se amanhã ainda fizer sentido, compre.${own}${guess}`, { line, launch });
    return say("go", food ? "Está tranquilo, pode sim" : "Pode sim", `${food && !n.oN ? `${g("Vocês ainda não comeram", "Você ainda não comeu")} nada fora neste mês. Aproveite! ` : `${R(pay)} cabe no que está livre ${until}. `}${food && n.oN ? `Com esse, ${g("vocês ficam", "você fica")} em ${R(used + pay)} de lanches, dentro da meta de ${about(lim)}.` : ""}${own}${guess}`, { line, launch });
  }

  // ── Remédios: nunca diz que alguém não precisa; separa o que tem receita do que costuma poder esperar ──
  function medicine(app: any, it: any, m: any) {
    const R = (v: number) => app.brl(v), rx = m && "RPV".includes(m.tarja), doctor = it.doctor, wait = m && /^(A11|A12|A13|V6|D11|D2)/.test(m.cls), cold = m && /^R5A/.test(m.cls);
    if (!m) return { ...say("ask", "Qual é o remédio?", "Me diga o nome, e a dose se souber, que eu procuro na lista da Anvisa. Diga também se foi receitado."), hold: it };
    if (m.pet) { const d = decide(app, { ...it, cat: "pet", ess: true, total: it.total || 8000, guess: !it.total, descr: m.name }); return { ...d, text: `${m.name} é de uso veterinário (${m.cls.toLowerCase()}). ${d.text} Não troque por remédio de gente: alguns são veneno para cães e gatos.`, hold: it }; }
    if (m.hosp) return say("ask", `${m.name} é de uso hospitalar`, "Ele não é vendido direto na farmácia comum. Confirme com o médico ou com o hospital.");
    const price = it.total || m.cheap?.price || m.price, d = decide(app, { ...it, cat: "saude", ess: true, total: price, guess: false, descr: m.name }), bits: string[] = [];
    if (m.guess) bits.push(`Entendi ${m.name}. Se não for esse, me corrija.`);
    let level = d.level, title = d.title;
    if (!doctor && wait) { level = "slow"; title = "Dá para esperar, na maioria dos casos"; bits.push(`${m.name} entra em vitaminas e suplementos. Sem indicação médica, costuma dar para esperar e perguntar antes. Se foi receitado, pode comprar.`); }
    else if (!doctor && rx) { level = "slow"; title = "Só com receita"; bits.push(`${m.name} ${m.tarja === "P" ? "é controlado, de tarja preta" : m.tarja === "R" ? "tem receita retida na farmácia" : "precisa de receita"}. Se o médico passou, compre: tratamento não é lugar de economizar. Se não passou, consulte antes.`); }
    else {
      bits.push(d.text);
      if (!doctor && cold) bits.push("Antigripal alivia, mas não cura a gripe mais rápido. Veja se já tem algum em casa.");
      else if (!doctor && m.tarja === "L") bits.push("Veja se não tem em casa com a mesma substância.");
    }
    if (m.paracetamol && !doctor) bits.push("Tem paracetamol: não junte com outro remédio que também tenha.");
    const save: string[] = [];
    if (m.free) save.push(`${m.sub} está na lista do Farmácia Popular e pode sair de graça com receita.`);
    if (m.cheap && m.cheap.name !== m.name) save.push(`Genérico da mesma dose e quantidade: teto de ${R(m.cheap.price)}, contra ${R(m.price)}.`); else if (m.cheap) save.push(`O teto varia de ${R(m.cheap.price)} a mais de ${R(m.price)} conforme o laboratório: compare.`);
    return { ...d, level, title, text: bits.join(" "), med: { name: m.name, sub: m.sub, pack: m.pack, price: m.price, save }, line: level === d.level ? d.line : null, launch: { cat: "saude", amount: it.total || 0, descr: m.name }, hold: { ...it, med: m }, chips: !doctor && (rx || wait) ? ["Foi receitado"] : undefined, src: ["Lista de preços da Anvisa (CMED), julho de 2026", "https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos"] };
  }

  // ── O que a pessoa ensina: dinheiro que vai entrar, contas com dia certo, lembretes e respostas ──
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, WD = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
  const DAYW = new RegExp(`\\b(hoje|amanha|depois de amanha|dia \\d{1,2}|\\d{1,2}\\/\\d{1,2}|(ate|na|no|proxima?|essa|nessa|esta|nesta)?\\s*(${WD.join("|")})(-feira| feira)?|semana que vem|proxima semana|fim do mes|final do mes|mes que vem|proximo mes|(daqui|em) a? ?\\d+ dias|(5|5o|quinto) dia util)\\b`);
  function when(t: string, today: string): string {
    const n = new Date(today + "T12:00:00"), at = (k: number) => { const d = new Date(n); d.setDate(d.getDate() + k); return iso(d); }, y = n.getFullYear(), m = n.getMonth(), d = n.getDate(), fit = (mo: number, day: number) => iso(new Date(y, mo, Math.min(day, new Date(y, mo + 1, 0).getDate()), 12)); let x: any;
    if (/depois de amanha/.test(t)) return at(2); if (/\bamanha\b/.test(t)) return at(1);
    if ((x = t.match(/\b(\d{1,2})\/(\d{1,2})\b/)) && +x[1] >= 1 && +x[1] <= 31 && +x[2] >= 1 && +x[2] <= 12) { const r = new Date(y, +x[2] - 1, +x[1], 12); return iso(iso(r) < today ? new Date(y + 1, +x[2] - 1, +x[1], 12) : r); }
    if (/\b(5|5o|quinto) dia util/.test(t)) { for (let k = 0; k < 2; k++) { let c = 0; for (let i = 1; i < 16; i++) { const r = new Date(y, m + k, i, 12), w = r.getDay(); if (w && w < 6 && !(r.getMonth() === 0 && i === 1)) c++; if (c === 5) { if (iso(r) >= today) return iso(r); break; } } } }
    if ((x = t.match(/\bdia (\d{1,2})\b/)) && +x[1] >= 1 && +x[1] <= 31) return fit(m + (+x[1] < d || /(mes que vem|proximo mes)/.test(t) ? 1 : 0), +x[1]);
    if ((x = t.match(/\b(?:daqui|em) a? ?(\d+) dias/))) return at(Math.min(60, +x[1])); if (/semana que vem|proxima semana/.test(t)) return at(7);
    if (/(fim|final) do mes/.test(t)) return fit(m, 31); if (/mes que vem|proximo mes/.test(t)) return fit(m + 1, 1);
    const w = WD.findIndex((k) => new RegExp(`\\b${k}\\b`).test(t)); if (w >= 0 && !/segunda vez|quarta vez|terca parte|quinta vez/.test(t)) return at((w - n.getDay() + 7) % 7 || 7);
    return /\bhoje\b/.test(t) ? today : "";
  }
  // Valor sem confundir com a data
  const worth = (t: string) => { const l = money(t.replace(/\b\d{1,2}\/\d{1,2}\b|\b(5|5o|quinto) dia util|\bdia \d{1,2}\b/g, " ")); return (l.find((x) => x.sure) || l[0])?.v || 0; };
  const MONTHLY = /\b(todo mes|todos os meses|por mes|mensal|sempre|todo dia \d+|salario|recebo|recebemos|ganho|ganhamos|pago|pagamos|aluguel|aposentadoria|pensao|bolsa|mesada|vale)\b/;
  const INC = /\b(vou|vamos|ainda|falta|falto|tenho|temos|preciso|so|devo|deve)\b.{0,24}\b(receber|cair|entrar)\b|\b(recebo|recebemos|ganho|ganhamos)\b|\b(meu|nosso|o|minha|a|do)\s+(salario|pagamento|adiantamento|aposentadoria|pensao|bolsa|mesada|comissao|decimo terceiro|13o?)\b|\b(cai|entra|cair|entrar)\b.{0,20}\b(dinheiro|salario|pagamento|na conta|dia \d|mais)|\bme (pagam|paga|pagar|pagarem|deve|devem)\b|\bsalario\b/;
  const BILL = /\b(pago|pagamos|tenho que pagar|temos que pagar|tenho de pagar|preciso pagar|falta pagar|falta a? ?conta|vence|vencem|vai vencer|ainda vem|ainda tem)\b/;
  const ASKS = /\b(quanto|quando|qual|quais|como|onde|por que|porque|sera|posso|podemos|da pra|da para|vale a pena|o que)\b/;
  const STOPW = /^(a|o|e|de|da|do|um|uma|eu|me|que|se|no|na|em|pra|para|por|com|os|as|ta|to|esta|estou|voce|vc|isso|esse|essa|meu|minha|mas|ja|vou|sobre|quando|disser|como|qual|quais|quanto|nos|ele|ela|foi|ser|ter|tem|tenho)$/;
  const wordsOf = (s: string) => [...new Set(plain(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w && !STOPW.test(w)).map((w) => (w.length > 4 ? w.slice(0, 5) : w)))];
  function learned(app: any, t: string, min: number) { let best: any = null, top = 0; const a = wordsOf(t); if (!a.length) return null; for (const m of app.mems || []) if (m.kind === "resposta") { const b = wordsOf(m.ask), c = a.filter((w) => b.includes(w)).length, s = (2 * c) / (a.length + b.length || 1); if (s > top) { top = s; best = m; } } return top >= min ? best : null; }
  const day2 = (s: string) => `${s.slice(8)}/${s.slice(5, 7)}`;
  function teach(app: any, h: any, then: any): any {
    const R = (v: number) => app.brl(v).replace(/,00$/, ""), inc = h.kind === "renda", hold = { teach: h, then };
    if (!h.amount) return { ...say("ask", inc ? "Quanto vai entrar?" : `Quanto é ${h.text ? `: ${h.text.toLowerCase()}` : "essa conta"}?`.replace(" :", ":"), inc ? `Me diga o valor${h.date ? "" : " e o dia"}, como “2000 no dia 5”. Eu guardo e refaço as contas.` : "Me diga o valor que eu deixo separado."), hold };
    if (!h.date) return { ...say("ask", inc ? "Que dia entra?" : "Vence que dia?", `${R(h.amount)}, anotado. Diga o dia, como “dia 5”, “sexta” ou “amanhã”.`), hold, chips: inc ? ["Quinto dia útil", "Fim do mês", "Não sei o dia"] : ["Dia 5", "Dia 10", "Fim do mês"] };
    return { ...say("info", "Anotado", ""), save: [{ kind: h.kind, text: h.text || (inc ? "Dinheiro que vai entrar" : "Conta"), amount: h.amount, date: h.date, every: h.every ? 1 : 0 }], then };
  }
  // Depois de guardar: confirma e refaz a conta que estava em aberto
  function after(app: any, save: any[], then: any) {
    const R = (v: number) => app.brl(v).replace(/,00$/, ""), s = save[0];
    if (s.kind === "resposta") return say("chat", "Aprendi", `Quando perguntarem “${app.esc(s.ask)}”, eu respondo isso. Vale só para você.`, { chips: ["O que você sabe?"] });
    if (s.kind === "nota") return say("chat", "Guardei", `“${app.esc(s.text)}”. Pergunte “o que você sabe?” quando quiser rever ou apagar.`, { chips: ["O que você sabe?"] });
    const inc = s.kind === "renda", l = save.map((x) => `${R(x.amount)} ${x.every ? `todo dia ${Number(x.date.slice(8))}` : `no dia ${day2(x.date)}`}`).join(" e "), head = inc ? `Anotei que ${save.length > 1 || s.amount >= 200 ? "entram" : "entra"} ${l}.` : `Anotei ${app.esc(s.text).toLowerCase()}: ${l}.`, chips = s.every || save.length > 1 ? ["O que você sabe?"] : ["É todo mês"], hold = { taught: s, then };
    if (app.A.level === "ask") return { ...say("ask", "Anotado", `${head} Agora só falta o seu saldo de hoje.`, { fix: true }), hold };
    if (then) { const d: any = then.cat === "saude" ? null : decide(app, then); if (d) return { ...d, text: `${head} ${d.text}`, chips: d.chips || chips, hold: { ...then, taught: s } }; }
    return { ...say(app.A.level, app.A.title, `${head} ${app.A.text}`), chips, hold };
  }

  const CMD = comandos({ plain, money, thing, say, when });
  // Valor por extenso: "trinta e cinco reais"
  const EXT: any = { um: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 }, EW = Object.keys(EXT).join("|");
  const digits = (s: string) => s.replace(new RegExp(`\\b((?:${EW}|mil)(?:\\s+(?:e\\s+)?(?:${EW}|mil))*)\\s+(reais|real|contos?|pilas?|paus?)\\b`, "gi"), (_: string, w: string, u: string) => { let tot = 0, cur = 0; for (const x of plain(w).split(/\s+/)) if (x === "mil") { tot += (cur || 1) * 1000; cur = 0; } else if (x !== "e") cur += EXT[x]; return `${tot + cur} ${u}`; });
  function reply(text0: string, app: any, last: any, med: any): any {
    const text = digits(text0), t = plain(text).replace(/[!?]+/g, " ").replace(/\s+/g, " ").trim(), A = app.A, brl = app.brl, R = (v: number) => brl(v).replace(/,00$/, ""), g = (a: string, b: string) => (A.group ? a : b);
    // Vida vem antes de dinheiro
    if (/\b(me matar|suicid|tirar minha vida|nao quero (mais )?viver|acabar com tudo|me machucar|quero morrer|overdose)/.test(t)) return say("care", "Você importa mais que qualquer conta", "O que você escreveu me preocupou. Você está pensando em se matar ou está em perigo agora? Ligue para o CVV no 188, de graça e a qualquer hora, ou 192 se for urgente. Se puder, chame alguém de confiança para ficar com você agora.", { call: [["Ligar para o CVV, 188", "188"], ["Ligar para o SAMU, 192", "192"]] });
    if (/\b(dor no peito|falta de ar|desmai|convuls|avc|sangrando muito|nao consigo respirar|infarto|rosto torto|tomou veneno)/.test(t)) return say("care", "Isso pode ser urgente", "Não espere e não pense no dinheiro agora. Ligue 192 ou vá à emergência mais próxima. O atendimento pelo SUS é gratuito.", { call: [["Ligar para o SAMU, 192", "192"]] });
    const ms = money(t), parts = Number(t.match(/\b(\d{1,2})\s*(x|vezes|parcelas)\b/)?.[1] || 0), only = /^(r\$\s*)?[\d.,]+\s*(reais|real|conto|contos|mil)?$/.test(t) || /^(e|custa|foi|sao|uns|por|na verdade|mais ou menos|deu|ta|esta)\s+(uns\s+|por\s+|r\$\s*)?[\d.,]+\s*(reais|real|conto|contos|mil)?$/.test(t) || /^(e |mas )?se (for|fosse|custar|eu gastar|eu pagar|a gente gastar)( so| uns| ate| por| de)* (r\$\s*)?[\d.,]+\s*(reais|real|conto|contos|mil)?$/.test(t);
    const x0 = thing(t), lone = ms.length === 1 && ms[0].v >= 500 && !(x0 && new RegExp("\\b\\d+\\s+" + x0.word.split(" ")[0].slice(0, 4)).test(t)), price = (ms.find((x) => x.sure) || (only || lone ? ms[0] : undefined))?.v;
    if (/^(oi|ola|opa|e ai|bom dia|boa tarde|boa noite|eai|hey|oii+)\b.{0,12}$/.test(t)) return say("chat", `Oi, ${app.name}!`, `Eu sou a R.U.B. ${A.level === "ask" ? "Me conte seu saldo e eu começo a ajudar." : `${A.title}. Me diga o que está pensando em comprar.`}`, { chips: ["Posso pedir um lanche?", "Resumo do mês"] });
    if (/^(obrigad[oa]?|valeu|vlw|brigad|show|perfeito|blz|beleza|ok|certo|entendi|legal)\b.{0,20}$/.test(t)) return say("chat", "Por nada!", "Estou aqui quando precisar decidir uma compra.");
    if (/\b(quem e voce|quem e vc|o que voce faz|o que vc faz|seu nome|como funciona|me ajuda|ajuda$|voce e (uma )?ia)\b/.test(t)) return say("chat", "Eu sou a R.U.B", "Leio o saldo, os gastos e os extratos do app e digo se uma compra cabe, se é melhor esperar ou onde compensar. Também procuro remédios na lista da Anvisa e explico dinheiro sem complicar. Posso errar: sobre saúde, vale o médico ou o farmacêutico.", { chips: ["Ver comandos", "Vou comer uma empada", "Onde gasto mais?"] });
    // ── Ensinar e lembrar ──
    const today = app.today, mems: any[] = app.mems || [], h0 = last?.hold, open = h0 && !h0.teach && !h0.ask && h0.cat && last.level !== "go" ? h0 : h0?.then || null, q0 = /\?/.test(text) || ASKS.test(t);
    if (/^(o que (voce|vc) (sabe|lembra|aprendeu|guardou)|o que eu (te )?(ensinei|contei)|suas? (memorias?|anotacoes)|mostra(r)? (o que aprendeu|suas anotacoes))/.test(t)) return mems.length ? say("chat", "O que eu aprendi com você", "Toque na lixeira para eu esquecer.", { mems: true }) : say("chat", "Ainda não me ensinaram nada", "Conte, por exemplo, “recebo 2000 todo dia 5” ou “pago 900 de aluguel dia 10”. Eu guardo e uso nas contas.");
    if (h0?.ask) { if (/^(cancela\w*|deixa( pra la)?|nada|esquece|nao)$/.test(t)) return say("chat", "Tudo bem", "Não guardei nada."); return { ...say("chat", "", ""), save: [{ kind: "resposta", ask: h0.ask, text: text.trim() }] }; }
    if (h0?.taught && /^(e |isso e |sim,? )?(todo mes|todos os meses|mensal|sempre)$/.test(t)) return { ...say("info", "", ""), save: [{ ...h0.taught, every: 1 }] };
    if (h0?.teach) {
      const h = { ...h0.teach }, day = when(t, today), v = worth(t), bare = t.match(/^(no |pelo |la pelo |acho que )?(dia )?(\d{1,2})$/);
      if (/^(cancela\w*|deixa( pra la)?|nada|esquece)$/.test(t)) return say("chat", "Tudo bem", "Não guardei nada.");
      if (h.amount && !h.date && /\b(nao sei|sei la|nao tem dia|sem data|depende|talvez)\b/.test(t)) { const r = teach(app, { ...h, date: when("fim do mes", today) }, h0.then); return r; }
      if (!h.amount && /\b(nao sei|sei la|depende)\b/.test(t)) return say("chat", "Sem problema", "Quando souber o valor, me conte. Por enquanto, conto só com o que já está no saldo.");
      if (h.amount && !h.date && bare) return teach(app, { ...h, date: when("dia " + bare[3], today) }, h0.then);
      if ((v && !h.amount) || (day && !h.date)) return teach(app, { ...h, amount: h.amount || v, date: h.date || day, every: h.every || MONTHLY.test(t) }, h0.then);
    }
    // Ligação ou mensagem "do banco" vem antes de tudo que fala em receber ou pagar
    const BANK = /\b(banco|gerente|central|nubank|itau|bradesco|santander|caixa economica|da caixa|do inter|picpay|mercado pago)\b/;
    if ((/\b(ligou|ligaram|ligando|ligacao|mensagem|sms|torpedo)\b/.test(t) && BANK.test(t)) || (/\b(pediu|pediram|pedindo|pede|passei|dei|informei)\b.{0,25}\b(codigo|senha|token)\b/.test(t) && !/\b(wi-?fi|internet|portao|predio|grupo)\b/.test(t))) return base(topic("falsa central"), "slow", "Desligue, pode ser golpe");
    // Pix por engano: quem recebeu não deve lançar como renda, e quem mandou não tem o MED
    if (/\bpix\b/.test(t) && /\b(errad[oa]|engano|sem querer)\b/.test(t) && !/\b(golpe|valor errado|lancei|anotei)\b/.test(t)) return /\b(recebi|caiu|entrou|chegou|(me )?mandaram|me mandou|fizeram)\b/.test(t) ? base(topic("recebi pix errado"), "slow", "Não gaste e não faça outro Pix") : base(topic("pix errado"), "info", "Fale logo com quem recebeu");
    // O outro gastou muito ou escondido: é conversa de casal, não compra
    const mate = /\b(ele|ela|namorad[oa]|marido|esposa|mozao|meu amor)\b/.test(t) || (app.otherNames || []).some((n: string) => n && new RegExp(`\\b${plain(n).split(" ")[0]}\\b`).test(t)), hid = /\b(sem (me |nos )?(falar|avisar|contar|perguntar)|escondid[oa])\b/.test(t);
    if (mate && !ms.length && /\b(gasta|gastando|gastou|compra|comprando|comprou)\b/.test(t) && (hid || (/\b(demais|muito|mto|mt|horrores)\b/.test(t) && !/\?/.test(text))) && !/\b(quanto|quem|eu|remedios?|racao)\b/.test(t)) return say("chat", "Conversem com calma", `${hid ? "Comece por como você se sentiu, sem acusar, e pergunte o motivo." : "Comece pelos números do app, sem acusar, e pergunte o que está pesando."} Combinem um valor livre para cada um, que ninguém precisa explicar, e um limite acima do qual os dois conversam antes de comprar.`, { chips: ["Resumo do mês", "Como dividir as contas?"] });
    // Fatura alta ou que não dá para pagar
    if (/\bfatura\b/.test(t) && !q0 && !ms.length) {
      if (/\bnao (consigo|vou conseguir|vai dar|da|tenho como)\b.{0,12}\bpagar\b/.test(t)) return base(topic("rotativo"), "slow", "Não deixe só no mínimo");
      if (/\b(alta|altissima|absurd[oa]|cara|carissima|susto|enorme|gigante)\b/.test(t)) return say("info", "Olhe linha por linha", "Procure compra que você não reconhece, assinatura esquecida e parcelas antigas. Se algo não for seu, conteste no app do banco. Pague o total se couber; se não couber, parcele a fatura em vez de pagar só o mínimo. Até a próxima, evite parcela nova.", { chips: ["Como fugir do rotativo?", "Onde gasto mais?"] });
    }
    const cm = CMD(text, t, app, last); if (cm) return cm;
    const tm = text.trim().match(/^(?:r\.?u\.?b\.?[, ]+)?(?:lembr[ae](?:-se)?|anot[ae]|guard[ae]|aprend[ae]|memoriz[ae]|grav[ae])\s*(?:a[ií]\s*)?(?:que|isso|:)?[\s:,]+(.{3,})$/i), qa = text.trim().match(/^quando (?:eu |algu[eé]m )?(?:te )?(?:disser|perguntar|falar|pedir)\s*[:,"“]*(.+?)["”]*\s*[,:]?\s*(?:voc[eê] |vc )?(?:responda|responde|diga|diz|fale)\s*(?:que)?\s*[:,"“]*(.+?)["”]*$/i);
    if (qa) return { ...say("chat", "", ""), save: [{ kind: "resposta", ask: qa[1].trim(), text: qa[2].trim() }] };
    if (/^(te ensinar|ensinar|quero te ensinar|aprende isso)/.test(t)) { const un = h0?.unknown; return un ? { ...say("ask", "Como eu deveria responder?", `Escreva a resposta para “${app.esc(un)}” e eu guardo.`), hold: { ask: un } } : say("chat", "Pode ensinar", "Conte um fato, como “recebo 2000 todo dia 5”, ou escreva “quando eu perguntar X, responda Y”. Para eu guardar um lembrete, comece com “lembra que”."); }
    // Salário atrasado: vem antes de "meu salário", que pediria para anotar como se fosse novo
    if (/\b(salario|pagamento|firma|empresa|patrao|chefe)\b/.test(t) && /\b(atras(ou|ad\w|ando)|(nao|nem) (me )?(pagou|pagaram|caiu|depositou|depositaram))\b/.test(t) && !/\b(conta|boleto|fatura|aluguel|cartao)\b/.test(t)) { const old = mems.some((m) => m.kind === "renda" && (!m.user || m.user === app.me)); return { ...say("slow", "Que aperto! Conte só com o que já caiu", `Pergunte a nova data por escrito. Até lá, só comida, remédio e contas com risco de corte, e avise antes quem for receber depois. ${old ? "Como o dinheiro está nas minhas contas, toque em “O que você sabe?”, apague a data antiga e me conte a nova." : "Quando souber, me diga o valor e o dia, que eu refaço as contas."}`, { chips: old ? ["O que você sabe?"] : undefined }), hold: old ? undefined : { teach: { kind: "renda", text: "Salário", amount: 0, date: "", every: false }, then: open } }; }
    const got = /\b(recebi|recebemos hoje|caiu|entrou)\b/.test(t) && !q0;
    if (got && !/\b(vou|ainda vai|ainda vou)\b/.test(t)) { const v = worth(t); return say("info", "Que bom! Quer lançar?", v ? `${R(v)} de entrada. Assim o saldo fica certo.` : "Lance o valor que entrou, e eu refaço as contas.", { launch: { kind: "in", cat: "renda", amount: v, descr: /salario/.test(t) ? "Salário" : "Recebido" } }); }
    if (/\b(quando (eu |a gente |nos )?(recebo|recebemos|vou receber|vamos receber|cai|entra)|quanto (eu |a gente |ainda )?(vou|vamos|falta) receber|quantos dias (faltam|ate)|falta muito pra receber|quanto falta pra (eu )?receber)\b/.test(t)) { const l = mems.filter((m) => m.kind === "renda"), n = A.num; return l.length ? say("info", l.length > 1 ? "O que ainda vai entrar" : `${R(l[0].amount)} no dia ${day2(l[0].date)}`, l.length > 1 ? l.map((m) => `${R(m.amount)} no dia ${day2(m.date)}`).join("; ") + "." : "Já está nas minhas contas. Se mudar, me conte de novo.") : n?.pay ? say("info", `Por volta do dia ${Number(n.next.slice(8))}`, `Faltam ${n.wait} ${n.wait > 1 ? "dias" : "dia"}, pelo que já entrou antes.`) : { ...say("ask", "Ainda não sei", "Me diga quanto vai entrar e o dia, como “2000 no dia 5”."), hold: { teach: { kind: "renda", amount: 0, date: "", every: false }, then: open } }; }
    // O outro não pagou a parte dele: vem antes de "me paga", que entenderia dinheiro a receber
    if (/\b(nao|nunca|nem|esquece|esqueceu)\b( \w+){0,2} (pag(a|ou|ar)|passou|mandou|deu)\b.{0,20}\b(parte|metade)\b/.test(t) && !/\b(salario|firma|empresa|patrao|chefe|fatura|divida|consigo|posso|podemos|vou|vamos|quero)\b/.test(t)) return say("info", "Combine com número e dia", "Mande uma mensagem simples, sem acusar: o valor da conta, a parte que falta e até que dia precisa. Se isso se repete, deixem um dia fixo para acertar, ou cada conta no nome de um. E pergunte se a divisão está pesada: às vezes é aperto, não descaso.", { chips: ["Como dividir as contas?"] });
    // Um ganha mais que o outro: vem antes de "recebo" e "ganho", que pediriam o valor
    const duo = /\b(divid\w+|divisao|rach\w+|proporcional\w*)\b/.test(t) && /\b(ganh\w+|receb\w+)\b/.test(t) && ms.length === 2 && ms.every((m) => m.v >= 10000) ? ms.map((m) => m.v).sort((a, b) => b - a) : null;
    if (duo) { const p = Math.round((duo[0] / (duo[0] + duo[1])) * 100); return say("info", p === 50 ? "Meio a meio fica justo" : `${p}% e ${100 - p}% das contas`, p === 50 ? "As rendas são quase iguais, então cada um paga metade." : `Na proporção da renda, quem ganha ${R(duo[0])} paga ${p}% e quem ganha ${R(duo[1])} paga ${100 - p}%. Numa conta de R$ 1.000, dá R$ ${p * 10 >= 1000 ? "1.000" : p * 10} e R$ ${(100 - p) * 10}. Meio a meio também vale, se os dois acharem justo.`); }
    if (!ms.length && /\b(ganh(a|o|amos)|receb(e|o))\b( \w+)? (mais|menos) (do )?(que|q)\b/.test(t) && !/\b(mes|ano|semana|antes|gast\w+)\b/.test(t)) return base(topic("dividir as contas"), "info");
    const told = tm ? plain(tm[1]) : t, src = tm ? tm[1] : text, whoElse = /\b(ele|ela|namorad\w|marido|esposa|mozao|amor)\b/.test(told) || (app.otherNames || []).some((n: string) => n && new RegExp(`\\b${plain(n).split(" ")[0]}\\b`).test(told));
    if (!/\b(visitas?|gente em casa|amig\w+|encomenda|pacote|entrega|familia|mensagem|ligacao|alta|nota|nao vou receber|nao recebo|nao ganho|nao vai entrar|nao cai)\b/.test(told) && !q0 && (INC.test(told) || (whoElse && /\b(recebe|ganha|vai receber|vai ganhar)\b/.test(told))) && !/\b(comprar|comer|pedir|gastei|comprei|gasto)\b/.test(told)) {
      if (whoElse && !/\b(eu|meu|nos|nosso|gente)\b/.test(told)) return say("info", "Peça para contar na conta dele ou dela", "Cada um me conta o que vai receber na própria conta. Com “somar minha renda” ligado, eu já junto nas contas de vocês.");
      const segs = told.split(/\s+e\s+(?:mais\s+)?(?=(?:r\$\s*)?\d)/).map((s) => ({ amount: worth(s), date: when(s, today) })), every = MONTHLY.test(told) && !/\bso (esse|este) mes\b/.test(told);
      if (segs.length > 1 && segs.every((s) => s.amount && s.date)) return { ...say("info", "", ""), save: segs.map((s) => ({ kind: "renda", text: /salario/.test(told) ? "Salário" : "Dinheiro que vai entrar", ...s, every: every ? 1 : 0 })), then: open };
      return teach(app, { kind: "renda", text: /salario/.test(told) ? "Salário" : "Dinheiro que vai entrar", amount: worth(told), date: when(told, today), every }, open);
    }
    const bd = when(told, today), bv = worth(told);
    if (!q0 && BILL.test(told) && (bd || /falta|ainda|todo mes|vence/.test(told)) && !/\bhoje\b/.test(told) && (bv || bd)) {
      const nm = src.replace(/\b(pago|pagamos|tenho (que|de) pagar|temos que pagar|preciso pagar|falta pagar|falta|vence[m]?|vai vencer|ainda (vem|tem)|todo m[eê]s|todo|no|na|de|do|da|o|a|dia|por m[eê]s|reais|r\$|uns)\b|r\$|[\d.,\/]+/gi, " ").replace(/\s+/g, " ").trim().slice(0, 40);
      return teach(app, { kind: "conta", text: nm ? nm[0].toUpperCase() + nm.slice(1) : "Conta", amount: bv, date: bd, every: MONTHLY.test(told) }, open);
    }
    if (tm) return { ...say("chat", "", ""), save: [{ kind: "nota", text: tm[1].trim() }] };
    const own1 = learned(app, t, 0.85); if (own1) return say("chat", "", app.esc(own1.text), { mine: true });
    // ── Conversa do dia a dia ──
    // Bicho doente vem antes da febre de gente, para nunca sugerir remédio humano
    const did = PAST.test(t) || !!price, later0 = (cat: string, descr: string) => ({ cat, ess: true, total: 0, each: 0, parts: 0, guess: false, descr });
    if (!did && (!med || !med.pet) && /\b(cachorr(o|a|os|as|inho|inha)|cadela|gat(o|a|os|as|inho|inha)|dog|pet|filhote)\b(?! quente)/.test(t) && /\b(vomit\w+|diarreia|doente|doentinh\w|febre|tossindo|tosse|mancando|passando mal|sangr\w+|machucad\w|(nao (quer|ta|esta)|parou de) com(er|endo)|ta mal|esta mal)\b/.test(t)) return { ...say("slow", "Fale com um veterinário", "Se vomita várias vezes, tem sangue, está mole, respira mal ou não come, leve hoje; filhote e idoso pioram rápido. Não dê remédio de gente: paracetamol e ibuprofeno podem matar. Se o dinheiro está curto, pergunte o preço da consulta antes e procure hospital veterinário público ou de faculdade. Me diga o valor que eu refaço as contas."), hold: later0("pet", "Veterinário") };
    // Geladeira vazia ou preguiça: não é compra de geladeira
    if (!did && (/\b(nao tem|nao tem mais|sem) (nada|comida|quase nada)( pronto| bom)?( (pra|para) comer| (na|em|no) (geladeira|casa|armario))\b|\bgeladeira (ta |esta )?vazia\b|\bpreguica de (cozinhar|fazer (comida|janta|almoco))\b/.test(t) || (/\b(cozinhar|(fazer|comer|comida) em casa)\b/.test(t) && /\b(pedir|ifood|delivery|comer fora)\b/.test(t) && /\bou\b/.test(t)))) return { ...say("info", "Em casa quase sempre sai mais barato", `Ovo, macarrão ou um sanduíche resolvem rápido. ${A.num?.oN ? `O pedido de costume sai por ${R(A.num.ticket)}.` : "Um pedido pelo app custa em média R$ 45 (2025)."}${A.level === "stop" ? " Se está faltando dinheiro para comida, procure o CRAS da sua cidade, que orienta de graça." : ""} Se preferir pedir, me diga o valor e eu vejo se cabe.`), hold: { ...later0("delivery", "Pedido de comida"), ess: false } };
    // Alguém pediu dinheiro emprestado
    if (/\bemprest(ad\w|ar)\b/.test(t) && /\b(dinheiro|grana|pix|reais)\b|\d/.test(t) && !/\b(pegar|peguei|pego|tomar|(quero|vou|posso|preciso|devo|melhor) pedir|banco|cartao)\b/.test(t)) { const h = { cat: "outros", ess: false, total: price || 0, each: 0, parts: 0, guess: false, descr: "Dinheiro emprestado", lend: true }; return !price ? { ...say("ask", "Quanto a pessoa pediu?", "Se o pedido veio por mensagem, ligue antes: pode ser golpe. Me diga o valor e eu vejo se cabe."), hold: h } : A.level === "ask" ? need() : lend(h); }
    // Devolver uma compra
    if (/\b(devolver|devolucao|reembolso)\b/.test(t) && (x0 || /\b(compr\w+|produto|loja|site|arrependi|encomenda|serviu|roupa|presente)\b/.test(t)) && !/\b(pix|golpe|emprest\w+|imposto)\b/.test(t)) return base(topic("devolver a compra"), "info");
    // Reclamou do preço: é desabafo, não pedido de compra
    const dear = !did && !ms.length && !/\b(comprar|vou|quero|posso)\b/.test(t) && /\b(ta|esta|tao|estao|ficou|anda|subiu|subiram|aumentou|aumentaram)\b/.test(t) && /\b(car[oa]s?|carissim\w|subiu|subiram|aumentou|aumentaram|absurd\w|pela hora da morte)\b/.test(t) ? x0?.cat : "";
    if (dear === "mercado") return base(topic("economizar no mercado"), "info", "Está pesado mesmo");
    if (dear === "gasolina") return { ...say("info", "Está pesado mesmo", "Compare os postos do seu caminho e calibre os pneus. Se o carro for flex, me diga o preço do álcool e o da gasolina, que eu faço a conta. Juntar as saídas num trajeto só também poupa."), chips: ["Álcool ou gasolina?"] };
    // Quer gastar menos com comida pedida: é pedido de ajuda, não um pedido de lanche
    if (/\b(par(o|ar|amos)|gast(o|ar) menos|diminu\w+|reduz\w+|cort(o|ar)|control\w+)\b/.test(t) && /^(como|quero|queria|preciso|precisamos|me ajuda|dica)/.test(t) && !ms.length && /^(delivery|restaurante)$/.test(x0?.cat || "") && !/\bcort(o|ar)\b.*\bmetade\b/.test(t)) return say("info", "Boa! Comece pequeno", `Escolham um dia fixo na semana para pedir e deixem algo pronto no congelador para a noite de preguiça. Tire o cartão salvo e os avisos do app. ${A.num?.oN ? `Neste mês já foram ${R(A.num.oS)}.` : ""} Depois me diga uma meta, como “meta de 200 para iFood”, e eu aviso quando estiver perto.`, { chips: ["Minhas metas"] });
    // Gás: cheiro ou vazamento vem antes do preço
    if (/\bgas\b/.test(t) && /\b(cheiro|vazando|vazamento|vazou)\b/.test(t)) return say("slow", "Cuide da segurança primeiro", "Não acenda fogo nem ligue ou desligue luz e aparelhos. Abra portas e janelas, feche o registro se der e saia de perto. Ligue para os Bombeiros, no 193, de um lugar seguro.", { call: [["Ligar para os Bombeiros, 193", "193"]] });
    if (!did && /\b((acabou|acabando|cabou|falta|faltou|sem) (o |de )?(gas|botijao)|(gas|botijao) (ja |ta |esta )*(acabou|acabando|no fim))\b/.test(t)) return { ...say("ask", "Quanto está o botijão?", "Na Grande BH, em julho de 2026, saía em média por R$ 129 entregue e R$ 114 buscando na loja. Peça o preço em duas ou três revendas e confira o lacre. Me diga o valor e eu vejo como encaixar."), hold: later0("casa", "Botijão de gás"), src: ["Mercado Mineiro, via Metrópoles, agosto de 2026", "https://www.metropoles.com/minas-gerais/preco-do-gas-de-cozinha-cai-na-grande-bh-mas-acumula-alta-em-2026"], chips: ["Quem tem direito ao gás de graça?"] };
    // Carro dando sinal de defeito
    const sign = !did && !/\bvizinh\w+\b/.test(t) && /\b(carro|moto)\b/.test(t) && t.match(/\b(barulho|fumaca|fervendo|ferveu|esquentando|superaquec\w+|luz (do|no) painel|falhando|engasgando)\b/);
    if (sign) return { ...say("ask", /fumaca|ferv|esquent|superaq/.test(sign[1]) ? "Pare em lugar seguro e desligue" : "Melhor olhar logo", `${/fumaca|ferv|esquent|superaq/.test(sign[1]) ? "Não continue rodando e não abra a tampa do radiador com o motor quente. Se houver fogo, afaste-se e ligue 193. Depois, chame o guincho do seguro, se tiver." : "Defeito pequeno costuma ficar mais caro quando espera. Se for no freio ou na direção, não rode até ver."} Peça o orçamento por escrito antes de autorizar e compare com outra oficina. Quando souber o valor, me diga e eu vejo de onde tirar.`), hold: later0("outros", "Conserto: " + (/\bmoto\b/.test(t) ? "moto" : "carro")) };
    const broke = !did && /\b(furou|furad\w|quebrou|pifou|estragou|queimou|enguicou|parou de funcionar|nao (liga|pega) mais)\b/.test(t) && t.match(/\b(pneu|carro|moto|geladeira|fogao|maquina de lavar|chuveiro|celular|notebook|computador|tv|televisao|ventilador|micro-?ondas|bateria)\b/);
    if (broke) { const car = /pneu|carro|moto|bateria/.test(broke[1]), nm = broke[1] === "fogao" ? "fogão" : broke[1] === "televisao" ? "televisão" : broke[1]; return { ...say("ask", "Que chato! Quanto fica o conserto?", `${broke[1] === "pneu" ? "Não rode com ele furado: use o estepe. Furo simples costuma ter conserto, sem precisar de pneu novo. " : car ? "Se houver seguro, veja se ele cobre guincho. Peça o orçamento antes de autorizar. " : "Veja se ainda está na garantia e peça dois ou três orçamentos antes de comprar outro. "}Me diga o valor e eu vejo de onde tirar.`), hold: later0(car ? "outros" : "casa", "Conserto: " + nm) }; }
    if (/\b(brig(a|as|o|ou|ei|amos|ando|ar)|discut(imos|indo|iu|ir)|discuss(ao|oes)|(namoro|casamento|relacao) (ta|esta|anda) (ruim|mal|dificil))\b/.test(t) && /\b(dinheiro|grana|contas?|gastos?|divida)\b/.test(t) && !/\b(bateu|bater|agred\w+|agress\w+|ameac\w+|medo|empurr\w+)\b/.test(t)) return say("chat", "Isso acontece com muito casal", "Esperem a cabeça esfriar e marquem uns 20 minutos para olhar os números juntos. Cada um diz o que preocupa, sem procurar culpado. Saiam com uma combinação só, como um teto para lanches ou um valor livre para cada um.", { chips: ["Como dividir as contas?", "Resumo do mês"] });
    if (!did && /\b(esqueci|esquecemos|atrasou|atrasei|atrasamos|atrasad[oa]s?|venceu|vencid[oa]s?)\b/.test(t) && /\b(contas?|boletos?|fatura|aluguel|luz|agua|internet|condominio|iptu|mensalidade|parcela)\b/.test(t) && !/\b(quanto|senha|anotar|lancar|salario)\b/.test(t)) return /\b(fatura|cartao)\b/.test(t) ? base(topic("fatura atrasada"), "info") : { ...say("ask", "Pague assim que der", `Quanto antes, menos juros. Em conta de luz, telefone e cartão, a multa por atraso é de até 2%, mais os juros. Tire a segunda via só no site ou app oficial. Se não couber, ligue e negocie antes do corte. Qual é o valor?`), hold: later0("casa", "Conta atrasada"), src: ["Código do Consumidor, via InfoMoney", "https://www.infomoney.com.br/?p=169137"] };
    if (/^(por ?que|porque|como assim|me explica|explica( melhor)?|nao entendi|((mas )?(vc |voce )?tem )?certeza( mesmo| disso)?|serio|sera mesmo)( (isso|nao|sim|evitar|voce diz isso))?$/.test(t) && A.level !== "ask") { const n = A.num, l = Object.entries(n.need).filter(([, v]: any) => v >= 1500).sort((a: any, b: any) => b[1] - a[1]).slice(0, 4).map(([k, v]: any) => `${app.label(k).toLowerCase()} ${R(Math.round(v / 500) * 500)}`); return say("info", "A conta que eu fiz", `${g("Vocês têm", "Você tem")} ${R(n.B)}. Até o dia ${Number(n.next.slice(8))}, separei ${l.length ? l.join(", ") : "quase nada"}, mais 10% de folga. ${n.free > 0 ? `Sobram ${R(n.free)} livres.` : "Não sobra nada livre."} ${n.inc ? `Já contei que entram ${R(n.inc.amount)} no dia ${day2(n.inc.date)}.` : "Se ainda vai entrar dinheiro, me conte quanto e quando, que eu refaço."}`, { chips: n.inc ? undefined : ["Ainda vou receber"], hold: h0 }); }
    if (/\b(ta errad\w|esta errad\w|nao e isso|errou|voce errou|nada a ver|nao foi isso|resposta errada)\b/.test(t)) return { ...say("chat", "Me ajude a acertar", "O que ficou errado: o saldo, um dinheiro que ainda vai entrar ou a minha resposta?"), chips: ["Ainda vou receber", "O saldo está errado", "Te ensinar"], hold: { ...(open || {}), unknown: last?.q || h0?.unknown } };
    if (/\b(saldo (esta|ta) errado|corrigir (o )?saldo|mudar (o )?saldo|atualizar (o )?saldo)\b/.test(t)) return say("ask", "Vamos corrigir o saldo", "Informe quanto há na conta hoje.", { fix: true });
    if (/\b(sobrou|sobra) do mes (passado|anterior)\b|\bsobrou do mes\b/.test(t)) return { ...say("ask", "Entendi, é a sobra do mês passado", "Ainda vai entrar dinheiro neste mês? Me diga quanto e o dia, como “2000 no dia 5”, e eu refaço as contas."), hold: { teach: { kind: "renda", amount: 0, date: "", every: false }, then: open } };
    if (/\b(to|estou|tou|fiquei|estamos|tamo) (sem dinheiro|sem grana|dur[oa]s?|lis[oa]s?|quebrad[oa]s?|sem nada|apertad[oa]s?|no vermelho)\b|\b(acabou o dinheiro|dinheiro acabou)\b/.test(t)) return { ...say("slow", "Vamos passar por isso", `Até entrar dinheiro, só comida, remédio e contas com risco de corte. ${A.num?.inc ? `No dia ${day2(A.num.inc.date)} entram ${R(A.num.inc.amount)}.` : "Me diga quando entra mais, que eu monto a conta até lá."}`), chips: A.num?.inc ? ["Como sair das dívidas?"] : ["Ainda vou receber", "Como sair das dívidas?"] };
    if (/\b(to|estou|tou|ando|me sinto)\b.{0,12}\b(triste|ansios\w|estressad\w|cansad\w|preocupad\w|desanimad\w|mal)\b/.test(t)) return say("chat", "Sinto muito que esteja assim", "Dinheiro apertado pesa mesmo. Se quiser, olhamos uma coisa pequena de cada vez. E conversar com alguém de confiança ajuda mais do que qualquer conta.", { chips: ["Resumo do mês", "Quanto posso gastar?"] });
    if (/^(tchau|ate mais|ate logo|ate amanha|falou|flw|fui)\b.{0,10}$/.test(t)) return say("chat", "Até mais!", "Se pensar em comprar alguma coisa, me chame antes.");
    if (/^(nao|agora nao|depois|deixa pra la|nada|nada nao|esquece)$/.test(t) && !h0?.cat) return say("chat", "Tudo bem", "Quando quiser, é só chamar.");
    if (/\b(quanto|o que)\b.*\b(gast\w+|saiu)\b.*\b(hoje|ontem|semana|mes passado)\b/.test(t) && app.spentIn && !thing(t)) { const k = /ontem/.test(t) ? "ontem" : /hoje/.test(t) ? "hoje" : /mes passado/.test(t) ? "mes" : "semana", s = app.spentIn(k), nm: any = { hoje: "hoje", ontem: "ontem", semana: "nos últimos 7 dias", mes: "no mês passado" }; return say("info", s.total ? `${R(s.total)} ${nm[k]}` : `Nada lançado ${nm[k]}`, s.top.length ? s.top.map((c: any) => `${c.name}: ${R(c.total)}`).join("; ") + "." : "Se gastou e não anotou, me conte, como “gastei 30 com lanche”."); }
    if (/^(ainda )?(vou|vamos) receber( mais)?$/.test(t)) return teach(app, { kind: "renda", amount: 0, date: "", every: false }, open);
    // Insistiu depois de um "evite": acolhe, não muda a conta e dá uma saída
    if (h0?.cat && h0.cat !== "saude" && /^(stop|slow)$/.test(last.level) && /^((ah|ai|poxa|mas|so que|eu|a gente|nos|to|estou)[, ]+)*((quero|queria|queremos|preciso)( muito| mto| mt| tanto| demais| mesmo)+|com muita vontade|mereco|merecemos|so hoje|so dessa vez|so um pouquinho)$/.test(t)) return { ...say(last.level, "Querer é normal", /^(delivery|restaurante|padaria)$/.test(h0.cat) ? "A conta não mudou, mas dá para matar a vontade gastando menos: uma versão feita em casa ou uma porção menor. Me diga um valor mais baixo e eu refaço." : "A conta não mudou. Anote o nome e o preço, espere pelo menos um dia e procure usado ou em promoção. Se achar por menos, me diga o valor e eu refaço."), hold: h0, chips: A.num?.inc ? undefined : ["Ainda vou receber"] };
    // Continuação da conversa: preço corrigido, "foi receitado"
    if (last?.hold?.cat) {
      const h = last.hold;
      if (A.level === "ask" && ((only && price) || (h.cat === "saude" && (med || h.med)))) return need();
      if (only && price && h.lend) return lend({ ...h, total: price });
      if (only && price) return h.cat === "saude" ? medicine(app, { ...h, total: price }, h.med) : { ...decide(app, { ...h, total: price, each: h.parts > 1 ? Math.round(price / h.parts) : 0, guess: false }), hold: { ...h, total: price, guess: false } };
      if (parts > 1 && !x0 && !h.lend && h.cat !== "saude" && (price || h.total) && /\b(parcel\w+|divid\w+|em \d+ ?(x|vezes|parcelas)|for \d+ ?(x|vezes))\b/.test(t)) { if (A.level === "ask") return need(); const each = price || Math.round(h.total / parts), n = { ...h, total: price ? price * parts : h.total, each, parts, guess: !price && h.guess }; return { ...decide(app, n), hold: n }; }
      if (/\b(foi receitad|receitad|o medico (passou|receitou|mandou)|a medica (passou|receitou)|tenho receita|com receita|medico pediu|^sim\b)/.test(t) && h.cat === "saude" && h.med) return medicine(app, { ...h, doctor: true }, h.med);
      if (h.cat === "saude" && !h.med && med) return medicine(app, h, med);
      if (/^(nao foi|sem receita|por conta|nao\b)/.test(t) && h.cat === "saude" && h.med) return say("slow", "Então pergunte antes", "Converse com o farmacêutico, que orienta de graça, ou passe no posto de saúde. Se o sintoma for forte ou durar mais de alguns dias, procure atendimento.");
    }
    // Perguntas sobre os números do app
    if (A.level !== "ask") {
      const n = A.num;
      if (/\b(quanto (eu |a gente |nos )?(tenho|temos|tem)|meu saldo|nosso saldo|saldo|quanto (sobrou|restou|resta|ficou))\b/.test(t) && !/gast/.test(t)) return say("info", g(`Vocês têm ${R(n.B)}`, `Você tem ${R(n.B)}`), `Tirando o que ainda falta de contas, mercado e gasolina até o dia ${Number(n.next.slice(8))}, ${n.free > 0 ? `sobram perto de ${R(Math.floor(n.free / 1000) * 1000)}` : "não sobra nada livre"}.`);
      if (/^(e |mas )?(entao |e ai )?quanto (eu |a gente )?(posso|podemos|da)( entao)?$/.test(t) || /\b(quanto (eu |a gente )?(posso|podemos|da pra|da para) gastar|quanto sobra|quanto ta livre|quanto esta livre|limite (de hoje|do dia|da semana))\b/.test(t)) { const w = Math.max(1, n.wait / 7); return n.free > 0 ? say("go", `Cerca de ${R(Math.floor(n.free / w / 500) * 500)} por semana`, `É o que fica livre até o dia ${Number(n.next.slice(8))}, depois de separar o essencial. Se sobrar, passa para a semana seguinte.`) : say("stop", "Por enquanto, só o essencial", `O dinheiro já está comprometido até o dia ${Number(n.next.slice(8))}.`); }
      if (/\b(onde|com que|com o que|no que)\b.*\b(gast|dinheiro)/.test(t) || /\bgasto mais\b|maior gasto|maiores gastos/.test(t)) { const l = app.top.slice(0, 3); return l.length ? say("info", `O maior gasto do mês é ${l[0].name}`, `${l.map((c: any) => `${c.name}: ${R(c.total)}`).join("; ")}. ${A.cards[0] ? `${A.cards[0].t}: ${A.cards[0].x}` : ""}`) : say("info", "Nenhum gasto neste mês ainda", "Lance os gastos ou envie um extrato, e eu mostro para onde vai."); }
      if (/\b(resumo|como (esta|ta) (o|meu|nosso) mes|como (estamos|estou)|situacao|media)\b/.test(t)) { const hi = A.refs.filter((r: any) => r.level === "high" || r.level === "top").map((r: any) => r.name.toLowerCase()); return say(A.level, A.title, `${A.text} ${hi.length ? `Acima da média: ${hi.join(", ")}.` : A.refs.length ? "Nada acima da média por enquanto." : ""}`); }
      if (/\bquanto\b.*\b(gast|foi)/.test(t)) { const x = thing(t); if (x) { const v = (n.spent[x.cat] || 0); return say("info", `${R(v)} em ${app.label(x.cat)} neste mês`, v ? `${n.count[x.cat] > 1 ? "Foram" : "Foi"} ${n.count[x.cat]} ${n.count[x.cat] > 1 ? "lançamentos" : "lançamento"}.${n.hist[x.cat] ? ` O costume é ${R(n.hist[x.cat])} por mês.` : ""}` : "Nada lançado ainda."); } return say("info", `${R(app.total)} neste mês`, app.top.slice(0, 3).map((c: any) => `${c.name}: ${R(c.total)}`).join("; ") || "Nada lançado ainda."); }
      const mo = Number(t.match(/\b(\d{1,2})\s*mes(es)?\b/)?.[1] || (/\b(um|1) ano\b/.test(t) ? 12 : 0));
      if (/\b(juntar|guardar|economizar|poupar)\b/.test(t) && (price || ms[0]) && mo) { const want = price || ms[0].v, per = Math.ceil(want / mo), base = n.cost ? n.M - n.cost : n.free, ok = per <= base; return say(ok ? "go" : "slow", `${R(per)} por mês, durante ${mo} ${mo > 1 ? "meses" : "mês"}`, ok ? `Cabe: ${n.cost ? "pelo costume, sobra" : "neste mês está livre"} perto de ${R(Math.floor(base / 1000) * 1000)}. Separe no dia em que o dinheiro entrar.` : `Hoje ${base > 0 ? `sobra perto de ${R(Math.floor(base / 1000) * 1000)} por mês` : "não sobra nada no mês"}. ${base > 0 ? `Nesse ritmo, levaria uns ${Math.ceil(want / base)} meses. ` : ""}${app.top[0] ? `O maior gasto para mexer é ${app.top[0].name}.` : ""}`, { src: topicSrc("meta") }); }
    }
    // Álcool ou gasolina, com os dois preços
    if (/\b(alcool|etanol)\b/.test(t) && /\bgasolina\b/.test(t)) { const v = [...t.matchAll(/(\d)[.,](\d{2})/g)].map((m) => Number(m[1] + "." + m[2])).sort(); if (v.length === 2) { const r = v[0] / v[1]; return say("go", r < 0.68 ? "Vá de álcool" : r > 0.72 ? "Vá de gasolina" : "Dá quase no mesmo", `O álcool está a ${Math.round(r * 100)}% do preço da gasolina. Abaixo de 70% costuma compensar, em carro flex.`); } return say("info", "Me diga os dois preços", "Por exemplo: álcool 4,44 e gasolina 6,36. Até 70% do preço da gasolina, o álcool costuma compensar. Em Minas, no fim de dezembro de 2026, estava bem nesse limite."); }
    const x = thing(t), bet = /\b(aposta|apostar|bets?|tigrinho|cassino)\b/.test(t), ask = /\b(como|o que e|qual|quais|por que|porque|explica|me fala|dica|dicas|vale mais|melhor forma|onde)\b/.test(t), k = topic(t);
    const medish = isMed(t) || (med && (!x || x.cat === "saude"));
    if (PAST.test(t) && (price || x) && !/\b(quero|vou|posso)\b/.test(t)) { const cat = med ? "saude" : x?.cat || "outros"; return say("info", "Quer que eu anote?", price ? `${R(price)} em ${app.label(cat)}.` : `Em ${app.label(cat)}. Só falta o valor.`, { launch: { cat, amount: price || 0, descr: med?.name || cut(x?.word) }, hold: x ? item(x) : null }); }
    if (!med && !/\b(comprar|remedio)\b/.test(t) && /\b(dor de|estou com dor|to com dor|febre|gripad|gripe|resfriad|enjoo|tosse|garganta)/.test(t)) return { ...say("ask", "Melhoras! Já tem algo em casa?", "Se tiver, não precisa gastar agora. Se for comprar, me diga o nome do remédio que eu vejo o preço e o genérico. Sintoma forte ou que dura mais de alguns dias pede atendimento."), hold: { cat: "saude", ess: true, total: 0, descr: "Remédio" } };
    if (/\b(o que|oq|como)\b.*\b(faco|fazer|uso|usar|gasto)\b.*\bcom\b.*\d/.test(t)) return base(topic("dinheiro extra"), "info");
    if (/\bquanto\b.*\b(guardar|poupar|economizar|juntar)\b/.test(t)) { const v = A.num?.M ? Math.floor((A.num.M * 0.1) / 1000) * 1000 : 0; return say("info", v ? `Comece com uns ${R(v)} por mês` : "Comece com 10% do que entra", `${v ? "É 10% da renda do mês. " : ""}Separe no dia em que o dinheiro entrar e aumente aos poucos, até chegar a 20%. Com dívida cara, pague a dívida primeiro.`, { chips: ["Como montar a reserva?"] }); }
    if (/\b(cancelar|cancela|cancelo)\b/.test(t) && x?.cat !== "saude") return base(topic("assinatura"), "info");
    if (/\b(dividir|divide|divisao|rachar)\b.*\b(contas?|despesas?|gastos|casa)\b/.test(t)) return base(topic("dividir as contas"), "info");
    if (bet && !ask) return base(topic("aposta"), "slow");
    if (medish && !(ask && k && !med) && (med || ACT.test(t) || x?.cat === "saude")) { if (A.level === "ask") return need(); if (!med && x && x.word !== "remedio" && /consulta|dentista|exame|terapia|psicologo|medico|oculos|plano|fisio/.test(x.word) && !/receit/.test(t)) return buy(x); return medicine(app, { cat: "saude", ess: true, total: price && !/mg/.test(text.slice(-4)) ? price : 0, parts, descr: "Remédio", doctor: /\b(receitou|receitad|medico (passou|pediu|mandou)|com receita)\b/.test(t) }, med); }
    if (k && (ask || !x || !ACT.test(t)) && !(x && price)) return base(k, "info");
    if (x) return buy(x);
    if (price && ACT.test(t)) return buy({ cat: "outros", price: 0, ess: false, word: text.replace(/.*\b(comprar|pagar|gastar|assinar)\b\s*/i, "").replace(/\b(de|por)?\s*r?\$?\s*[\d.,]+.*$/i, "").trim().slice(0, 30) || "Compra" });
    if (k) return base(k, "info");
    const own2 = learned(app, t, 0.6); if (own2) return say("chat", "", app.esc(own2.text), { mine: true });
    return { ...say("chat", "Essa eu ainda não aprendi", "Você pode me ensinar: toque abaixo e escreva a resposta. Ou me diga o que quer comprar, quanto vai receber ou que conta vai vencer.", { chips: ["Te ensinar", "Ver comandos", "Quanto posso gastar?"], unknown: true }), hold: { ...(open || {}), unknown: text.trim() } };

    function cut(w?: string) { const s = (w || "").replace(/^(pedir|comprar) (um |uma )?/, ""); const at = plain(text).indexOf(s), o = at >= 0 && plain(text).length === text.length ? text.slice(at, at + s.length) : s; return o ? o[0].toUpperCase() + o.slice(1) : ""; }
    function item(i: any) {
      const q = Number(t.match(new RegExp("\\b(\\d{1,2}|um|uma|dois|duas|tres|quatro|cinco|seis)\\s+" + (i.word || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 5)))?.[1]?.replace(/\D+/, (w) => WORDN[w] || 1) || 1), un = /\bcada\b/.test(t), hist = app.price(i.word, i.cat), unit = hist || i.price;
      let total = price ? (un ? price * q : price) : unit * (i.price ? q : 1), each = 0;
      if (parts > 1 && price) { const perPart = new RegExp(`\\b${parts}\\s*(x|vezes|parcelas)\\s*(de|por)\\b`).test(t); if (perPart) { each = price; total = price * parts; } else each = Math.round(price / parts); }
      return { cat: i.cat, ess: i.ess, total, each, parts, guess: !price, used: !!hist, descr: cut(i.word) };
    }
    function buy(i: any) {
      if (A.level === "ask") return need();
      const it = item(i); if (!it.total) { if (i.cat === "mercado" || i.cat === "gasolina") { it.total = A.num.need[i.cat] || 1; const d: any = decide(app, { ...it, guess: false }); return { ...d, text: d.level === "go" ? `O previsto até o dia ${Number(A.num.next.slice(8))} é de uns ${R(Math.round(it.total / 1000) * 1000)}. ${d.text}` : d.text, launch: { ...d.launch, amount: 0 }, hold: it }; } return { ...say("ask", "Quanto custa?", "Me diga o preço e eu vejo se cabe."), hold: it }; }
      const d: any = decide(app, it); return { ...d, hold: it };
    }
    function lend(h: any) { const d: any = decide(app, h); return { ...d, title: d.level === "go" ? "Cabe, se você quiser emprestar" : d.level === "slow" ? "Dá, mas pesa no mês" : "Melhor não emprestar agora", text: d.level === "stop" ? `${R(h.total)} não cabe no que está livre até entrar dinheiro. Dizer não com carinho também vale, ou ofereça um valor menor.` : "Empreste só o que não vai fazer falta se demorar a voltar. Combine o dia de devolver e deixe por escrito, nem que seja por mensagem.", hold: h }; }
    function need() { return say("ask", "Preciso saber quanto você tem", "Informe seu saldo ou o que recebeu no mês. Aí eu respondo com números de verdade.", { fix: true }); }
    function base(k: any, level: string, title = level === "slow" ? "Melhor evitar" : "") { return say(level, title, k[1], { src: k[2] }); }
    function topicSrc(w: string) { return topic(w)?.[2]; }
  }
  return { reply, money, thing, after, when };
}
