const TIPOS_DOCUMENTO = {
  '1': 'CC',
  '2': 'TI',
  '3': 'PE',
  '4': 'PT',
  '5': 'RC',
};

const EPS = {
  '1': 'Colsanitas Medicina Prepagada',
  '2': 'Medisanitas Medicina Prepagada',
  '3': 'Colmédica Medicina Prepagada',
  '4': 'Póliza SURA',
  '5': 'AXA Colpatria',
  '6': 'Seguros Bolívar',
  '7': 'Famisanar EPS',
  '8': 'FOMAG',
  '9': 'Atención particular',
  '10': 'Otra entidad',
};

const ESPECIALIDADES = {
  '1': 'Consulta especializada en Neuropsicología',
  '2': 'Consulta de Psiquiatría Infantil',
  '3': 'Administración y aplicación de pruebas neuropsicológicas',
  '4': 'Terapia de Rehabilitación Cognitiva',
  '5': 'Prueba cognitiva',
  '6': 'Aplicación de pruebas de personalidad',
  '7': 'Aplicación de pruebas emocionales y conductuales',
  '8': 'Evaluación de orientación vocacional',
  '9': 'Consulta de Psicología',
  '10': 'Fonoaudiología',
  '11': 'Terapia Ocupacional',
  '12': 'Fisioterapia',
  '13': 'No estoy seguro(a) y necesito orientación',
};

const SEDES = {
  '1': 'BARRANQUILLA',
  '2': 'PALMAR_DE_VARELA',
};

const JORNADAS = {
  '1': 'Mañana',
  '2': 'Tarde',
};

const TIPOS_AGENDAMIENTO = {
  AGENDAR: 'AGENDAR',
  REAGENDAR: 'REAGENDAR',
};

module.exports = {
  TIPOS_DOCUMENTO,
  EPS,
  ESPECIALIDADES,
  SEDES,
  JORNADAS,
  TIPOS_AGENDAMIENTO,
};
