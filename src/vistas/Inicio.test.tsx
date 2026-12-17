import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { db } from '../db/db'

beforeEach(async () => {
  localStorage.clear()
  window.location.hash = ''
  await db.favoritos.clear()
  await db.recientes.clear()
})

it('la búsqueda global lleva a la calculadora', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByRole('searchbox'), 'curb')
  expect(screen.getByRole('link', { name: /CURB-65/ })).toHaveAttribute('href', '#/calc/curb65')
})

it('abrir una calculadora la registra como reciente y la estrella la marca favorita', async () => {
  const user = userEvent.setup()
  window.location.hash = '#/calc/heart'
  render(<App />)
  await user.click(await screen.findByRole('button', { name: /Agregar a favoritos/ }))
  await screen.findByRole('button', { name: /Quitar de favoritos/ })
  window.location.hash = '#/'
  window.dispatchEvent(new HashChangeEvent('hashchange'))
  await waitFor(() => expect(screen.getByRole('region', { name: 'Favoritos' })).toHaveTextContent('HEART'))
  expect(screen.getByRole('region', { name: 'Recientes' })).toHaveTextContent('HEART')
})
