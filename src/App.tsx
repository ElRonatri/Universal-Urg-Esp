import { PacienteProvider } from './paciente/PacienteContext'
import { Layout } from './ui/Layout'
import { useRuta } from './ui/ruta'
import { Inicio } from './vistas/Inicio'
import { Calculadoras } from './vistas/Calculadoras'
import { Calculadora } from './vistas/Calculadora'
import { Placeholder } from './vistas/Placeholder'
import { Farmacos } from './vistas/Farmacos'
import './ui/theme.css'

function Rutas() {
  const { partes } = useRuta()
  const [seccion = '', id] = partes
  let vista
  switch (seccion) {
    case 'calc':
      vista = id ? <Calculadora id={id} /> : <Calculadoras />
      break
    case 'farmacos':
      vista = <Farmacos id={id} />
      break
    case 'dx':
      vista = <Placeholder titulo="Apoyo diagnóstico" fase={5} />
      break
    case 'interacciones':
      vista = <Placeholder titulo="Interacciones" fase={4} />
      break
    case 'alta':
      vista = <Placeholder titulo="Alta e indicaciones" fase={2} />
      break
    default:
      vista = <Inicio />
  }
  return <Layout seccion={seccion}>{vista}</Layout>
}

export default function App() {
  return (
    <PacienteProvider>
      <Rutas />
    </PacienteProvider>
  )
}
