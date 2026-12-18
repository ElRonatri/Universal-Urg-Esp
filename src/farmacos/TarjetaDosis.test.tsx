import { render, screen } from '@testing-library/react'
import { TarjetaDosis } from './TarjetaDosis'
import { medicamentos } from '../pedmed'

const med = (id: string) => medicamentos().find((m) => m.id === id)!
const p = (pesoKg: number | null, edadMeses: number | null, pesoEstimado = false) => ({
  pesoKg,
  edadMeses,
  pesoEstimado,
})

it('paracetamol 10 kg muestra mg, mL y presentación', () => {
  render(<TarjetaDosis med={med('paracetamol')} entrada={p(10, 24)} />)
  expect(screen.getByText('100 – 150 mg')).toBeInTheDocument()
  expect(screen.getByText(/3,1 – 4,7 mL/)).toBeInTheDocument()
  expect(screen.getByText(/160 mg \/ 5 mL/)).toBeInTheDocument()
  expect(screen.getByText(/10 – 15 mg\/kg/)).toBeInTheDocument()
  expect(screen.queryByText(/limitada por el tope/)).toBeNull()
})

it('paracetamol 80 kg avisa tope en rojo', () => {
  render(<TarjetaDosis med={med('paracetamol')} entrada={p(80, 180)} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/Dosis limitada por el tope máximo/)
})

it('ibuprofeno a los 2 meses: contraindicado', () => {
  render(<TarjetaDosis med={med('ibuprofeno')} entrada={p(5, 2)} />)
  expect(screen.getByTestId('seguridad')).toHaveClass('seg-contraindicated')
})

it('sin peso pide peso y nunca muestra NaN', () => {
  const { container } = render(<TarjetaDosis med={med('paracetamol')} entrada={p(null, 24)} />)
  expect(screen.getByText(/Ingrese peso/)).toBeInTheDocument()
  expect(container.textContent).not.toMatch(/NaN|undefined/)
})

it('peso estimado muestra badge', () => {
  render(<TarjetaDosis med={med('paracetamol')} entrada={p(12, 24, true)} />)
  expect(screen.getByText('ESTIMADO')).toBeInTheDocument()
})

it('ningún fármaco ambulatorio muestra NaN o undefined con 15 kg y 30 meses', () => {
  for (const m of medicamentos().filter((x) => !x.venue)) {
    const { container, unmount } = render(<TarjetaDosis med={m} entrada={p(15, 30)} />)
    expect(container.textContent, m.id).not.toMatch(/NaN|undefined|null/)
    unmount()
  }
})

it('hospitalarios y neonatales sin NaN/undefined', () => {
  for (const m of medicamentos().filter((x) => x.venue)) {
    const { container, unmount } = render(
      <TarjetaDosis
        med={m}
        entrada={{
          pesoKg: m.venue === 'neonatal' ? 1.8 : 15,
          edadMeses: m.venue === 'neonatal' ? 0 : 30,
          pesoEstimado: false,
          egSemanas: 34,
          diasPostnatales: 5,
        }}
      />,
    )
    expect(container.textContent, m.id).not.toMatch(/NaN|undefined|null/)
    unmount()
  }
})

describe('weightDose con rango diario (tope solo diario en PedMed)', () => {
  it('cefotaxima 20 kg se muestra como dosis diaria con su máximo', () => {
    render(<TarjetaDosis med={med('cefotaxima')} entrada={p(20, 60)} />)
    expect(screen.queryByText('Dosis por toma')).toBeNull()
    expect(screen.getByText('Dosis diaria')).toBeInTheDocument()
    expect(screen.getByText('2.000 – 3.000 mg/día')).toBeInTheDocument()
    expect(screen.getByText('12.000 mg/día')).toBeInTheDocument()
    expect(screen.getByText(/se interpreta como dosis diaria/)).toBeInTheDocument()
  })
  it('cefotaxima 100 kg recorta por el máximo diario y avisa en rojo', () => {
    render(<TarjetaDosis med={med('cefotaxima')} entrada={p(100, 180)} />)
    expect(screen.getByText('10.000 – 12.000 mg/día')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/tope/)
  })
})
