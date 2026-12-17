import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { db } from '../db/db'
import { CLAVE_PACIENTE } from '../paciente/PacienteContext'
import { PACIENTE_VACIO } from '../paciente/modelo'
import { _reiniciarMedicacion, leerMedicacion } from '../interacciones/medicacion'
import { _reiniciarCache } from '../alta/extras'

beforeEach(async () => {
  localStorage.clear()
  _reiniciarMedicacion()
  _reiniciarCache()
  await db.plantillas.clear()
  await db.meta.clear()
})

it('muestra el aviso fijo, agrega fármacos y lista la interacción con su fuente', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/interacciones'
  render(<App />)
  expect(
    screen.getByText(
      /Base de interacciones incompleta: la ausencia de alerta no significa ausencia de interacción/,
    ),
  ).toBeInTheDocument()
  const buscar = screen.getByLabelText(/Agregar fármaco/)
  await user.type(buscar, 'trama')
  await user.click(screen.getByRole('button', { name: '+ Tramadol' }))
  await user.type(buscar, 'diazep{Enter}')
  expect(leerMedicacion()).toEqual(['tramadol', 'diazepam'])
  const h = screen.getByTestId('hallazgo-opioide-benzodiazepina')
  expect(within(h).getByText('Grave')).toBeInTheDocument()
  expect(within(h).getByText(/31-08-2016/)).toBeInTheDocument()
  expect(within(h).getAllByText('No revisado').length).toBeGreaterThan(0)
  await user.click(screen.getByRole('button', { name: 'Quitar Diazepam' }))
  expect(screen.queryByTestId('hallazgo-opioide-benzodiazepina')).not.toBeInTheDocument()
})

it('cruza la medicación actual con "Fármacos por patología" y la línea del alta', async () => {
  const user = userEvent.setup()
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({
      ...PACIENTE_VACIO,
      edad: { valor: 70, unidad: 'años' },
      pesoKg: 70,
      guardadoEn: Date.now(),
    }),
  )
  localStorage.setItem('urg:medicacion:v1', JSON.stringify(['warfarina']))
  window.location.hash = '#/patologias/fiebre-dolor'
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Adulto' }))
  const ibu = await screen.findByTestId('esquema-fd-ibu-ad')
  expect(
    within(ibu).getByText(/Interacción grave con la medicación actual: Warfarina \+ Ibuprofeno/),
  ).toBeInTheDocument()
  expect(within(ibu).getByText(/Texto para el alta/)).toHaveTextContent(
    '[revisar interacción (grave): Warfarina + Ibuprofeno]',
  )
  const para = screen.getByTestId('esquema-fd-para-ad')
  // paracetamol no tiene interacciones cargadas: no debe decir "sin interacciones"
  expect(within(para).getByTestId('estado-interacciones')).toHaveTextContent(
    /no se revisó \[TODO\]|\[TODO\]: no se revisó/,
  )
})

it('avisa los fármacos sin interacciones cargadas y que Enter ambiguo no agrega nada', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/interacciones'
  render(<App />)
  const buscar = screen.getByLabelText(/Agregar fármaco/)
  await user.type(buscar, 'azep{Enter}')
  expect(leerMedicacion()).toEqual([])
  await user.clear(buscar)
  await user.type(buscar, 'acenocumarol{Enter}')
  await user.type(buscar, 'ibuprofeno{Enter}')
  expect(leerMedicacion()).toEqual(['acenocumarol', 'ibuprofeno'])
  expect(screen.getByText(/Sin interacciones cargadas para: Acenocumarol/)).toBeInTheDocument()
  expect(screen.getAllByText(/las cargadas para warfarina no se extrapolan/).length).toBeGreaterThan(0)
})

it('en "Fármacos por patología" distingue "sin medicación registrada" de "sin interacciones"', async () => {
  localStorage.setItem(
    CLAVE_PACIENTE,
    JSON.stringify({
      ...PACIENTE_VACIO,
      edad: { valor: 70, unidad: 'años' },
      pesoKg: 70,
      guardadoEn: Date.now(),
    }),
  )
  window.location.hash = '#/patologias/fiebre-dolor'
  render(<App />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Adulto' }))
  const ibu = await screen.findByTestId('esquema-fd-ibu-ad')
  expect(within(ibu).getByTestId('estado-interacciones')).toHaveTextContent(
    'Sin medicación actual registrada: interacciones no revisadas',
  )
})
