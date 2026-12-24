import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "IPS Salud Ocupacional de los Andes – API",
            version: "1.0.0",
            description: "Módulo de consulta y descarga de documentos clínicos",
        },
        servers: [{ url: process.env.PUBLIC_URL || "/" }],
        components: {
            securitySchemes: {
                bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
                adminKey: { type: "apiKey", in: "header", name: "x-admin-key" },
            },
            schemas: {
                Patient: {
                    type: "object",
                    properties: {
                        id: { type: "string", format: "uuid" },
                        cedula: { type: "string" },
                        email: { type: "string", format: "email" },
                        created_at: { type: "string", format: "date-time" },
                    },
                },
                Document: {
                    type: "object",
                    properties: {
                        id: { type: "string", format: "uuid" },
                        patient_id: { type: "string", format: "uuid" },
                        type: { type: "string", example: "concepto_medico" },
                        status: { type: "string", enum: ["activo", "pendiente", "inactivo"] },
                        metadata: { type: "object", description: "Contenido clínico estructurado" },
                        created_at: { type: "string", format: "date-time" },
                    },
                },
            },
        },
        tags: [
            { name: "Auth", description: "Autenticación de pacientes" },
            { name: "Documents", description: "Consulta y descarga de documentos" },
            { name: "Admin", description: "Gestión administrativa (requiere x-admin-key)" },
        ],
        paths: {
            "/auth/request-password": {
                post: {
                    tags: ["Auth"],
                    summary: "Solicitar código temporal",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: { cedula: { type: "string" } },
                                    required: ["cedula"],
                                },
                            },
                        },
                    },
                    responses: {
                        200: {
                            description:
                                "Respuesta genérica: si la cédula está registrada se envía el código al correo (no revela si existe)",
                        },
                        400: { description: "cedula requerida" },
                        429: { description: "Demasiados intentos" },
                    },
                },
            },
            "/auth/login": {
                post: {
                    tags: ["Auth"],
                    summary: "Iniciar sesión con código temporal",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: { cedula: { type: "string" }, code: { type: "string" } },
                                    required: ["cedula", "code"],
                                },
                            },
                        },
                    },
                    responses: {
                        200: {
                            description: "JWT retornado",
                            content: {
                                "application/json": {
                                    schema: { type: "object", properties: { token: { type: "string" } } },
                                },
                            },
                        },
                        401: { description: "Cédula o código inválidos, código expirado o demasiados intentos" },
                        429: { description: "Demasiados intentos" },
                    },
                },
            },
            "/documents": {
                get: {
                    tags: ["Documents"],
                    summary: "Listar documentos del paciente autenticado",
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: {
                            description: "Lista de documentos",
                            content: {
                                "application/json": {
                                    schema: { type: "array", items: { $ref: "#/components/schemas/Document" } },
                                },
                            },
                        },
                        401: { description: "No autorizado" },
                    },
                },
            },
            "/documents/{id}": {
                get: {
                    tags: ["Documents"],
                    summary: "Obtener detalle de un documento",
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } },
                    ],
                    responses: {
                        200: {
                            description: "Documento encontrado",
                            content: { "application/json": { schema: { $ref: "#/components/schemas/Document" } } },
                        },
                        404: { description: "No encontrado" },
                    },
                },
            },
            "/documents/{id}/download": {
                get: {
                    tags: ["Documents"],
                    summary: "Generar URL firmada de descarga (válida 5 minutos)",
                    security: [{ bearerAuth: [] }],
                    parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                    responses: {
                        200: {
                            description: "URL temporal de descarga",
                            content: {
                                "application/json": {
                                    schema: {
                                        type: "object",
                                        properties: {
                                            url: { type: "string" },
                                            expiresIn: { type: "integer", example: 300 },
                                        },
                                    },
                                },
                            },
                        },
                        401: { description: "No autorizado" },
                        404: { description: "No encontrado" },
                        409: { description: "El documento no está activo" },
                    },
                },
            },
            "/documents/{id}/file": {
                get: {
                    tags: ["Documents"],
                    summary: "Descargar el PDF usando el token firmado",
                    parameters: [
                        { in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } },
                        { in: "query", name: "token", required: true, schema: { type: "string" } },
                    ],
                    responses: {
                        200: {
                            description: "Archivo PDF",
                            content: { "application/pdf": { schema: { type: "string", format: "binary" } } },
                        },
                        401: { description: "Token inválido o URL expirada" },
                        403: { description: "El token no corresponde a este documento" },
                        404: { description: "No encontrado" },
                    },
                },
            },
            "/admin/verify": {
                get: {
                    tags: ["Admin"],
                    summary: "Validar la clave de administrador",
                    security: [{ adminKey: [] }],
                    responses: { 200: { description: "Clave válida" }, 403: { description: "Acceso denegado" } },
                },
            },
            "/admin/patients": {
                get: {
                    tags: ["Admin"],
                    summary: "Listar pacientes registrados",
                    security: [{ adminKey: [] }],
                    responses: {
                        200: {
                            description: "Lista de pacientes (más recientes primero)",
                            content: {
                                "application/json": {
                                    schema: { type: "array", items: { $ref: "#/components/schemas/Patient" } },
                                },
                            },
                        },
                        403: { description: "Acceso denegado" },
                    },
                },
                post: {
                    tags: ["Admin"],
                    summary: "Registrar paciente",
                    security: [{ adminKey: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        cedula: { type: "string", example: "1005523753" },
                                        email: { type: "string", format: "email" },
                                    },
                                    required: ["cedula", "email"],
                                },
                            },
                        },
                    },
                    responses: {
                        201: {
                            description: "Paciente creado",
                            content: { "application/json": { schema: { $ref: "#/components/schemas/Patient" } } },
                        },
                        400: { description: "Error de validación" },
                        403: { description: "Acceso denegado" },
                        409: { description: "Ya existe un paciente con esa cédula" },
                    },
                },
            },
            "/admin/documents/{id}": {
                patch: {
                    tags: ["Admin"],
                    summary: "Cambiar el estado de un documento",
                    security: [{ adminKey: [] }],
                    parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: { status: { type: "string", enum: ["activo", "pendiente", "inactivo"] } },
                                    required: ["status"],
                                },
                            },
                        },
                    },
                    responses: {
                        200: {
                            description: "Documento actualizado",
                            content: { "application/json": { schema: { $ref: "#/components/schemas/Document" } } },
                        },
                        400: { description: "Estado inválido" },
                        403: { description: "Acceso denegado" },
                        404: { description: "Documento no encontrado" },
                    },
                },
            },
            "/admin/documents": {
                get: {
                    tags: ["Admin"],
                    summary: "Listar todos los documentos",
                    security: [{ adminKey: [] }],
                    responses: {
                        200: { description: "Documentos con la cédula de su paciente (más recientes primero)" },
                        403: { description: "Acceso denegado" },
                    },
                },
                post: {
                    tags: ["Admin"],
                    summary: "Crear documento clínico para un paciente",
                    security: [{ adminKey: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        cedula: { type: "string", example: "1005523753" },
                                        type: {
                                            type: "string",
                                            enum: ["concepto_medico", "paraclinico", "examen_complementario"],
                                        },
                                        status: {
                                            type: "string",
                                            enum: ["activo", "pendiente", "inactivo"],
                                            default: "activo",
                                        },
                                        content: {
                                            type: "object",
                                            example: {
                                                paciente: "Nombre Apellido",
                                                cedula: "1005523753",
                                                fecha: "2026-04-21",
                                                medico: "Dr. García",
                                                diagnostico: "Apto para trabajo en alturas",
                                                concepto: "APTO",
                                                recomendaciones: "Uso obligatorio de arnés",
                                            },
                                        },
                                    },
                                    required: ["cedula", "type", "content"],
                                },
                            },
                        },
                    },
                    responses: {
                        201: {
                            description: "Documento creado",
                            content: { "application/json": { schema: { $ref: "#/components/schemas/Document" } } },
                        },
                        400: { description: "Error de validación" },
                        403: { description: "Acceso denegado" },
                        404: { description: "Paciente no encontrado" },
                    },
                },
            },
        },
    },
    apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
