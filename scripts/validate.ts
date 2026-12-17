// Valida la consistencia de los datos clínicos. Uso: npm run validate
import { CATALOGO } from '../src/calculadoras/catalogo'
import { medicamentos } from '../src/pedmed'
import { esquemaMedPed } from '../src/pedmed/schema'
import revision from '../src/data/revision-pedmed.json'
import { validarCatalogo, validarRevisionPedmed } from './validar'

const meds = medicamentos()
const errores = [
  ...validarCatalogo(CATALOGO),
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
console.log(`⚠ Sin revisar: ${calcSinRevisar} calculadoras, ${pedSinRevisar} fármacos PedMed.`)
