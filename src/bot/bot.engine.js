const config = require('../config');
const logger = require('../utils/logger');
const states = require('./states');
const messages = require('./messages');
const catalogs = require('./catalogs');
const { isAuthorizedNumber } = require('../utils/phone');
const {
  parseDateDDMMYYYY,
  isValidEmail,
  isDigitsOnly,
  parseConfirmationMessage,
} = require('../utils/validators');
const conversacionRepository = require('../database/repositories/conversacion.repository');
const solicitudRepository = require('../database/repositories/solicitud.repository');
const patientService = require('../services/patient.service');
const appointmentService = require('../services/appointment.service');

const DOCUMENTO_OPCIONES = Object.keys(catalogs.TIPOS_DOCUMENTO);
const EPS_OPCIONES = Object.keys(catalogs.EPS);
const ESPECIALIDAD_OPCIONES = Object.keys(catalogs.ESPECIALIDADES);
const JORNADA_OPCIONES = ['1', '2'];

function createBotEngine(whatsappService) {
  async function send(phone, text) {
    await whatsappService.sendText(phone, text);
  }

  async function handleMessage(phone, { text, media }) {
    try {
      if (isAuthorizedNumber(phone, config.authorizedConfirmationNumbers)) {
        await handleAuthorizedConfirmation(phone, text);
        return;
      }

      const conversation = conversacionRepository.getByPhone(phone);

      if (!conversation || conversation.estado === states.CERRADA) {
        if (conversation && conversation.estado === states.CERRADA) {
          conversacionRepository.remove(phone);
        }
        await startNewConversation(phone);
        return;
      }

      await dispatch(conversation.estado, phone, text, media, conversation.datos);
    } catch (err) {
      logger.error({ err: err.message, phone, state: null }, 'Error en bot engine');
      await send(phone, messages.errorGeneral);
    }
  }

  async function startNewConversation(phone) {
    if (solicitudRepository.hasActiveByTelefono(phone)) {
      conversacionRepository.upsert(phone, states.REPETIR_SOLICITUD, {});
      await send(phone, messages.solicitudRepetida);
      return;
    }
    conversacionRepository.upsert(phone, states.MENU_PRINCIPAL, {});
    await send(phone, messages.bienvenida);
  }

  function setState(phone, estado, datos) {
    conversacionRepository.upsert(phone, estado, datos);
  }

  function getDatosText(datos, key) {
    return (datos && datos[key]) || null;
  }

  function resumenData(datos, paciente) {
    const epsNombre = catalogs.EPS[datos.eps] || null;
    const especialidadNombre = catalogs.ESPECIALIDADES[datos.especialidad] || null;
    return {
      nombre: datos.nombre || (paciente && paciente.nombre) || '',
      email: datos.email || (paciente && paciente.email) || '',
      epsNombre,
      especialidadNombre,
      sede: catalogs.SEDES[String(config.defaultIdSede)] || String(config.defaultIdSede),
      fecha: datos.fechaDisplay || datos.fechaTentativa,
      horario: catalogs.JORNADAS[datos.jornada] || datos.jornada,
    };
  }

  async function finalizarPrimeraVez(phone, datos) {
    const paciente = patientService.findOrCreateFromDatos({ ...datos, telefono: phone });
    const tipoAgendamiento =
      datos.flow === catalogs.TIPOS_AGENDAMIENTO.REAGENDAR
        ? catalogs.TIPOS_AGENDAMIENTO.REAGENDAR
        : catalogs.TIPOS_AGENDAMIENTO.AGENDAR;
    const result = await appointmentService.createSolicitud({
      paciente,
      datos,
      tipoAgendamiento,
      autorizacion: getDatosText(datos, 'autorizacion'),
      telefono: phone,
    });
    const resumen = resumenData(datos, paciente);
    if (tipoAgendamiento === catalogs.TIPOS_AGENDAMIENTO.REAGENDAR) {
      await send(phone, messages.resumenReagendar(resumen));
    } else {
      await send(phone, messages.resumenPrimeraVez(resumen));
    }
    if (!result.api.ok && !result.api.skipped) {
      await send(phone, messages.errorApiSolicitud);
    }
    setState(phone, states.CERRADA, datos);
  }

  async function finalizarPacienteAntiguo(phone, datos) {
    const paciente = patientService.getByDocumento(datos.tipoDocumento, datos.numeroDocumento);
    const ultima = solicitudRepository.getByTelefono(phone)[0];
    datos.especialidad = datos.especialidad || (ultima && ultima.especialidad) || null;

    const tipoAgendamiento =
      datos.flow === catalogs.TIPOS_AGENDAMIENTO.REAGENDAR
        ? catalogs.TIPOS_AGENDAMIENTO.REAGENDAR
        : catalogs.TIPOS_AGENDAMIENTO.AGENDAR;

    const result = await appointmentService.createSolicitud({
      paciente,
      datos,
      tipoAgendamiento,
      autorizacion: getDatosText(datos, 'autorizacion'),
      telefono: phone,
    });

    const resumen = resumenData(datos, paciente);
    if (tipoAgendamiento === catalogs.TIPOS_AGENDAMIENTO.REAGENDAR) {
      await send(phone, messages.resumenReagendar(resumen));
    } else {
      await send(phone, messages.resumenAgendar(resumen));
    }
    if (!result.api.ok && !result.api.skipped) {
      await send(phone, messages.errorApiSolicitud);
    }
    setState(phone, states.CERRADA, datos);
  }

  async function guardarAutorizacion(datos, media) {
    if (media && media.path) {
      return { ...datos, autorizacion: media.path };
    }
    return { ...datos, autorizacion: null };
  }

  async function dispatch(estado, phone, text, media, datos) {
    switch (estado) {
      case states.MENU_PRINCIPAL:
        if (text === '1') {
          setState(phone, states.PRIMERA_VEZ_TIPO_DOCUMENTO, { ...datos, flow: 'PRIMERA_VEZ' });
          await send(phone, messages.solicitaTipoDocumento);
        } else if (text === '2') {
          setState(phone, states.ANTIGUO_MENU, { ...datos });
          await send(phone, messages.menuPacienteAntiguo);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      case states.PRIMERA_VEZ_TIPO_DOCUMENTO:
      case states.ANTIGUO_TIPO_DOCUMENTO:
        if (DOCUMENTO_OPCIONES.includes(text)) {
          const next =
            estado === states.PRIMERA_VEZ_TIPO_DOCUMENTO
              ? states.PRIMERA_VEZ_DOCUMENTO
              : states.ANTIGUO_DOCUMENTO;
          setState(phone, next, { ...datos, tipoDocumento: text });
          await send(phone, messages.solicitaDocumento);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      case states.PRIMERA_VEZ_DOCUMENTO:
      case states.ANTIGUO_DOCUMENTO:
        if (isDigitsOnly(text)) {
          const isAntiguo = estado === states.ANTIGUO_DOCUMENTO;
          const next = isAntiguo ? states.ANTIGUO_FECHA : states.PRIMERA_VEZ_NOMBRE;
          const nuevosDatos = { ...datos, numeroDocumento: text.trim() };
          if (isAntiguo) {
            const paciente = patientService.getByDocumento(
              nuevosDatos.tipoDocumento,
              nuevosDatos.numeroDocumento
            );
            if (!paciente) {
              await send(phone, messages.pacienteNoEncontradoContinuar);
              setState(phone, states.PRIMERA_VEZ_NOMBRE, nuevosDatos);
              await send(phone, messages.solicitaNombre);
              break;
            }
            nuevosDatos.pacienteId = paciente.id;
            nuevosDatos.eps = nuevosDatos.eps || paciente.eps || null;
            nuevosDatos.email = nuevosDatos.email || paciente.email || null;
            nuevosDatos.nombre = nuevosDatos.nombre || paciente.nombre || null;
            const esReagendar = nuevosDatos.flow === catalogs.TIPOS_AGENDAMIENTO.REAGENDAR;
            setState(phone, next, nuevosDatos);
            await send(phone, esReagendar ? messages.solicitaFechaReagendar : messages.solicitaFecha);
          } else {
            setState(phone, next, nuevosDatos);
            await send(phone, messages.solicitaNombre);
          }
        } else {
          await send(phone, messages.documentoInvalido);
        }
        break;

      case states.PRIMERA_VEZ_NOMBRE:
        if (text && text.trim().length >= 3) {
          setState(phone, states.PRIMERA_VEZ_EMAIL, { ...datos, nombre: text.trim() });
          await send(phone, messages.solicitaCorreo);
        } else {
          await send(phone, messages.solicitaNombre);
        }
        break;

      case states.PRIMERA_VEZ_EMAIL:
        if (isValidEmail(text)) {
          setState(phone, states.PRIMERA_VEZ_EPS, { ...datos, email: text.trim() });
          await send(phone, messages.solicitaEps);
        } else {
          await send(phone, messages.correoInvalido);
        }
        break;

      case states.PRIMERA_VEZ_EPS:
        if (EPS_OPCIONES.includes(text)) {
          setState(phone, states.PRIMERA_VEZ_ESPECIALIDAD, { ...datos, eps: text });
          await send(phone, messages.solicitaEspecialidad);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      case states.PRIMERA_VEZ_ESPECIALIDAD:
        if (ESPECIALIDAD_OPCIONES.includes(text)) {
          setState(phone, states.PRIMERA_VEZ_FECHA, { ...datos, especialidad: text });
          await send(phone, messages.solicitaFecha);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      case states.PRIMERA_VEZ_FECHA:
      case states.ANTIGUO_FECHA:
        {
          const parsed = parseDateDDMMYYYY(text);
          if (!parsed) {
            await send(phone, messages.fechaInvalida);
            break;
          }
          const esAntiguo = estado === states.ANTIGUO_FECHA;
          const next = esAntiguo ? states.ANTIGUO_JORNADA : states.PRIMERA_VEZ_JORNADA;
          setState(phone, next, {
            ...datos,
            fechaTentativa: parsed.iso,
            fechaDisplay: parsed.display,
          });
          await send(phone, messages.solicitaJornada);
        }
        break;

      case states.PRIMERA_VEZ_JORNADA:
      case states.ANTIGUO_JORNADA:
        if (JORNADA_OPCIONES.includes(text)) {
          const esAntiguo = estado === states.ANTIGUO_JORNADA;
          const next = esAntiguo ? states.ANTIGUO_AUTORIZACION : states.PRIMERA_VEZ_AUTORIZACION;
          setState(phone, next, { ...datos, jornada: text, horaTentativa: text });
          await send(phone, messages.solicitaAutorizacion);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      case states.PRIMERA_VEZ_AUTORIZACION:
        {
          const nuevosDatos = await guardarAutorizacion(datos, media);
          setState(phone, states.PRIMERA_VEZ_AUTORIZACION, nuevosDatos);
          await finalizarPrimeraVez(phone, nuevosDatos);
        }
        break;

      case states.ANTIGUO_AUTORIZACION:
        {
          const nuevosDatos = await guardarAutorizacion(datos, media);
          setState(phone, states.ANTIGUO_AUTORIZACION, nuevosDatos);
          await finalizarPacienteAntiguo(phone, nuevosDatos);
        }
        break;

      case states.ANTIGUO_MENU:
        if (text === '1') {
          setState(phone, states.ANTIGUO_TIPO_DOCUMENTO, {
            ...datos,
            flow: catalogs.TIPOS_AGENDAMIENTO.AGENDAR,
          });
          await send(phone, messages.solicitaTipoDocumento);
        } else if (text === '2') {
          setState(phone, states.ANTIGUO_TIPO_DOCUMENTO, {
            ...datos,
            flow: catalogs.TIPOS_AGENDAMIENTO.REAGENDAR,
          });
          await send(phone, messages.solicitaTipoDocumento);
        } else if (text === '3') {
          await send(phone, messages.solicitudInformacion);
          setState(phone, states.CERRADA, datos);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      case states.REPETIR_SOLICITUD:
        if (text === '1') {
          setState(phone, states.ANTIGUO_MENU, {});
          await send(phone, messages.menuPacienteAntiguo);
        } else if (text === '2') {
          conversacionRepository.remove(phone);
          await send(phone, messages.finConversacion);
        } else {
          await send(phone, messages.opcionInvalida);
        }
        break;

      default:
        await send(phone, messages.opcionInvalida);
        break;
    }
  }

  async function handleAuthorizedConfirmation(phone, text) {
    const parsed = parseConfirmationMessage(text);
    if (!parsed || !parsed.fecha) {
      await send(phone, messages.confirmacionInvalida);
      return;
    }

    const solicitud = solicitudRepository.getLatestPending();
    if (!solicitud) {
      await send(phone, messages.confirmacionSinPendientes);
      return;
    }

    try {
      await appointmentService.confirmAppointment({
        solicitudId: solicitud.id,
        fecha: parsed.fecha,
        hora: parsed.hora || null,
        confirmedBy: phone,
        confirmedByType: 'WHATSAPP',
        notify: (patientPhone, message) => send(patientPhone, message),
      });
      await send(phone, messages.confirmacionAplicada);
    } catch (err) {
      logger.error({ err: err.message, phone }, 'Error confirmando cita desde WhatsApp');
      await send(phone, messages.errorGeneral);
    }
  }

  return { handleMessage };
}

module.exports = { createBotEngine };
