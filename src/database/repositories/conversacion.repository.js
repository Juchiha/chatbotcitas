const db = require('../database');

const getByPhone = db.prepare('SELECT * FROM conversaciones WHERE telefono = ?');
const upsert = db.prepare(
  `INSERT INTO conversaciones (telefono, estado, datos, updated_at)
   VALUES (@telefono, @estado, @datos, datetime('now'))
   ON CONFLICT(telefono) DO UPDATE SET
     estado = excluded.estado,
     datos = excluded.datos,
     updated_at = datetime('now')`
);
const remove = db.prepare('DELETE FROM conversaciones WHERE telefono = ?');

module.exports = {
  getByPhone(phone) {
    const row = getByPhone.get(phone);
    if (!row) return null;
    let datos = {};
    try {
      datos = JSON.parse(row.datos || '{}');
    } catch {
      datos = {};
    }
    return { ...row, datos };
  },
  upsert(phone, estado, datos = {}) {
    upsert.run({ telefono: phone, estado, datos: JSON.stringify(datos) });
  },
  remove(phone) {
    remove.run(phone);
  },
};
