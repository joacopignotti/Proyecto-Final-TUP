/** Formatos para mostrar datos en pantalla y en los reportes (Excel y PDF). */

const moneda = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

/**
 * 48000 → "$ 48.000"
 * Intl separa el "$" con un espacio especial (no separable, \u00a0); se cambia
 * por uno común para que se vea bien en el PDF y se pueda buscar en los tests.
 */
export const formatearMoneda = (valor: number): string => moneda.format(valor).replace(/\u00a0/g, ' ')

/** "2026-12-14T10:30:00.000Z" → "14/12/2026" */
export const formatearFecha = (iso: string): string => new Date(iso).toLocaleDateString('es-AR')

/** true → "Sí", false → "No" */
export const siNo = (valor: boolean): string => (valor ? 'Sí' : 'No')
