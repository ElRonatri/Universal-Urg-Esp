import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { CLAVE_PACIENTE } from './paciente/PacienteContext'
import { PACIENTE_VACIO } from './paciente/modelo'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it.each(['#/', '#/calc', '#/calc/heart', '#/dx', '#/alta', '#/farmacos'])(
  'aviso permanente en %s',
  async (hash) => {
    window.location.hash = hash
    render(<App />)
    expect(await screen.findByText(/no reemplaza el criterio clínico/)).toBeInTheDocument()
  },
)

it('ofrece peso APLS y lo marca como ESTIMADO', async () => {
  const user = userEvent.setup()
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, edad: { valor: 2, unidad: 'años' }, guardadoEn: Date.now() }),
  )
  render(<App />)
  await user.click(screen.getByRole('button', { name: /Editar paciente/ }))
  await user.click(screen.getByRole('button', { name: /Usar peso estimado APLS/ }))
  const barra = screen.getByTestId('resumen-paciente')
  expect(barra).toHaveTextContent('12 kg')
  expect(barra).toHaveTextContent('ESTIMADO')
})

it('advierte datos antiguos', () => {
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, pesoKg: 20, guardadoEn: Date.now() - 3 * 3600_000 }),
  )
  render(<App />)
  expect(screen.getByText(/ingresados hace 3 h/)).toBeInTheDocument()
})

it('navega a una calculadora por hash', async () => {
  render(<App />)
  act(() => {
    window.location.hash = '#/calc/glasgow'
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  expect(await screen.findByRole('heading', { name: /Glasgow/ })).toBeInTheDocument()
})

it('peso en gramos se advierte aunque se rechace', async () => {
  const user = userEvent.setup()
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, edad: { valor: 2, unidad: 'meses' }, guardadoEn: Date.now() }),
  )
  render(<App />)
  await user.click(screen.getByRole('button', { name: /Editar paciente/ }))
  await user.type(screen.getByLabelText('Peso (kg)'), '3200')
  expect(screen.getByText(/gramos/)).toBeInTheDocument()
})

it('la calculadora abierta sigue el peso que se escribe en la barra', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/calc/holliday-segar'
  render(<App />)
  await user.click(screen.getByRole('button', { name: /Editar paciente/ }))
  await user.type(document.getElementById('p-peso')!, '25')
  expect(screen.getByTestId('resultado')).toHaveTextContent('65 mL/h')
})

it('Nuevo paciente borra EG y días postnatales', async () => {
  const user = userEvent.setup()
  const { setNeonatal, leerNeonatal } = await import('./farmacos/neonatal')
  setNeonatal({ egSemanas: 28, diasPostnatales: 3 })
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, pesoKg: 1.2, guardadoEn: Date.now() }),
  )
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Nuevo' }))
  expect(leerNeonatal()).toEqual({ egSemanas: null, diasPostnatales: null })
})
