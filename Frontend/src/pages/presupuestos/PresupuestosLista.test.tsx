import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { presupuestoService } from '../../services/presupuestoService'
import type { Presupuesto } from '../../types/presupuesto'
import { formatearFecha, formatearMoneda } from '../../utils/formato'
import PresupuestosLista from './PresupuestosLista'

const presupuestos: Presupuesto[] = [
  {
    id: 1,
    ordenId: 4,
    manoDeObra: 15000,
    items: [{ id: 1, repuestoId: 1, cantidad: 1, costoUnitario: 48000 }],
    total: 63000,
    estado: 'aprobado',
    createdAt: '2026-10-03T15:00:00.000Z',
  },
  {
    id: 2,
    ordenId: 7,
    manoDeObra: 22000,
    items: [],
    total: 22000,
    estado: 'pendiente',
    createdAt: '2026-11-18T15:00:00.000Z',
  },
]

describe('PresupuestosLista', () => {
  afterEach(() => vi.restoreAllMocks())

  it('muestra cada presupuesto con importes, estado y fecha legibles', async () => {
    vi.spyOn(presupuestoService, 'listar').mockResolvedValue({
      items: presupuestos,
      meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
    })

    render(
      <MemoryRouter>
        <PresupuestosLista />
      </MemoryRouter>,
    )

    const fila = (await screen.findByText('#4')).closest('tr')!
    expect(within(fila).getByText(formatearMoneda(15000))).toBeTruthy()
    expect(within(fila).getByText(formatearMoneda(63000))).toBeTruthy()
    expect(within(fila).getByText('Aprobado')).toBeTruthy()
    expect(within(fila).getByText(formatearFecha('2026-10-03T15:00:00.000Z'))).toBeTruthy()

    expect(within(screen.getByText('#7').closest('tr')!).getByText('Pendiente')).toBeTruthy()
    expect(screen.getByText('1–2 de 2 presupuestos')).toBeTruthy()
  })

  it('tiene los accesos para crear un presupuesto y ver los repuestos', async () => {
    vi.spyOn(presupuestoService, 'listar').mockResolvedValue({
      items: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
    })

    render(
      <MemoryRouter>
        <PresupuestosLista />
      </MemoryRouter>,
    )

    expect(await screen.findByText('No se encontraron presupuestos.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Nuevo presupuesto' }).getAttribute('href')).toBe('/presupuestos/nuevo')
    expect(screen.getByRole('link', { name: 'Ver repuestos' }).getAttribute('href')).toBe('/presupuestos/repuestos')
  })
})
