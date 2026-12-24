import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
    verifyAdmin,
    listPatients,
    createPatient,
    listDocuments,
    createDocument,
    updateDocumentStatus,
} from "../controllers/admin.controller.js";
import { adminMiddleware } from "../middlewares/admin.middleware.js";

// Frena la fuerza bruta sobre la clave de administrador.
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: "Demasiadas solicitudes. Intenta en 15 minutos." },
});

const router = Router();
router.use(limiter, adminMiddleware);

router.get("/verify", verifyAdmin);
router.get("/patients", listPatients);
router.post("/patients", createPatient);
router.get("/documents", listDocuments);
router.post("/documents", createDocument);
router.patch("/documents/:id", updateDocumentStatus);

export default router;
