import { Includeable, Model, ModelStatic } from "sequelize";
import { env } from "../config/env";
import { createMemoryRepository, Repository } from "./memoryRepository";
import { createSequelizeRepository } from "./sequelizeRepository";

interface Opciones<T> {
  /** Datos de ejemplo para el modo en memoria (los mismos que carga el seeder). */
  mock: T[];
  /** Campos donde busca el parámetro ?q= */
  searchFields: (keyof T)[];
  /** Modelo Sequelize de la tabla. Mientras una entidad no lo tenga, sigue en memoria. */
  model?: ModelStatic<Model>;
  /** Tablas relacionadas que viajan dentro del registro (ej. los ítems de un presupuesto). */
  include?: Includeable[];
}

/**
 * Elige dónde viven los datos de una entidad:
 * - DB_ENABLED=true y la entidad tiene modelo → base de datos.
 * - Si no → memoria (tests, o una entidad que todavía no se migró).
 */
export const createRepository = <T extends { id: number }>({ mock, searchFields, model, include }: Opciones<T>): Repository<T> =>
  env.db.enabled && model
    ? createSequelizeRepository<T>(model, searchFields, include)
    : createMemoryRepository<T>(mock, searchFields);
