// R.U.B, a auxiliar do Rubrum Finance. Entende a frase, lê os números do app e responde. Roda no aparelho.
// Enviada como texto: não pode usar nada de fora. `app` traz os números; `med`, o resultado da busca na lista de remédios.
export function rub(BASE: any[]) {
  const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // ── Coisas que a gente compra: [como se fala, tipo, preço de partida em reais (estimativa), é essencial?] ──
  const THINGS: [RegExp, string, number, string?][] = [
    [/\b(ifood|delivery|rappi|pedir comida|pedir um lanche|pedir lanche|pedir pizza|pedir uma pizza)/, "delivery", 50],
    [/\b(pizza|rodizio|churrascaria|sushi|japones|temaki|restaurante|jantar|almocar|almoco|jantar fora|barzinho|\bbar\b|balada)/, "restaurante", 55],
    [/\b(hamburguer|burger|lanche|x[- ]?(tudo|salada|bacon|burguer)|mc ?donald|\bmc\b|bk\b|batata frita|combo)/, "restaurante", 35],
    [/\b(empadas?|coxinhas?|pastel|pasteis|salgados?|esfihas?|esfirras?|kibe|quibe|pao de queijo|tapioca|cachorro quente|hot ?dog|espetinhos?)\b/, "restaurante", 10],
    [/\b(acai|sorvetes?|picole|milk ?shake|doces?|bolo|brigadeiro|chocolate|brownie|sobremesa)\b/, "restaurante", 15],
    [/\b(cafezinho|cafe|capuccino|suco|refri|refrigerante|agua de coco|energetico)\b/, "restaurante", 8], [/\b(cerveja|chopp?|vinho|drink|bebida)\b/, "restaurante", 30],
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
    const own = app.own !== null && A.group && pay > app.own && pay <= n.B ? ` O seu saldo sozinho não cobre: combine com ${app.others} antes.` : "", line = { from: n.free, to: after, until };
    if (it.parts > 1) {
      const end = it.parts, share = n.M ? pay / n.M : 1;
      if (after < 0 || share > 0.15) return say("stop", "Melhor não assumir essa parcela", `São ${end} vezes de ${R(pay)}, ${R(p)} no total. ${after < 0 ? `O que está livre ${until} não cobre nem a primeira.` : `Sozinha, ela levaria ${Math.round(share * 100)}% da renda todo mês.`}${guess}`, { line });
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
    if (n.free < 0 || A.level === "stop") return say("stop", "Hoje é melhor evitar", `${n.B < 0 ? "O saldo está no vermelho" : "O que tem já está comprometido com as contas"} ${until}. ${food ? "Que tal fazer algo em casa? " : ""}Anote a vontade e a gente revê quando entrar dinheiro.${guess}`, { line: null });
    if (pay > n.free) return say("stop", "Melhor evitar", `Custa ${R(pay)} e, tirando o que já está reservado, ${g("vocês têm", "você tem")} ${n.free >= 500 ? `cerca de ${about(n.free)}` : "quase nada"} livre ${until}.${guess}`, { line });
    if (pay > n.M * 0.5 || pay > n.free * 0.6) return say("slow", "Dá, mas não compre hoje", `${R(pay)} leva quase tudo o que está livre ${until}. Espere alguns dias, compare preços e veja se dá para juntar antes.${own}${guess}`, { line, launch });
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

  function reply(text: string, app: any, last: any, med: any): any {
    const t = plain(text).replace(/[!?]+/g, " ").replace(/\s+/g, " ").trim(), A = app.A, brl = app.brl, R = (v: number) => brl(v).replace(/,00$/, ""), g = (a: string, b: string) => (A.group ? a : b);
    // Vida vem antes de dinheiro
    if (/\b(me matar|suicid|tirar minha vida|nao quero (mais )?viver|acabar com tudo|me machucar|quero morrer|overdose)/.test(t)) return say("care", "Você importa mais que qualquer conta", "O que você escreveu me preocupou. Você está pensando em se matar ou está em perigo agora? Ligue para o CVV no 188, de graça e a qualquer hora, ou 192 se for urgente. Se puder, chame alguém de confiança para ficar com você agora.", { call: [["Ligar para o CVV, 188", "188"], ["Ligar para o SAMU, 192", "192"]] });
    if (/\b(dor no peito|falta de ar|desmai|convuls|avc|sangrando muito|nao consigo respirar|infarto|rosto torto|tomou veneno)/.test(t)) return say("care", "Isso pode ser urgente", "Não espere e não pense no dinheiro agora. Ligue 192 ou vá à emergência mais próxima. O atendimento pelo SUS é gratuito.", { call: [["Ligar para o SAMU, 192", "192"]] });
    const ms = money(t), parts = Number(t.match(/\b(\d{1,2})\s*(x|vezes|parcelas)\b/)?.[1] || 0), only = /^(r\$\s*)?[\d.,]+\s*(reais|real|conto|contos|mil)?$/.test(t) || /^(e|custa|foi|sao|uns|por|na verdade|mais ou menos|deu|ta|esta)\s+(uns\s+|por\s+|r\$\s*)?[\d.,]+\s*(reais|real|conto|contos|mil)?$/.test(t);
    const x0 = thing(t), lone = ms.length === 1 && ms[0].v >= 500 && !(x0 && new RegExp("\\b\\d+\\s+" + x0.word.split(" ")[0].slice(0, 4)).test(t)), price = (ms.find((x) => x.sure) || (only || lone ? ms[0] : undefined))?.v;
    if (/^(oi|ola|opa|e ai|bom dia|boa tarde|boa noite|eai|hey|oii+)\b.{0,12}$/.test(t)) return say("chat", `Oi, ${app.name}!`, `Eu sou a R.U.B. ${A.level === "ask" ? "Me conte seu saldo e eu começo a ajudar." : `${A.title}. Me diga o que está pensando em comprar.`}`, { chips: ["Posso pedir um lanche?", "Resumo do mês"] });
    if (/^(obrigad[oa]?|valeu|vlw|brigad|show|perfeito|blz|beleza|ok|certo|entendi|legal)\b.{0,20}$/.test(t)) return say("chat", "Por nada!", "Estou aqui quando precisar decidir uma compra.");
    if (/\b(quem e voce|quem e vc|o que voce faz|o que vc faz|seu nome|como funciona|me ajuda|ajuda$|voce e (uma )?ia)\b/.test(t)) return say("chat", "Eu sou a R.U.B", "Leio o saldo, os gastos e os extratos do app e digo se uma compra cabe, se é melhor esperar ou onde compensar. Também procuro remédios na lista da Anvisa e explico dinheiro sem complicar. Posso errar: sobre saúde, vale o médico ou o farmacêutico.", { chips: ["Vou comer uma empada", "Onde gasto mais?", "Como sair das dívidas?"] });
    // Continuação da conversa: preço corrigido, "foi receitado"
    if (last?.hold) {
      const h = last.hold;
      if (only && price) return h.cat === "saude" ? medicine(app, { ...h, total: price }, h.med) : { ...decide(app, { ...h, total: price, each: h.parts > 1 ? Math.round(price / h.parts) : 0, guess: false }), hold: { ...h, total: price, guess: false } };
      if (/\b(foi receitad|receitad|o medico (passou|receitou|mandou)|a medica (passou|receitou)|tenho receita|com receita|medico pediu|^sim\b)/.test(t) && h.cat === "saude" && h.med) return medicine(app, { ...h, doctor: true }, h.med);
      if (h.cat === "saude" && !h.med && med) return medicine(app, h, med);
      if (/^(nao foi|sem receita|por conta|nao\b)/.test(t) && h.cat === "saude" && h.med) return say("slow", "Então pergunte antes", "Converse com o farmacêutico, que orienta de graça, ou passe no posto de saúde. Se o sintoma for forte ou durar mais de alguns dias, procure atendimento.");
    }
    // Perguntas sobre os números do app
    if (A.level !== "ask") {
      const n = A.num;
      if (/\b(quanto (eu |a gente |nos )?(tenho|temos|tem)|meu saldo|nosso saldo|saldo)\b/.test(t) && !/gast/.test(t)) return say("info", g(`Vocês têm ${R(n.B)}`, `Você tem ${R(n.B)}`), `Tirando o que ainda falta de contas, mercado e gasolina até o dia ${Number(n.next.slice(8))}, ${n.free > 0 ? `sobram perto de ${R(Math.floor(n.free / 1000) * 1000)}` : "não sobra nada livre"}.`);
      if (/\b(quanto (eu |a gente )?(posso|podemos|da pra|da para) gastar|quanto sobra|quanto ta livre|quanto esta livre|limite (de hoje|do dia|da semana))\b/.test(t)) { const w = Math.max(1, n.wait / 7); return n.free > 0 ? say("go", `Cerca de ${R(Math.floor(n.free / w / 500) * 500)} por semana`, `É o que fica livre até o dia ${Number(n.next.slice(8))}, depois de separar o essencial. Se sobrar, passa para a semana seguinte.`) : say("stop", "Por enquanto, só o essencial", `O dinheiro já está comprometido até o dia ${Number(n.next.slice(8))}.`); }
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
    if (bet && !ask) return base(topic("aposta"), "slow");
    if (medish && !(ask && k && !med) && (med || ACT.test(t) || x?.cat === "saude")) { if (A.level === "ask") return need(); if (!med && x && x.word !== "remedio" && /consulta|dentista|exame|terapia|psicologo|medico|oculos|plano|fisio/.test(x.word) && !/receit/.test(t)) return buy(x); return medicine(app, { cat: "saude", ess: true, total: price && !/mg/.test(text.slice(-4)) ? price : 0, parts, descr: "Remédio", doctor: /\b(receitou|receitad|medico (passou|pediu|mandou)|com receita)\b/.test(t) }, med); }
    if (k && (ask || !x || !ACT.test(t)) && !(x && price)) return base(k, "info");
    if (x) return buy(x);
    if (price && ACT.test(t)) return buy({ cat: "outros", price: 0, ess: false, word: text.replace(/.*\b(comprar|pagar|gastar|assinar)\b\s*/i, "").replace(/\b(de|por)?\s*r?\$?\s*[\d.,]+.*$/i, "").trim().slice(0, 30) || "Compra" });
    if (k) return base(k, "info");
    return say("chat", "Ainda não sei responder isso", "Me diga o que quer comprar e o preço, como “tênis de 250 reais”, ou pergunte sobre dívida, reserva, cartão, remédio ou os gastos do mês.", { chips: ["Quanto posso gastar?", "Tênis de 250 reais", "Como montar a reserva?"] });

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
    function need() { return say("ask", "Preciso saber quanto você tem", "Informe seu saldo ou o que recebeu no mês. Aí eu respondo com números de verdade.", { fix: true }); }
    function base(k: any, level: string) { return say(level, level === "slow" ? "Melhor evitar" : "", k[1], { src: k[2] }); }
    function topicSrc(w: string) { return topic(w)?.[2]; }
  }
  return { reply, money, thing };
}
