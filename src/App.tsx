import { PacienteProvider } from './paciente/PacienteContext'
import { Layout } from './ui/Layout'
import { useRuta } from './ui/ruta'
import { Inicio } from './vistas/Inicio'
import { Calculadoras } from './vistas/Calculadoras'
import { Calculadora } from './vistas/Calculadora'
import { Placeholder } from './vistas/Placeholder'
import { Interacciones } from './vistas/Interacciones'
import { Farmacos } from './vistas/Farmacos'
import { Alta } from './vistas/Alta'
import { Patologias } from './vistas/Patologias'
import { Plantillas } from './vistas/Plantillas'
import { EditorPlantilla } from './vistas/EditorPlantilla'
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
    case 'patologias':
      vista = <Patologias id={id} />
      break
    case 'dx':
      vista = <Placeholder titulo="Apoyo diagnóstico" fase={5} />
      break
    case 'interacciones':
      vista = <Interacciones />
      break
    case 'alta':
      vista = <Alta key={id ?? ''} id={id} />
      break
    case 'plantillas':
      vista = id ? <EditorPlantilla id={id} /> : <Plantillas />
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
