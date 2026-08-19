const solicitudRepository = require('../database/repositories/solicitud.repository');
const citaRepository = require('../database/repositories/cita.repository');
const appointmentApiService = require('./appointment-api.service');
const logger = require('../utils/logger');

async function createSolicitud({ paciente, datos, tipoAgendamiento, autorizacion, telefono }) {
  const solicitudId = solicitudRepository.insert({
    paciente_id: paciente ? paciente.id : null,
    telefono,
    tipo_agendamiento: tipoAgendamiento,
    eps: datos.eps || null,
    especialidad: datos.especialidad || null,
    id_sede: 1,
    fecha_tentativa: datos.fechaTentativa,
    jornada: datos.jornada,
    hora_tentativa: datos.horaTentativa,
    autorizacion: autorizacion || null,
  });

  const payload = appointmentApiService.buildPayload({
    tipoAgendamiento,
    datos: { ...datos, telefono },
    paciente,
    solicitudId,
    autorizacion: autorizacion || null,
  });

  const result = await appointmentApiService.sendSolicitud(payload);
  logger.info({ solicitudId, ok: result.ok, status: result.status }, 'Solicitud enviada a API');

  if (!result.ok && result.skipped) {
    return { solicitudId, api: result };
  }
  if (!result.ok) {
    logger.error({ solicitudId, status: result.status }, 'Falló el envío de la solicitud a la API');
  }
  return { solicitudId, api: result };
}

async function confirmAppointment({ solicitudId, fecha, hora, confirmedBy, confirmedByType, notify }) {
  const solicitud = solicitudRepository.getById(solicitudId);
  if (!solicitud) {
    throw new Error(`Solicitud ${solicitudId} no existe`);
  }

  solicitudRepository.setEstado(solicitudId, 'CONFIRMADA');

  const cita = citaRepository.upsert({
    solicitudId,
    pacienteId: solicitud.paciente_id,
    fecha,
    hora,
    confirmadaPor: confirmedBy,
    confirmadaPorTipo: confirmedByType,
  });

  const fechaDisplay = String(fecha || '').split('T')[0].split('-').reverse().join('/');
  if (typeof notify === 'function' && solicitud.telefono) {
    try {
      await notify(solicitud.telefono, citaConfirmadaMessage(fechaDisplay, hora));
    } catch (err) {
      logger.error({ err: err.message, solicitudId }, 'Error notificando confirmación al paciente');
    }
  }

  return { solicitud, citaId: cita };
}

function citaConfirmadaMessage(fecha, hora) {
  let hour = hora;
  let suffix = '';
  const [hh, mm] = String(hora || '').split(':').map(Number);
  if (!Number.isNaN(hh)) {
    suffix = hh >= 12 ? 'PM' : 'AM';
    hour = `${String(((hh + 11) % 12) + 1).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }
  return [
    'Tu cita ha sido confirmada.',
    '',
    `Fecha: ${fecha}`,
    `Hora: ${hour} ${suffix}`,
    '',
    'Te recomendamos estar atento a cualquier información adicional.',
  ].join('\n');
}

module.exports = {
  createSolicitud,
  confirmAppointment,
};
