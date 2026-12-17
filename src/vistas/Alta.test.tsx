import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { db } from '../db/db'
import { sembrarEjemplos } from '../plantillas/repositorio'
import { CLAVE_PACIENTE } from '../paciente/PacienteContext'
import { PACIENTE_VACIO } from '../paciente/modelo'

beforeEach(async () => {
  localStorage.clear()
  await db.plantillas.clear()
  await db.meta.clear()
  await sembrarEjemplos()
})

const ir = (hash: string) =>
  act(() => {
    window.location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })

it('genera el alta con dosis calculadas y copia el texto editado', async () => {
  const user = userEvent.setup()
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({
      ...PACIENTE_VACIO,
      pesoKg: 10,
      edad: { valor: 2, unidad: 'años' },
      guardadoEn: Date.now(),
    }),
  )
  window.location.hash = '#/alta'
  render(<App />)
  await user.click(await screen.findByRole('checkbox', { name: /Otitis media aguda/ }))
  const texto = screen.getByRole('textbox', { name: /Texto del alta/ }) as HTMLTextAreaElement
  expect(texto.value).toMatch(/^INDICACIONES AL ALTA/)
  expect(texto.value).toContain('100 – 150 mg')
  expect(screen.getByText(/Ejemplo: revisar antes de usar/)).toBeInTheDocument()
  await user.type(texto, ' Nota final.')
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  await user.click(screen.getByRole('button', { name: /Copiar alta/ }))
  expect(writeText.mock.calls[0][0]).toMatch(/Nota final\.$/)
})

it('#/alta/<id> preselecciona la plantilla', async () => {
  window.location.hash = '#/alta/ej-lumbago'
  render(<App />)
  expect(await screen.findByRole('checkbox', { name: /Lumbago agudo/ })).toBeChecked()
})

it('el editor no guarda sin título y guarda una nueva', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/plantillas/nueva'
  render(<App />)
  await user.click(await screen.findByRole('button', { name: 'Guardar' }))
  expect(screen.getByRole('alert')).toHaveTextContent(/título/)
  await user.type(screen.getByLabelText('Título'), 'Mi plantilla')
  await user.type(screen.getByLabelText('Diagnóstico'), 'Dx propio')
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  ir('#/plantillas')
  expect(await screen.findByText('Mi plantilla')).toBeInTheDocument()
})

it('lista de plantillas muestra los ejemplos agrupados', async () => {
  window.location.hash = '#/plantillas'
  render(<App />)
  expect(await screen.findByText('Bronquiolitis leve')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Pediatría' })).toBeInTheDocument()
})

it('el editor permite marcar la plantilla como revisada', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/plantillas/nueva'
  render(<App />)
  await user.type(await screen.findByLabelText('Título'), 'Revisada')
  await user.type(screen.getByLabelText('Diagnóstico'), 'Dx')
  await user.click(screen.getByRole('checkbox', { name: /Revisada por mí/ }))
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  await vi.waitFor(async () => {
    const p = (await db.plantillas.toArray()).find((x) => x.titulo === 'Revisada')
    expect(p?.revisado).toBe(true)
  })
})

it('advierte fármaco repetido entre plantillas elegidas', async () => {
  const user = userEvent.setup()
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({
      ...PACIENTE_VACIO,
      pesoKg: 16,
      edad: { valor: 4, unidad: 'años' },
      guardadoEn: Date.now(),
    }),
  )
  window.location.hash = '#/alta'
  render(<App />)
  await user.click(await screen.findByRole('checkbox', { name: /Faringoamigdalitis/ }))
  await user.click(screen.getByRole('checkbox', { name: /Fiebre sin foco/ }))
  expect(screen.getByText(/aparece en más de una plantilla: .*ibuprofeno/)).toBeInTheDocument()
})
