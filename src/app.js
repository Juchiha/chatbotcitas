const logger = require('./utils/logger');
require('./database/database');
const { createWhatsAppService } = require('./whatsapp/whatsapp.service');
const { createBotEngine } = require('./bot/bot.engine');
const { createHttpServer } = require('./http/server');

async function main() {
  const whatsappService = createWhatsAppService();
  const botEngine = createBotEngine(whatsappService);

  whatsappService.setHandler((phone, payload) => botEngine.handleMessage(phone, payload));

  createHttpServer({ whatsappService });

  await whatsappService.start();

  logger.info('Bot de citas iniciado');

  process.on('SIGINT', async () => {
    logger.info('Deteniendo bot...');
    await whatsappService.stop();
    process.exit(0);
  });
  process.on('SIGTERM', async () => {
    logger.info('Deteniendo bot...');
    await whatsappService.stop();
    process.exit(0);
  });
}

main().catch((err) => {
  logger.error({ err: err.message, stack: err.stack }, 'Error fatal al iniciar');
  process.exit(1);
});
