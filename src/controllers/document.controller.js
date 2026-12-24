import { getDocsService, getDocService, getDownloadableDocService } from "../services/document.service.js";
import { generateDownloadToken, verifyDownloadToken } from "../services/token.service.js";
import { generatePDF } from "../services/pdf.service.js";
import { HttpError } from "../utils/http-error.js";

export const getDocuments = async (req, res) => {
    res.json(await getDocsService(req.user.id));
};

export const getDocument = async (req, res) => {
    res.json(await getDocService(req.params.id, req.user.id));
};

// Genera URL firmada temporal (5 min). Requiere Bearer JWT.
export const requestDownload = async (req, res) => {
    await getDownloadableDocService(req.params.id, req.user.id); // valida propiedad y estado
    const token = generateDownloadToken(req.params.id, req.user.id);
    const url = `${req.protocol}://${req.get("host")}/documents/${req.params.id}/file?token=${token}`;
    res.json({ url, expiresIn: 300 });
};

// Sirve el PDF. Usa token firmado en query param (no necesita Bearer).
export const serveFile = async (req, res) => {
    let payload;
    try {
        payload = verifyDownloadToken(req.query.token);
    } catch (e) {
        throw new HttpError(
            401,
            e.name === "TokenExpiredError" ? "URL expirada. Solicita una nueva." : "Token inválido",
        );
    }
    if (payload.docId !== req.params.id) throw new HttpError(403, "Token no corresponde a este documento");

    const doc = await getDownloadableDocService(payload.docId, payload.userId);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="documento-${doc.type}-${doc.id.slice(0, 8)}.pdf"`);
    res.setHeader("Cache-Control", "private, no-store");

    generatePDF(doc, res);
};
