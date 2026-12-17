import { render, screen, act, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { db } from '../db/db'
import { CLAVE_PACIENTE } from '../paciente/PacienteContext'
import { PACIENTE_VACIO, type Paciente } from '../paciente/modelo'
import { _reiniciarCache, leerExtras } from '../alta/extras'
import { _reiniciarMedicacion, leerMedicacion } from '../interacciones/medicacion'

beforeEach(async () => {
  localStorage.clear()
  _reiniciarCache()
  await db.plantillas.clear()
  await db.meta.clear()
})

const conPaciente = (p: Partial<Paciente>) =>
  localStorage.setItem(CLAVE_PACIENTE, JSON.stringify({ ...PACIENTE_VACIO, guardadoEn: Date.now(), ...p }))

const ir = (hash: string) =>
  act(() => {
    window.location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })

it('lista patologías y calcula la dosis pediátrica con la presentación chilena', async () => {
  conPaciente({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } })
  window.location.hash = '#/patologias'
  render(<App />)
  await userEvent.setup().click(screen.getByRole('link', { name: 'Otitis media aguda' }))
  const tarjeta = await screen.findByTestId('esquema-oma-amox-ped')
  expect(within(tarjeta).getByText('400 – 450 mg')).toBeInTheDocument()
  expect(within(tarjeta).getByText('4 – 4,5 mL')).toBeInTheDocument()
  expect(within(tarjeta).getByText(/500 mg\/5 mL/, { selector: 'dd' })).toBeInTheDocument()
  expect(within(tarjeta).getAllByText('No revisado').length).toBeGreaterThan(0)
})

it('alergia a penicilina marca en rojo y "Agregar al alta" llega a la hoja de alta', async () => {
  const user = userEvent.setup()
  conPaciente({ pesoKg: 10, edad: { valor: 2, unidad: 'años' }, alergias: 'PNC' })
  window.location.hash = '#/patologias/otitis-media-aguda'
  render(<App />)
  const amox = await screen.findByTestId('esquema-oma-amox-ped')
  expect(within(amox).getByRole('alert')).toHaveTextContent(/Alergia registrada a penicilinas/)
  const cefu = screen.getByTestId('esquema-oma-cefurox-ped')
  expect(within(cefu).getByText(/Reactividad cruzada/, { selector: 'p.advertencia' })).toBeInTheDocument()

  await user.click(within(cefu).getByRole('button', { name: 'Agregar al alta' }))
  expect(within(cefu).getByRole('status')).toHaveTextContent('Agregado al alta')
  await user.click(within(cefu).getByRole('button', { name: 'Agregar al alta' }))
  expect(within(cefu).getByRole('status')).toHaveTextContent('Ya estaba')
  expect(leerExtras()).toHaveLength(1)

  ir('#/alta')
  const texto = (await screen.findByRole('textbox', { name: /Texto del alta/ })) as HTMLTextAreaElement
  expect(texto.value).toContain('Diagnóstico:\n- Otitis media aguda')
  expect(texto.value).toMatch(/Medicamentos:\n- Cefuroxima axetilo: 150 mg cada 12 horas/)
  expect(texto.value).toMatch(/\[precaución: Reactividad cruzada/)
  await user.click(screen.getByRole('button', { name: /^Quitar / }))
  expect(screen.queryByRole('textbox', { name: /Texto del alta/ })).not.toBeInTheDocument()
})

it('adulto: pide creatinina para el ajuste renal y lo aplica', async () => {
  const user = userEvent.setup()
  conPaciente({ pesoKg: 50, edad: { valor: 80, unidad: 'años' }, sexo: 'F' })
  window.location.hash = '#/patologias/neumonia-adquirida-comunidad'
  render(<App />)
  const amox = await screen.findByTestId('esquema-nac-amox-ad')
  expect(within(amox).getByText(/ingrese la creatinina/)).toBeInTheDocument()
  await user.type(screen.getByLabelText('Creatinina (mg/dL)'), '2')
  expect(screen.getByTestId('clcr')).toHaveTextContent('18 mL/min')
  expect(within(amox).getByText(/Función renal \(ClCr 18 mL\/min\)/)).toHaveTextContent(
    '250–500 mg cada 12 horas',
  )
})

it('"Nuevo paciente" borra los fármacos agregados al alta', async () => {
  const user = userEvent.setup()
  conPaciente({ pesoKg: 10, edad: { valor: 2, unidad: 'años' } })
  localStorage.setItem('urg:medicacion:v1', JSON.stringify(['tramadol']))
  _reiniciarMedicacion()
  window.location.hash = '#/patologias/fiebre-dolor'
  render(<App />)
  await user.click(
    within(await screen.findByTestId('esquema-fd-para-ped')).getByRole('button', { name: 'Agregar al alta' }),
  )
  expect(leerExtras()).toHaveLength(1)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  await user.click(screen.getByRole('button', { name: 'Editar paciente' }))
  await user.click(screen.getByRole('button', { name: /Nuevo/ }))
  expect(leerExtras()).toHaveLength(0)
  expect(leerMedicacion()).toEqual([])
})
