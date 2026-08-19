const catalogs = require('./catalogs');

function menuOptions(list) {
  return Object.entries(list)
    .map(([key, label]) => `${key}. ${label}`)
    .join('\n');
}

const messages = {
  bienvenida: [
    'Hola! Qué gusto saludarte.',
    '',
    'Bienvenido(a) al asistente de citas de **Mirla Ariza Neurona IPS Centro de Atención Integral**. Nos alegra recibir tu mensaje y poder acompañarte.',
    '',
    'Estamos aquí para escucharte, orientarte y ayudarte a gestionar tu atención de manera cercana, ágil y sencilla.',
    '',
    'Para comenzar, selecciona la opción que necesitas:',
    '',
    '1. Soy Paciente de primera vez',
    '2. Soy Paciente que asiste a tratamiento actual',
  ].join('\n'),

  opcionInvalida: 'No entendí tu selección. Por favor responde con el número de una de las opciones anteriores.',

  solicitaTipoDocumento: [
    '¡Perfecto! 👍',
    '',
    'Para continuar con el agendamiento, selecciona el tipo de documento del paciente:',
    '',
    menuOptions(catalogs.TIPOS_DOCUMENTO),
  ].join('\n'),

  solicitaDocumento: 'Perfecto 👍\n\nAhora, por favor, ingresa tu número de documento sin puntos, comas ni espacios.',
  documentoInvalido: 'El documento debe contener solo números, sin puntos ni espacios. Por favor inténtalo de nuevo.',
  solicitaNombre: '¡Gracias! 😊\n\nAhora, por favor, indícanos el nombre completo del paciente.',
  solicitaCorreo: [
    '📧 Por favor indícanos un correo electrónico.',
    '',
    'Utilizaremos este correo para enviarte la información relacionada con tu cita.',
    '',
    'Ejemplo: paciente@correo.com',
  ].join('\n'),
  correoInvalido: 'El correo que ingresaste no parece válido. Por favor inténtalo de nuevo.',

  solicitaEps: [
    'Gracias por la información. Para continuar, selecciona la EPS, entidad de salud o modalidad de atención del paciente:',
    '',
    menuOptions(catalogs.EPS),
  ].join('\n'),

  solicitaEspecialidad: [
    'Ahora, selecciona el servicio de atención que requiere el paciente:',
    '',
    menuOptions(catalogs.ESPECIALIDADES),
  ].join('\n'),

  solicitaFecha: 'Perfecto. Ahora indícanos la fecha en la que deseas tu cita.\n\n*Por favor ingresa la fecha en formato:*\n\n*DD/MM/AAAA*\n\nEjemplo:\n30/07/2026',
  solicitaFechaReagendar: 'Perfecto. Ahora indícanos la fecha en la que deseas reagendar tu cita.\n\n*Por favor ingresa la fecha en formato:*\n\n*DD/MM/AAAA*\n\nEjemplo:\n30/07/2026',
  fechaInvalida: 'La fecha debe tener el formato DD/MM/AAAA. Ejemplo: 30/07/2026. Por favor inténtalo de nuevo.',

  solicitaJornada: [
    'Gracias. Ahora selecciona el horario de atención:',
    '',
    menuOptions(catalogs.JORNADAS),
  ].join('\n'),

  solicitaAutorizacion: [
    '📎 Para finalizar, por favor envía la *autorización* de tu EPS como archivo adjunto (imagen, PDF o documento).',
    '',
    'Si no tienes la autorización en este momento, responde *NO* y podremos continuar sin ella.',
  ].join('\n'),

  menuPacienteAntiguo: [
    '¡Perfecto! 😊',
    '',
    'Para continuar, selecciona la opción que deseas realizar:',
    '',
    '1. Agendar cita',
    '2. Reprogramar cita',
    '3. Solicitar información',
  ].join('\n'),

  solicitudInformacion: [
    'Por favor, describe tu inquietud o solicitud. 📝',
    '',
    'En un plazo no mayor a dos horas, uno de nuestros asesores se comunicará contigo para brindarte la información y orientación requerida. 😊',
  ].join('\n'),

  pacienteNoEncontrado: 'No encontramos un paciente registrado con ese tipo y número de documento. Por favor verifica los datos e inténtalo de nuevo.',

  pacienteNoEncontradoContinuar: [
    'No encontramos tu registro en el sistema, pero no te preocupes. 😊',
    '',
    'Vamos a registrar tus datos para agendar tu cita. La próxima vez que nos escribas, ya estarás registrado.',
  ].join('\n'),

  solicitudRepetida: [
    'Hola. Ya tienes una solicitud de cita registrada.',
    '',
    '¿Deseas realizar una nueva solicitud?',
    '',
    '1. Sí',
    '2. No',
  ].join('\n'),

  confirmacionHelp: 'Formato esperado para confirmar una cita:\n\nCita confirmada para el 22/08/2026 a las 09:30 AM.',
  confirmacionAplicada: '✅ Cita confirmada y paciente notificado.',
  confirmacionSinPendientes: 'No hay solicitudes pendientes por confirmar en este momento.',
  confirmacionInvalida: 'No entendí el mensaje de confirmación.\n\nFormato esperado:\nCita confirmada para el 22/08/2026 a las 09:30 AM.',

  errorGeneral: '😔 Ocurrió un inconveniente. Por favor inténtalo de nuevo en unos minutos.',

  finConversacion: '¡Listo! Hasta pronto. 😊',

  citaConfirmadaPaciente: (fecha, hora) => [
    'Tu cita ha sido confirmada.',
    '',
    `Fecha: ${fecha}`,
    `Hora: ${hora}`,
    '',
    'Te recomendamos estar atento a cualquier información adicional.',
  ].join('\n'),

  resumenPrimeraVez: ({ nombre, email, epsNombre, especialidadNombre, sede, fecha, horario }) => [
    '✅ ¡Gracias!',
    '',
    'Hemos recibido correctamente la información para solicitar tu cita.',
    '',
    '📋 **Resumen de la solicitud:**',
    '',
    `👤 Paciente: ${nombre}`,
    `📧 Correo: ${email}`,
    `🏥 EPS: ${epsNombre}`,
    `🩺 Especialidad: ${especialidadNombre}`,
    `📍 Sede: ${sede}`,
    `📅 Fecha tentativa: ${fecha}`,
    `⏰ Horario tentativo: ${horario}.`,
    '',
    '📨 **Tu solicitud será gestionada con la entidad correspondiente para validar la disponibilidad de la cita.**',
    '',
    'Una vez tengamos la confirmación, te enviaremos la información de tu cita al correo electrónico registrado y también podrás recibirla por este mismo chat de WhatsApp.',
    '',
    '¡Gracias por utilizar nuestro asistente de citas! 😊',
  ].join('\n'),

  resumenAgendar: ({ especialidadNombre, sede, fecha, horario }) => {
    const lines = [
      '✅ ¡Gracias!',
      '',
      'Hemos recibido correctamente la información para agendar tu cita.',
      '',
      '📋 **Resumen de la solicitud:**',
      '',
    ];
    if (especialidadNombre) lines.push(`🩺 Especialidad: ${especialidadNombre}`);
    lines.push(`📍 Sede: ${sede}`);
    lines.push(`📅 Fecha tentativa: ${fecha}`);
    lines.push(`⏰ Horario tentativo: ${horario}.`);
    lines.push(
      '',
      '📨 **Tu solicitud será gestionada con la entidad correspondiente para validar la disponibilidad de la cita.**',
      '',
      'Una vez tengamos la confirmación, te enviaremos la información de tu cita al correo electrónico registrado y también podrás recibirla por este mismo chat de WhatsApp.',
      '',
      '¡Gracias por utilizar nuestro asistente de citas! 😊'
    );
    return lines.join('\n');
  },

  resumenReagendar: ({ fecha, horario }) => [
    '✅ ¡Gracias!',
    '',
    'Hemos recibido correctamente la información para reprogramar tu cita.',
    '',
    '📋 **Resumen de la solicitud:**',
    '',
    `📅 Fecha tentativa: ${fecha}`,
    `⏰ Horario tentativo: ${horario}.`,
    '',
    '📨 **Tu solicitud será gestionada con la entidad correspondiente para validar la disponibilidad de la cita.**',
    '',
    'Una vez tengamos la confirmación, te enviaremos la información de tu cita al correo electrónico registrado y también podrás recibirla por este mismo chat de WhatsApp.',
    '',
    '¡Gracias por utilizar nuestro asistente de citas! 😊',
  ].join('\n'),

  errorApiSolicitud: '📨 Hemos registrado tu solicitud, pero no pudimos enviarla a la entidad en este momento. Nuestro equipo revisará el caso y te contactaremos.',
};

module.exports = messages;
