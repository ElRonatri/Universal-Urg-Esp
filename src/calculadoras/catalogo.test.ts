import { CATALOGO, calculadoraPorId } from './catalogo'

it('registra las calculadoras de las Fases 1 y 6', () => {
  expect(CATALOGO.map((c) => c.id).sort()).toEqual(
    [
      'alvarado',
      'ckd-epi-2021',
      'cockcroft-gault',
      'curb65',
      'glasgow',
      'glasgow-ped',
      'heart',
      'holliday-segar',
      'news2',
      'pecarn-tec',
      'perc',
      'qsofa',
      'tal',
      'wells-tep',
      'westley',
      'wells-tvp',
      'geneva',
      'timi',
      'cha2ds2-vasc',
      'has-bled',
      'abcd2',
      'nihss',
      'canadian-ct-head',
      'canadian-c-spine',
      'nexus',
      'ottawa-tobillo',
      'ottawa-rodilla',
      'glasgow-blatchford',
      'bisap',
      'child-pugh',
      'meld',
      'sofa',
      'ciwa-ar',
      'gorelick',
      'pas',
      'eg-fur',
      'eg-eco',
      'bishop',
      'indice-shock',
      'anion-gap',
      'osmolaridad',
      'na-corregido',
      'deficit-agua',
      'calcio-corregido',
      'superficie-corporal',
      'parkland',
      'regla-nueves',
      'goteo',
    ].sort(),
  )
  expect(calculadoraPorId('heart')?.nombre).toBe('HEART')
})

it('ids únicos y todas sin revisar', () => {
  expect(new Set(CATALOGO.map((c) => c.id)).size).toBe(CATALOGO.length)
  expect(CATALOGO.every((c) => !c.revisado)).toBe(true)
})
