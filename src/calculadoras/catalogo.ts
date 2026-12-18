import type { Calculadora } from './tipos'
import glasgow from './glasgow'
import heart from './heart'
import wellsTep from './wells-tep'
import perc from './perc'
import curb65 from './curb65'
import qsofa from './qsofa'
import news2 from './news2'
import alvarado from './alvarado'
import glasgowPed from './glasgow-ped'
import pecarnTec from './pecarn-tec'
import tal from './tal'
import westley from './westley'
import cockcroftGault from './cockcroft-gault'
import ckdEpi2021 from './ckd-epi-2021'
import hollidaySegar from './holliday-segar'
import wellsTvp from './wells-tvp'
import geneva from './geneva'
import timi from './timi'
import cha2ds2Vasc from './cha2ds2-vasc'
import hasBled from './has-bled'
import abcd2 from './abcd2'
import nihss from './nihss'
import canadianCtHead from './canadian-ct-head'
import canadianCSpine from './canadian-c-spine'
import nexus from './nexus'
import ottawaTobillo from './ottawa-tobillo'
import ottawaRodilla from './ottawa-rodilla'
import glasgowBlatchford from './glasgow-blatchford'
import bisap from './bisap'
import childPugh from './child-pugh'
import meld from './meld'
import sofa from './sofa'
import ciwaAr from './ciwa-ar'
import gorelick from './gorelick'
import pas from './pas'
import egFur from './eg-fur'
import egEco from './eg-eco'
import bishop from './bishop'
import indiceShock from './indice-shock'
import anionGap from './anion-gap'
import osmolaridad from './osmolaridad'
import naCorregido from './na-corregido'
import deficitAgua from './deficit-agua'
import calcioCorregido from './calcio-corregido'
import superficieCorporal from './superficie-corporal'
import parkland from './parkland'
import reglaNueves from './regla-nueves'
import goteo from './goteo'
import ottawaHsa from './ottawa-hsa'
import ichScore from './ich-score'
import huntHess from './hunt-hess'
import wfns from './wfns'
import cuatroAt from './cuatro-at'
import rass from './rass'
import sanFranciscoSincope from './san-francisco-sincope'
import canadianSincope from './canadian-sincope'
import spesi from './spesi'
import years from './years'
import crb65 from './crb65'
import centorMcisaac from './centor-mcisaac'
import lrinec from './lrinec'
import aims65 from './aims65'
import maddrey from './maddrey'
import abcTransfusion from './abc-transfusion'
import sirs from './sirs'
import qtc from './qtc'
import gradienteAa from './gradiente-aa'
import winter from './winter'
import fena from './fena'
import pesoPredicho from './peso-predicho'
import rumackMatthew from './rumack-matthew'
import pecarnLactanteFebril from './pecarn-lactante-febril'
import pecarnAbdominal from './pecarn-abdominal'
import kocher from './kocher'
import pram from './pram'
import kawasaki from './kawasaki'
import light from './light'
import imc from './imc'
import corticoides from './corticoides'
import bms from './bms'
import tokioColangitis from './tokio-colangitis'
import factorR from './factor-r'
import ckidU25 from './ckid-u25'
import cage from './cage'
import painad from './painad'
import rcri from './rcri'
import mdrd from './mdrd'
import fib4 from './fib4'
import apri from './apri'
import padua from './padua'
import gps from './gps'
import bode from './bode'

export const CATALOGO: Calculadora[] = [
  glasgow,
  heart,
  wellsTep,
  perc,
  curb65,
  qsofa,
  news2,
  alvarado,
  glasgowPed,
  pecarnTec,
  tal,
  westley,
  hollidaySegar,
  cockcroftGault,
  ckdEpi2021,
  wellsTvp,
  geneva,
  timi,
  cha2ds2Vasc,
  hasBled,
  abcd2,
  nihss,
  canadianCtHead,
  canadianCSpine,
  nexus,
  ottawaTobillo,
  ottawaRodilla,
  glasgowBlatchford,
  bisap,
  childPugh,
  meld,
  sofa,
  ciwaAr,
  gorelick,
  pas,
  egFur,
  egEco,
  bishop,
  indiceShock,
  anionGap,
  osmolaridad,
  naCorregido,
  deficitAgua,
  calcioCorregido,
  superficieCorporal,
  parkland,
  reglaNueves,
  goteo,
  ottawaHsa,
  ichScore,
  huntHess,
  wfns,
  cuatroAt,
  rass,
  sanFranciscoSincope,
  canadianSincope,
  spesi,
  years,
  crb65,
  centorMcisaac,
  lrinec,
  aims65,
  maddrey,
  abcTransfusion,
  sirs,
  qtc,
  gradienteAa,
  winter,
  fena,
  pesoPredicho,
  rumackMatthew,
  pecarnLactanteFebril,
  pecarnAbdominal,
  kocher,
  pram,
  kawasaki,
  light,
  imc,
  corticoides,
  bms,
  tokioColangitis,
  factorR,
  ckidU25,
  cage,
  painad,
  rcri,
  mdrd,
  fib4,
  apri,
  padua,
  gps,
  bode,
]

export function calculadoraPorId(id: string): Calculadora | undefined {
  return CATALOGO.find((c) => c.id === id)
}
