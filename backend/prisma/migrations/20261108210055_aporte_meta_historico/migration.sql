-- CreateTable
CREATE TABLE "AporteMeta" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "valorEmCentavos" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AporteMeta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AporteMeta_usuarioId_criadoEm_idx" ON "AporteMeta"("usuarioId", "criadoEm");

-- AddForeignKey
ALTER TABLE "AporteMeta" ADD CONSTRAINT "AporteMeta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
