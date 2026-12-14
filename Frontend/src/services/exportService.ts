import writeXlsxFile from 'write-excel-file/universal'
import type { Listable } from './crudService'
import type { ListParams } from '../types/api'
import type { Columna } from '../types/tabla'

type Celda = string | number | boolean | null

/** Qué se exporta: lo que coincide con la búsqueda y los filtros, o la tabla entera. */
export type Alcance = 'filtrado' | 'todo'

/** La API devuelve como máximo 100 registros por página. */
const LIMITE_API = 100

const valorCelda = <T>(columna: Columna<T>, fila: T): Celda => {
  if (columna.exportar) return columna.exportar(fila)
  const valor = (fila as Record<string, unknown>)[columna.clave]
  if (valor === undefined || valor === null) return null
  if (typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean') return valor
  return JSON.stringify(valor)
}

const descargar = (blob: Blob, nombreArchivo: string) => {
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombreArchivo
  enlace.click()
  URL.revokeObjectURL(url)
}

/**
 * Trae del backend TODOS los registros a exportar, recorriendo las páginas de a 100.
 * - 'filtrado': respeta la búsqueda (q), los filtros y el orden que se están viendo.
 * - 'todo': solo respeta el orden; ignora búsqueda y filtros.
 */
export async function obtenerFilasParaExportar<T>(
  service: Listable<T>,
  consulta: ListParams = {},
  alcance: Alcance = 'filtrado',
): Promise<T[]> {
  const base: ListParams =
    alcance === 'todo' ? { sortBy: consulta.sortBy, order: consulta.order } : { ...consulta }

  // La primera página dice cuántas páginas hay en total.
  const primera = await service.listar({ ...base, page: 1, limit: LIMITE_API })
  const filas: T[] = [...primera.items]

  for (let pagina = 2; pagina <= primera.meta.totalPages; pagina++) {
    const { items } = await service.listar({ ...base, page: pagina, limit: LIMITE_API })
    filas.push(...items)
  }

  return filas
}

/** Descarga un .xlsx con una fila por registro y una columna por `Columna`. */
export async function descargarXlsx<T>(
  nombreArchivo: string,
  columnas: Columna<T>[],
  filas: T[],
): Promise<void> {
  const encabezado = columnas.map((c) => ({ value: c.titulo, fontWeight: 'bold' as const }))
  const datos = filas.map((fila) => columnas.map((c) => valorCelda(c, fila)))
  const blob = await writeXlsxFile([encabezado, ...datos]).toBlob()
  descargar(blob, nombreArchivo.endsWith('.xlsx') ? nombreArchivo : `${nombreArchivo}.xlsx`)
}

/** Descarga un .pdf con un título, la fecha y una tabla con los registros. */
export async function descargarPdf<T>(
  nombreArchivo: string,
  titulo: string,
  columnas: Columna<T>[],
  filas: T[],
): Promise<void> {
  // Import dinámico: jsPDF pesa, así que se baja recién cuando alguien exporta.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])

  // Con muchas columnas, la hoja va apaisada para que entren.
  const doc = new jsPDF({ orientation: columnas.length > 5 ? 'landscape' : 'portrait' })

  doc.setFontSize(14)
  doc.text(titulo, 14, 15)
  doc.setFontSize(9)
  doc.text(`Generado el ${new Date().toLocaleString('es-AR')} · ${filas.length} registros`, 14, 21)

  autoTable(doc, {
    startY: 26,
    head: [columnas.map((c) => c.titulo)],
    body: filas.map((fila) => columnas.map((c) => String(valorCelda(c, fila) ?? ''))),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [40, 40, 40] },
  })

  descargar(doc.output('blob'), nombreArchivo.endsWith('.pdf') ? nombreArchivo : `${nombreArchivo}.pdf`)
}
