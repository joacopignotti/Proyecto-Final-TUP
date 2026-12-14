import { Options, Sequelize } from "sequelize";
import { env } from "../config/env";

const opciones: Options = {
  dialect: "postgres",
  logging: false,
  dialectOptions: env.db.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
  define: {
    // Columnas en snake_case en la base (created_at) y camelCase en el código (createdAt).
    underscored: true,
  },
};

/** Conexión única a la base. Se usa solo si DB_ENABLED=true. */
export const sequelize = env.db.url
  ? new Sequelize(env.db.url, opciones)
  : new Sequelize(env.db.name, env.db.user, env.db.password, {
      ...opciones,
      host: env.db.host,
      port: env.db.port,
    });

/** Verifica la conexión al arrancar. Si falla, el servidor no levanta. */
export const conectarBase = async (): Promise<void> => {
  if (!env.db.enabled) {
    console.warn("DB_ENABLED no es true: se usan los datos en memoria (mocks).");
    return;
  }
  await sequelize.authenticate();
  console.log("Conectado a la base de datos");
};