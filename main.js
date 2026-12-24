import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { prisma } from "./src/config/prisma.js";
import { swaggerSpec } from "./src/config/swagger.js";
import authRoutes from "./src/routes/auth.routes.js";
import documentRoutes from "./src/routes/document.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";

for (const name of ["DATABASE_URL", "JWT_SECRET", "ADMIN_KEY"]) {
    if (!process.env[name]) throw new Error(`Falta la variable de entorno ${name}`);
}

const app = express();

// Detrás de un proxy inverso (Render, Vercel): necesario para req.protocol y el rate limit por IP.
app.set("trust proxy", 1);
app.disable("x-powered-by");

// CORS_ORIGIN: lista separada por comas de orígenes permitidos. Vacío = cualquiera (desarrollo).
const origins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json({ limit: "200kb" }));

app.get("/ping", (req, res) => res.json({ message: "pong" }));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/auth", authRoutes);
app.use("/documents", documentRoutes);
app.use("/admin", adminRoutes);

app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada" }));

// Manejador global: Express 5 reenvía aquí los errores de los controladores async.
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    res.removeHeader("Content-Disposition");

    // Errores de negocio (HttpError) y de body-parser (JSON mal formado, cuerpo muy grande)
    const status = err.status || err.statusCode;
    if (status && status < 500) {
        const message = err.type === "entity.parse.failed" ? "JSON inválido" : err.message;
        return res.status(status).json({ error: message });
    }

    // Nunca se exponen detalles internos al cliente.
    console.error(err);
    res.status(500).json({ error: "Error interno" });
});

// En Vercel la app se exporta como función serverless; en cualquier otro entorno escucha en un puerto.
if (!process.env.VERCEL) {
    const port = process.env.PORT || 4000;
    await prisma.$connect();
    app.listen(port, () => {
        console.log(`Servidor corriendo en puerto ${port}`);
        console.log(`Docs: http://localhost:${port}/api-docs`);
    });
}

export default app;
