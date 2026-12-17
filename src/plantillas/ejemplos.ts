import type { Plantilla } from './esquema'

// Plantillas de EJEMPLO: revisar antes de usar (revisado:false).
// Las dosis de adultos y las específicas por patología quedan como [TODO …] hasta la Fase 3,
// donde llegarán con su fuente. Los plazos de control quedan como [completar] para el médico.

type Base = Omit<Plantilla, 'ejemplo' | 'revisado' | 'actualizadoEn' | 'licenciaDias'> & {
  licenciaDias?: number | null
}
const ej = (p: Base): Plantilla => ({
  licenciaDias: null,
  ...p,
  ejemplo: true,
  revisado: false,
  actualizadoEn: 0,
})

const FIEBRE_PED = 'Paracetamol {dosis:paracetamol} si tiene fiebre o dolor. Respete el intervalo indicado.'

export const EJEMPLOS: Plantilla[] = [
  ej({
    id: 'ej-oma',
    titulo: 'Otitis media aguda',
    categoria: 'pediatria',
    diagnostico: 'Otitis media aguda',
    cie10: 'H66.9',
    indicaciones:
      'Dar los medicamentos en el horario indicado y completar el tratamiento.\nOfrecer líquidos con frecuencia.\nNo introducir objetos ni gotas en el oído salvo indicación médica.',
    medicamentos: `${FIEBRE_PED}\nAmoxicilina: [TODO dosis por indicación, Fase 3], por [completar] días.`,
    signosAlarma:
      'Fiebre que persiste después de 48–72 horas de tratamiento.\nHinchazón, enrojecimiento o dolor detrás de la oreja, o la oreja se ve despegada.\nDolor de cabeza intenso, vómitos repetidos o rigidez de cuello.\nDecaimiento importante o dificultad para despertarlo.',
    controles: 'Control en su CESFAM en [completar] días o antes si no mejora.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Lieberthal AS et al. The diagnosis and management of acute otitis media (AAP). Pediatrics',
        año: 2013,
      },
    ],
  }),
  ej({
    id: 'ej-faringo',
    titulo: 'Faringoamigdalitis estreptocócica',
    categoria: 'pediatria',
    diagnostico: 'Faringoamigdalitis estreptocócica',
    cie10: 'J03.0',
    indicaciones:
      'Completar todos los días del antibiótico aunque se sienta mejor.\nAlimentación blanda y fría según tolerancia; ofrecer líquidos.\nPuede volver al colegio o jardín 24 horas después de iniciar el antibiótico si no tiene fiebre.',
    medicamentos: `${FIEBRE_PED}\nIbuprofeno {dosis:ibuprofeno} si tiene dolor (con alimentos).\nAntibiótico: [TODO esquema por indicación, Fase 3], por 10 días.`,
    signosAlarma:
      'Dificultad para tragar la saliva o babeo.\nDificultad para respirar o para abrir la boca.\nAumento de volumen del cuello.\nNo puede tomar líquidos o orina muy poco.\nFiebre que persiste después de 48–72 horas de tratamiento.',
    controles: 'Control en su CESFAM si no mejora en 48–72 horas.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Shulman ST et al. Clinical practice guideline for the diagnosis and management of group A streptococcal pharyngitis (IDSA). Clin Infect Dis',
        año: 2012,
      },
    ],
  }),
  ej({
    id: 'ej-gea-nino',
    titulo: 'Gastroenteritis aguda en el niño',
    categoria: 'pediatria',
    diagnostico: 'Gastroenteritis aguda',
    cie10: 'A09',
    indicaciones:
      'Dar sales de rehidratación oral en volúmenes pequeños y frecuentes, especialmente después de cada deposición líquida o vómito.\nMantener la lactancia materna y la alimentación habitual según tolerancia; no dejarlo en ayunas.\nEvitar bebidas azucaradas, jugos y bebidas deportivas.\nLavado de manos frecuente, especialmente al mudar y antes de preparar alimentos.',
    medicamentos: `${FIEBRE_PED}\nSales de rehidratación oral: [completar volumen].`,
    signosAlarma:
      'Vómitos que no le permiten tomar líquidos.\nOrina muy poco (pañales secos por más de 6–8 horas), llora sin lágrimas o tiene la boca seca.\nDecaimiento, somnolencia o irritabilidad marcada.\nSangre en las deposiciones.\nDolor abdominal intenso o persistente.\nFiebre alta persistente.',
    controles: 'Control en su CESFAM en [completar] días o antes si no mejora.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Guarino A et al. ESPGHAN/ESPID evidence-based guidelines for the management of acute gastroenteritis in children in Europe. J Pediatr Gastroenterol Nutr',
        año: 2014,
      },
    ],
  }),
  ej({
    id: 'ej-itu-baja',
    titulo: 'Infección urinaria baja (cistitis)',
    categoria: 'adulto',
    diagnostico: 'Infección urinaria baja (cistitis aguda)',
    cie10: 'N30.0',
    indicaciones:
      'Tomar abundante agua durante el día.\nNo aguantar las ganas de orinar.\nCompletar el tratamiento indicado.',
    medicamentos: 'Antibiótico: [TODO esquema adulto, Fase 3].\nAnalgésico: [TODO dosis adulto, Fase 3].',
    signosAlarma:
      'Fiebre o calofríos.\nDolor en la espalda o el costado.\nVómitos que impiden tomar los medicamentos.\nSangre abundante en la orina.\nSi está embarazada, consultar ante cualquiera de estos síntomas.',
    controles: 'Control en su CESFAM si no mejora en 48–72 horas.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Gupta K et al. International clinical practice guidelines for the treatment of acute uncomplicated cystitis and pyelonephritis in women (IDSA/ESCMID). Clin Infect Dis',
        año: 2011,
      },
    ],
  }),
  ej({
    id: 'ej-lumbago',
    titulo: 'Lumbago agudo',
    categoria: 'adulto',
    diagnostico: 'Lumbago agudo mecánico',
    cie10: 'M54.5',
    indicaciones:
      'Mantenerse activo dentro de lo tolerable; el reposo prolongado en cama no ayuda.\nRetomar gradualmente sus actividades habituales.\nAplicar calor local si le alivia.',
    medicamentos: 'Analgésico: [TODO dosis adulto, Fase 3].',
    signosAlarma:
      'Pérdida de fuerza o adormecimiento en las piernas.\nDificultad para orinar, pérdida del control de la orina o de las deposiciones.\nAdormecimiento en la zona genital o entre los glúteos.\nFiebre o baja de peso sin explicación.\nDolor que empeora pese al tratamiento o que no deja dormir.',
    controles: 'Control en su CESFAM si no mejora en [completar] semanas.',
    derivacion: '',
    fuentes: [
      { cita: 'NICE NG59. Low back pain and sciatica in over 16s: assessment and management', año: 2016 },
    ],
  }),
  ej({
    id: 'ej-asma-leve',
    titulo: 'Crisis asmática leve',
    categoria: 'pediatria',
    diagnostico: 'Crisis asmática leve',
    cie10: 'J45.9',
    indicaciones:
      'Usar el inhalador con aerocámara según lo indicado.\nEvitar el humo de cigarrillo, leña y otros irritantes.\nSeguir con su tratamiento de base si lo tiene.',
    medicamentos:
      'Salbutamol inhalador: [TODO esquema por indicación, Fase 3].\nCorticoide oral: [TODO si corresponde, Fase 3].',
    signosAlarma:
      'Dificultad para respirar que no mejora con el salbutamol o necesita usarlo más seguido que lo indicado.\nSe le hunden las costillas o el cuello al respirar.\nNo puede hablar o comer por la falta de aire.\nLabios o uñas morados.\nDecaimiento o somnolencia.',
    controles: 'Control en su CESFAM en [completar] días.',
    derivacion: 'Programa de enfermedades respiratorias de su CESFAM (verificar si corresponde GES).',
    fuentes: [
      {
        cita: 'Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention',
        año: 2024,
      },
    ],
  }),
  ej({
    id: 'ej-bronquiolitis',
    titulo: 'Bronquiolitis leve',
    categoria: 'pediatria',
    diagnostico: 'Bronquiolitis aguda',
    cie10: 'J21.9',
    indicaciones:
      'Aseo nasal con suero fisiológico antes de alimentarlo y dormir.\nOfrecer alimentación fraccionada (menos cantidad, más seguido).\nEvitar el humo de cigarrillo y leña, y el contacto con otros niños.\nLavado de manos frecuente.',
    medicamentos: FIEBRE_PED,
    signosAlarma:
      'Respira muy rápido o con mucho esfuerzo; se le hunden las costillas.\nPausas en la respiración o color morado en labios.\nNo se alimenta o recibe menos de la mitad de lo habitual.\nOrina poco.\nDecaimiento o dificultad para despertarlo.\nFiebre en menores de 3 meses.',
    controles: 'Control en su CESFAM en [completar] horas.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Ralston SL et al. Clinical practice guideline: the diagnosis, management, and prevention of bronchiolitis (AAP). Pediatrics',
        año: 2014,
      },
    ],
  }),
  ej({
    id: 'ej-tec-leve',
    titulo: 'Traumatismo encefalocraneano leve',
    categoria: 'pediatria',
    diagnostico: 'Traumatismo encefalocraneano leve',
    cie10: 'S09.9',
    indicaciones:
      'Observación por un adulto responsable durante las próximas 24 horas.\nPuede dormir; despiértelo si se lo indicaron y verifique que responde normalmente.\nReposo relativo; evitar deportes y juegos bruscos hasta el control.',
    medicamentos: FIEBRE_PED,
    signosAlarma:
      'Vómitos repetidos.\nDolor de cabeza que empeora.\nSomnolencia excesiva o dificultad para despertarlo.\nConfusión, comportamiento extraño o irritabilidad marcada.\nConvulsión.\nDebilidad u hormigueo en brazos o piernas, o dificultad para caminar o hablar.\nSalida de sangre o líquido claro por la nariz u oídos.',
    controles: 'Control en su CESFAM si persisten síntomas.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Kuppermann N et al. Identification of children at very low risk of clinically-important brain injuries after head trauma (PECARN). Lancet',
        año: 2009,
      },
      { cita: 'NICE NG232. Head injury: assessment and early management', año: 2023 },
    ],
  }),
  ej({
    id: 'ej-colico-renal',
    titulo: 'Cólico renal',
    categoria: 'adulto',
    diagnostico: 'Cólico renal',
    cie10: 'N23',
    indicaciones:
      'Tomar líquidos en forma habitual.\nColar la orina si se lo indicaron y guardar el cálculo para mostrarlo en el control.',
    medicamentos:
      'Analgésico: [TODO dosis adulto, Fase 3].\nTratamiento expulsivo: [TODO si corresponde, Fase 3].',
    signosAlarma:
      'Fiebre o calofríos.\nDolor que no se controla con los medicamentos.\nVómitos que impiden tomar medicamentos o líquidos.\nDisminución importante de la orina o no puede orinar.',
    controles: 'Control con resultado de exámenes en [completar].',
    derivacion: 'Policlínico de urología si corresponde.',
    fuentes: [{ cita: 'European Association of Urology (EAU). Guidelines on Urolithiasis', año: 2024 }],
  }),
  ej({
    id: 'ej-migrana',
    titulo: 'Migraña',
    categoria: 'adulto',
    diagnostico: 'Migraña',
    cie10: 'G43.9',
    indicaciones:
      'Reposo en un lugar oscuro y silencioso.\nTomar el analgésico apenas comiencen los síntomas.\nMantener horarios regulares de sueño y comidas; identificar y evitar desencadenantes.\nNo abusar de analgésicos (más de 2–3 días a la semana puede empeorar el dolor).',
    medicamentos: 'Analgésico: [TODO dosis adulto, Fase 3].',
    signosAlarma:
      'Dolor de cabeza súbito e intenso, "el peor de su vida".\nFiebre con rigidez de cuello.\nDebilidad, adormecimiento, dificultad para hablar o ver.\nConfusión o convulsión.\nDolor distinto al habitual o que no cede.',
    controles: 'Control en su CESFAM para evaluar tratamiento preventivo si las crisis son frecuentes.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Ailani J et al. The American Headache Society Consensus Statement: update on integrating new migraine treatments into clinical practice. Headache',
        año: 2021,
      },
    ],
  }),
  ej({
    id: 'ej-esguince-tobillo',
    titulo: 'Esguince de tobillo',
    categoria: 'adulto',
    diagnostico: 'Esguince de tobillo',
    cie10: 'S93.4',
    indicaciones:
      'Frío local 15–20 minutos varias veces al día los primeros días.\nElevar el pie cuando esté en reposo.\nApoyar y caminar según tolerancia, con el soporte indicado.\nIniciar movimientos suaves del tobillo a medida que el dolor lo permita.',
    medicamentos: 'Analgésico: [TODO dosis adulto, Fase 3].',
    signosAlarma:
      'Pie frío, pálido o morado, o adormecimiento.\nDolor que aumenta pese al tratamiento.\nNo puede apoyar el pie después de varios días.\nAumento importante del volumen.',
    controles: 'Control en su CESFAM o traumatología en [completar] días.',
    derivacion: '',
    fuentes: [
      {
        cita: 'Vuurberg G et al. Diagnosis, treatment and prevention of ankle sprains: update of an evidence-based clinical guideline. Br J Sports Med',
        año: 2018,
      },
    ],
  }),
  ej({
    id: 'ej-fiebre-sin-foco',
    titulo: 'Fiebre sin foco (mayor de 3 meses)',
    categoria: 'pediatria',
    diagnostico: 'Fiebre sin foco',
    cie10: 'R50.9',
    indicaciones:
      'Ropa liviana; no abrigar en exceso.\nOfrecer líquidos con frecuencia.\nControlar la temperatura y anotarla.',
    medicamentos: `${FIEBRE_PED}\nIbuprofeno {dosis:ibuprofeno} como alternativa si se lo indicaron.`,
    signosAlarma:
      'Manchas en la piel que no desaparecen al estirarla o presionarla.\nDecaimiento importante, somnolencia o irritabilidad que no cede cuando baja la fiebre.\nDificultad para respirar.\nVómitos repetidos o rechazo de líquidos; orina poco.\nConvulsión.\nFiebre por más de [completar] días.',
    controles: 'Control en su CESFAM en [completar] horas si persiste la fiebre.',
    derivacion: '',
    fuentes: [{ cita: 'NICE NG143. Fever in under 5s: assessment and initial management', año: 2019 }],
  }),
]
