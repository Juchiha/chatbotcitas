# Bot de WhatsApp - Agendamiento de Citas

Bot conversacional para agendar, reagendar y confirmar citas médicas por WhatsApp. Construido con [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) y SQLite.

## Arquitectura

```
src/
├── app.js                          # Punto de entrada
├── config.js                       # Variables de entorno
├── whatsapp/
│   └── whatsapp.service.js         # Conexión WhatsApp (whatsapp-web.js + Puppeteer)
├── bot/
│   ├── bot.engine.js               # Motor de conversación (estados y flujo)
│   ├── states.js                   # Estados de la máquina de estados
│   ├── messages.js                 # Textos del bot
│   └── catalogs.js                 # Catálogos (EPS, especialidades, etc.)
├── services/
│   ├── appointment.service.js      # Lógica de agendamiento
│   ├── appointment-api.service.js  # POST a API externa (cdin.com.co)
│   └── patient.service.js          # CRUD de pacientes (SQLite)
├── database/
│   ├── database.js                 # Conexión SQLite
│   ├── schema.sql                  # DDL de tablas
│   └── repositories/               # Data access por tabla
├── http/
│   └── server.js                   # API REST (Express)
└── utils/
    ├── validators.js               # Validaciones (email, fechas, etc.)
    ├── logger.js                   # Pino logger
    └── phone.js                    # Utilidades de teléfono
```

## Requisitos

- Node.js >= 18
- Chromium instalado (`/usr/bin/chromium`)
- PM2 (para producción en VPS)

## Instalación

```bash
git clone <repo-url>
cd chatbotcitas
cp .env.example .env
# Editar .env con tu configuración
npm install
```

## Uso

```bash
npm start          # Producción
npm run dev        # Desarrollo (con --watch)
```

La primera vez se genera un QR en la terminal para vincular el número de WhatsApp. La sesión queda en `data/auth/`.

## Variables de entorno

Ver `.env.example` para la lista completa. Las más importantes:

| Variable | Descripción |
|---|---|
| `APPOINTMENT_API_URL` | URL de la API de agendamiento |
| `AUTHORIZED_CONFIRMATION_NUMBERS` | Números con permiso para confirmar citas |
| `MESSAGE_DELAY_MS` | Delay base entre mensajes (default: 2500ms) |
| `MESSAGE_DELAY_JITTER_MS` | Variación aleatoria del delay (default: 1500ms) |

## Flujo del bot

1. **Paciente primera vez**: tipo doc → doc → nombre → email → EPS → especialidad → fecha → jornada → autorización
2. **Paciente existente** (opcion 2): tipo doc → doc → (si no existe, pide datos como primera vez) → fecha → jornada → autorización
3. **Confirmación** (número autorizado): envía "Cita confirmada para el DD/MM/AAAA a las HH:MM AM/PM"

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/appointments/confirm` | Confirmar cita programáticamente |

## Despliegue en VPS (PM2)

```bash
pm2 start app.js --name bot-citas
pm2 save
pm2 startup
```
