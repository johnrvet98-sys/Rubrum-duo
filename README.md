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
