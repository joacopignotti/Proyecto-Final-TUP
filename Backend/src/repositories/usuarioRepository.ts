import { UsuarioModel } from "../db/models/UsuarioModel";
import { usuariosMock } from "../mocks/usuarios";
import { Usuario } from "../models/Usuario";
import { createRepository } from "../utils/createRepository";

/** Con DB_ENABLED=true usa la tabla `usuarios`; si no, los mocks en memoria. */
export const usuarioRepository = createRepository<Usuario>({
  mock: usuariosMock,
  searchFields: ["nombre", "apellido", "email", "rol"],
  model: UsuarioModel,
});