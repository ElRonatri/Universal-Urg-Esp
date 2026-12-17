import { CATALOGO, calculadoraPorId } from './catalogo'

it('registra las 15 calculadoras de la Fase 1', () => {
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
    ].sort(),
  )
  expect(calculadoraPorId('heart')?.nombre).toBe('HEART')
})
