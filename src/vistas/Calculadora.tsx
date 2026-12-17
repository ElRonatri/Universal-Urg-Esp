import { calculadoraPorId } from '../calculadoras/catalogo'
import { FormCalculadora } from '../calculadoras/FormCalculadora'
import { useEffect } from 'react'
import { usePaciente } from '../paciente/PacienteContext'
import { alternarFavorito, registrarReciente, useFavoritos } from '../db/db'

export function Calculadora({ id }: { id: string }) {
  const { paciente } = usePaciente()
  const calc = calculadoraPorId(id)
  const favoritos = useFavoritos()
  useEffect(() => {
    if (calc) void registrarReciente(calc.id)
  }, [calc])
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
      <div className="titulo-calc">
        <h1>{calc.nombre}</h1>
        <button
          type="button"
          className="estrella"
          aria-label={favoritos.includes(calc.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          aria-pressed={favoritos.includes(calc.id)}
          onClick={() => void alternarFavorito(calc.id)}
        >
          {favoritos.includes(calc.id) ? '★' : '☆'}
        </button>
      </div>
      <p className="poblacion">{calc.poblacion}</p>
      {/* key: al cambiar de paciente se reinicia el formulario con el nuevo contexto */}
      <FormCalculadora key={`${calc.id}-${paciente.guardadoEn === 0 ? 'vacio' : 'p'}`} calc={calc} />
    </section>
  )
}
