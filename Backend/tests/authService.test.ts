import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('AuthService - registro e inicio de sesión', () => {
  let authService: typeof import('../src/services/authService')

  beforeEach(async () => {
    // Cada test comienza sin los usuarios registrados
    // por los tests anteriores.
    vi.resetModules()

    authService = await import('../src/services/authService')
  })

  const usuarioValido = () => ({
    nombre: 'Mateo',
    apellido: 'Prueba',
    email: 'mateo.prueba@taller.com',
    password: 'ClaveSegura123',
  })

  // TEST 1: REGISTRAR USUARIO
  it('registra un usuario con rol tecnico', async () => {
    const usuario = await authService.register(usuarioValido())

    expect(usuario.id).toBeGreaterThan(3)
    expect(usuario.email).toBe('mateo.prueba@taller.com')
    expect(usuario.rol).toBe('tecnico')
    expect(usuario.activo).toBe(true)
  })

  // TEST 2: LOGIN DE USUARIO REGISTRADO
  it('permite iniciar sesión con un usuario nuevo', async () => {
    const datos = usuarioValido()

    const usuario = await authService.register(datos)

    const resultado = await authService.login(
      datos.email,
      datos.password
    )

    expect(resultado.usuario.id).toBe(usuario.id)
    expect(resultado.usuario.email).toBe(datos.email)
    expect(resultado.token).toBe(`mock-token-${usuario.id}`)
  })

  // TEST 3: EMAIL DUPLICADO
  it('rechaza registrar dos veces el mismo email', async () => {
    const datos = usuarioValido()

    await authService.register(datos)

    await expect(authService.register({
        ...datos,
        email: 'MATEO.PRUEBA@TALLER.COM',
      })
    ).rejects.toThrow('Ya existe un usuario con ese email')
  })

  // TEST 4: CONTRASEÑA INCORRECTA
  it('rechaza iniciar sesión con contraseña incorrecta', async () => {
    const datos = usuarioValido()

    await authService.register(datos)

    await expect(authService.login(datos.email, 'ClaveIncorrecta')
    ).rejects.toThrow('Email o contraseña incorrectos')
  })

  // TEST 5: CONTRASEÑA CORTA
  it('rechaza registrar contraseñas menores a 8 caracteres', async () => {
    await expect(authService.register({
        ...usuarioValido(),
        password: '1234',
      })
    ).rejects.toThrow('La contraseña debe tener al menos 8 caracteres')
  })

  // TEST 6: USUARIOS ORIGINALES
  it('mantiene el login de los usuarios del mock', async () => {
    const resultado = await authService.login(
      'admin@taller.com',
      'taller123'
    )

    expect(resultado.usuario.id).toBe(1)
    expect(resultado.usuario.rol).toBe('administrador')
  })

  // TEST 7: EMAIL NORMALIZADO
  it('normaliza el email al registrar un usuario', async () => {
    const usuario = await authService.register({
      ...usuarioValido(),
      email: '  MATEO.PRUEBA@TALLER.COM  ',
    })

    expect(usuario.email).toBe('mateo.prueba@taller.com')
  })
})
