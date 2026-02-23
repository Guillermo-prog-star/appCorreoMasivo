// src/mailer.js - Configuración y transporter de Nodemailer
require('dotenv').config();
const nodemailer = require('nodemailer');

/**
 * Crea el transporter SMTP con las credenciales del .env
 * Soporta Gmail, Outlook, SendGrid, Amazon SES, etc.
 */
function createTransporter() {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    // Pool de conexiones para alta velocidad
    pool: true,
    maxConnections: parseInt(process.env.CONCURRENCY) || 10,
    maxMessages: 100,
    rateDelta: 1000,   // Ventana de tiempo para el rate limit (1 seg)
    rateLimit: 14,     // Máx mensajes por segundo (ajusta según tu proveedor)
  });

  return transporter;
}

/**
 * Verifica que la conexión SMTP funcione antes de enviar
 */
async function verifyConnection(transporter) {
  try {
    await transporter.verify();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = { createTransporter, verifyConnection };
