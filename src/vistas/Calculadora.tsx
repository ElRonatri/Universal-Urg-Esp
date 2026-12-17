import { calculadoraPorId } from '../calculadoras/catalogo'
import { FormCalculadora } from '../calculadoras/FormCalculadora'
import { usePaciente } from '../paciente/PacienteContext'

export function Calculadora({ id }: { id: string }) {
  const { paciente } = usePaciente()
  const calc = calculadoraPorId(id)
  if (!calc)
    return (
      <section>
        <h1>Calculadora no encontrada</h1>
        <a href="#/calc">Ver todas</a>
      </section>
    )
  return (
    <section>
      <a href="#/calc" className="volver">
        ← Scores
      </a>
      <h1>{calc.nombre}</h1>
      <p className="poblacion">{calc.poblacion}</p>
      {/* key: al cambiar de paciente se reinicia el formulario con el nuevo contexto */}
      <FormCalculadora key={`${calc.id}-${paciente.guardadoEn === 0 ? 'vacio' : 'p'}`} calc={calc} />
    </section>
  )
}
