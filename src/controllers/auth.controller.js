import { requestPasswordService, loginService } from "../services/auth.service.js";

export const requestPassword = async (req, res) => {
    await requestPasswordService(req.body?.cedula);
    res.json({ message: "Si la cédula está registrada, enviamos un código al correo asociado" });
};

export const login = async (req, res) => {
    const token = await loginService(req.body?.cedula, req.body?.code);
    res.json({ token });
};
