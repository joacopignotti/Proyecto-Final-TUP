import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize";
import { decimal } from "./decimal";

/**
 * Tablas `presupuestos` y `presupuesto_items`
 * (migración 20261214000006-crear-presupuestos.js).
 * Un presupuesto tiene muchos ítems; cada ítem es un repuesto con su cantidad.
 */
export class PresupuestoModel extends Model {}
export class PresupuestoItemModel extends Model {}

PresupuestoModel.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    ordenId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    manoDeObra: decimal("manoDeObra"),
    total: decimal("total"),
    estado: {
      type: DataTypes.ENUM("pendiente", "aprobado", "rechazado"),
      allowNull: false,
      defaultValue: "pendiente",
    },
  },
  {
    sequelize,
    tableName: "presupuestos",
    defaultScope: { attributes: { exclude: ["updatedAt"] } },
  }
);

PresupuestoItemModel.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    presupuestoId: { type: DataTypes.INTEGER, allowNull: false },
    repuestoId: { type: DataTypes.INTEGER, allowNull: false },
    cantidad: { type: DataTypes.INTEGER, allowNull: false },
    costoUnitario: decimal("costoUnitario"),
  },
  {
    sequelize,
    tableName: "presupuesto_items",
    timestamps: false,
    defaultScope: { attributes: { exclude: ["presupuestoId"] } },
  }
);

// presupuesto.items → lista de ítems. Al borrar el presupuesto se borran sus ítems.
PresupuestoModel.hasMany(PresupuestoItemModel, { as: "items", foreignKey: "presupuestoId", onDelete: "CASCADE" });
PresupuestoItemModel.belongsTo(PresupuestoModel, { foreignKey: "presupuestoId" });

/** Para pedirle a Sequelize que traiga (o cree) los ítems junto con el presupuesto. */
export const incluirItems = [{ model: PresupuestoItemModel, as: "items" }];
