import { describe, expect, it } from 'vitest'
import { aplica, buscarMotivos, motivo, motivos, porGravedad, textoRedFlags } from '.'

describe('motivos de consulta', () => {
  it('carga los 9 motivos iniciales, todos sin revisar', () => {
    expect(motivos().map((m) => m.id)).toEqual([
      'dolor-toracico',
      'dolor-abdominal',
      'cefalea',
      'fiebre-lactante',
      'disnea',
      'sincope',
      'sangrado-primer-trimestre',
      'tec',
      'convulsion',
    ])
    expect(motivos().every((m) => !m.revisado)).toBe(true)
  })

  it('ordena los diferenciales por gravedad', () => {
    const g = porGravedad(motivo('cefalea')!, null).map((x) => x.gravedad)
    expect(g).toEqual(['riesgo-vital', 'urgente', 'no-urgente'])
    expect(porGravedad(motivo('cefalea')!, null)[0].items[0].nombre).toBe('Hemorragia subaracnoidea')
  })

  it('filtra por población y muestra todo si se desconoce', () => {
    expect(aplica({ poblacion: 'adulto' }, 'pediatrico')).toBe(false)
    expect(aplica({ poblacion: 'adulto' }, null)).toBe(true)
    expect(aplica({}, 'pediatrico')).toBe(true)
    const conv = motivo('convulsion')!
    expect(porGravedad(conv, 'adulto').flatMap((g) => g.items.map((d) => d.nombre))).not.toContain(
      'Convulsión febril simple',
    )
    expect(porGravedad(conv, 'pediatrico').flatMap((g) => g.items.map((d) => d.nombre))).toContain(
      'Convulsión febril simple',
    )
  })

  it('busca por sinónimos sin tildes', () => {
    expect(buscarMotivos('desmayo').map((m) => m.id)).toEqual(['sincope'])
    expect(buscarMotivos('golpe en la cabeza').map((m) => m.id)).toEqual(['tec'])
    expect(buscarMotivos('sincope').map((m) => m.id)).toEqual(['sincope'])
  })

  it('texto de red flags para la ficha', () => {
    const m = motivo('cefalea')!
    expect(textoRedFlags(m, ['subito', 'papiledema'])).toBe(
      'Cefalea: signos de alarma presentes: Inicio súbito o en trueno; Papiledema.',
    )
    expect(textoRedFlags(m, [])).toMatch(/sin signos de alarma marcados.*no exhaustiva/)
  })
})
