import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Token requerido" });
    }
    try {
        const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        // Un token de descarga (purpose: "download") no sirve como token de sesión.
        if (!payload.id || payload.purpose) throw new Error("Token inválido");
        req.user = payload;
        next();
    } catch {
        res.status(401).json({ error: "Token inválido o expirado" });
    }
};
