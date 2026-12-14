import type { Request, Response, NextFunction } from "express";
import { usuarioService } from "../services/usuarioService";
import { Rol } from "../models/Usuario";

export const usuarioController = {
  listar: async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const usuarios = await usuarioService.listar();
      res.status(200).json({
        success: true,
        message: "Usuarios obtenidos correctamente",
        data: usuarios,
      });
    } catch (error) {
      next(error);
    }
  },

  obtenerPorId: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const usuario = await usuarioService.obtenerPorId(id);
      res.status(200).json({
        success: true,
        message: "Usuario obtenido correctamente",
        data: usuario,
      });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const creado = await usuarioService.crear(req.body);
      res.status(201).json({
        success: true,
        message: "Usuario creado correctamente",
        data: creado,
      });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const actualizado = await usuarioService.actualizar(id, req.body);
      res.status(200).json({
        success: true,
        message: "Usuario actualizado correctamente",
        data: actualizado,
      });
    } catch (error) {
      next(error);
    }
  },

  asignarRol: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const rol = req.body?.rol as Rol;
      const actualizado = await usuarioService.asignarRol(id, rol);
      res.status(200).json({
        success: true,
        message: "Rol actualizado correctamente",
        data: actualizado,
      });
    } catch (error) {
      next(error);
    }
  },

  eliminar: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const eliminado = await usuarioService.eliminar(id);
      res.status(200).json({
        success: true,
        message: "Usuario eliminado correctamente",
        data: eliminado,
      });
    } catch (error) {
      next(error);
    }
  },
};