import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { db } from '../db/db'

beforeEach(async () => {
  localStorage.clear()
  await db.plantillas.clear()
  await db.meta.clear()
})

it('filtra calculadoras por texto y abre una con campo de fecha', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/calc'
  render(<App />)
  await user.type(screen.getByLabelText('Buscar calculadora'), 'fpp')
  const links = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('#/calc/'))
  expect(links.map((a) => a.getAttribute('href'))).toEqual(['#/calc/eg-eco', '#/calc/eg-fur'])
  await user.click(screen.getByRole('link', { name: /Edad gestacional y FPP por FUR/ }))
  const fur = await screen.findByLabelText('Fecha de última regla (FUR)')
  await user.type(fur, '2026-01-01')
  await user.clear(screen.getByLabelText('Fecha de cálculo'))
  await user.type(screen.getByLabelText('Fecha de cálculo'), '2026-03-12')
  expect(
    within(screen.getByTestId('resultado')).getByText(/10 \+ 0 semanas · FPP 08-10-2026/),
  ).toBeInTheDocument()
})

it('sin resultados', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/calc'
  render(<App />)
  await user.type(screen.getByLabelText('Buscar calculadora'), 'zzzz')
  expect(screen.getByText('Sin resultados.')).toBeInTheDocument()
})
