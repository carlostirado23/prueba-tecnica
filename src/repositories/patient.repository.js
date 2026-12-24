import { prisma } from "../config/prisma.js";

export const findByCedula = (cedula) => prisma.patient.findUnique({ where: { cedula } });

const PUBLIC_FIELDS = { id: true, cedula: true, email: true, created_at: true };

// Nunca se devuelven los campos del código temporal.
export const findAllPatients = () =>
    prisma.patient.findMany({ select: PUBLIC_FIELDS, orderBy: { created_at: "desc" } });

export const createPatient = (data) =>
    prisma.patient.create({
        data,
        select: PUBLIC_FIELDS,
    });

export const updateTempCode = (cedula, code, expires) =>
    prisma.patient.update({
        where: { cedula },
        data: { temp_code: code, temp_code_expires: expires, temp_code_attempts: 0 },
    });

export const incrementTempCodeAttempts = (cedula) =>
    prisma.patient.update({
        where: { cedula },
        data: { temp_code_attempts: { increment: 1 } },
    });
