import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormCalculadora } from './FormCalculadora'
import glasgow from './glasgow'
import heart from './heart'
import { PacienteProvider, CLAVE_PACIENTE } from '../paciente/PacienteContext'
import { PACIENTE_VACIO } from '../paciente/modelo'

const conPaciente = (ui: React.ReactNode) => render(<PacienteProvider>{ui}</PacienteProvider>)
beforeEach(() => localStorage.clear())

it('Glasgow calcula y copia el texto para la ficha', async () => {
  const user = userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  conPaciente(<FormCalculadora calc={glasgow} />)
  await user.click(screen.getByRole('button', { name: /A la voz/ }))
  await user.click(screen.getByRole('button', { name: /^Confusa/ }))
  await user.click(screen.getByRole('button', { name: /Localiza el dolor/ }))
  expect(screen.getByTestId('resultado')).toHaveTextContent('12')
  expect(screen.getByTestId('resultado')).toHaveTextContent('moderado')
  await user.click(screen.getByRole('button', { name: /Copiar para ficha/ }))
  expect(writeText).toHaveBeenCalledWith('GCS 12 (O3 V4 M5): moderado')
  expect(await screen.findByText('Copiado')).toBeInTheDocument()
})

it('HEART prellena la edad del paciente', () => {
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({ ...PACIENTE_VACIO, edad: { valor: 70, unidad: 'años' }, guardadoEn: Date.now() }),
  )
  conPaciente(<FormCalculadora calc={heart} />)
  expect(screen.getByLabelText(/Edad/)).toHaveValue('70')
})

it('muestra badge No revisado', () => {
  conPaciente(<FormCalculadora calc={glasgow} />)
  expect(screen.getAllByText('No revisado').length).toBeGreaterThan(0)
})

it('número fuera de rango muestra error sin resultado', async () => {
  const user = userEvent.setup()
  conPaciente(<FormCalculadora calc={heart} />)
  await user.type(screen.getByLabelText(/Edad/), '200')
  expect(screen.getByText(/Fuera de rango/)).toBeInTheDocument()
  expect(screen.queryByTestId('resultado')).toBeNull()
})
