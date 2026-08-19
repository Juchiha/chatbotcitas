const db = require('../database');

const getByDocumento = db.prepare(
  'SELECT * FROM pacientes WHERE tipo_documento = ? AND numero_documento = ?'
);
const getByTelefono = db.prepare('SELECT * FROM pacientes WHERE telefono = ?');
const insert = db.prepare(
  `INSERT INTO pacientes (tipo_documento, numero_documento, nombre, telefono, email, eps, created_at, updated_at)
   VALUES (@tipo_documento, @numero_documento, @nombre, @telefono, @email, @eps, datetime('now'), datetime('now'))`
);
const update = db.prepare(
  `UPDATE pacientes SET
     nombre = @nombre,
     telefono = @telefono,
     email = @email,
     eps = @eps,
     updated_at = datetime('now')
   WHERE id = @id`
);

module.exports = {
  getByDocumento(tipoDocumento, numeroDocumento) {
    return getByDocumento.get(tipoDocumento, numeroDocumento) || null;
  },
  getByTelefono(phone) {
    return getByTelefono.get(phone) || null;
  },
  insert(paciente) {
    return insert.run(paciente).lastInsertRowid;
  },
  update(paciente) {
    update.run(paciente);
  },
};
