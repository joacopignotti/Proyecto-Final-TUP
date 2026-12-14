import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Listable } from '../../services/crudService'
import type { ListParams } from '../../types/api'
import type { Columna } from '../../types/tabla'
import { BotonExportar } from './BotonExportar'

// No queremos descargar archivos de verdad: se reemplazan las funciones que generan el archivo.
const { descargarXlsx, descargarPdf } = vi.hoisted(() => ({
  descargarXlsx: vi.fn(async () => {}),
  descargarPdf: vi.fn(async () => {}),
}))
vi.mock('../../services/exportService', async (original) => ({
  ...(await original<typeof import('../../services/exportService')>()),
  descargarXlsx,
  descargarPdf,
}))

interface Repuesto {
  id: number
  nombre: string
}

// 250 registros: con páginas de 100, exportar todo necesita 3 pedidos.
const TODOS: Repuesto[] = Array.from({ length: 250 }, (_, i) => ({
  id: i + 1,
  nombre: i < 3 ? `Pantalla ${i + 1}` : `Repuesto ${i + 1}`,
}))

const crearService = () => {
  const listar = vi.fn(async (params: ListParams = {}) => {
    const { page = 1, limit = 10, q } = params
    const filtrados = q ? TODOS.filter((r) => r.nombre.toLowerCase().includes(q.toLowerCase())) : TODOS
    return {
      items: filtrados.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: filtrados.length, totalPages: Math.max(1, Math.ceil(filtrados.length / limit)) },
    }
  })
  return { service: { listar } as Listable<Repuesto>, listar }
}

const columnas: Columna<Repuesto>[] = [
  { clave: 'id', titulo: 'ID' },
  { clave: 'nombre', titulo: 'Nombre' },
]

describe('BotonExportar', () => {
  beforeEach(() => {
    descargarXlsx.mockClear()
    descargarPdf.mockClear()
  })

  it('exporta a Excel solo lo filtrado por la búsqueda', async () => {
    const { service, listar } = crearService()
    render(
      <BotonExportar service={service} columnas={columnas} nombreArchivo="reporte-repuestos" consulta={{ q: 'pantalla', page: 2 }} />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Excel' }))

    await waitFor(() => expect(descargarXlsx).toHaveBeenCalledTimes(1))
    // La búsqueda viaja al backend y se pide desde la página 1.
    expect(listar).toHaveBeenCalledWith(expect.objectContaining({ q: 'pantalla', page: 1, limit: 100 }))
    const [, , filas] = descargarXlsx.mock.calls[0] as unknown as [string, unknown, Repuesto[]]
    expect(filas).toHaveLength(3)
  })

  it('exporta a PDF todos los registros recorriendo todas las páginas', async () => {
    const { service, listar } = crearService()
    render(
      <BotonExportar service={service} columnas={columnas} nombreArchivo="reporte-repuestos" consulta={{ q: 'pantalla' }} />,
    )

    await userEvent.selectOptions(screen.getByLabelText('Exportar'), 'todo')
    await userEvent.click(screen.getByRole('button', { name: 'PDF' }))

    await waitFor(() => expect(descargarPdf).toHaveBeenCalledTimes(1))
    expect(listar).toHaveBeenCalledTimes(3) // páginas 1, 2 y 3 de a 100
    expect(listar).not.toHaveBeenCalledWith(expect.objectContaining({ q: 'pantalla' }))
    const [nombre, titulo, , filas] = descargarPdf.mock.calls[0] as unknown as [string, string, unknown, Repuesto[]]
    expect(nombre).toBe('reporte-repuestos')
    expect(titulo).toBe('Reporte repuestos')
    expect(filas).toHaveLength(250)
  })

  it('muestra un error si el backend falla', async () => {
    const service: Listable<Repuesto> = { listar: vi.fn(async () => Promise.reject(new Error('Sin conexión'))) }
    render(<BotonExportar service={service} columnas={columnas} nombreArchivo="reporte" />)

    await userEvent.click(screen.getByRole('button', { name: 'Excel' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Sin conexión')
    expect(descargarXlsx).not.toHaveBeenCalled()
  })
})
