import { Request, Response } from "express";
import { estadisticasService } from "../services/estadisticasService";
import { ok } from "../utils/apiResponse";

export const estadisticasController = async (_req: Request, res: Response): Promise<void> => {
  const estadisticas = await estadisticasService.obtenerDashboard();

  ok(res, estadisticas, "Estadísticas del dashboard obtenidas correctamente");
};


