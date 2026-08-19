const db = require('../database');

const insert = db.prepare(
  `INSERT INTO solicitudes (
     paciente_id, telefono, tipo_agendamiento, eps, especialidad,
     id_sede, fecha_tentativa, jornada, hora_tentativa, autorizacion,
     estado, created_at, updated_at
   )
   VALUES (
     @paciente_id, @telefono, @tipo_agendamiento, @eps, @especialidad,
     @id_sede, @fecha_tentativa, @jornada, @hora_tentativa, @autorizacion,
     'PENDIENTE', datetime('now'), datetime('now')
   )`
);
const getById = db.prepare('SELECT * FROM solicitudes WHERE id = ?');
const getByTelefono = db.prepare(
  'SELECT * FROM solicitudes WHERE telefono = ? ORDER BY id DESC'
);
const getLatestPendingByTelefono = db.prepare(
  `SELECT * FROM solicitudes
   WHERE telefono = ? AND estado = 'PENDIENTE'
   ORDER BY id DESC LIMIT 1`
);
const getLatestPending = db.prepare(
  `SELECT * FROM solicitudes
   WHERE estado = 'PENDIENTE'
   ORDER BY id DESC LIMIT 1`
);
const hasActiveByTelefono = db.prepare(
  `SELECT id FROM solicitudes
   WHERE telefono = ? AND (estado = 'PENDIENTE' OR estado = 'CONFIRMADA')
   ORDER BY id DESC LIMIT 1`
);
const setEstado = db.prepare(
  `UPDATE solicitudes SET estado = @estado, updated_at = datetime('now') WHERE id = @id`
);
const update = db.prepare(
  `UPDATE solicitudes SET
     eps = @eps,
     especialidad = @especialidad,
     fecha_tentativa = @fecha_tentativa,
     jornada = @jornada,
     hora_tentativa = @hora_tentativa,
     autorizacion = @autorizacion,
     updated_at = datetime('now')
   WHERE id = @id`
);

module.exports = {
  insert(solicitud) {
    return insert.run(solicitud).lastInsertRowid;
  },
  getById(id) {
    return getById.get(id) || null;
  },
  getByTelefono(phone) {
    return getByTelefono.all(phone);
  },
  getLatestPendingByTelefono(phone) {
    return getLatestPendingByTelefono.get(phone) || null;
  },
  getLatestPending() {
    return getLatestPending.get() || null;
  },
  hasActiveByTelefono(phone) {
    return !!hasActiveByTelefono.get(phone);
  },
  setEstado(id, estado) {
    setEstado.run({ id, estado });
  },
  update(solicitud) {
    update.run(solicitud);
  },
};
