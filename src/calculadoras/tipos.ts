import type { Fuente } from '../lib/fuente'

export type Opcion = { valor: string; etiqueta: string; puntos: number }
export type OrigenContexto = 'edadAños' | 'edadMeses' | 'pesoKg'
export type Campo =
  | { id: string; tipo: 'opciones'; etiqueta: string; opciones: Opcion[]; ayuda?: string }
  | { id: string; tipo: 'booleano'; etiqueta: string; puntos?: number; ayuda?: string }
  | {
      id: string
      tipo: 'numero'
      etiqueta: string
      unidad: string
      min: number
      max: number
      ayuda?: string
      desdeContexto?: OrigenContexto
      /** Si es opcional, puede quedar vacío (null) y `calcular` debe manejarlo. */
      opcional?: boolean
    }
  | {
      id: string
      tipo: 'fecha'
      etiqueta: string
      ayuda?: string
      /** Prellenar con la fecha de hoy (editable). */
      hoy?: boolean
    }
  | { id: string; tipo: 'sexo'; etiqueta: string; desdeContexto?: 'sexo'; ayuda?: string }

export type Valor = string | number | boolean | null
export type Valores = Record<string, Valor>
export type Nivel = 'bajo' | 'intermedio' | 'alto' | 'critico' | 'info'

export type CalcResultado = {
  puntaje: number | null
  valorTexto: string
  nivel: Nivel
  tramo: string
  interpretacion: string
  conducta: string
  textoFicha: string
}

export type Categoria = 'adulto' | 'pediatria' | 'gineco' | 'general'

export type Calculadora = {
  id: string
  nombre: string
  categoria: Categoria
  tags: string[]
  poblacion: string
  campos: Campo[]
  fuentes: Fuente[]
  revisado: boolean
  /** Conversión puramente aritmética, sin dato clínico: se permite una fuente sin año. */
  aritmetica?: true
  /** Nota visible antes de usarla (criterios de aplicación). */
  nota?: string
  calcular(v: Valores): CalcResultado
}

export type Evaluacion =
  | { estado: 'incompleto'; faltan: string[] }
  | { estado: 'invalido'; errores: Record<string, string> }
  | { estado: 'ok'; resultado: CalcResultado }

export const ETIQUETA_CATEGORIA: Record<Categoria, string> = {
  adulto: 'Adultos',
  pediatria: 'Pediatría',
  gineco: 'Gineco-obstetricia',
  general: 'Generales',
}
