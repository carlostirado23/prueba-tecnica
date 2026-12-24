import { findByPatient, findByIdAndPatient, createDoc } from "../repositories/document.repository.js";
import { findByCedula } from "../repositories/patient.repository.js";
import { getSupportedTypes } from "./pdf.service.js";
import { HttpError } from "../utils/http-error.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const DOCUMENT_STATUSES = ["activo", "pendiente", "inactivo"];

export const getDocsService = (userId) => findByPatient(userId);

// Siempre filtra por paciente: un documento ajeno es indistinguible de uno inexistente.
export const getDocService = async (id, userId) => {
    if (!UUID_RE.test(String(id)) || !UUID_RE.test(String(userId))) throw new HttpError(404, "No encontrado");
    const doc = await findByIdAndPatient(id, userId);
    if (!doc) throw new HttpError(404, "No encontrado");
    return doc;
};

// Solo los documentos activos se pueden descargar.
export const getDownloadableDocService = async (id, userId) => {
    const doc = await getDocService(id, userId);
    if (doc.status !== "activo") throw new HttpError(409, "El documento aún no está disponible para descarga");
    return doc;
};

export const createDocService = async ({ cedula, type, content, status }) => {
    const supported = getSupportedTypes();
    if (!supported.includes(type)) {
        throw new HttpError(400, `Tipo inválido. Soportados: ${supported.join(", ")}`);
    }
    if (typeof content !== "object" || content === null || Array.isArray(content)) {
        throw new HttpError(400, "content debe ser un objeto");
    }
    if (content.examenes !== undefined && !Array.isArray(content.examenes)) {
        throw new HttpError(400, "content.examenes debe ser una lista");
    }
    if (status !== undefined && !DOCUMENT_STATUSES.includes(status)) {
        throw new HttpError(400, `Estado inválido. Soportados: ${DOCUMENT_STATUSES.join(", ")}`);
    }

    const patient = await findByCedula(String(cedula).trim());
    if (!patient) throw new HttpError(404, "Paciente no encontrado");

    return createDoc({
        patient_id: patient.id,
        type,
        status,
        metadata: content,
    });
};
