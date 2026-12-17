import { useState } from 'react'
import type { Calculadora, Campo, Valores } from './tipos'
import { evaluar, prellenar } from './evaluar'
import { usePaciente } from '../paciente/PacienteContext'
import { parseNumero } from '../lib/numero'
import { Fuentes } from '../ui/comunes'
import { BotonCopiar } from '../ui/BotonCopiar'

function textoInicial(calc: Calculadora, v: Valores): Record<string, string> {
  const t: Record<string, string> = {}
  for (const c of calc.campos)
    if (c.tipo === 'numero' && typeof v[c.id] === 'number') t[c.id] = String(v[c.id]).replace('.', ',')
  return t
}

function CampoUI({
  c,
  valor,
  texto,
  error,
  set,
  setTexto,
}: {
  c: Campo
  valor: Valores[string]
  texto: string
  error?: string
  set(v: Valores[string]): void
  setTexto(t: string): void
}) {
  const ayuda = c.ayuda && <small className="ayuda">{c.ayuda}</small>
  if (c.tipo === 'booleano')
    return (
      <label className="campo campo-bool">
        <input type="checkbox" checked={valor === true} onChange={(e) => set(e.target.checked)} />
        <span>
          {c.etiqueta}
          {c.puntos !== undefined && c.puntos !== 1 && (
            <span className="pts"> +{String(c.puntos).replace('.', ',')}</span>
          )}
          {ayuda}
        </span>
      </label>
    )
  if (c.tipo === 'numero')
    return (
      <div className="campo">
        <label htmlFor={`f-${c.id}`}>
          {c.etiqueta} <span className="unidad">({c.unidad})</span>
          {c.opcional && <span className="unidad"> · opcional</span>}
        </label>
        <input
          id={`f-${c.id}`}
          inputMode="decimal"
          value={texto}
          aria-invalid={!!error}
          onChange={(e) => setTexto(e.target.value)}
        />
        {ayuda}
        {error && <small className="error">{error}</small>}
      </div>
    )
  if (c.tipo === 'fecha')
    return (
      <div className="campo">
        <label htmlFor={`f-${c.id}`}>{c.etiqueta}</label>
        <input
          id={`f-${c.id}`}
          type="date"
          value={typeof valor === 'string' ? valor : ''}
          aria-invalid={!!error}
          onChange={(e) => set(e.target.value || null)}
        />
        {ayuda}
        {error && <small className="error">{error}</small>}
      </div>
    )
  const opciones =
    c.tipo === 'sexo'
      ? [
          { valor: 'F', etiqueta: 'Femenino', puntos: null },
          { valor: 'M', etiqueta: 'Masculino', puntos: null },
        ]
      : c.opciones
  return (
    <fieldset className="campo">
      <legend>{c.etiqueta}</legend>
      {ayuda}
      <div className="opciones">
        {opciones.map((o) => (
          <button key={o.valor} type="button" aria-pressed={valor === o.valor} onClick={() => set(o.valor)}>
            {o.etiqueta}
            {o.puntos !== null && <span className="pts"> {String(o.puntos).replace('.', ',')}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function FormCalculadora({ calc }: { calc: Calculadora }) {
  const { paciente } = usePaciente()
  // Lo ingresado a mano manda; los campos no tocados siguen al contexto del paciente.
  const [propios, setPropios] = useState<Valores>({})
  const [textosPropios, setTextosPropios] = useState<Record<string, string>>({})
  const desdeContexto = prellenar(calc, paciente)
  const valores: Valores = { ...desdeContexto, ...propios }
  const textos = { ...textoInicial(calc, desdeContexto), ...textosPropios }
  const ev = evaluar(calc, valores)
  const errores = ev.estado === 'invalido' ? ev.errores : {}

  const setTexto = (id: string, t: string) => {
    setTextosPropios((x) => ({ ...x, [id]: t }))
    const n = parseNumero(t)
    setPropios((v) => ({ ...v, [id]: t.trim() === '' ? null : (n ?? Number.NaN) }))
  }

  return (
    <div className="calculadora">
      {calc.nota && <p className="nota-calc">ℹ {calc.nota}</p>}
      <form onSubmit={(e) => e.preventDefault()}>
        {calc.campos.map((c) => (
          <CampoUI
            key={c.id}
            c={c}
            valor={valores[c.id] ?? null}
            texto={textos[c.id] ?? ''}
            error={errores[c.id]}
            set={(v) => setPropios((x) => ({ ...x, [c.id]: v }))}
            setTexto={(t) => setTexto(c.id, t)}
          />
        ))}
      </form>
      {ev.estado === 'ok' ? (
        <section
          className={`resultado nivel-${ev.resultado.nivel}`}
          data-testid="resultado"
          aria-live="polite"
        >
          <div className="resultado-valor">
            {ev.resultado.valorTexto} · <strong>{ev.resultado.tramo}</strong>
          </div>
          {ev.resultado.interpretacion && <p>{ev.resultado.interpretacion}</p>}
          {ev.resultado.conducta && (
            <p>
              <strong>Conducta sugerida:</strong> {ev.resultado.conducta}
            </p>
          )}
          <BotonCopiar texto={ev.resultado.textoFicha} etiqueta="Copiar para ficha" />
        </section>
      ) : (
        ev.estado === 'incompleto' && <p className="pendiente">Complete los campos para ver el resultado.</p>
      )}
      <Fuentes fuentes={calc.fuentes} revisado={calc.revisado} />
    </div>
  )
}
