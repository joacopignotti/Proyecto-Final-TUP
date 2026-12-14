import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize";

/**
 * Tabla `usuarios`. La estructura la crea la migración
 * db/migrations/20261214000001-crear-usuarios.js: si cambia una, cambiar la otra.
 */
export class UsuarioModel extends Model {}

UsuarioModel.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    apellido: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    rol: { type: DataTypes.ENUM("administrador", "tecnico"), allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    // Hash scrypt "salt:hash". Nunca sale en las respuestas (ver defaultScope).
    passwordHash: { type: DataTypes.STRING(255), allowNull: true },
  },
  {
    sequelize,
    tableName: "usuarios",
    defaultScope: { attributes: { exclude: ["passwordHash", "createdAt", "updatedAt"] } },
  }
);