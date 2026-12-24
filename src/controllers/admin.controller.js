import { createDocService, listAllDocsService, updateDocStatusService } from "../services/document.service.js";
import { createPatientService, listPatientsService } from "../services/patient.service.js";
import { HttpError } from "../utils/http-error.js";

// Permite al panel comprobar la clave antes de dejar entrar.
export const verifyAdmin = (req, res) => res.json({ ok: true });

export const listPatients = async (req, res) => {
    res.json(await listPatientsService());
};

export const createPatient = async (req, res) => {
    const { cedula, email } = req.body ?? {};
    if (!cedula || !email) throw new HttpError(400, "cedula y email requeridos");
    const patient = await createPatientService(cedula, email);
    res.status(201).json(patient);
};

export const listDocuments = async (req, res) => {
    res.json(await listAllDocsService());
};

export const updateDocumentStatus = async (req, res) => {
    res.json(await updateDocStatusService(req.params.id, req.body?.status));
};

export const createDocument = async (req, res) => {
    const { cedula, type, content, status } = req.body ?? {};
    if (!cedula || !type || !content) throw new HttpError(400, "cedula, type y content requeridos");
    const doc = await createDocService({ cedula, type, content, status });
    res.status(201).json(doc);
};
