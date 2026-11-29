# Backend

API REST con Node.js, Express 5 y TypeScript. Por ahora responde con datos mock; la estructura está pensada para pasar a Sequelize + base de datos sin tocar el front.

```
src/
  config/        variables de entorno (env.ts)
  routes/v1/     un router por entidad, registrados en index.ts
  controllers/   leen la request y responden
  services/      lógica de negocio (sobre los repositorios)
  repositories/  acceso a datos (hoy en memoria, mañana Sequelize)
  models/        interfaces TypeScript de cada entidad
  mocks/         datos de ejemplo
  middlewares/   notFound y errorHandler
  utils/         apiResponse, httpError, paginate y la base del CRUD
                 (memoryRepository, crudService, crudController, crudRouter)
```

## Uso

```bash
cp sample.env .env
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm start
```
## Variables de entorno (`sample.env`)

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto donde escucha el servidor Express |
| `NODE_ENV` | `development` | Entorno de ejecución (`development` / `production`) |
| `CORS_ORIGIN` | `http://localhost:5173` (sample.env) | Origen del frontend permitido (vacío habilita cualquiera en local) |

## Endpoints actuales

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/v1/health` | Estado de la API |
| POST | `/api/v1/auth/login` | Login simulado (`{ email, password }`) |
| POST | `/api/v1/auth/register` | Alta simulada en memoria; no persiste tras reiniciar el servidor |
| POST | `/api/v1/auth/recuperar-password` | Simulado, no envía mails |
| GET, POST, PUT/PATCH, DELETE | `/api/v1/clientes`, `/equipos`, `/ordenes`, `/repuestos`, `/presupuestos` | CRUD de cada entidad (listado con `page`, `limit`, `sortBy`, `order`, `q` y filtros). Los datos viven en memoria hasta reiniciar el servidor |
| GET | `/api/v1/seguimiento/:codigo` | Consulta pública del estado de una orden por código (sin token) |
| GET | `/api/v1/estadisticas` | Métricas y resumen del taller para el dashboard |
| GET, POST, PUT/PATCH, DELETE | `/api/v1/usuarios` | Gestión de usuarios del sistema (solo administrador) |

Las pautas para sumar entidades y el formato de respuesta están en el [README de la raíz](../README.md).
