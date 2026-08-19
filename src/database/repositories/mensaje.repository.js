const db = require('../database');

const insert = db.prepare(
  `INSERT INTO mensajes (telefono, direccion, tipo, contenido, message_id, timestamp)
   VALUES (@telefono, @direccion, @tipo, @contenido, @message_id, datetime('now'))`
);

module.exports = {
  save({ telefono, direccion, tipo, contenido, message_id }) {
    insert.run({ telefono, direccion, tipo, contenido, message_id: message_id || null });
  },
};
