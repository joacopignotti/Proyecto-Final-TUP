import { usuarioRepository } from "../repositories/usuarioRepository";
import { Rol, Usuario } from "../models/Usuario";
import { HttpError } from "../utils/httpError";

const ROLES_VALIDOS: Rol[] = ["administrador", "tecnico"];

export interface CrearUsuarioInput {
  nombre: string;
  apellido: string;
  email: string;
  rol?: Rol;
  activo?: boolean;
}

export interface ActualizarUsuarioInput {
  nombre?: string;
  apellido?: string;
  email?: string;
  rol?: Rol;
  activo?: boolean;
}

function validarId(id: number): void {
  if (!Number.isInteger(id) || id < 1) {
    throw HttpError.badRequest("El ID de usuario debe ser válido");
  }
}

function validarRol(rol: Rol): void {
  if (!ROLES_VALIDOS.includes(rol)) {
    throw HttpError.badRequest("El rol debe ser 'administrador' o 'tecnico'");
  }
}

async function obtenerTodos(): Promise<Usuario[]> {
  return (
    await usuarioRepository.list({
      page: 1,
      limit: 10000,
      order: "asc",
    })
  ).data;
}

async function verificarNoEsUltimoAdmin(usuario: Usuario): Promise<void> {
  if (usuario.rol !== "administrador" || !usuario.activo) {
    return;
  }

  const adminsActivos = (await obtenerTodos()).filter(
    (u) => u.rol === "administrador" && u.activo
  ).length;

  if (adminsActivos <= 1) {
    throw HttpError.badRequest(
      "Debe existir al menos un administrador activo en el sistema"
    );
  }
}

export const usuarioService = {
  listar: (): Promise<Usuario[]> => {
    return obtenerTodos();
  },

  obtenerPorId: async (id: number): Promise<Usuario> => {
    validarId(id);
    const usuario = await usuarioRepository.findById(id);
    if (!usuario) {
      throw HttpError.notFound("El usuario no existe");
    }
    return usuario;
  },

  crear: async (datos: CrearUsuarioInput): Promise<Usuario> => {
    const nombre = datos.nombre?.trim();
    const apellido = datos.apellido?.trim();
    const email = datos.email?.trim().toLowerCase();
    const rol: Rol = datos.rol ?? "tecnico";

    if (!nombre || !apellido || !email) {
      throw HttpError.badRequest("Nombre, apellido y email son obligatorios");
    }

    validarRol(rol);

    const emailDuplicado = (await obtenerTodos()).some(
      (u) => u.email.toLowerCase() === email
    );
    if (emailDuplicado) {
      throw HttpError.badRequest("Ya existe un usuario con ese email");
    }

    return usuarioRepository.create({
      nombre,
      apellido,
      email,
      rol,
      activo: datos.activo ?? true,
    });
  },

  actualizar: async (id: number, cambios: ActualizarUsuarioInput): Promise<Usuario> => {
    const existente = await usuarioService.obtenerPorId(id);

    if (cambios.rol !== undefined) {
      validarRol(cambios.rol);
    }

    const pierdeAdmin =
      (cambios.rol !== undefined && cambios.rol !== "administrador") ||
      cambios.activo === false;

    if (pierdeAdmin) {
      await verificarNoEsUltimoAdmin(existente);
    }

    const payload: ActualizarUsuarioInput = {};

    if (cambios.nombre !== undefined) {
      const nombre = cambios.nombre.trim();
      if (!nombre) {
        throw HttpError.badRequest("El nombre no puede estar vacío");
      }
      payload.nombre = nombre;
    }

    if (cambios.apellido !== undefined) {
      const apellido = cambios.apellido.trim();
      if (!apellido) {
        throw HttpError.badRequest("El apellido no puede estar vacío");
      }
      payload.apellido = apellido;
    }

    if (cambios.email !== undefined) {
      const email = cambios.email.trim().toLowerCase();
      if (!email) {
        throw HttpError.badRequest("El email no puede estar vacío");
      }
      const emailDuplicado = (await obtenerTodos()).some(
        (u) => u.id !== id && u.email.toLowerCase() === email
      );
      if (emailDuplicado) {
        throw HttpError.badRequest("Ya existe un usuario con ese email");
      }
      payload.email = email;
    }

    if (cambios.rol !== undefined) {
      payload.rol = cambios.rol;
    }

    if (cambios.activo !== undefined) {
      payload.activo = cambios.activo;
    }

    const actualizado = await usuarioRepository.update(id, payload);
    if (!actualizado) {
      throw HttpError.notFound("El usuario no existe");
    }

    return actualizado;
  },

  asignarRol: async (id: number, rol: Rol): Promise<Usuario> => {
    validarId(id);
    validarRol(rol);

    const existente = await usuarioRepository.findById(id);
    if (!existente) {
      throw HttpError.notFound("El usuario no existe");
    }

    if (existente.rol === "administrador" && rol !== "administrador") {
      await verificarNoEsUltimoAdmin(existente);
    }

    const actualizado = await usuarioRepository.update(id, { rol });
    if (!actualizado) {
      throw HttpError.notFound("El usuario no existe");
    }

    return actualizado;
  },

  eliminar: async (id: number): Promise<Usuario> => {
    const existente = await usuarioService.obtenerPorId(id);
    await verificarNoEsUltimoAdmin(existente);

    const eliminado = await usuarioRepository.remove(id);
    if (!eliminado) {
      throw HttpError.notFound("El usuario no existe");
    }

    return existente;
  },
};