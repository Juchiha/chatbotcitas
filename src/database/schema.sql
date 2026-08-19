CREATE TABLE IF NOT EXISTS pacientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo_documento TEXT,
  numero_documento TEXT,
  nombre TEXT,
  telefono TEXT,
  email TEXT,
  eps TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pacientes_documento
  ON pacientes (tipo_documento, numero_documento);

CREATE INDEX IF NOT EXISTS idx_pacientes_telefono
  ON pacientes (telefono);

CREATE TABLE IF NOT EXISTS conversaciones (
  telefono TEXT PRIMARY KEY,
  estado TEXT NOT NULL,
  datos TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS solicitudes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER,
  telefono TEXT,
  tipo_agendamiento TEXT,
  eps TEXT,
  especialidad TEXT,
  id_sede INTEGER,
  fecha_tentativa TEXT,
  jornada TEXT,
  hora_tentativa TEXT,
  autorizacion TEXT,
  estado TEXT DEFAULT 'PENDIENTE',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_solicitudes_telefono
  ON solicitudes (telefono);

CREATE INDEX IF NOT EXISTS idx_solicitudes_estado
  ON solicitudes (estado);

CREATE TABLE IF NOT EXISTS citas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  solicitud_id INTEGER,
  paciente_id INTEGER,
  fecha TEXT,
  hora TEXT,
  estado TEXT DEFAULT 'CONFIRMADA',
  confirmada_por TEXT,
  confirmada_por_tipo TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_citas_solicitud
  ON citas (solicitud_id);

CREATE TABLE IF NOT EXISTS mensajes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telefono TEXT,
  direccion TEXT,
  tipo TEXT,
  contenido TEXT,
  message_id TEXT,
  timestamp TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mensajes_telefono
  ON mensajes (telefono);
