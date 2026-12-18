import type { Plantilla } from './esquema'
import { PACIENTE_VACIO, type Paciente } from '../paciente/modelo'

export const pac = (parcial: Partial<Paciente> = {}): Paciente => ({
  ...PACIENTE_VACIO,
  guardadoEn: 1,
  ...parcial,
})

export const plantilla = (parcial: Partial<Plantilla> = {}): Plantilla => ({
  id: 'p1',
  titulo: 'Prueba',
  categoria: 'pediatria',
  diagnostico: 'Diagnóstico de prueba',
  cie10: null,
  indicaciones: '',
  medicamentos: '',
  signosAlarma: '',
  controles: '',
  derivacion: '',
  licenciaDias: null,
  fuentes: [{ cita: 'Test', año: 2020 }],
  ejemplo: false,
  revisado: false,
  actualizadoEn: 0,
  ...parcial,
})
