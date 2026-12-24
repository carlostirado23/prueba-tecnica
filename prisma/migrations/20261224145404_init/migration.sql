-- CreateEnum
CREATE TYPE "estado_documento" AS ENUM ('activo', 'pendiente', 'inactivo');

-- CreateTable
CREATE TABLE "pacientes" (
    "id" UUID NOT NULL,
    "cedula" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "temp_code" TEXT,
    "temp_code_expires" TIMESTAMPTZ(6),
    "temp_code_attempts" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pacientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documentos" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "status" "estado_documento" NOT NULL DEFAULT 'activo',
    "metadata" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documentos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pacientes_cedula_key" ON "pacientes"("cedula");

-- CreateIndex
CREATE INDEX "documentos_patient_id_created_at_idx" ON "documentos"("patient_id", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "documentos" ADD CONSTRAINT "documentos_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
