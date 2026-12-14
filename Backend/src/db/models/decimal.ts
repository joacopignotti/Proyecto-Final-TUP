import { DataTypes, ModelAttributeColumnOptions, Model } from "sequelize";

/**
 * Columna DECIMAL(12,2) para importes. Postgres devuelve los DECIMAL como texto
 * ("48000.00") para no perder precisión; el getter los convierte a number,
 * que es lo que esperan los services y el front.
 */
export const decimal = (campo: string): ModelAttributeColumnOptions<Model> => ({
  type: DataTypes.DECIMAL(12, 2),
  allowNull: false,
  defaultValue: 0,
  get(this: Model) {
    const valor = this.getDataValue(campo);
    return valor === null || valor === undefined ? valor : Number(valor);
  },
});
