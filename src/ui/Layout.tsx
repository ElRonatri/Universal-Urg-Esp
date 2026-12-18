import type { ReactNode } from 'react'
import { BarraPaciente } from '../paciente/BarraPaciente'
import { Aviso } from './comunes'

const SECCIONES = [
  { hash: '#/', ruta: '', etiqueta: 'Inicio', icono: '⌂' },
  { hash: '#/dx', ruta: 'dx', etiqueta: 'Dx', icono: '?' },
  { hash: '#/calc', ruta: 'calc', etiqueta: 'Scores', icono: 'Σ' },
  { hash: '#/farmacos', ruta: 'farmacos', etiqueta: 'Fármacos', icono: '℞' },
  { hash: '#/interacciones', ruta: 'interacciones', etiqueta: 'Interacc.', icono: '⇄' },
  { hash: '#/alta', ruta: 'alta', etiqueta: 'Alta', icono: '✎' },
]

export function Layout({ seccion, children }: { seccion: string; children: ReactNode }) {
  return (
    <div className="app">
      <header className="cabecera">
        <BarraPaciente />
      </header>
      <main className="contenido">{children}</main>
      <footer className="pie">
        <Aviso />
        <nav className="nav-inferior" aria-label="Secciones">
          {SECCIONES.map((s) => (
            <a
              key={s.hash}
              href={s.hash}
              className={
                seccion === s.ruta ||
                (s.ruta === 'alta' && seccion === 'plantillas') ||
                (s.ruta === 'farmacos' && seccion === 'patologias')
                  ? 'activo'
                  : ''
              }
              aria-current={seccion === s.ruta ? 'page' : undefined}
            >
              <span aria-hidden="true">{s.icono}</span>
              {s.etiqueta}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  )
}
