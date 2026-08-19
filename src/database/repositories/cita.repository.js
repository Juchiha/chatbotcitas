const db = require('../database');

const getBySolicitud = db.prepare('SELECT * FROM citas WHERE solicitud_id = ?');
const getActiveByPaciente = db.prepare(
  `SELECT * FROM citas
   WHERE paciente_id = ? AND estado = 'CONFIRMADA'
   ORDER BY id DESC LIMIT 1`
);
const insert = db.prepare(
  `INSERT INTO citas (
     solicitud_id, paciente_id, fecha, hora, estado,
     confirmada_por, confirmada_por_tipo, created_at, updated_at
   )
   VALUES (
     @solicitud_id, @paciente_id, @fecha, @hora, 'CONFIRMADA',
     @confirmada_por, @confirmada_por_tipo, datetime('now'), datetime('now')
   )`
);
const update = db.prepare(
  `UPDATE citas SET
     fecha = @fecha,
     hora = @hora,
     estado = 'CONFIRMADA',
     confirmada_por = @confirmada_por,
     confirmada_por_tipo = @confirmada_por_tipo,
     updated_at = datetime('now')
   WHERE id = @id`
);

module.exports = {
  getBySolicitud(solicitudId) {
    return getBySolicitud.get(solicitudId) || null;
  },
  getActiveByPaciente(pacienteId) {
    return getActiveByPaciente.get(pacienteId) || null;
  },
  upsert({ solicitudId, pacienteId, fecha, hora, confirmadaPor, confirmadaPorTipo }) {
    const existing = getBySolicitud.get(solicitudId);
    const data = {
      solicitud_id: solicitudId,
      paciente_id: pacienteId,
      fecha,
      hora,
      confirmada_por: confirmadaPor,
      confirmada_por_tipo: confirmadaPorTipo,
    };
    if (existing) {
      update.run({ ...data, id: existing.id });
      return existing.id;
    }
    return insert.run(data).lastInsertRowid;
  },
};
