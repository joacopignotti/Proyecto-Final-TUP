import { cast, col, ModelStatic, Model, Op, Order, where, WhereOptions } from "sequelize";
import { ListQuery } from "./paginate";
import { Repository } from "./memoryRepository";

/**
 * Repositorio sobre una tabla de la base, con la misma interfaz que el de memoria.
 * - `q` busca (sin distinguir mayúsculas) en `searchFields`.
 * - `filters` y `sortBy` solo aceptan columnas que existen en el modelo:
 *   lo demás se ignora, así un parámetro raro de la URL no rompe la consulta.
 */
export const createSequelizeRepository = <T extends { id: number }>(
  model: ModelStatic<Model>,
  searchFields: (keyof T)[]
): Repository<T> => {
  const columnas = Object.keys(model.getAttributes());
  const existe = (campo: string) => columnas.includes(campo);
  const aPlano = (fila: Model) => fila.get({ plain: true }) as T;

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

      const orden: Order =
        query.sortBy && existe(query.sortBy)
          ? [[query.sortBy, query.order.toUpperCase()]]
          : [["id", "ASC"]];

      const { rows, count } = await model.findAndCountAll({
        where: condiciones.length > 0 ? { [Op.and]: condiciones } : undefined,
        order: orden,
        limit: query.limit,
        offset: (query.page - 1) * query.limit,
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
      const fila = await model.findByPk(id);
      return fila ? aPlano(fila) : undefined;
    },

    create: async (data) => {
      const fila = await model.create(data as Record<string, unknown>);
      // Se vuelve a leer para aplicar el defaultScope (no devolver columnas ocultas).
      return aPlano((await model.findByPk(fila.get("id") as number))!);
    },

    update: async (id, data) => {
      const fila = await model.findByPk(id);
      if (!fila) return undefined;
      await fila.update(data as Record<string, unknown>);
      return aPlano((await model.findByPk(id))!);
    },

    remove: async (id) => (await model.destroy({ where: { id } })) > 0,
  };
};