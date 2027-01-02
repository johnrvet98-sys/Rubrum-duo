# O que o agente sabe, e de onde veio

Pesquisado em 1º de janeiro de 2027. O agente (`agente.ts`) faz contas; não é um modelo de linguagem.

## Quanto as famílias gastam (parte da despesa total, por renda mensal da família)

| Tipo no app | Até R$ 3.036 | Média (R$ 7.977) | Acima de R$ 37.950 | Como foi obtido |
| --- | --- | --- | --- | --- |
| Mercado | 15,1% | 8,6% | 3,7% | Alimentação em casa, sem panificados |
| iFood e comer fora | 4,2% | 4,5% | 4,1% | Alimentação fora de casa (média: R$ 357,63) |
| Padaria | 1,6% | 0,9% | 0,4% | Panificados são 9,6% da comida em casa; mesma parte usada nas três faixas |
| Casa e contas | 36,2% | 24,9% | 19,1% | Habitação. Inclui aluguel estimado de quem tem casa própria |
| Saúde | 8% | 9,6% | 9,6% | Remédios, sozinhos: 3,6%, 2,7% e 1,6% |
| Gasolina | 5% | 5% | 5% | Peso da gasolina no IPCA de 2027 (4,97%). Não varia por renda |
| Lazer e assinaturas | 2% | 2% | 2% | Recreação e cultura (R$ 157,14) |
| Cabelo e Barba | 1,2% | 1,2% | 1,2% | Serviços pessoais (R$ 98,32) |
| Compras on-line | 5% | 4,4% | 3,5% | Estimativa: vestuário, móveis e eletrodomésticos. É o número menos firme |
| Pet | 5% | 5% | 5% | Serasa: 48% dos tutores gastam cerca de 5% da renda |

Fonte principal: IBGE, Pesquisa de Orçamentos Familiares 2024-2025 (divulgada em 27/11/2026). Entre as faixas, o app calcula o valor intermediário. Aplicar a parte da despesa sobre a renda é uma aproximação.

Outras referências: usuário de delivery gasta em média R$ 220 por mês, R$ 45 por pedido (Klavi, 2025). Cachorro custa R$ 431,40 e gato R$ 258,40 por mês (Instituto Pet Brasil, 2024).

## O que os estudos mudaram no agente

- **Aviso depois de um dia caro.** Quem recebeu aviso ao gastar o dobro do seu costume gastou 5,4% menos no dia seguinte (Lee, NYU, 55 mil pessoas).
- **Valores redondos e lembrete da sobra.** Saber o valor exato que resta pode aumentar o gasto no fim do mês (Ghosh e Huang). Por isso "cerca de" e "o que sobrar passa para o mês que vem".
- **Meta 20% menor.** Orçamentos otimistas reduzem gastos mesmo sem serem cumpridos (Lukas e Howard, Journal of Consumer Research, 2023).
- **Guardar no dia do pagamento.** Mais da metade das pessoas gasta 25% a mais nesse dia (Columbia).
- **Folga de 10%.** As pessoas esquecem despesas fora do comum ao prever o mês (St Andrews).
- **Assinaturas.** A inércia quase dobra a receita das empresas (Einav, Klopack e Mahoney, American Economic Review, 2025).
- **Lista de compras.** O impulso cresce no fim da compra, mais em quem está sem lista (Marketing Letters, 2013).
- **Saúde nunca recebe conselho de corte**, só genérico e Farmácia Popular.

## Regras do semáforo

1. Separa o que falta de casa, mercado, gasolina, pet, saúde e assinaturas até o próximo pagamento, com base nos últimos 3 meses (app e extratos).
2. Livre = saldo menos essa reserva, menos 10%.
3. **Freio**: saldo negativo ou nada livre. **Maneirar**: lanches acima da meta, ritmo maior que a renda ou livre abaixo de 6% da renda. **Tranquilo**: o resto.
4. O lanche sugerido é o menor entre: o que resta da meta do mês, um quarto do livre e 1,5 vez o pedido de costume.

---

# R.U.B (1º de janeiro de 2027)

Foram 32 buscas por assunto, com cerca de 350 resultados de sites, estudos e órgãos oficiais. A maior parte foi lida pelos trechos mostrados na busca; poucas páginas foram lidas inteiras. Cada resposta em `rub-base.ts` leva a fonte usada.

- **Decisão de compra** (`rub.ts`): compara o preço com o que está livre até o próximo pagamento, com a meta do tipo de gasto e com a renda. Essencial nunca recebe "evite" só por passar da meta: recebe um plano de compensação. Preços de partida (empada R$ 10, pizza R$ 55) são estimativas do app, trocadas pelo que a pessoa já pagou.
- **Remédios** (`remedios.ts`, `remedios.json`): 24.530 apresentações da lista CMED/Anvisa e 268 veterinárias do MAPA, tiradas do projeto Nativa Agenda (importadas em julho de 2026). O preço é o teto ao consumidor com ICMS de 18%; a farmácia costuma cobrar menos. A lista tem reajuste anual e precisa ser atualizada.
- **Limite de segurança**: a R.U.B não diz que alguém não precisa de um remédio nem indica dose. Ela separa o que exige receita do que costuma poder esperar (vitaminas, suplementos). Frases de risco à vida respondem com CVV 188 e SAMU 192, antes de qualquer conta.
- **Farmácia Popular**: lista de gratuitos conferida em matérias de 2026; 41 itens.
- **Conversa livre**: opcional. Liga com a variável `ANTHROPIC_API_KEY` no serviço da Railway. Sem ela, tudo funciona pelas contas e pela base.

## Diário da vistoria

(As vistorias automáticas anotam aqui data, o que mudou e a fonte.)

- **01/01/2027, 19h45.** A R.U.B aprendeu a responder sobre bicho doente (antes, "meu cachorro está com febre" recebia conselho de remédio de gente), pneu furado e coisa quebrada, briga do casal por dinheiro e conta esquecida ou atrasada (multa de até 2%: Código do Consumidor, via [InfoMoney](https://www.infomoney.com.br/?p=169137)). Entrada nova na base: IPVA 2027 em Minas, com datas, descontos e multa ([Agência Minas](https://www.agenciaminas.mg.gov.br/noticia/ipva-2027-governo-de-minas-divulga-valores-e-datas-de-vencimento-do-imposto)).
- **01/01/2027, 20h45.** Correção: sem saldo informado, responder só com um valor (“180”) travava a R.U.B; agora ela pede o saldo. Ela aprendeu a reconhecer ligação ou mensagem falsa do banco (antes, “recebi uma ligação do banco” oferecia lançar entrada), a refazer a conta em “e se for 30?”, a responder a “mas eu quero muito” e a “não tem nada na geladeira” ou “cozinhar ou pedir?”. Entrada nova na base: golpe da falsa central ([Febraban, via Agência Brasil](https://agenciabrasil.ebc.com.br/economia/noticia/2026-03/febraban-alerta-sobre-golpe-do-falso-gerente); conferido também no [Jornal do Brasil](https://www.jb.com.br/editorias/2026/12/11/golpe-falsa-central-banco-senha-codigo-conta-segura.html)).

- **01/01/2027, 21h40.** Correção: com saldo e sem renda informada, até um gasto pequeno recebia “leva quase tudo o que está livre”. A R.U.B aprendeu a dividir as contas quando um ganha mais (“ganho 3000 e ele 2000” vira 60% e 40%), a responder a quem pede dinheiro emprestado e a “tem certeza?”. Entradas novas na base: devolução de compra pela internet em 7 dias ([Idec](https://idec.org.br/consultas/dicas-e-direitos/direito-de-arrependimento)) e falsa taxa dos Correios ([ESET, dezembro de 2026](https://www.eset.com/blog/pt/casa/seguranca-digital/golpe-taxa-liberacao-sites-falsos-cobram-pix-encomenda/)).

- **01/01/2027, 22h45.** Correção: “meu salário não caiu” recebia “Que bom! Quer lançar?”. Agora a R.U.B entende salário atrasado e manda contar só com o que já caiu. Ela também aprendeu que reclamar do preço do mercado ou da gasolina não é pedido de compra, a ajudar em “como paro de gastar com ifood” e a responder “então quanto posso?”. Entradas novas na base: perda do emprego e seguro-desemprego (prazo: [Governo de Minas](https://social.mg.gov.br/trabalho-e-emprego/mercado-de-trabalho/sine/seguro-desemprego?tmpl=component&print=1); valores de 2026: [Ministério do Trabalho, via Agência Gov](https://agenciagov.ebc.com.br/noticias/202601/mte-reajusta-valores-do-beneficio-seguro-desemprego); pedido gratuito: [gov.br](https://www.gov.br/pt-br/servicos/solicitar-o-seguro-desemprego)) e cartão clonado ([Serasa, abril de 2026](https://www.serasa.com.br/premium/blog/como-contestar-uma-compra-no-cartao-de-credito/)). Os valores do seguro-desemprego mudam em janeiro: atualizar quando sair a tabela de 2027.

- **01/01/2027, 23h45.** Correção: sem renda informada, qualquer compra parcelada recebia “levaria 100% da renda todo mês”; agora a R.U.B diz que falta saber a renda. Ela aprendeu a refazer a conta em “e se eu parcelar em 3x?”, a responder quando o outro não paga a parte dele (antes, falava de chuveiro), a “acabou o gás” (e a cheiro de gás, com o 193) e a barulho ou fumaça no carro. Entrada nova na base: Gás do Povo ([Governo Federal, outubro de 2026](https://www.gov.br/mulheres/pt-br/central-de-conteudos/noticias/2026/outubro-defeso-eleitoral/gas-do-povo-saiba-como-consultar-e-usar-o-vale-recarga-de-gas-de-cozinha)). Preço do botijão na Grande BH: [Mercado Mineiro, via Metrópoles](https://www.metropoles.com/minas-gerais/preco-do-gas-de-cozinha-cai-na-grande-bh-mas-acumula-alta-em-2026).

- **02/01/2027, 00h45.** Correção: a base mandava pedir o MED quando a pessoa erra a chave do Pix, mas o Banco Central diz que ele não vale para engano de quem paga ([guia do MED](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Guia_MED.pdf); passos: [Serasa, abril de 2026](https://www.serasa.com.br/blog/fiz-um-pix-errado-e-agora-entenda-o-que-fazer/)). E “recebi um pix por engano” oferecia lançar como renda; agora a R.U.B manda não gastar e devolver só pelo botão “devolver” ([Agência Brasil](https://agenciabrasil.ebc.com.br/economia/noticia/2024-07/entenda-o-golpe-do-pix-errado-e-saiba-como-nao-ser-enganado)). Ela também aprendeu a responder quando o outro gasta demais ou compra sem avisar, a fatura alta ou que não dá para pagar, e a “podrão” e “coca”. Entrada nova na base: multa de trânsito com até 40% de desconto ([gov.br](https://www.gov.br/pt-br/servicos/obter-desconto-sobre-o-valor-de-multas-de-transito)).

- **02/01/2027, 01h45.** Correção: “recebi um sms de multa com link pra pagar” recebia “Que bom! Quer lançar?”; agora a R.U.B manda não clicar e conferir no app oficial. Ela também aprendeu “e se ele pagar metade?”, “e amanhã, posso?”, “e se eu esperar até semana que vem?” e “meu nome tá sujo por causa de 300 reais”. Entradas novas na base: celular roubado (antes, “me roubaram o celular” perguntava o preço; [Band, fevereiro de 2026](https://www.band.com.br/noticias/saiba-como-emitir-alerta-do-aplicativo-celular-seguro-em-caso-de-roubo-202602140726) e [Santander, abril de 2026](https://www.santander.com.br/blog/como-bloquear-celular-roubado)) e luz cortada (antes, falava de chuveiro; Resolução 1.000 da Aneel, via [Correio Braziliense, outubro de 2026](https://www.correiobraziliense.com.br/cbradar/corte-energia-sexta-feira-regra-aneel/); prazo de 24 horas também no [Idec](https://idec.org.br/em-acao/em-foco/novas-regras-de-energia-eletrica-ampliam-direitos-do-consumidor)). O texto da Aneel não abriu nesta vistoria: conferir direto na fonte quando der.

- **02/01/2027, 02h40.** A R.U.B aprendeu “e no crédito?” (só adia: refaz a conta e lembra da fatura) e deixou de tratar reclamação de pedido como vontade de pedir (“meu pedido do ifood não chegou” recebia “Hoje é melhor evitar”). Entradas novas na base: conta de água alta e vazamento ([Governo de Minas](https://www.mg.gov.br/node/18640), página de março de 2025; testes: [SAAE Campo do Meio](https://saaecampodomeio.mg.gov.br/dicas-para-detectar-vazamentos/)), pedido de comida com problema ([Idec, maio de 2026](https://idec.org.br/dicas-e-direitos/cancelar-pedido-ifood)) e batida de carro ([Governo de Minas](https://www.mg.gov.br/servico/solicitar-registro-de-ocorrencia-de-acidente-de-transito-sem-vitima), página de janeiro de 2025).

- **02/01/2027, 03h45.** A R.U.B deixou de oferecer lançamento quando a frase é um problema: “paguei um boleto falso”, “comprei na shopee e não chegou” e “o mercado cobrou diferente da prateleira” agora recebem orientação. Ela também aprendeu “e se for pra dividir em 2?” (antes, dividia o número 2) e “mas eu já comprei”. Entradas novas na base: boleto falso ([Viva, com orientações do Banco Central, outubro de 2026](https://viva.com.br/dinheiro/golpe-do-boleto-falso-saiba-como-identificar-e-recuperar-o-dinheiro.html)), preço da prateleira ([cartilha do Procon-SP e da APAS, 2026](https://www.procon.sp.gov.br/wp-content/uploads/2026/02/CartilhaOrientativa-Final-5.pdf)) e compra que não chegou ([Idec](https://idec.org.br/consultas/dicas-e-direitos/atrasos-na-entrega-de-compras-online-direitos-dos-consumidores-devem-ser-assegurados)).

- **02/01/2027, 04h45.** Correção: “quero um iPhone 15” e “quero um PS5” eram lidos como compra de R$ 15 e R$ 5; agora o número do modelo não vira preço e a R.U.B pergunta quanto custa. Viagem e hotel também deixaram de receber o chute de R$ 50. Ela aprendeu “sobrou 200, faço o quê?” e “e o que eu faço então?” depois de um “evite”. Entradas novas na base: mensagem de “mudei de número” pedindo Pix ([Exame, maio de 2026](https://exame.com/tecnologia/examelab/golpe-do-whatsapp-clonado-como-funciona-e-como-se-proteger-em-2026/); modalidade descrita no [glossário do Ministério da Justiça](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf)), tarifa de banco ([Agência Brasil, junho de 2023](https://agenciabrasil.ebc.com.br/economia/noticia/2023-06/bancos-devem-oferecer-pacote-basico-de-servicos-ao-cliente)) e aumento do aluguel ([Valor Final](https://valorfinal.com.br/guia/reajuste-aluguel); IGP-M de 2026: [SpaceMoney, 30/12/2026](https://www.spacemoney.com.br/economia/igp-m-fecha-2026-6-73-reajuste-aluguel/)).

- **02/01/2027, 05h45.** Correção: “a internet caiu” recebia “Que bom! Quer lançar?”, como se fosse dinheiro, e “meu plano de saúde aumentou” perguntava o preço. A R.U.B também aprendeu a responder sobre produto com defeito e a “ele quer dividir no meio, mas eu ganho menos” (antes, pedia o valor da renda). Entradas novas na base: internet fora do ar ([Resolução 765 da Anatel, via Correio Braziliense, outubro de 2026](https://www.correiobraziliense.com.br/cbradar/dias-sem-internet-desconto-fatura-regras-anatel/); conferido no [Idec](https://idec.org.br/dicas-e-direitos/internet-fixa-falhando-ou-com-velocidade-abaixo-da-contratada-saiba-como-resolver)), produto com defeito ([Idec, março de 2026](https://idec.org.br/dicas-e-direitos/direito-do-consumidor-produto-com-defeito)) e reajuste do plano de saúde ([ANS, 2026](https://www.gov.br/ans/pt-br/assuntos/noticias/beneficiario/ans-define-teto-de-5-11-para-reajuste-de-planos-de-saude-individuais-familiares/FAQ_REAJUSTEPLANOSINDIVIDUAIS_2026.pdf)).

- **02/01/2027, 06h45.** Correção: “ele gastou 200 no jogo e não me contou” recebia “Hoje é melhor evitar”, como se fosse compra; agora é conversa de casal. A R.U.B também aprendeu “nois tá no vermelho de novo”, “cobraram 2x a mesma compra” e “tá bom, obrigada”. Entradas novas na base: IPTU 2027 de Belo Horizonte ([O Tempo, 30/12/2026](https://www.otempo.com.br/cidades/2026/12/30/pbh-define-desconto-menor-para-pagamento-a-vista-do-iptu-2027); conferido no [Por Dentro de Minas](https://pordentrodeminas.com.br/noticias/gerais/2026/12/iptu-2027-em-bh-tera-desconto-de-6-para-pagamento-antecipado-veja-prazo-e-regras/)) e cobrança em dobro ([Serasa](https://www.serasa.com.br/limpa-nome-online/blog/cobranca-indevida-restituicao-dobro/)).

- **02/01/2027, 07h45.** Correção: “caiu a energia e estragou a comida” recebia “Que bom! Quer lançar?”; agora a R.U.B explica o que fazer quando falta luz. Ela também aprendeu “minha vó vai me dar 100 reais” (guarda como dinheiro que vai entrar), “pq vc falou isso?” e “hmm e 20?”. Entradas novas na base: queda de energia e aparelho queimado ([Idec](https://idec.org.br/consultas/dicas-e-direitos/saiba-quais-so-os-seus-direitos-em-caso-de-apages-eletricos); prazos conferidos no [Correio Braziliense, outubro de 2026](https://www.correiobraziliense.com.br/cbradar/aparelhos-queimam-queda-energia-direitos-ressarcimento-aneel/)) e licenciamento de 2027 em Minas (valor e data: [Resolução 6.098, via Atlas Público](https://atlaspublico.com.br/estados/mg/noticias/fazenda-de-minas-fixa-a-taxa-de-licenciamento-de-veiculos-110726); multa e documentos: [Despezzas](https://despezzas.com/blog/licenciamento-2027-mg)).
