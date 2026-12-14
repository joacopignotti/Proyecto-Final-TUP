import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { repuestoService } from '../../services/repuestoService'
import type { Repuesto } from '../../types/repuesto'
import { formatearMoneda } from '../../utils/formato'
import RepuestosLista from './RepuestosLista'

const repuestos: Repuesto [] = [
  { id: 1, codigo: 'PAN-G32', nombre: 'Pantalla Moto G32', costo: 48000, stock: 5, activo: true },
  { id: 2, codigo: 'BAT-IP11', nombre: 'Batería iPhone 11', costo: 65000, stock: 0, activo: false },
]

/** Reemplaza la llamada al backend: devuelve los repuestos que coinciden con `q`. */
const mockListar = () =>
  vi.spyOn(repuestoService, 'listar').mockImplementation(async (params = {}) => {
    const q = params.q?.toLowerCase()
    const items = q ? repuestos.filter((r) => r.nombre.toLowerCase().includes(q)) : repuestos
    return { items, meta: { page: 1, limit: 10, total: items.length, totalPages: 1 } }
  })

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={['/presupuestos/repuestos']}>
      <Routes>
        <Route path="/presupuestos/repuestos" element={<RepuestosLista />} />
        <Route path="/presupuestos/repuestos/:id" element={<p>Detalle del repuesto</p>} />
      </Routes>
    </MemoryRouter>,
  )

describe('RepuestosLista', () => {
  afterEach(() => vi.restoreAllMocks())

  it('muestra los repuestos con costo en pesos y activo como Sí/No', async () => {
    mockListar()
    renderizar()

    const fila = (await screen.findByText('Pantalla Moto G32')).closest('tr')!
    expect(within(fila).getByText('PAN-G32')).toBeTruthy()
    expect(within(fila).getByText(formatearMoneda(48000))).toBeTruthy()
    expect(within(fila).getByText('Sí')).toBeTruthy()

    const inactivo = screen.getByText('Batería iPhone 11').closest('tr')!
    expect(within(inactivo).getByText('No')).toBeTruthy()
  })

  it('busca en el backend después del debounce', async () => {
    const listar = mockListar()
    renderizar()
    await screen.findByText('Pantalla Moto G32')

    await userEvent.type(screen.getByLabelText('Buscar repuestos'), 'pantalla')

    // Se pide al backend con q=pantalla, una sola vez (no una por letra).
    await waitFor(() => expect(listar).toHaveBeenCalledWith(expect.objectContaining({ q: 'pantalla' })))
    expect(listar.mock.calls.filter(([params]) => params?.q).length).toBe(1)
    await waitFor(() => expect(screen.queryByText('Batería iPhone 11')).toBeNull())
    expect(screen.getByText('Pantalla Moto G32')).toBeTruthy()
  })

  it('abre el detalle al hacer clic en una fila y tiene el enlace para crear', async () => {
    mockListar()
    renderizar()

    expect(screen.getByRole('link', { name: 'Nuevo repuesto' }).getAttribute('href')).toBe(
      '/presupuestos/repuestos/nuevo',
    )

    await userEvent.click(await screen.findByText('Pantalla Moto G32'))
    expect(await screen.findByText('Detalle del repuesto')).toBeTruthy()
  })
})
