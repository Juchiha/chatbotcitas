const path = require('path');
const config = require('../config');
const logger = require('../utils/logger');

function resolveRutaAutorizacion(pathOrNull) {
  if (!pathOrNull) return '';
  if (config.publicBaseUrl) {
    return `${config.publicBaseUrl}/uploads/${path.basename(pathOrNull)}`;
  }
  return pathOrNull;
}

function buildPayload({ tipoAgendamiento, datos, paciente, solicitudId, autorizacion }) {
  const eps = datos.eps || (paciente && paciente.eps) || 'NA-RE';
  const especialidad = datos.especialidad || (paciente && paciente.especialidad) || 'NA-RE';
  return {
    tipoDocumento: datos.tipoDocumento,
    numeroDocumento: datos.numeroDocumento,
    nombrePaciente: datos.nombre || (paciente && paciente.nombre) || 'NA-RE',
    Email: datos.email || (paciente && paciente.email) || 'NA-RE',
    eps,
    especialidad,
    fechaTentativa: datos.fechaTentativa,
    horaTentativa: datos.horaTentativa,
    telefono: datos.telefono,
    idSede: config.defaultIdSede,
    idLocal: solicitudId,
    rutaAutorizacion: autorizacion ? resolveRutaAutorizacion(autorizacion) : '',
  };
}

async function sendSolicitud(payload) {
  if (!config.appointmentApiUrl) {
    logger.warn('APPOINTMENT_API_URL vacío. Se omite el envío a la API.');
    return { ok: false, skipped: true, status: null, data: null };
  }

  const headers = { 'Content-Type': 'application/json' };
  if (config.appointmentApiKey) {
    headers.Authorization = `Bearer ${config.appointmentApiKey}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(config.appointmentApiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    logger.info({ status: res.status, payload }, 'Respuesta API agendamiento');
    return { ok: res.ok, skipped: false, status: res.status, data };
  } catch (err) {
    logger.error({ err: err.message, payload }, 'Error llamando API de agendamiento');
    return { ok: false, skipped: false, status: null, data: null, error: err.message };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = {
  buildPayload,
  sendSolicitud,
  resolveRutaAutorizacion,
};
