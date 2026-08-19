const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const config = require('../config');
const logger = require('../utils/logger');
const mensajeRepository = require('../database/repositories/mensaje.repository');

function removeAuthDir() {
  try {
    if (fs.existsSync(config.authDir)) {
      execSync(`rm -rf "${config.authDir}"`, { timeout: 5000 });
      logger.info('Directorio de auth eliminado');
    }
  } catch (err) {
    logger.error({ err: err.message }, 'Error eliminando directorio de auth');
  }
}

function createWhatsAppService() {
  let client = null;
  let messageHandler = null;
  let restarting = false;
  let sendQueue = Promise.resolve();

  function setHandler(fn) {
    messageHandler = fn;
  }

  async function start() {
    fs.mkdirSync(config.uploadDir, { recursive: true });

    if (client) {
      client.removeAllListeners();
      try { await client.destroy(); } catch (_) {}
      client = null;
    }

    client = new Client({
      authStrategy: new LocalAuth({ dataPath: config.authDir }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--disable-web-security',
          '--disable-features=IsolateOrigins,site-per-process',
        ],
        executablePath: '/usr/bin/chromium',
      },
    });

    client.on('qr', (qr) => {
      restarting = false;
      logger.info('Escanea el QR para vincular el WhatsApp');
      qrcode.generate(qr, { small: true });
    });

    client.on('ready', () => {
      restarting = false;
      logger.info('WhatsApp conectado');
    });

    client.on('authenticated', () => {
      logger.info('Autenticado correctamente');
    });

    client.on('auth_failure', (msg) => {
      logger.error({ msg }, 'Error de autenticación - sesión inválida');
      removeAuthDir();
    });

    client.on('disconnected', (reason) => {
      logger.error({ reason }, 'WhatsApp desconectado');
      if (reason === 'LOGOUT') {
        logger.warn('Sesión cerrada. Limpiando auth...');
        removeAuthDir();
      }
      client = null;
      if (!restarting) {
        restarting = true;
        setTimeout(() => {
          restarting = false;
          start();
        }, 10000);
      }
    });

    client.on('message', async (msg) => {
      try {
        if (msg.fromMe) return;
        if (msg.isStatus) return;

        let phone = msg.from.replace('@c.us', '').replace('@lid', '');

        if (msg.from.endsWith('@lid')) {
          try {
            const results = await client.getContactLidAndPhone(msg.from);
            const resolved = Array.isArray(results) ? results[0] : results;
            if (resolved && resolved.pn) {
              phone = resolved.pn.replace('@c.us', '');
              logger.info({ lid: msg.from, resolvedPhone: phone }, 'LID resuelto a teléfono');
            } else {
              logger.warn({ lid: msg.from, resolved }, 'LID sin número de teléfono');
            }
          } catch (err) {
            logger.warn({ lid: msg.from, err: err.message }, 'No se pudo resolver LID');
          }
        }

        if (!phone || phone.length < 5 || /[^0-9]/.test(phone)) {
          logger.warn({ phone }, 'Teléfono inválido, descartando mensaje');
          return;
        }

        let media = null;
        let text = msg.body || '';

        if (msg.hasMedia) {
          try {
            const attachedMedia = await msg.downloadMedia();
            if (attachedMedia && attachedMedia.data) {
              const ext = (attachedMedia.mimetype || '').split('/')[1] || 'bin';
              const filename = `auth-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
              const filePath = path.join(config.uploadDir, filename);
              fs.writeFileSync(filePath, Buffer.from(attachedMedia.data, 'base64'));
              logger.info({ filePath, mimetype: attachedMedia.mimetype }, 'Archivo adjunto guardado');
              media = { filename, path: filePath, mimetype: attachedMedia.mimetype || '' };
              text = msg.body || '';
            } else {
              logger.warn({ msgType: msg.type, hasMedia: msg.hasMedia }, 'Media no descargable (expirada o no resuelta)');
              text = msg.body || '';
            }
          } catch (err) {
            logger.error({ err: String(err), msgType: msg.type }, 'Error descargando media');
            text = msg.body || '';
          }
        }

        logger.info({ phone, body: text.slice(0, 50) }, 'Mensaje entrante');

        mensajeRepository.save({
          telefono: phone,
          direccion: 'IN',
          tipo: media ? 'media' : 'texto',
          contenido: text || media?.filename || '',
          message_id: msg.id?._serialized || '',
        });

        await messageHandler?.(phone, { text, media });
      } catch (err) {
        logger.error({ err: err.message }, 'Error procesando mensaje entrante');
      }
    });

    logger.info('Inicializando WhatsApp Web...');
    await client.initialize();
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function sendText(to, text) {
    if (!client) throw new Error('WhatsApp no conectado');
    const number = to.replace(/[^0-9]/g, '');
    if (number.length < 5) throw new Error(`Número inválido: ${to}`);

    sendQueue = sendQueue.then(async () => {
      const delay = config.messageDelayMs + Math.floor(Math.random() * config.messageDelayJitterMs);
      logger.debug({ delay }, 'Esperando antes de enviar');
      await sleep(delay);
      await client.sendMessage(`${number}@c.us`, text);
      mensajeRepository.save({
        telefono: number,
        direccion: 'OUT',
        tipo: 'texto',
        contenido: text,
      });
    });

    return sendQueue;
  }

  async function stop() {
    if (client) {
      client.removeAllListeners();
      try { await client.destroy(); } catch (_) {}
      client = null;
    }
  }

  return { start, sendText, stop, setHandler };
}

module.exports = { createWhatsAppService };
