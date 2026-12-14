import { incluirItems, PresupuestoModel } from "../db/models/PresupuestoModel";
import { presupuestosMock } from "../mocks/presupuestos";
import { Presupuesto } from "../models/Presupuesto";
import { createRepository } from "../utils/createRepository";

/**
 * Con DB_ENABLED=true usa las tablas `presupuestos` y `presupuesto_items`;
 * si no, los mocks en memoria. Los ítems viajan siempre dentro del presupuesto.
 */
export const presupuestoRepository = createRepository<Presupuesto>({
  mock: presupuestosMock,
  // Campos donde busca el parámetro ?q= (estado o número de orden)
  searchFields: ["estado", "ordenId"],
  model: PresupuestoModel,
  include: incluirItems,
});
