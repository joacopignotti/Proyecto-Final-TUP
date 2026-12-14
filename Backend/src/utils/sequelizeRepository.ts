import { cast, col, Includeable, ModelStatic, Model, Op, OrderItem, where, WhereOptions } from "sequelize";
import { ListQuery } from "./paginate";
import { Repository } from "./memoryRepository";

/**
 * Repositorio sobre una tabla de la base, con la misma interfaz que el de memoria.
 * - `q` busca (sin distinguir mayúsculas) en `searchFields`.
 * - `filters` y `sortBy` solo aceptan columnas que existen en el modelo:
 *   lo demás se ignora, así un parámetro raro de la URL no rompe la consulta.
 * - `include`: tablas relacionadas que se leen y se crean junto con el registro
 *   (ej. los ítems de un presupuesto). Se devuelven ordenadas por id.
 */
export const createSequelizeRepository = <T extends { id: number }>(
  model: ModelStatic<Model>,
  searchFields: (keyof T)[],
  include: Includeable[] = []
): Repository<T> => {
  const columnas = Object.keys(model.getAttributes());
  const existe = (campo: string) => columnas.includes(campo);
  const aPlano = (fila: Model) => fila.get({ plain: true }) as T;

  // Nombre de cada relación incluida (ej. "items"), para ordenarla y crearla.
  const relaciones = include.map((rel) => (rel as { as: string }).as);
  const ordenRelaciones: OrderItem[] = include.map((rel) => [rel, "id", "ASC"] as unknown as OrderItem);
  const buscarPorId = (id: number) => model.findByPk(id, { include, order: ordenRelaciones });

  /** Los registros relacionados nuevos no traen id: lo asigna la base. */
  const sinIdsRelacionados = (data: Record<string, unknown>) => {
    const copia = { ...data };
    for (const rel of relaciones) {
      if (Array.isArray(copia[rel])) {
        copia[rel] = (copia[rel] as Record<string, unknown>[]).map((fila) => {
          const sinId = { ...fila };
          delete sinId.id;
          return sinId;
        });
      }
    }
    return copia;
  };

  return {
    list: async (query: ListQuery) => {
      const condiciones: WhereOptions[] = [];

      for (const [campo, valor] of Object.entries(query.filters ?? {})) {
        if (existe(campo)) condiciones.push({ [campo]: valor });
      }

      if (query.q && searchFields.length > 0) {
        const texto = `%${query.q}%`;
        condiciones.push({
          [Op.or]: searchFields
            .map(String)
            .filter(existe)
            // cast a texto: así también se puede buscar en columnas numéricas o enum.
            .map((campo) => where(cast(col(model.getAttributes()[campo].field ?? campo), "text"), { [Op.iLike]: texto })),
        });
      }

      const orden: OrderItem[] =
        query.sortBy && existe(query.sortBy)
          ? [[query.sortBy, query.order.toUpperCase()]]
          : [["id", "ASC"]];

      const { rows, count } = await model.findAndCountAll({
        where: condiciones.length > 0 ? { [Op.and]: condiciones } : undefined,
        order: [...orden, ...ordenRelaciones],
        limit: query.limit,
        offset: (query.page - 1) * query.limit,
        include,
        // Con include, cuenta registros principales y no filas del JOIN.
        distinct: include.length > 0,
      });

      return {
        data: rows.map(aPlano),
        meta: {
          page: query.page,
          limit: query.limit,
          total: count,
          totalPages: Math.max(1, Math.ceil(count / query.limit)),
        },
      };
    },

    findById: async (id) => {
      const fila = await buscarPorId(id);
      return fila ? aPlano(fila) : undefined;
    },

    create: async (data) => {
      const fila = await model.create(sinIdsRelacionados(data as Record<string, unknown>), { include });
      // Se vuelve a leer para aplicar el defaultScope (no devolver columnas ocultas).
      return aPlano((await buscarPorId(fila.get("id") as number))!);
    },

    update: async (id, data) => {
      const fila = await model.findByPk(id);
      if (!fila) return undefined;
      // Solo actualiza columnas propias; las relaciones (ítems) no se modifican acá.
      await fila.update(data as Record<string, unknown>);
      return aPlano((await buscarPorId(id))!);
    },

    remove: async (id) => (await model.destroy({ where: { id } })) > 0,
  };
};
