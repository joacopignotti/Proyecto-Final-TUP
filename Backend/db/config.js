// Configuración de sequelize-cli (migraciones y seeders). Lee las mismas
// variables que la API (Backend/.env en local, panel de Render en producción).
require("dotenv").config();

const ssl = process.env.DB_SSL === "true"
  ? { ssl: { require: true, rejectUnauthorized: false } }
  : {};

const conexion = process.env.DATABASE_URL
  ? { use_env_variable: "DATABASE_URL" }
  : {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || "taller",
      username: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "",
    };

const config = {
  ...conexion,
  dialect: "postgres",
  dialectOptions: ssl,
  migrationStorageTableName: "sequelize_meta",
  seederStorage: "sequelize",
  seederStorageTableName: "sequelize_seeds",
  logging: false,
};

module.exports = { development: config, test: config, production: config };