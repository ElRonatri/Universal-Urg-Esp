// Valida la consistencia de los datos clínicos. Uso: npm run validate
import { CATALOGO } from '../src/calculadoras/catalogo'
import { medicamentos } from '../src/pedmed'
import { esquemaMedPed } from '../src/pedmed/schema'
import revision from '../src/data/revision-pedmed.json'
import {
  validarInteracciones,
  contarTodo,
  validarCatalogo,
  validarPatologias,
  validarPlantillas,
  validarRevisionPedmed,
  validarMotivos,
  contarSinFuenteMotivos,
} from './validar'
import motivos from '../src/data/motivos.json'
import patologias from '../src/data/patologias.json'
import farmacosInter from '../src/data/farmacos-interaccion.json'
import interacciones from '../src/data/interacciones.json'
import aditivos from '../src/data/efectos-aditivos.json'
import presentaciones from '../src/data/presentaciones-cl.json'
import { EJEMPLOS } from '../src/plantillas/ejemplos'

const meds = medicamentos()
const errores = [
  ...validarCatalogo(CATALOGO),
  ...validarPlantillas(
    EJEMPLOS,
    meds.map((m) => m.id),
  ),
  ...validarInteracciones(farmacosInter, interacciones, aditivos),
  ...validarMotivos(
    motivos,
    CATALOGO.map((c) => c.id),
    patologias.map((p) => p.id),
  ),
  ...validarPatologias(patologias, presentaciones, meds as any),
  ...validarRevisionPedmed(
    meds.map((m) => m.id),
    revision,
  ),
  ...meds.flatMap((m) => {
    const r = esquemaMedPed.safeParse(m)
    return r.success ? [] : [`PedMed ${m.id}: no cumple el esquema (${r.error.message})`]
  }),
]

if (errores.length) {
  for (const e of errores) console.error(`✗ ${e}`)
  process.exit(1)
}

const calcSinRevisar = CATALOGO.filter((c) => !c.revisado).length
const pedSinRevisar = Object.values(revision as Record<string, { revisado: boolean }>).filter(
  (r) => !r.revisado,
).length
console.log(`✓ ${CATALOGO.length} calculadoras y ${meds.length} fármacos PedMed validados.`)
console.log(`✓ ${EJEMPLOS.length} plantillas de ejemplo validadas.`)
const items = (patologias as { items: unknown[] }[]).flatMap((p) => p.items)
console.log(
  `✓ ${patologias.length} patologías (${items.length} esquemas) y ${presentaciones.length} presentaciones validadas.`,
)
console.log(
  `⚠ Sin revisar: ${calcSinRevisar} calculadoras, ${pedSinRevisar} fármacos PedMed, ${EJEMPLOS.filter((p) => !p.revisado).length} plantillas de ejemplo, ${patologias.filter((p) => !p.revisado).length} patologías, ${presentaciones.filter((p) => !p.revisado).length} presentaciones.`,
)
console.log(
  `✓ ${interacciones.length} interacciones, ${aditivos.length} efectos aditivos y ${farmacosInter.length} fármacos de interacción validados.`,
)
console.log(
  `⚠ Interacciones sin revisar: ${interacciones.filter((i) => !i.revisado).length} de ${interacciones.length}; efectos aditivos sin revisar: ${aditivos.filter((a) => !a.revisado).length}.`,
)
console.log(
  `⚠ Marcadores [TODO] en patologías: ${contarTodo(patologias)}; en interacciones: ${contarTodo(farmacosInter) + contarTodo(interacciones)}.`,
)
console.log(
  `✓ ${motivos.length} motivos de consulta validados. ⚠ Sin revisar: ${motivos.filter((m) => !m.revisado).length}; ítems sin fuente [TODO]: ${contarSinFuenteMotivos(motivos)}; marcadores [TODO] en el texto: ${contarTodo(motivos)}.`,
)
