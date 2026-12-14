import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ordenService } from '../../services/ordenService'
import { presupuestoService } from '../../services/presupuestoService'
import { repuestoService } from '../../services/repuestoService'
import type { Orden } from '../../types/orden'
import type { Presupuesto } from '../../types/presupuesto'
import type { Repuesto } from '../../types/repuesto'
import PresupuestoForm from './PresupuestoForm'

const orden = (id: number, estado: Orden['estado']): Orden => ({
  id,
  codigo: `OT-2026-000${id}`,
  equipoId: 1,
  tecnicoId: null,
  estado,
  diagnostico: '',
  fallas: '',
  trabajoRealizado: '',
  fechaIngreso: '2026-10-01T12:00:00.000Z',
  fechaEntrega: null,
  bitacora: [],
})

// Orden 1: ya tiene presupuesto. Orden 2: disponible. Orden 3: cancelada.
const ordenes = [orden(1, 'en_diagnostico'), orden(2, 'recibido'), orden(3, 'cancelada')]

const repuestos: Repuesto[] = [
  { id: 1, codigo: 'PAN-G32', nombre: 'Pantalla Moto G32', costo: 48000, stock: 5, activo: true },
  { id: 2, codigo: 'BAT-IP11', nombre: 'Batería iPhone 11', costo: 65000, stock: 3, activo: false },
]

const existentes: Presupuesto[] = [
  { id: 1, ordenId: 1, manoDeObra: 0, items: [], total: 0, estado: 'pendiente', createdAt: '2026-10-01T12:00:00.000Z' },
]

const pagina = <T,>(items: T[]) => ({ items, meta: { page: 1, limit: 100, total: items.length, totalPages: 1 } })

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={['/presupuestos/nuevo']}>
      <Routes>
        <Route path="/presupuestos/nuevo" element={<PresupuestoForm />} />
        <Route path="/presupuestos" element={<p>Listado de presupuestos</p>} />
      </Routes>
    </MemoryRouter>,
  )

/** Agrega un ítem con el repuesto 1 y la cantidad indicada. */
const agregarPantalla = async (cantidad: string) => {
  await userEvent.click(screen.getByRole('button', { name: 'Agregar repuesto' }))
  await userEvent.selectOptions(screen.getByLabelText('Repuesto'), '1')
  const inputCantidad = screen.getByLabelText('Cantidad')
  await userEvent.clear(inputCantidad)
  await userEvent.type(inputCantidad, cantidad)
}

describe('PresupuestoForm', () => {
  let crear: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.spyOn(ordenService, 'listar').mockResolvedValue(pagina(ordenes))
    vi.spyOn(repuestoService, 'listar').mockResolvedValue(pagina(repuestos))
    vi.spyOn(presupuestoService, 'listar').mockResolvedValue(pagina(existentes))
    crear = vi.spyOn(presupuestoService, 'crear').mockResolvedValue({ ...existentes[0], id: 2, ordenId: 2 })
  })

  afterEach(() => vi.restoreAllMocks())

  it('solo ofrece órdenes sin presupuesto y no canceladas, y solo repuestos activos', async () => {
    renderizar()

    const selectOrden = await screen.findByLabelText('Orden de trabajo')
    const opciones = Array.from((selectOrden as HTMLSelectElement).options).map((o) => o.textContent)
    expect(opciones).toEqual(['Seleccionar una orden', 'Orden #2 - OT-2026-0002'])

    await userEvent.click(screen.getByRole('button', { name: 'Agregar repuesto' }))
    const repuestosOfrecidos = Array.from((screen.getByLabelText('Repuesto') as HTMLSelectElement).options).map(
      (o) => o.value,
    )
    expect(repuestosOfrecidos).toEqual(['0', '1']) // el 2 está inactivo
  })

  it('no deja guardar sin elegir una orden', async () => {
    renderizar()
    await screen.findByLabelText('Orden de trabajo')

    await userEvent.click(screen.getByRole('button', { name: 'Crear presupuesto' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Seleccioná una orden válida sin presupuesto.')
    expect(crear).not.toHaveBeenCalled()
  })

  it('no deja pedir más unidades que el stock', async () => {
    renderizar()
    await userEvent.selectOptions(await screen.findByLabelText('Orden de trabajo'), '2')
    await agregarPantalla('9') // hay 5

    await userEvent.click(screen.getByRole('button', { name: 'Crear presupuesto' }))

    expect((await screen.findByRole('alert')).textContent).toBe('La cantidad de un repuesto supera el stock disponible.')
    expect(crear).not.toHaveBeenCalled()
  })

  it('calcula el total, crea el presupuesto y vuelve al listado', async () => {
    renderizar()
    await userEvent.selectOptions(await screen.findByLabelText('Orden de trabajo'), '2')

    const manoDeObra = screen.getByLabelText('Mano de obra ($)')
    await userEvent.clear(manoDeObra)
    await userEvent.type(manoDeObra, '10000')
    await agregarPantalla('2')

    // 10.000 + 2 × 48.000 = 106.000
    expect(screen.getByRole('heading', { name: /Total/ }).textContent).toBe(`Total: $${(106000).toLocaleString('es-AR')}`)

    await userEvent.click(screen.getByRole('button', { name: 'Crear presupuesto' }))

    expect(await screen.findByText('Listado de presupuestos')).toBeTruthy()
    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({
        ordenId: 2,
        manoDeObra: 10000,
        items: [expect.objectContaining({ repuestoId: 1, cantidad: 2, costoUnitario: 48000 })],
      }),
    )
  })
})
