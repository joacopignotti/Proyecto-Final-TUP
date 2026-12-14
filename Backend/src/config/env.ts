import dotenv from "dotenv";

// Lee Backend/.env (si existe). En Render las variables se cargan desde el panel.
dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT) || 3000,
  // Origen permitido por CORS. Vacío = se permite cualquiera (solo desarrollo).
  corsOrigin: process.env.CORS_ORIGIN ?? "",

  db: {
    // true = los repositorios que ya tienen modelo Sequelize usan la base.
    // false = todo sigue en memoria (tests, o probar sin Postgres).
    // Los tests (Vitest) siempre usan memoria, aunque el .env diga true.
    enabled: process.env.DB_ENABLED === "true" && process.env.VITEST !== "true",
    // Si está, tiene prioridad sobre DB_HOST/DB_PORT/... (Render la da armada).
    url: process.env.DATABASE_URL ?? "",
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME ?? "taller",
    user: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "",
    ssl: process.env.DB_SSL === "true",
  },
};

export const isProduction = env.nodeEnv === "production";