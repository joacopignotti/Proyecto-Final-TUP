import { PaginationMeta } from "./apiResponse";
import { HttpError } from "./httpError";
import { ListQuery } from "./paginate";
import { Repository } from "./memoryRepository";

/** Operaciones de negocio de una entidad. Los controllers solo hablan con esto. */
export interface CrudService<T extends { id: number }> {
  listar(query: ListQuery): Promise<{ data: T[]; meta: PaginationMeta }>;
  obtener(id: number): Promise<T>;
  crear(data: Omit<T, "id">): Promise<T>;
  actualizar(id: number, data: Partial<Omit<T, "id">>): Promise<T>;
  eliminar(id: number): Promise<void>;
}

/**
 * Service estándar sobre un repositorio: lanza 404 cuando el registro no existe.
 * Para reglas propias (duplicados, estados válidos, relaciones) se extiende:
 *
 *   const base = createCrudService(clientesRepo, "Cliente");
 *   export const clienteService: CrudService<Cliente> = {
 *     ...base,
 *     crear: async (data) => {
 *       // validar (ej. DNI duplicado) y recién después crear
 *       return base.crear(data);
 *     },
 *   };
 */
export const createCrudService = <T extends { id: number }>(
  repository: Repository<T>,
  nombre: string
): CrudService<T> => {
  const buscar = async (id: number): Promise<T> => {
    const item = await repository.findById(id);
    if (!item) throw HttpError.notFound(`${nombre} no encontrado`);
    return item;
  };

  return {
    listar: (query) => repository.list(query),
    obtener: buscar,
    crear: (data) => repository.create(data),
    actualizar: async (id, data) => {
      await buscar(id);
      return (await repository.update(id, data)) as T;
    },
    eliminar: async (id) => {
      await buscar(id);
      await repository.remove(id);
    },
  };
};
