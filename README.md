# Rubrum Finance

Gastos do grupo em tempo real: quanto cada um tem, quanto todos têm e com o que foi gasto.

- `index.tsx`: servidor e banco (SQLite em `RAILWAY_VOLUME_MOUNT_PATH`)
- `client.ts`: telas
- `rub.ts`, `rub-base.ts`, `remedios.ts`: a R.U.B, o que ela sabe e a busca de remédios
- `testes/verificar.ts`: vistoria automática (`bun testes/verificar.ts`)
- `agente.ts`: dicas e semáforo do mês (regras e fontes em `PESQUISA.md`)
- `extrato.ts`: leitor de extratos PDF, OFX e CSV, roda no aparelho
- `style.css`: visual
- `public/icones`: símbolos dos gastos

Rodar: `bun index.tsx` (porta 3000)

## App Android

`android/` tem o código do app (abre o site em tela cheia pelo Chrome). `android/montar.sh` monta e assina; a chave de assinatura fica fora do repositório. O arquivo pronto é servido em `/rubrum-finance.apk`.

## Comandos da R.U.B

`rub-comandos.ts` entende os pedidos que fazem algo (anotar, lista, metas, saldo, tema, abrir tela) e as perguntas sobre os gastos. Ele devolve `act`, que `doAct`, em `client.ts`, executa e sabe desfazer. Cada frase nova entra na lista de comandos de `testes/verificar.ts`.
