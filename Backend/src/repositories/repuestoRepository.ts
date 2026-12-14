import { RepuestoModel } from "../db/models/RepuestoModel";
import { repuestosMock } from "../mocks/repuestos";
import { Repuesto } from "../models/Repuesto";
import { createRepository } from "../utils/createRepository";

/** Con DB_ENABLED=true usa la tabla `repuestos`; si no, los mocks en memoria. */
export const repuestoRepository = createRepository<Repuesto>({
  mock: repuestosMock,
  // Campos donde busca el parámetro ?q=
  searchFields: ["codigo", "nombre"],
  model: RepuestoModel,
});
