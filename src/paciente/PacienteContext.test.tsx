import { render, screen, act } from '@testing-library/react'
import { PacienteProvider, usePaciente, CLAVE_PACIENTE } from './PacienteContext'
import { PACIENTE_VACIO } from './modelo'

let api: ReturnType<typeof usePaciente>
function Sonda() {
  // eslint-disable-next-line react-hooks/globals -- sonda de test
  api = usePaciente()
  return <span data-testid="peso">{String(api.paciente.pesoKg)}</span>
}
const montar = () =>
  render(
    <PacienteProvider>
      <Sonda />
    </PacienteProvider>,
  )

beforeEach(() => localStorage.clear())

it('persiste y recupera el paciente', () => {
  const { unmount } = montar()
  act(() => api.actualizar({ pesoKg: 12 }))
  expect(JSON.parse(localStorage.getItem(CLAVE_PACIENTE)!).pesoKg).toBe(12)
  unmount()
  montar()
  expect(screen.getByTestId('peso')).toHaveTextContent('12')
})

it('nuevoPaciente limpia y borra la clave', () => {
  montar()
  act(() => api.actualizar({ pesoKg: 12 }))
  act(() => api.nuevoPaciente())
  expect(api.paciente).toEqual(PACIENTE_VACIO)
  expect(localStorage.getItem(CLAVE_PACIENTE)).toBeNull()
})

it('JSON corrupto → paciente vacío sin error', () => {
  localStorage.setItem(CLAVE_PACIENTE, '{malo')
  montar()
  expect(api.paciente).toEqual(PACIENTE_VACIO)
})
