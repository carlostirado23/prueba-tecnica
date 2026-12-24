import { createPatient, findAllPatients } from "../repositories/patient.repository.js";
import { HttpError } from "../utils/http-error.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CEDULA_RE = /^\d{5,15}$/;

export const listPatientsService = () => findAllPatients();

export const createPatientService = async (cedula, email) => {
    const cleanCedula = String(cedula ?? "").trim();
    const cleanEmail = String(email ?? "").trim().toLowerCase();

    if (!CEDULA_RE.test(cleanCedula)) throw new HttpError(400, "La cédula debe tener entre 5 y 15 dígitos");
    if (!EMAIL_RE.test(cleanEmail)) throw new HttpError(400, "Email inválido");

    try {
        return await createPatient({ cedula: cleanCedula, email: cleanEmail });
    } catch (e) {
        // P2002: violación de restricción única (cédula repetida)
        if (e.code === "P2002") throw new HttpError(409, "Ya existe un paciente con esa cédula");
        throw e;
    }
};
