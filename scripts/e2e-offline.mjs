// Verifica que la app compilada funcione sin red tras la primera carga.
// Uso: npm run build && node scripts/e2e-offline.mjs
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const PUERTO = 4319
// detached: el proceso queda como líder de su grupo para poder cerrar también el vite hijo de npx
const servidor = spawn('npx', ['vite', 'preview', '--port', String(PUERTO), '--strictPort'], {
  stdio: 'ignore',
  detached: true,
})

async function esperarServidor() {
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(`http://localhost:${PUERTO}/`)
      return
    } catch {
      await new Promise((r) => setTimeout(r, 200))
    }
  }
  throw new Error('vite preview no respondió')
}

let codigo = 0
try {
  await esperarServidor()
  const navegador = await chromium.launch()
  const contexto = await navegador.newContext()
  const pagina = await contexto.newPage()
  await pagina.goto(`http://localhost:${PUERTO}/`)
  await pagina.evaluate(() => navigator.serviceWorker.ready)
  await pagina.reload()
  await contexto.setOffline(true)
  await pagina.goto(`http://localhost:${PUERTO}/#/calc/glasgow`)
  await pagina.reload()
  await pagina.getByRole('heading', { name: /Glasgow/ }).waitFor({ timeout: 5000 })
  await pagina.getByRole('button', { name: 'Espontánea' }).click()
  await pagina.getByRole('button', { name: /^Orientada/ }).click()
  await pagina.getByRole('button', { name: /Obedece/ }).click()
  await pagina.getByTestId('resultado').getByText('leve', { exact: true }).waitFor({ timeout: 3000 })
  console.log('OK offline')
  await navegador.close()
} catch (e) {
  console.error('FALLÓ offline:', e.message)
  codigo = 1
} finally {
  try {
    process.kill(-servidor.pid)
  } catch {
    servidor.kill()
  }
}
process.exit(codigo)
