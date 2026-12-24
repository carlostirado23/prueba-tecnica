import { prisma } from "../config/prisma.js";

export const findByPatient = (patient_id) =>
    prisma.document.findMany({ where: { patient_id }, orderBy: { created_at: "desc" } });

export const findByIdAndPatient = (id, patient_id) => prisma.document.findFirst({ where: { id, patient_id } });

export const createDoc = (data) => prisma.document.create({ data });
