const express = require('express');
const config = require('../config');
const logger = require('../utils/logger');
const appointmentService = require('../services/appointment.service');

function createHttpServer({ whatsappService }) {
  const app = express();
  app.use(express.json());

  app.use('/uploads', express.static(config.uploadDir));

  app.get('/health', (req, res) => {
    res.json({ ok: true, uptime: process.uptime() });
  });

  app.post('/api/appointments/confirm', async (req, res) => {
    const apiKey =
      req.headers['x-api-key'] ||
      (req.headers.authorization || '').replace(/^Bearer\s+/i, '');

    if (config.confirmApiKey && apiKey !== config.confirmApiKey) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    const { solicitudId, fecha, hora } = req.body || {};
    if (!solicitudId || !fecha) {
      return res.status(400).json({ ok: false, error: 'solicitudId y fecha son requeridos' });
    }

    try {
      await appointmentService.confirmAppointment({
        solicitudId,
        fecha,
        hora: hora || null,
        confirmedBy: 'PHP',
        confirmedByType: 'PHP',
        notify: (patientPhone, message) =>
          whatsappService.sendText(patientPhone, message),
      });
      res.json({ ok: true });
    } catch (err) {
      logger.error({ err: err.message, solicitudId }, 'Error confirmando cita desde PHP');
      res.status(500).json({ ok: false, error: 'No se pudo confirmar la cita' });
    }
  });

  const server = app.listen(config.port, () => {
    logger.info({ port: config.port }, 'Servidor HTTP listo');
  });

  return { app, server };
}

module.exports = { createHttpServer };
