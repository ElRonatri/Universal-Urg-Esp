import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { db } from '../db/db'
import { CLAVE_PACIENTE } from '../paciente/PacienteContext'
import { PACIENTE_VACIO } from '../paciente/modelo'

beforeEach(async () => {
  localStorage.clear()
  await db.plantillas.clear()
  await db.meta.clear()
})

const conEdad = (valor: number) =>
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, edad: { valor, unidad: 'años' }, guardadoEn: Date.now() }),
  )

it('lista los motivos, filtra por sinónimo y abre el detalle con fuentes', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/dx'
  render(<App />)
  await user.type(screen.getByLabelText('Filtrar motivos de consulta'), 'desmayo')
  await user.click(screen.getByRole('link', { name: 'Síncope' }))
  expect(await screen.findByRole('heading', { level: 1, name: /Síncope/ })).toBeInTheDocument()
  expect(screen.getByText('Riesgo vital o tiempo-dependiente: descartar primero')).toBeInTheDocument()
  expect(
    screen.getByText(/2018 ESC Guidelines for the diagnosis and management of syncope/),
  ).toBeInTheDocument()
  expect(screen.getAllByText('No revisado').length).toBeGreaterThan(0)
})

it('marca red flags y las copia; enlaza los scores pertinentes', async () => {
  const user = userEvent.setup()
  conEdad(40)
  window.location.hash = '#/dx/cefalea'
  render(<App />)
  await user.click(await screen.findByLabelText(/Inicio súbito o en trueno/))
  expect(
    screen.getByText('Cefalea: signos de alarma presentes: Inicio súbito o en trueno.'),
  ).toBeInTheDocument()
  // ítem sin fuente: marcado [TODO]
  const pl = screen.getByText(/Punción lumbar si se sospecha infección del SNC/).closest('li')!
  expect(within(pl).getByText('TODO fuente')).toBeInTheDocument()
})

it('TEC filtra por la edad del paciente y avisa si el motivo no corresponde', async () => {
  conEdad(5)
  window.location.hash = '#/dx/tec'
  const { unmount } = render(<App />)
  expect(await screen.findByRole('link', { name: 'PECARN TEC' })).toBeInTheDocument()
  expect(screen.queryByText(/Edad ≥ 65 años/)).not.toBeInTheDocument()
  unmount()
  window.location.hash = '#/dx/dolor-toracico'
  render(<App />)
  expect(await screen.findByRole('alert')).toHaveTextContent('no corresponde a la población del paciente')
})

it('fiebre del lactante avisa en rojo fuera de 8–60 días', async () => {
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, edad: { valor: 5, unidad: 'meses' }, guardadoEn: Date.now() }),
  )
  window.location.hash = '#/dx/fiebre-lactante'
  render(<App />)
  expect(await screen.findByRole('alert')).toHaveTextContent('fuera del rango de la guía AAP 2021')
})

it('avisa si un signo marcado queda oculto al cambiar la población', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/dx/tec'
  render(<App />)
  await user.click(await screen.findByLabelText(/Edad ≥ 65 años/))
  await user.click(screen.getByRole('button', { name: 'Pediátrico' }))
  expect(screen.getByText(/1 signo\(s\) marcado\(s\) quedaron ocultos/)).toBeInTheDocument()
})
