import { prisma } from "../config/prisma.js";

export const findByCedula = (cedula) => prisma.patient.findUnique({ where: { cedula } });

export const createPatient = (data) =>
    prisma.patient.create({
        data,
        select: { id: true, cedula: true, email: true, created_at: true },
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
