
import { Link, useNavigate } from 'react-router-dom'
import { ListaPaginada } from '../../components/ui/ListaPaginada'
import { presupuestoService } from '../../services/presupuestoService'
import type { EstadoPresupuesto, Presupuesto } from '../../types/presupuesto'
import type { Columna } from '../../types/tabla'
import { formatearFecha, formatearMoneda } from '../../utils/formato'

const NOMBRE_ESTADO: Record<EstadoPresupuesto, string> = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
}

const orden = (p: Presupuesto) => `#${p.ordenId}`
const manoDeObra = (p: Presupuesto) => formatearMoneda(p.manoDeObra)
const total = (p: Presupuesto) => formatearMoneda(p.total)
const estado = (p: Presupuesto) => NOMBRE_ESTADO[p.estado] ?? p.estado
const fecha = (p: Presupuesto) => formatearFecha(p.createdAt)

// `render` es cómo se ve en la tabla; `exportar`, cómo sale en el Excel y el PDF.
const columnas: Columna<Presupuesto>[] = [
  { clave: 'id', titulo: 'ID', ordenable: true },
  { clave: 'ordenId', titulo: 'Orden', ordenable: true, render: orden, exportar: orden },
  { clave: 'manoDeObra', titulo: 'Mano de obra', ordenable: true, render: manoDeObra, exportar: manoDeObra },
  { clave: 'total', titulo: 'Total', ordenable: true, render: total, exportar: total },
  { clave: 'estado', titulo: 'Estado', ordenable: true, render: estado, exportar: estado },
  { clave: 'createdAt', titulo: 'Fecha de creación', ordenable: true, render: fecha, exportar: fecha },
]

export default function PresupuestosLista() {
  const navigate = useNavigate()

  return (
    <section>
      <h1>Presupuestos</h1>

      <ListaPaginada
        service={presupuestoService}
        columnas={columnas}
        etiqueta="presupuestos"
        placeholderBusqueda="Buscar por estado o número de orden..."
        nombreReporte="presupuestos"
        onFilaClick={(presupuesto) =>
          navigate(`/presupuestos/${presupuesto.id}`)
        }
        acciones={
          <>
            <Link to="/presupuestos/nuevo">
              Nuevo presupuesto
            </Link>

            <Link to="/presupuestos/repuestos">
              Ver repuestos
            </Link>
          </>
        }
      />
    </section>
  )
}
