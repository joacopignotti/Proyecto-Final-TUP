import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize";
import { decimal } from "./decimal";

/** Tabla `repuestos` (migración 20261214000005-crear-repuestos.js). */
export class RepuestoModel extends Model {}

RepuestoModel.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    codigo: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING(150), allowNull: false },
    costo: decimal("costo"),
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    sequelize,
    tableName: "repuestos",
    defaultScope: { attributes: { exclude: ["createdAt", "updatedAt"] } },
  }
);
