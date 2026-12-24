import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value) => createHash("sha256").update(String(value)).digest();

export const adminMiddleware = (req, res, next) => {
    const expected = process.env.ADMIN_KEY;
    const provided = req.headers["x-admin-key"];

    // Sin ADMIN_KEY configurada no se permite el acceso (antes, undefined === undefined dejaba pasar).
    if (!expected || typeof provided !== "string" || !timingSafeEqual(digest(provided), digest(expected))) {
        return res.status(403).json({ error: "Acceso denegado" });
    }
    next();
};
