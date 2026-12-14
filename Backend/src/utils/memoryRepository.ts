import { PaginationMeta } from "./apiResponse";
import { ListQuery, paginate } from "./paginate";

/**
 * Capa de datos de una entidad. La implementan dos versiones con la misma interfaz:
 * - `createSequelizeRepository` (utils/sequelizeRepository.ts): base de datos real.
 * - `createMemoryRepository` (este archivo): array en memoria, para tests y para
 *   correr sin base (DB_ENABLED=false).
 * Todos los métodos son asíncronos porque la base de datos lo es.
 */
export interface Repository<T extends { id: number }> {
  list(query: ListQuery): Promise<{ data: T[]; meta: PaginationMeta }>;
  findById(id: number): Promise<T | undefined>;
  create(data: Omit<T, "id">): Promise<T>;
  update(id: number, data: Partial<Omit<T, "id">>): Promise<T | undefined>;
  remove(id: number): Promise<boolean>;
}

/**
 * Repositorio en memoria. Los cambios (alta, modificación, baja) viven mientras
 * el servidor esté levantado y se pierden al reiniciarlo: no hay persistencia.
 * `searchFields` son los campos donde busca el parámetro `q`.
 */
export const createMemoryRepository = <T extends { id: number }>(
  seed: T[],
  searchFields: (keyof T)[]
): Repository<T> => {
  let items: T[] = seed.map((item) => ({ ...item }));

  return {
    list: async(query) => paginate(items, query, searchFields),

    findById: async (id) => items.find((item) => item.id === id),

    create: async (data) => {
      const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const item = { ...data, id: nextId } as T;
      items.push(item);
      return item;
    },

    update: async (id, data) => {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return undefined;
      items[index] = { ...items[index], ...data, id };
      return items[index];
    },

    remove: async (id) => {
      const before = items.length;
      items = items.filter((item) => item.id !== id);
      return items.length < before;
    },
  };
};
