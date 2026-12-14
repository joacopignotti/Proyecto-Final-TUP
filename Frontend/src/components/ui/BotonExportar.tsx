import { useState } from 'react'
import type { Listable } from '../../services/crudService'
import { type Alcance, descargarPdf, descargarXlsx, obtenerFilasParaExportar } from '../../services/exportService'
import type { ListParams } from '../../types/api'
import type { Columna } from '../../types/tabla'

interface Props<T> {
  service: Listable<T>
  columnas: Columna<T>[]
  /** Nombre del archivo sin extensión: "reporte-clientes". También se usa como título del PDF. */
  nombreArchivo: string
  /** Búsqueda y filtros vigentes: con "Lo filtrado" el reporte trae lo mismo que se está viendo. */
  consulta?: ListParams
}

type Formato = 'xlsx' | 'pdf'

/** "reporte-clientes" → "Reporte clientes" */
const tituloDesde = (nombre: string) => {
  const texto = nombre.replace(/[-_]+/g, ' ').trim()
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/**
 * Exporta el listado a Excel o PDF. El usuario elige si exporta lo filtrado
 * (búsqueda y filtros actuales) o todos los registros. Los datos los trae el backend.
 */
export function BotonExportar<T>({ service, columnas, nombreArchivo, consulta }: Props<T>) {
  const [alcance, setAlcance] = useState<Alcance>('filtrado')
  const [exportando, setExportando] = useState<Formato | null>(null)
  const [error, setError] = useState('')

  const exportar = async (formato: Formato) => {
    setExportando(formato)
    setError('')
    try {
      const filas = await obtenerFilasParaExportar(service, consulta, alcance)
      if (formato === 'xlsx') await descargarXlsx(nombreArchivo, columnas, filas)
      else await descargarPdf(nombreArchivo, tituloDesde(nombreArchivo), columnas, filas)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar el reporte')
    } finally {
      setExportando(null)
    }
  }

  return (
    <div className="exportar">
      <label className="exportar__alcance">
        Exportar
        <select value={alcance} onChange={(e) => setAlcance(e.target.value as Alcance)}>
          <option value="filtrado">Lo filtrado</option>
          <option value="todo">Todos los registros</option>
        </select>
      </label>
      <button
        type="button"
        className="btn btn--secundario"
        disabled={exportando !== null}
        onClick={() => exportar('xlsx')}
      >
        {exportando === 'xlsx' ? 'Generando…' : 'Excel'}
      </button>
      <button
        type="button"
        className="btn btn--secundario"
        disabled={exportando !== null}
        onClick={() => exportar('pdf')}
      >
        {exportando === 'pdf' ? 'Generando…' : 'PDF'}
      </button>
      {error && (
        <span className="aviso aviso--error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
