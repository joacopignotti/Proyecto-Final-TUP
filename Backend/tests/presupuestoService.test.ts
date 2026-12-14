
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Presupuesto } from '../src/models/Presupuesto'

type DatosPresupuesto = Omit<Presupuesto, 'id'>

describe('PresupuestoService - reglas de negocio', () => {
  let presupuestoService:
    typeof import('../src/services/presupuestoService').presupuestoService

  beforeEach(async () => {
    // Cada test comienza con repositorios nuevos.
    vi.resetModules()

    const modulo = await import(
      '../src/services/presupuestoService'
    )
    presupuestoService = modulo.presupuestoService
  })

  const presupuestoValido = (
    cambios: Partial<DatosPresupuesto> = {}
  ): DatosPresupuesto => ({
    ordenId: 1,
    manoDeObra: 15000,
    items: [],
    total: 15000,
    estado: 'pendiente',
    createdAt: new Date().toISOString(),
    ...cambios,
  })

  // Crea una orden válida sin presupuesto para usar en pruebas.
  const crearOrdenDePrueba = async () => {
    const { ordenRepository } = await import(
      '../src/repositories/ordenRepository'
    )

    const original = await ordenRepository.findById(1)

    if (!original) {
      throw new Error('No existe la orden inicial del mock')
    }

    return ordenRepository.create({
      codigo: 'OT-TEST-0002',
      equipoId: original.equipoId,
      tecnicoId: original.tecnicoId,
      estado: 'recibido',
      diagnostico: '',
      fallas: 'Batería defectuosa',
      trabajoRealizado: '',
      fechaIngreso: new Date().toISOString(),
      fechaEntrega: null,
      bitacora: [],
    })
  }

  it('rechaza una orden inexistente (404)', async () => {
    await expect(presupuestoService.crear(
        presupuestoValido({ ordenId: 9999 })
      )
    ).rejects.toThrow('La orden no existe')
  })

  it('rechaza un presupuesto duplicado (409)', async () => {
    await expect(presupuestoService.crear(
        presupuestoValido({ ordenId: 1 })
      )
    ).rejects.toThrow('La orden ya tiene un presupuesto')
  })

  it('rechaza una mano de obra negativa (400)', async () => {
    const orden = await crearOrdenDePrueba()

    await expect(presupuestoService.crear(
        presupuestoValido({
          ordenId: orden.id,
          manoDeObra: -1000,
        })
      )
    ).rejects.toThrow('La mano de obra debe ser un número no negativo')
  })

  it('rechaza un repuesto inexistente (404)', async () => {
    const orden = await crearOrdenDePrueba()

    await expect(presupuestoService.crear(
        presupuestoValido({
          ordenId: orden.id,
          items: [
            {
              id: 1,
              repuestoId: 9999,
              cantidad: 1,
              costoUnitario: 1000,
            },
          ],
        })
      )
    ).rejects.toThrow('El repuesto 9999 no existe')
  })

  it('rechaza una cantidad superior al stock (400)', async () => {
    const orden = await crearOrdenDePrueba()

    await expect(presupuestoService.crear(
        presupuestoValido({
          ordenId: orden.id,
          items: [
            {
              id: 1,
              repuestoId: 1,
              cantidad: 100000,
              costoUnitario: 48000,
            },
          ],
        })
      )
    ).rejects.toThrow('Stock insuficiente')
  })

  it('calcula el total usando el costo real del repuesto', async () => {
    const orden = await crearOrdenDePrueba()

    const presupuesto = await presupuestoService.crear(
      presupuestoValido({
        ordenId: orden.id,
        manoDeObra: 15000,
        items: [
          {
            id: 1,
            repuestoId: 1,
            cantidad: 2,
            costoUnitario: 1,
          },
        ],
        total: 100,
        estado: 'aprobado',
      })
    )

    expect(presupuesto.items[0].costoUnitario).toBe(48000)
    expect(presupuesto.total).toBe(111000)
    expect(presupuesto.estado).toBe('pendiente')
  })

  it('actualiza mano de obra, estado y recalcula el total', async () => {
    const actualizado = await presupuestoService.actualizar(1, {
      manoDeObra: 20000,
      estado: 'aprobado',
    })

    expect(actualizado.manoDeObra).toBe(20000)
    expect(actualizado.estado).toBe('aprobado')
    expect(actualizado.total).toBe(68000)
  })

  it('rechaza modificar directamente el total', async () => {
    await expect(presupuestoService.actualizar(1, { total: 1 })
    ).rejects.toThrow('Solo se pueden modificar manoDeObra y estado')

    // El presupuesto debe conservar su total original.
    expect((await presupuestoService.obtener(1)).total).toBe(63000)
  })

  describe('stock al aprobar, rechazar y eliminar', () => {
    // El presupuesto 1 (pendiente) usa 1 unidad del repuesto 1, que tiene stock 5.
    const stockRepuesto1 = async () => {
      const { repuestoRepository } = await import('../src/repositories/repuestoRepository')
      return (await repuestoRepository.findById(1))!.stock
    }

    it('descuenta el stock al aprobar', async () => {
      await presupuestoService.actualizar(1, { estado: 'aprobado' })
      expect(await stockRepuesto1()).toBe(4)
    })

    it('devuelve el stock si un aprobado pasa a rechazado', async () => {
      await presupuestoService.actualizar(1, { estado: 'aprobado' })
      await presupuestoService.actualizar(1, { estado: 'rechazado' })
      expect(await stockRepuesto1()).toBe(5)
    })

    it('no descuenta dos veces si se guarda de nuevo como aprobado', async () => {
      await presupuestoService.actualizar(1, { estado: 'aprobado' })
      await presupuestoService.actualizar(1, { estado: 'aprobado', manoDeObra: 1000 })
      expect(await stockRepuesto1()).toBe(4)
    })

    it('devuelve el stock al eliminar un presupuesto aprobado', async () => {
      await presupuestoService.actualizar(1, { estado: 'aprobado' })
      await presupuestoService.eliminar(1)
      expect(await stockRepuesto1()).toBe(5)
    })

    it('no aprueba si no alcanza el stock y no toca nada', async () => {
      const { repuestoRepository } = await import('../src/repositories/repuestoRepository')
      await repuestoRepository.update(1, { stock: 0 })

      await expect(
        presupuestoService.actualizar(1, { estado: 'aprobado' })
      ).rejects.toThrow('Stock insuficiente')

      expect((await presupuestoService.obtener(1)).estado).toBe('pendiente')
      expect(await stockRepuesto1()).toBe(0)
    })
  })
})
