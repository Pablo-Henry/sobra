-- Separa "mes/ano" (periodo do orcamento) da "data" (data da compra, agora opcional).
-- Backfill preserva os lancamentos existentes usando a data antiga antes de travar NOT NULL.

-- 1. Colunas novas, ainda sem NOT NULL, pra nao quebrar linhas existentes.
ALTER TABLE "Lancamento" ADD COLUMN "ano" INTEGER;
ALTER TABLE "Lancamento" ADD COLUMN "mes" INTEGER;

-- 2. Preenche mes/ano com base na data que ja existia em cada lancamento.
UPDATE "Lancamento" SET "mes" = EXTRACT(MONTH FROM "data")::int, "ano" = EXTRACT(YEAR FROM "data")::int;

-- 3. Agora que todo mundo tem valor, trava como obrigatorio.
ALTER TABLE "Lancamento" ALTER COLUMN "ano" SET NOT NULL;
ALTER TABLE "Lancamento" ALTER COLUMN "mes" SET NOT NULL;

-- 4. Troca o indice antigo (por data) pelo novo (por mes/ano).
DROP INDEX "Lancamento_usuarioId_tipo_data_idx";
CREATE INDEX "Lancamento_usuarioId_tipo_mes_ano_idx" ON "Lancamento"("usuarioId", "tipo", "mes", "ano");

-- 5. Data da compra agora e so informativa, pode ficar em branco.
ALTER TABLE "Lancamento" ALTER COLUMN "data" DROP NOT NULL;
