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
