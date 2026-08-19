const patientRepository = require('../database/repositories/patient.repository');

function getByDocumento(tipoDocumento, numeroDocumento) {
  return patientRepository.getByDocumento(tipoDocumento, numeroDocumento);
}

function findOrCreateFromDatos(datos) {
  let paciente = patientRepository.getByDocumento(datos.tipoDocumento, datos.numeroDocumento);
  if (paciente) {
    pacienteRepository.update({
      id: paciente.id,
      nombre: datos.nombre || paciente.nombre,
      telefono: datos.telefono || paciente.telefono,
      email: datos.email || paciente.email,
      eps: datos.eps || paciente.eps,
    });
    return { ...paciente, nombre: datos.nombre || paciente.nombre };
  }
  const id = patientRepository.insert({
    tipo_documento: datos.tipoDocumento,
    numero_documento: datos.numeroDocumento,
    nombre: datos.nombre,
    telefono: datos.telefono,
    email: datos.email,
    eps: datos.eps,
  });
  return patientRepository.getByDocumento(datos.tipoDocumento, datos.numeroDocumento) || { id };
}

module.exports = {
  getByDocumento,
  findOrCreateFromDatos,
};
