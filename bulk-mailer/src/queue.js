// src/queue.js - Motor de envío masivo con concurrencia controlada
require('dotenv').config();
const pLimit = require('p-limit');

/**
 * Envía un único correo con reintentos automáticos
 */
async function sendWithRetry(transporter, mailOptions, attempts = 3, delay = 5000) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const info = await transporter.sendMail(mailOptions);
      return { success: true, messageId: info.messageId, attempt };
    } catch (error) {
      if (attempt === attempts) {
        return { success: false, error: error.message, attempt };
      }
      // Esperar antes del siguiente intento (backoff exponencial)
      await new Promise(res => setTimeout(res, delay * attempt));
    }
  }
}

/**
 * Procesa un lote de destinatarios en paralelo controlado
 * @param {object} transporter  - Transporter de Nodemailer
 * @param {Array}  recipients   - Lista de destinatarios del lote
 * @param {object} template     - { subject, html } con {{variables}}
 * @param {object} config       - { fromName, fromEmail, concurrency, retries, retryDelay }
 * @param {object} callbacks    - { onSuccess, onError, onProgress }
 */
async function processBatch(transporter, recipients, template, config, callbacks = {}) {
  const limit = pLimit(config.concurrency || 10);
  const results = { sent: 0, failed: 0, errors: [] };

  const { renderTemplate } = require('./templates');

  const tasks = recipients.map((recipient) =>
    limit(async () => {
      const subject = renderTemplate(template.subject, recipient);
      const html    = renderTemplate(template.html, recipient);

      const mailOptions = {
        from: `"${config.fromName}" <${config.fromEmail}>`,
        to: recipient.email,
        subject,
        html,
        // Cabeceras anti-spam
        headers: {
          'X-Mailer': 'BulkMailer/1.0',
          'List-Unsubscribe': `<https://tuempresa.com/unsubscribe?email=${recipient.email}>`,
        },
      };

      const result = await sendWithRetry(
        transporter,
        mailOptions,
        config.retries || 3,
        config.retryDelay || 5000
      );

      if (result.success) {
        results.sent++;
        callbacks.onSuccess?.(recipient.email, result);
      } else {
        results.failed++;
        results.errors.push({ email: recipient.email, error: result.error });
        callbacks.onError?.(recipient.email, result.error);
      }

      callbacks.onProgress?.(recipient.email, result.success);
      return result;
    })
  );

  await Promise.all(tasks);
  return results;
}

/**
 * Envío masivo completo: divide en lotes y procesa con pausas
 * @param {object} transporter  - Transporter de Nodemailer
 * @param {Array}  allRecipients - Todos los destinatarios
 * @param {object} template     - Plantilla de correo
 * @param {object} config       - Configuración completa
 * @param {object} callbacks    - Callbacks de progreso
 */
async function sendBulkEmail(transporter, allRecipients, template, config, callbacks = {}) {
  const { chunkArray } = require('./csvReader');

  const batchSize = config.batchSize || 50;
  const batches   = chunkArray(allRecipients, batchSize);
  const totalResults = { sent: 0, failed: 0, errors: [] };

  console.log(`\n📦 Total de destinatarios: ${allRecipients.length}`);
  console.log(`📬 Lotes: ${batches.length} × ${batchSize} correos`);
  console.log(`⚡ Concurrencia: ${config.concurrency} envíos simultáneos\n`);

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    console.log(`\n🔄 Procesando lote ${i + 1}/${batches.length} (${batch.length} correos)...`);

    const batchResult = await processBatch(transporter, batch, template, config, callbacks);

    totalResults.sent   += batchResult.sent;
    totalResults.failed += batchResult.failed;
    totalResults.errors.push(...batchResult.errors);

    // Pausa entre lotes para evitar que el proveedor bloquee la cuenta
    if (i < batches.length - 1) {
      const delay = config.delayBetweenBatches || 2000;
      console.log(`   ⏳ Esperando ${delay / 1000}s antes del próximo lote...`);
      await new Promise(res => setTimeout(res, delay));
    }
  }

  return totalResults;
}

module.exports = { sendBulkEmail, processBatch, sendWithRetry };
