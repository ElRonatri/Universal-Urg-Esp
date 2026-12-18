// Agrega a src/data/revision-pedmed.json los ids de PedMed que falten, con revisado:false.
// Nunca sobrescribe entradas existentes. Uso: npm run sync:revision
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MEDICATIONS } from '../vendor/pedmed/src/data/medications.js'

const ruta = fileURLToPath(new URL('../src/data/revision-pedmed.json', import.meta.url))
const actual = JSON.parse(readFileSync(ruta, 'utf8')) as Record<string, unknown>
let nuevos = 0
for (const m of MEDICATIONS as { id: string }[]) {
  if (!(m.id in actual)) {
    actual[m.id] = { año: null, revisado: false }
    nuevos++
  }
}
writeFileSync(ruta, JSON.stringify(actual, null, 2) + '\n')
console.log(`revision-pedmed.json: ${nuevos} ids nuevos, ${Object.keys(actual).length} en total.`)
