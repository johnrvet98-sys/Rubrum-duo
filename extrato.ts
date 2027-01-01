// Leitor de extratos. Roda no navegador: o arquivo do banco não sai do aparelho, só os lançamentos confirmados são salvos.
// Enviado como texto, igual ao client.ts, então não pode usar nada de fora.
export function extrato() {
  const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // ── Empresas: como aparecem no extrato, nome e tipo de gasto ──
  const BRANDS: [RegExp, string, string][] = ([
    ["ifood|\\bifd\\b|ifd\\*", "iFood", "delivery"], ["rappi", "Rappi", "delivery"], ["99 ?food", "99Food", "delivery"], ["keeta", "Keeta", "delivery"], ["ze delivery|zedelivery", "Zé Delivery", "delivery"], ["aiqfome", "aiqfome", "delivery"],
    ["spotify", "Spotify", "spotify"], ["crunchyroll|crunchy", "Crunchyroll", "crunchyroll"],
    ["netflix", "Netflix", "lazer"], ["disney", "Disney+", "lazer"], ["hbo|\\bmax\\.com|helpmax", "Max", "lazer"], ["globoplay|globo ?play", "Globoplay", "lazer"], ["prime ?video|amazon ?prime|amazonprime", "Amazon Prime", "lazer"], ["youtube|google ?\\*? ?yout", "YouTube", "lazer"], ["deezer", "Deezer", "lazer"], ["paramount", "Paramount+", "lazer"], ["steam", "Steam", "lazer"], ["playstation|\\bpsn\\b|sony interactive", "PlayStation", "lazer"], ["xbox", "Xbox", "lazer"], ["nintendo", "Nintendo", "lazer"], ["cinemark", "Cinemark", "lazer"], ["cinepolis", "Cinépolis", "lazer"], ["kinoplex|\\buci\\b|moviecom|cinema|cinesystem", "Cinema", "lazer"], ["ingresso|sympla|eventim|ticketmaster", "Ingressos", "lazer"], ["airbnb", "Airbnb", "lazer"], ["booking", "Booking", "lazer"], ["decolar", "Decolar", "lazer"], ["hotel|pousada", "", "lazer"],
    ["mercado ?livre|mercadolivre|\\bmeli\\b|melimais", "Mercado Livre", "compras"], ["shopee|shpp", "Shopee", "compras"], ["aliexpress|ali express", "AliExpress", "compras"], ["shein", "Shein", "compras"], ["temu", "Temu", "compras"], ["amazon|amzn", "Amazon", "compras"], ["magalu|magazine ?luiza", "Magalu", "compras"], ["americanas", "Americanas", "compras"], ["casas ?bahia", "Casas Bahia", "compras"], ["kabum", "KaBuM!", "compras"], ["netshoes", "Netshoes", "compras"], ["tiktok ?shop", "TikTok Shop", "compras"], ["renner", "Renner", "compras"], ["riachuelo", "Riachuelo", "compras"], ["\\bc ?& ?a\\b|\\bcea\\b", "C&A", "compras"], ["centauro", "Centauro", "compras"], ["havan", "Havan", "compras"], ["leroy", "Leroy Merlin", "casa"], ["enjoei", "Enjoei", "compras"], ["boticario|natura cosm|natura ?\\*|\\bavon\\b|sephora", "", "beleza"],
    ["carrefour", "Carrefour", "mercado"], ["assai", "Assaí", "mercado"], ["atacadao", "Atacadão", "mercado"], ["pao de acucar", "Pão de Açúcar", "mercado"], ["sams ?club|sam's", "Sam's Club", "mercado"], ["supermercados? bh|super ?bh\\b", "Supermercados BH", "mercado"], ["\\bepa\\b", "EPA", "mercado"], ["verdemar", "Verdemar", "mercado"], ["villefort", "Villefort", "mercado"], ["mart ?minas", "Mart Minas", "mercado"], ["dia brasil|\\bdia %", "Dia", "mercado"], ["supermerc|super ?merc|hiperm|mercadinho|mercearia|sacolao|hortifrut|\\bhorti|acougue|atacad|emporio|\\bfeira\\b|\\bcasa de carnes", "", "mercado"],
    ["shell ?box", "Shell Box", "gasolina"], ["ipiranga|abastece ?ai", "Ipiranga", "gasolina"], ["petrobras|premmia", "Petrobras", "gasolina"], ["\\bposto|auto ?posto|combust|gasolina", "", "gasolina"],
    ["petz", "Petz", "pet"], ["cobasi", "Cobasi", "pet"], ["petlove", "Petlove", "pet"], ["\\bpet\\b|pet ?shop|veterin|agropet|agropec|racoes|racao", "", "pet"],
    ["padaria|panificadora|panificacao|confeitaria|\\bpao\\b|paes\\b", "", "padaria"],
    ["mc ?donald|arcos dourados|\\bmequi", "McDonald's", "restaurante"], ["burger ?king|\\bbk\\b", "Burger King", "restaurante"], ["subway", "Subway", "restaurante"], ["habib", "Habib's", "restaurante"], ["starbucks", "Starbucks", "restaurante"], ["outback", "Outback", "restaurante"], ["cacau show", "Cacau Show", "restaurante"], ["giraffas", "Giraffas", "restaurante"], ["restaurante|lanchonete|lanches|pizza|burger|hamburg|churrasc|\\bbar\\b|boteco|sorvet|acai|cafeteria|\\bcafe\\b|espetinho|sushi|temaki|pastel|cervejaria|gastro|food|cantina", "", "restaurante"],
    ["drogasil|droga ?raia|raia ?drogasil|\\brd saude", "Droga Raia / Drogasil", "saude"], ["drog\\w* araujo|araujo s\\.?\\/?a|farma\\w* araujo", "Drogaria Araujo", "saude"], ["pague ?menos", "Pague Menos", "saude"], ["drog\\w* pacheco", "Drogarias Pacheco", "saude"], ["drogaria|farmacia|droga\\b|drogas\\b|farma\\b", "", "saude"], ["unimed", "Unimed", "saude"], ["hapvida", "Hapvida", "saude"], ["smart ?fit", "Smart Fit", "saude"], ["gympass|wellhub", "Wellhub", "saude"], ["laborator|clinica|hospital|odonto|dentista|medic[oa]|fisio|psico|otica|academia", "", "saude"],
    ["cemig", "Cemig", "casa"], ["copasa", "Copasa", "casa"], ["enel\\b", "Enel", "casa"], ["\\bcpfl", "CPFL", "casa"], ["sabesp", "Sabesp", "casa"], ["\\blight\\b", "Light", "casa"], ["equatorial", "Equatorial", "casa"], ["neoenergia|coelba|celpe", "Neoenergia", "casa"], ["\\bvivo\\b|telefonica", "Vivo", "casa"], ["\\bclaro\\b|\\bnet servicos", "Claro", "casa"], ["\\btim\\b", "TIM", "casa"], ["\\boi fibra|nio fibra", "Oi Fibra", "casa"], ["aluguel|imobiliaria|condominio|quinto ?andar|saneamento|energia|internet|telecom|fibra|\\bgas\\b|ultragaz|liquigas|supergasbras|iptu|prefeitura|material de construcao|materiais de constr", "", "casa"],
    ["barbearia|barber|barbeiro|cabele|salao|\\bhair|estetica|manicure|esmalteria", "", "beleza"],
    ["\\buber\\b|uber ?\\*|ubertrip|uberbv|uber do brasil", "Uber", "outros"], ["\\b99 ?(app|pop|tecnologia|taxi|\\*)|99app|\\*99\\b", "99", "outros"], ["\\bcabify|buser|clickbus|sem ?parar|veloe|conectcar|estaciona|pedagio|zona azul", "", "outros"],
    ["apple\\.com|apple ?com|itunes", "Apple", "outros"], ["google", "Google", "outros"], ["microsoft", "Microsoft", "outros"], ["openai|chatgpt", "ChatGPT", "outros"], ["anthropic|claude", "Claude", "outros"], ["canva", "Canva", "outros"],
  ] as [string, string, string][]).map(([r, n, c]) => [new RegExp(r), n, c]);

  // Movimentos que não são gasto: contar junto faria o mesmo dinheiro aparecer duas vezes
  const SKIP: [RegExp, string, string][] = [
    [/pagamento (da |de )?fatura|pgto (de )?fatura|pag(to)? (fatura|cartao)|fatura (do )?cartao|pagamento (recebido|on ?line|efetuado)|pagamento em \d|pagto\.? ?(debito|deb) ?auto.*cartao|cartao de credito.*pagamento|pagamento cartao/, "Pagamento de fatura", "fatura"],
    [/\brdb\b|\bcdb\b|\blci\b|\blca\b|aplicac|resgate|cofrinho|caixinha|dinheiro (guardado|resgatado|reservado|retirado)|poupanca|tesouro direto|investiment|guardad[oa] em|invest facil|\bbb rende|porquinho|corretora/, "Guardado ou investido", "guardado"],
  ];
  const FEES = /tarifa|\btar\b|anuidade|\biof\b|juros|encargo|multa|mora\b|cesta de serv|pacote de serv|cheque especial|manutencao de conta/;
  const PERSON = /\bpix\b|transfer|\bted\b|\bdoc\b|\btef\b/;
  const SALARY = /salario|folha de pag|provento|remuneracao|ferias|13o|decimo terceiro|\binss\b|beneficio/;
  const KEEP: any = { ifood: "iFood", pix: "Pix", mei: "MEI", ltda: "" };
  const title = (s: string) => s.toLowerCase().split(" ").map((w) => KEEP[w] ?? (/^(de|da|do|das|dos|e)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).filter(Boolean).join(" ").replace(/^./, (c) => (c === "i" ? c : c.toUpperCase()));

  // Tira o que não é nome: meio de pagamento, parcelas, documentos, agência e conta
  function clean(raw: string) {
    let s = " " + raw.replace(/[•\dxX*]{3}\.[•\dxX*]{3}\.[•\dxX*]{3}-[•\dxX*]{2}/g, " ").replace(/\brshop\s*-\s*/gi, " ").replace(/\s*-?\s*\d{2}\/\d{2}\s*$/, " ").replace(/^.*?(pix|transfer[eê]ncia|compra|pagamento)[^-]*?\s-\s(?=\S)/i, (m) => m.replace(/\s-\s$/, " ")).replace(/[•·*]{2,}[\s\d]*/g, " ").replace(/["“”]/g, " ") + " ";
    s = s.replace(/[•\dxX*]{3}\.[•\dxX*]{3}\.[•\dxX*]{3}-[•\dxX*]{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/g, " ").replace(/ag[eê]ncia:?\s*\d+.*$/i, " ").replace(/\b(conta|ag|cp|cpf|cnpj|doc|nsu|aut)\b\s*[:.]?\s*[\d.\/-]+/gi, " ");
    s = s.replace(/\(?\bparc(ela)?\.?\s*\d{1,2}\s*(\/|de)\s*\d{1,2}\)?/gi, " ").replace(/\b\d{1,2}\s*\/\s*\d{1,2}\b(\s*\d{2}:\d{2})?/g, " ").replace(/\b\d{2}:\d{2}(:\d{2})?\b/g, " ");
    s = s.replace(/\b(compra|pagamento|pagto|pgto|pag|transa[cç][aã]o|d[eé]bito|lan[cç]amento)?\s*\b(com|no|de|em|via|por)?\s*\b(cart[aã]o( de)? (d[eé]bito|cr[eé]dito)|d[eé]bito autom[aá]tico|deb ?aut(om)?|nupay|visa electron|mastercard|maestro|elo|visa|contactless|aproxima[cç][aã]o)\b( nacional| internacional)?/gi, " ");
    s = s.replace(/\b(compra|estorno)( no| na| de| do)?( d[eé]bito| cr[eé]dito| cart[aã]o)?( aprovad[ao]| realizad[ao])?\b/gi, " ").replace(/\b(transfer[eê]ncia|transf|pix|ted|doc|tef)\b( (enviad[oa]|recebid[oa]|realizad[oa]|efetuad[oa]|pelo|por|via|para|de|qr ?code|qrs|cod|pix|transf|din|des|est|rem))*/gi, " ");
    s = s.replace(/\b(pagamento|pagto|pgto)( (efetuado|de|do|boleto|titulo|t[ií]tulo|conta|cobran[cç]a))*/gi, " ").replace(/\b(pag|mp|pg|ec|ame|sumup|ton|stone|pagseguro|mercadopago|mercpago|dl|ifd|hna|zp|paygo|htm|asa|picpay|cielo|rede|getnet)\s?\*/gi, " ");
    s = s.replace(/\b(bra?|brasil)\s*$/i, " ").replace(/\b\d{4,}\b/g, " ").replace(/[*_|:;]+/g, " ").replace(/^[\s\-–—]+/, "").replace(/\s[-–—]\s.*?(pagamentos|banco|instituicao|instituição|\bip\b|s\.?a\.?\b).*$/i, " ").replace(/^[\s\-–—.,\/()]+|[\s\-–—.,\/(]+$/g, "").replace(/\s+/g, " ").trim();
    return s;
  }
  function recognise(raw: string, kind: string) {
    const p = plain(raw).replace(/\s+/g, " "), base = clean(raw), nice = title(base).slice(0, 50);
    for (const [r, name, cat] of SKIP) if (r.test(p)) return { name, cat, known: true };
    if (kind === "in") return SALARY.test(p) ? { name: "Salário", cat: "renda", known: true } : { name: nice || "Recebido", cat: "renda", known: !!nice };
    for (const [r, name, cat] of BRANDS) if (r.test(p)) return { name: name || nice || "Compra", cat, known: true };
    if (FEES.test(p)) return { name: /\biof\b/.test(p) ? "IOF" : /juros|encargo|mora|multa|cheque/.test(p) ? "Juros e multas" : "Tarifa do banco", cat: "taxas", known: true };
    if (/pag\w* tit|boleto|cobranca/.test(p) && !nice.replace(/(Int|Tit|Titulo|Banco|Boleto|de|Cobranca|Sispag)\b/gi, "").trim()) return { name: "Boleto", cat: "outros", known: false };
    if (/\bsaque\b/.test(p)) return { name: "Saque", cat: "pix", known: true };
    if (PERSON.test(p)) return { name: nice || "Pix enviado", cat: "pix", known: true };
    return { name: nice || "Compra", cat: "outros", known: false };
  }

  // ── Datas e valores ──
  const MON: any = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12, feb: 2, apr: 4, may: 5, aug: 8, sep: 9, oct: 10, dec: 12 };
  const mk = (y: number, m: number, d: number) => { const t = new Date(y, m - 1, d, 12); return m >= 1 && m <= 12 && t.getMonth() === m - 1 && t.getDate() === d ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : ""; };
  const todayIso = () => { const d = new Date(); return mk(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const year = (s: string) => (s.length === 2 ? 2000 + Number(s) : Number(s));
  const cents = (s: string) => {
    s = s.replace(/[^\d,.\-]/g, ""); const c = s.lastIndexOf(","), d = s.lastIndexOf(".");
    // Vírgula ou ponto decimal: vale o último separador, se tiver até dois dígitos depois
    const at = Math.max(c, d), dec = at >= 0 && s.length - at - 1 <= 2;
    const n = Number((dec ? s.slice(0, at) : s).replace(/[^\d]/g, "") + "." + (dec ? s.slice(at + 1).padEnd(2, "0") : "00"));
    return Math.round(n * 100) * (/^\D*-/.test(s) ? -1 : 1);
  };

  type Row = { date: string; raw: string; kind: string; amount: number };

  // ── OFX ──
  function ofx(t: string): Row[] {
    const get = (b: string, k: string) => (b.match(new RegExp(`<${k}>([^<\\r\\n]*)`, "i"))?.[1] || "").trim();
    return t.split(/<STMTTRN>/i).slice(1).map((b) => {
      const d = get(b, "DTPOSTED"), v = cents(get(b, "TRNAMT").replace(/^\+/, "")), name = get(b, "NAME"), memo = get(b, "MEMO");
      return { date: mk(+d.slice(0, 4), +d.slice(4, 6), +d.slice(6, 8)), raw: (memo.includes(name) ? memo : `${name} ${memo}`).replace(/&amp;/g, "&").trim(), kind: v < 0 ? "out" : "in", amount: Math.abs(v) };
    });
  }

  // ── CSV ──
  function splitCsv(line: string, sep: string) {
    const out: string[] = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++) { const c = line[i]; if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (c === sep && !q) { out.push(cur); cur = ""; } else cur += c; }
    return [...out, cur].map((x) => x.trim());
  }
  function csv(t: string): Row[] {
    const lines = t.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
    const sep = [";", "\t", ","].sort((a, b) => lines.slice(0, 20).reduce((n, l) => n + l.split(b).length - l.split(a).length, 0))[0];
    const rows = lines.map((l) => splitCsv(l, sep)), find = (h: string[], r: RegExp) => h.findIndex((x) => r.test(plain(x)));
    const at = rows.findIndex((r) => find(r, /^(data|date|dt)\b|^data/) >= 0 && find(r, /valor|amount|value|credito|debito|entrada|saida/) >= 0);
    if (at < 0) return [];
    const h = rows[at], iD = find(h, /^(data|date|dt)\b|^data/), iIn = find(h, /^(credito|entrada)/), iOut = find(h, /^(debito|saida)/), iV = find(h, /^(valor|amount|value)/), iT = find(h, /^(tipo|natureza|d\/c)/);
    const iTx = h.map((x, i) => (/descri|historico|title|titulo|lancamento|estabelecimento|memo|detalhe|favorecido|nome|transac/.test(plain(x)) && i !== iD && !/data/.test(plain(x)) ? i : -1)).filter((i) => i >= 0);
    const list = rows.slice(at + 1).map((r) => {
      const m = (r[iD] || "").match(/(\d{4})-(\d{2})-(\d{2})|(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (!m) return null;
      const date = m[1] ? mk(+m[1], +m[2], +m[3]) : mk(year(m[6]), +m[5], +m[4]);
      let v = iV >= 0 && r[iV] ? cents(r[iV]) : 0; if (!v && iIn >= 0 && r[iIn]) v = Math.abs(cents(r[iIn])); if (!v && iOut >= 0 && r[iOut]) v = -Math.abs(cents(r[iOut]));
      if (v > 0 && iT >= 0 && /^(d|debito|saida)\b/.test(plain(r[iT] || ""))) v = -v;
      return { date, raw: iTx.map((i) => r[i]).filter(Boolean).join(" "), v };
    }).filter(Boolean) as any[];
    // Fatura de cartão: compras vêm positivas e pagamentos negativos
    const pos = list.filter((x) => x.v > 0).length, card = find(h, /^title$|categoria|parcela|final do cartao|portador/) >= 0 && pos > list.length / 2;
    return list.map(({ date, raw, v }) => ({ date, raw, kind: (card ? v > 0 : v < 0) ? "out" : "in", amount: Math.abs(v) }));
  }

  // ── PDF: junta os pedaços de texto em linhas e lê data, descrição e valor ──
  const DNUM = /^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}|\d{2}))?(?=\s|$)/, DTXT = /^(\d{1,2})\s*(?:de\s+|\/|-)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\s*(?:de\s+|\/|-)?(\d{4}))?(?=\s|$|,)/i;
  const VAL = /([+\-−–])?\s*(?:R\$\s*)?([+\-−–])?\s*((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})(?!\d|%)\s*(\(?[+\-−–]\)?(?=\s|$)|[DC]\b)?/g;
  const NOISE = /^(saldo|total|sub ?total|limite|resumo|valor (total|minimo)|pagamento minimo|vencimento|proximas? faturas?|disponivel|periodo|extrato|emiss|cotacao|credito (total|disponivel)|compras (nacionais|parceladas)|lancamentos? (futuros|nacionais|atuais)|fatura (anterior|atual)|rendimento (liquido|bruto)|encargos? (do periodo|maximos)|taxa|cet\b)|saldo (do dia|anterior|final|inicial|em conta|total|disponivel|bloqueado)|^s ?a ?l ?d ?o\b/;
  function pdfLines(lines: string[]): Row[] {
    const text = plain(lines.join("\n")), now = todayIso(), full = [...text.matchAll(/\b(\d{2})\/(\d{2})\/(20\d{2})\b/g)].map((m) => mk(+m[3], +m[2], +m[1])).filter((d) => d && d <= mk(+now.slice(0, 4) + 1, 12, 31)).sort();
    const years = [...text.matchAll(/\b(20[1-4]\d)\b/g)].map((m) => m[1]).sort(), bill = /fatura/.test(text) && /vencimento/.test(text) && !/saldo (do dia|anterior|inicial|em conta)/.test(text);
    // "Período: 01/01/2026 a 31/12/2026" diz o ano das linhas que vêm só com dia e mês
    const D = "(\\d{1,2})(?:\\/| de | )(\\d{2}|[a-z]{3,9})\\.?(?:\\/| de | )(20\\d{2})", dt = (d: string, m: string, y: string) => mk(+y, MON[m.slice(0, 3)] || +m, +d);
    const ends = bill ? [] : [...text.matchAll(new RegExp(`${D}\\s*(?:a|ate|e|-|–)\\s*(?:o dia )?${D}`, "g"))].map((m) => [dt(m[1], m[2], m[3]), dt(m[4], m[5], m[6])]).filter(([a, z]) => a && z && a <= z).map((x) => x[1]).sort(), per = ends[ends.length - 1];
    // Sem ano na linha: usa o mais recente que não passe do fim do documento
    const end = per || (full.length ? full[Math.floor((full.length - 1) * 0.9)] : years.length ? mk(+years[years.length - 1], 12, 31) : now), anchor = end > now ? now : end;
    const fill = (m: number, d: number) => { const y = +anchor.slice(0, 4), a = mk(y, m, d); if (!a) return mk(y - 1, m, d); return +new Date(a) - +new Date(anchor) > (per && per <= now ? 0 : 12) * 864e5 ? mk(y - 1, m, d) : a; };
    const out: Row[] = []; let cur = "", sect = "", more = 0;
    for (let line of lines) {
      line = line.replace(/\s+/g, " ").trim(); if (!line) continue;
      // Fatura em duas colunas: um valor seguido de outra data começa outro lançamento
      for (let part of bill ? line.split(/(?<=,\d{2}\s?[-−]?)\s+(?=\d{2}\/\d{2}\s+\D)/) : [line]) {
        part = part.trim(); let m = part.match(DTXT), dated = false;
        if (m) { const mo = MON[plain(m[2]).slice(0, 3)]; const d = m[3] ? mk(+m[3], mo, +m[1]) : fill(mo, +m[1]); if (d) { cur = d; dated = true; part = part.slice(m[0].length).trim(); } }
        else if ((m = part.match(DNUM))) { const d = m[3] ? mk(year(m[3]), +m[2], +m[1]) : fill(+m[2], +m[1]); if (d) { cur = d; dated = true; part = part.slice(m[0].length).trim().replace(DNUM, "").trim(); } }
        const p = plain(part);
        if (/total de entradas|^entradas\b/.test(p)) { sect = "in"; more = 0; continue; }
        if (/total de saidas|^saidas\b/.test(p)) { sect = "out"; more = 0; continue; }
        if (dated) sect = /nu pagamentos|nubank/.test(text) && !bill ? sect : "";
        const vals = [...part.matchAll(VAL)];
        if (!vals.length) { if (more > 0 && !dated && out.length && /[a-z]{3}/.test(p) && part.length < 110 && !NOISE.test(p) && !/pagina|ouvidoria|\bsac\b|central de|atendimento|www\.|cnpj:/.test(p)) { out[out.length - 1].raw += " " + part; more--; } else more = 0; continue; }
        const v = vals[0], desc = part.slice(0, v.index).replace(/[\s\-–−|]+$/, "").trim() || part.slice((v.index || 0) + v[0].length).replace(VAL, "").trim(), q = plain(desc);
        more = 0;
        if (!cur || NOISE.test(q) || (q.match(/[a-z]/g) || []).length < 2 || cur > now) continue;
        const amount = Math.abs(cents(v[3])); if (!amount) continue;
        const sg = (v[1] || "") + (v[2] || "") + (v[4] || ""), neg = /[-−–D]/.test(sg), pos = /[+C]/.test(sg);
        const kind = bill ? (neg ? "in" : "out") : neg ? "out" : pos ? "in" : sect || (/recebid|credito em|salario|deposito|estorno|resgate|rendimento|reembolso|devolucao/.test(q) ? "in" : "out");
        out.push({ date: cur, raw: desc, kind, amount }); more = 2;
      }
    }
    return out;
  }
  async function pdf(data: ArrayBuffer, password?: string, step?: (x: string) => void): Promise<Row[]> {
    const lib: any = await import("/pdf/pdf.min.mjs" as any); lib.GlobalWorkerOptions.workerSrc = "/pdf/pdf.worker.min.mjs";
    let doc: any;
    try { doc = await lib.getDocument({ data: data.slice(0), password, isEvalSupported: false }).promise; }
    catch (e: any) { if (e?.name === "PasswordException") throw Object.assign(new Error(password ? "Essa senha não abriu o PDF. Confira e tente de novo." : "Esse PDF tem senha."), { locked: true }); throw new Error("Não consegui abrir esse PDF. Baixe de novo no app do banco ou use o arquivo OFX."); }
    const lines: string[] = []; let chars = 0;
    if (doc.numPages > 1000) throw new Error("Esse PDF tem páginas demais. Envie em partes menores.");
    for (let n = 1; n <= doc.numPages; n++) {
      if (n % 10 === 0) step?.(`página ${n} de ${doc.numPages}`);
      const items = (await (await doc.getPage(n)).getTextContent()).items.filter((i: any) => i.str?.trim()).map((i: any) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || 8 }));
      items.sort((a: any, b: any) => b.y - a.y || a.x - b.x); let row: any[] = [];
      const flush = () => { if (!row.length) return; row.sort((a, b) => a.x - b.x); let t = "", e = 0; for (const i of row) { t += (t && i.x - e > i.h * 0.18 ? " " : "") + i.s; e = i.x + i.w; } lines.push(t); chars += t.length; row = []; };
      for (const i of items) { if (row.length && Math.abs(row[0].y - i.y) > Math.max(2, i.h * 0.35)) flush(); row.push(i); } flush();
    }
    if (chars < 40) throw new Error("Esse PDF é uma imagem, e o app só lê texto. Baixe o extrato original no app do banco.");
    return pdfLines(lines);
  }

  const decode = (b: ArrayBuffer) => { try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); } };
  async function read(data: ArrayBuffer, name: string, password?: string, step?: (x: string) => void) {
    const head = new TextDecoder("latin1").decode(data.slice(0, 1024)); let rows: Row[];
    if (head.includes("%PDF-")) rows = await pdf(data, password, step);
    else if (/^PK|^\xD0\xCF/.test(head) || /\.xlsx?$/i.test(name)) throw new Error("Planilha do Excel ainda não. Baixe o extrato em PDF, OFX ou CSV.");
    else { const t = decode(data); rows = /<OFX>|<STMTTRN>/i.test(t) ? ofx(t) : csv(t); }
    const now = todayIso();
    rows = rows.filter((r) => r.date && r.date >= "2000-01-01" && r.date <= now && r.amount > 0 && r.amount <= 1e10 && !NOISE.test(plain(r.raw)));
    if (!rows.length) throw new Error("Não achei lançamentos nesse arquivo. Tente o OFX ou o CSV do mesmo extrato.");
    // Chave para reconhecer o mesmo lançamento se o período for enviado de novo
    const seen: any = {};
    return rows.map((r) => { const g = recognise(r.raw, r.kind), b = `${r.date}|${r.kind}|${r.amount}|${plain(g.name).slice(0, 24)}`; seen[b] = (seen[b] || 0) + 1; return { ...r, ...g, key: `${b}|${seen[b]}` }; }).sort((a, b) => (a.date < b.date ? 1 : -1));
  }
  const api = { read, recognise, pdfLines, csv, ofx, clean };
  (globalThis as any).Extrato = api; return api;
}
