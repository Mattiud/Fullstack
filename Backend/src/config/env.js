require('dotenv').config({ quiet: true });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}`);
  }
  return value;
}

const jwtSecret = requireEnv('JWT_SECRET');
if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
}

// En producción el origen del frontend debe declararse explícitamente.
const clientOrigin = isProduction
  ? requireEnv('CLIENT_ORIGIN')
  : process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Clave AES-256 para cifrar los documentos adjuntos: 32 bytes en hexadecimal.
const documentosKeyHex = requireEnv('DOCUMENTOS_KEY');
if (!/^[0-9a-fA-F]{64}$/.test(documentosKeyHex)) {
  throw new Error('DOCUMENTOS_KEY debe tener 64 caracteres hexadecimales (32 bytes)');
}

const documentosMaxMb = Number(process.env.DOCUMENTOS_MAX_MB ?? 10);
if (!Number.isFinite(documentosMaxMb) || documentosMaxMb <= 0 || documentosMaxMb > 25) {
  throw new Error('DOCUMENTOS_MAX_MB debe ser un número entre 1 y 25');
}

const UN_MINUTO_MS = 60 * 1000;
// Cierre de sesión por inactividad: único lugar donde se define su duración. El
// frontend no la replica; la conoce por los encabezados de cada respuesta
// (utils/session.js). Cada actividad del usuario vuelve a emitir el token y la cookie
// con este plazo completo (middleware/authenticate.js).
const sesionInactividadMinutos = Number(process.env.SESION_INACTIVIDAD_MINUTOS ?? 20);
if (
  !Number.isInteger(sesionInactividadMinutos) ||
  sesionInactividadMinutos < 15 ||
  sesionInactividadMinutos > 30
) {
  throw new Error('SESION_INACTIVIDAD_MINUTOS debe ser un número entero entre 15 y 30');
}
const INACTIVIDAD_MAXIMA_MS = sesionInactividadMinutos * UN_MINUTO_MS;
// La renovación ocurre como máximo una vez por minuto; por eso el cierre se produce
// entre N − 1 y N minutos después de la última actividad.
const RENOVACION_MINIMA_MS = UN_MINUTO_MS;

module.exports = {
  env: NODE_ENV,
  isProduction,
  isTest: NODE_ENV === 'test',
  port: Number(process.env.PORT) || 4000,
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret,
  inactividadMaximaMs: INACTIVIDAD_MAXIMA_MS,
  renovacionMinimaMs: RENOVACION_MINIMA_MS,
  clientOrigin,
  // Número de proxies delante del servidor (Render), necesario para obtener la IP real.
  trustProxy: Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0)),
  documentosKey: Buffer.from(documentosKeyHex, 'hex'),
  documentosMaxBytes: Math.round(documentosMaxMb * 1024 * 1024),
  // Costo reducido solo en pruebas para no ralentizarlas.
  bcryptRounds: NODE_ENV === 'test' ? 4 : 12,
};
