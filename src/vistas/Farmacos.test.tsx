import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Farmacos } from './Farmacos'
import { PacienteProvider } from '../paciente/PacienteContext'

const montar = (id?: string) =>
  render(
    <PacienteProvider>
      <Farmacos id={id} />
    </PacienteProvider>,
  )

it('lista ambulatorios y filtra por texto', async () => {
  const user = userEvent.setup()
  montar()
  expect(screen.getByRole('link', { name: /Paracetamol/ })).toBeInTheDocument()
  await user.type(screen.getByLabelText(/Filtrar fármacos/), 'ibupro')
  expect(screen.queryByRole('link', { name: /Paracetamol/ })).toBeNull()
  expect(screen.getByRole('link', { name: /Ibuprofeno/ })).toBeInTheDocument()
})

it('pestaña neonatal pide EG y días postnatales', async () => {
  const user = userEvent.setup()
  montar()
  await user.click(screen.getByRole('button', { name: 'Neonatal' }))
  expect(screen.getByLabelText(/Edad gestacional/)).toBeInTheDocument()
  expect(screen.getByLabelText(/Días postnatales/)).toBeInTheDocument()
})

it('muestra la tarjeta de un fármaco por id', () => {
  montar('paracetamol')
  expect(screen.getByRole('heading', { name: /Paracetamol/ })).toBeInTheDocument()
  expect(screen.getByText(/Ingrese peso/)).toBeInTheDocument()
})
