import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Repuesto } from '../src/models/Repuesto'

type DatosRepuesto = Omit<Repuesto, 'id'>

describe('RepuestoService - CRUD y validaciones', () => {
  let repuestoService:
    typeof import('../src/services/repuestoService').repuestoService

  beforeEach(async () => {
    vi.resetModules()

    const modulo = await import(
      '../src/services/repuestoService'
    )

    repuestoService = modulo.repuestoService
  })

  const nuevoRepuesto = (
    cambios: Partial<DatosRepuesto> = {}
  ): DatosRepuesto => ({
    codigo: 'BAT-G32-TEST',
    nombre: 'Batería Moto G32 de prueba',
    costo: 25000,
    stock: 10,
    activo: true,
    ...cambios,
  })

  // TEST 1: LISTAR
  it('lista los repuestos existentes', async () => {
    const resultado = await repuestoService.listar({
      page: 1,
      limit: 10,
      order: 'asc',
    })

    expect(resultado.data).toHaveLength(10)
    expect(resultado.data[0].codigo).toBe('PAN-G32')
    expect(resultado.meta.total).toBe(15)
  })

  // TEST 2: OBTENER
  it('obtiene un repuesto por su ID', async () => {
    const repuesto = await repuestoService.obtener(1)

    expect(repuesto.nombre).toBe('Pantalla Moto G32')
    expect(repuesto.costo).toBe(48000)
  })

  // TEST 3: CREAR
  it('crea un repuesto correctamente', async () => {
    const creado = await repuestoService.crear(nuevoRepuesto())

    expect(creado.id).toBeGreaterThan(15)
    expect(creado.codigo).toBe('BAT-G32-TEST')
    expect(creado.stock).toBe(10)
    expect((await repuestoService.obtener(creado.id)).nombre)
      .toBe('Batería Moto G32 de prueba')
  })

  // TEST 4: ACTUALIZAR
  it('actualiza el costo y el stock', async () => {
    const actualizado = await repuestoService.actualizar(1, {
      costo: 50000,
      stock: 8,
    })

    expect(actualizado.costo).toBe(50000)
    expect(actualizado.stock).toBe(8)
  })

  // TEST 5: ELIMINAR
  it('elimina un repuesto existente', async () => {
    await repuestoService.eliminar(1)

    await expect(repuestoService.obtener(1))
      .rejects.toThrow('Repuesto no encontrado')
  })

  // TEST 6: NO ENCONTRADO
  it('rechaza consultar un repuesto inexistente', async () => {
    await expect(repuestoService.obtener(9999))
      .rejects.toThrow('Repuesto no encontrado')
  })

  // TEST 7: CÓDIGO DUPLICADO
  it('rechaza códigos duplicados', async () => {
    await expect(repuestoService.crear(
        nuevoRepuesto({ codigo: 'pan-g32' })
      )
    ).rejects.toThrow('Ya existe un repuesto con ese código')
  })

  // TEST 8: COSTO NEGATIVO
  it('rechaza costos negativos', async () => {
    await expect(repuestoService.crear(
        nuevoRepuesto({ costo: -500 })
      )
    ).rejects.toThrow('El costo debe ser un número no negativo')
  })

  // TEST 9: STOCK NEGATIVO
  it('rechaza stock negativo', async () => {
    await expect(repuestoService.crear(
        nuevoRepuesto({ stock: -1 })
      )
    ).rejects.toThrow('El stock debe ser un entero no negativo')
  })

  // TEST 10: STOCK DECIMAL
  it('rechaza stock con decimales', async () => {
    await expect(repuestoService.crear(
        nuevoRepuesto({ stock: 2.5 })
      )
    ).rejects.toThrow('El stock debe ser un entero no negativo')
  })

  // TEST 11: NOMBRE VACÍO
  it('rechaza nombres vacíos', async () => {
    await expect(repuestoService.crear(
        nuevoRepuesto({ nombre: '   ' })
      )
    ).rejects.toThrow('El nombre es obligatorio')
  })

  // TEST 12: VALIDAR ACTUALIZACIÓN
  it('rechaza actualizar con costo negativo', async () => {
    await expect(repuestoService.actualizar(1, { costo: -1000 })
    ).rejects.toThrow('El costo debe ser un número no negativo')

    expect((await repuestoService.obtener(1)).costo).toBe(48000)
  })

  // TEST 13: NORMALIZAR CÓDIGO
  it('normaliza el código y nombre del repuesto', async () => {
    const creado = await repuestoService.crear(
      nuevoRepuesto({
        codigo: '  bat-g32-test  ',
        nombre: '  Batería Moto G32 de prueba  ',
      })
    )

    expect(creado.codigo).toBe('BAT-G32-TEST')
    expect(creado.nombre).toBe('Batería Moto G32 de prueba')
  })
})
