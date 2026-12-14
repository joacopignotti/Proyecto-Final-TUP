import { Request, Response } from "express";
import * as authService from "../services/authService";
import { created, ok } from "../utils/apiResponse";
import { HttpError } from "../utils/httpError";

const str = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

export const loginController = async (req: Request, res: Response): Promise<void> => {
  const email = str(req.body?.email);
  const password = str(req.body?.password);
  if (!email || !password) throw HttpError.badRequest("Email y contraseña son obligatorios");

  ok(res, await authService.login(email, password), "Sesión iniciada");
};

export const registerController = async (req: Request, res: Response): Promise<void> => {
  const nombre = str(req.body?.nombre);
  const apellido = str(req.body?.apellido);
  const email = str(req.body?.email);
  const password = str(req.body?.password);
  if (!nombre || !apellido || !email || !password) {
    throw HttpError.badRequest("Nombre, apellido, email y contraseña son obligatorios");
  }

  created(res, await authService.register({ nombre, apellido, email, password }), "Usuario registrado");
};

export const recuperarPasswordController = async (req: Request, res: Response): Promise<void> => {
  const email = str(req.body?.email);
  if (!email) throw HttpError.badRequest("El email es obligatorio");

  await authService.recuperarPassword(email);
  ok(res, null, "Si el email existe, vas a recibir las instrucciones (mock)");
};
