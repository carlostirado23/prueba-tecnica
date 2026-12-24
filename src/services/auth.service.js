import { randomInt } from "node:crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import {
    findByCedula,
    updateTempCode,
    incrementTempCodeAttempts,
} from "../repositories/patient.repository.js";
import { sendTempCode } from "./email.service.js";
import { HttpError } from "../utils/http-error.js";

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
// Mismo mensaje para cédula inexistente, código errado o vencido: no revela qué cédulas existen.
const INVALID = "Cédula o código inválidos, o el código ya expiró";

const normalize = (value) => (typeof value === "string" ? value.trim() : "");

export const requestPasswordService = async (rawCedula) => {
    const cedula = normalize(rawCedula);
    if (!cedula) throw new HttpError(400, "cedula requerida");

    const user = await findByCedula(cedula);
    // Respuesta idéntica exista o no la cédula (evita enumeración de pacientes).
    if (!user) return;

    // Generador criptográficamente seguro (Math.random es predecible).
    const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
    const hashedCode = await bcrypt.hash(code, 10);
    const expires = new Date(Date.now() + CODE_TTL_MS);

    await updateTempCode(cedula, hashedCode, expires);
    await sendTempCode(user.email, code);
};

export const loginService = async (rawCedula, rawCode) => {
    const cedula = normalize(rawCedula);
    const code = normalize(rawCode);
    if (!cedula || !code) throw new HttpError(400, "cedula y code requeridos");

    const user = await findByCedula(cedula);
    if (!user || !user.temp_code || !user.temp_code_expires) throw new HttpError(401, INVALID);

    if (new Date() > user.temp_code_expires) {
        await updateTempCode(cedula, null, null);
        throw new HttpError(401, INVALID);
    }

    // Tras varios intentos fallidos el código se invalida y hay que pedir uno nuevo.
    if (user.temp_code_attempts >= MAX_ATTEMPTS) {
        await updateTempCode(cedula, null, null);
        throw new HttpError(401, "Demasiados intentos fallidos. Solicita un código nuevo.");
    }

    const valid = await bcrypt.compare(code, user.temp_code);
    if (!valid) {
        await incrementTempCodeAttempts(cedula);
        throw new HttpError(401, INVALID);
    }

    // Un solo uso
    await updateTempCode(cedula, null, null);

    return jwt.sign({ id: user.id, cedula: user.cedula }, process.env.JWT_SECRET, { expiresIn: "1h" });
};
