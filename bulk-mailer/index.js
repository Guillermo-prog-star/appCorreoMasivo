// index.js - Punto de entrada principal del Bulk Mailer
require('dotenv').config();

const { createTransporter, verifyConnection } = require('./src/mailer');
const { readRecipients, generateTestRecipients } = require('./src/csvReader');
const { sendBulkEmail } = require('./src/queue');
const { TEMPLATE_MARKETING, TEMPLATE_NEWSLETTER } = require('./src/templates');
const Logger = require('./src/logger');

// ──────────────────────────────────────────────
//  CONFIGURACIÓN - Personaliza aquí tu campaña
// ──────────────────────────────────────────────
const CONFIG = {
  // Fuente de destinatarios: 'csv' | 'test'
  SOURCE: 'csv',
  CSV_PATH: './recipients.csv',
  TEST_COUNT: 100,           // Solo si SOURCE = 'test'

  // Plantilla a usar: TEMPLATE_MARKETING | TEMPLATE_NEWSLETTER
  TEMPLATE: TEMPLATE_MARKETING,

  // Control de envío
  fromName:            process.env.FROM_NAME  || 'Mi Empresa',
  fromEmail:           process.env.FROM_EMAIL || process.env.SMTP_USER,
  batchSize:           parseInt(process.env.BATCH_SIZE)              || 50,
  concurrency:         parseInt(process.env.CONCURRENCY)             || 10,
  delayBetweenBatches: parseInt(process.env.DELAY_BETWEEN_BATCHES)   || 2000,
  retries:             parseInt(process.env.RETRY_ATTEMPTS)          || 3,
  retryDelay:          parseInt(process.env.RETRY_DELAY)             || 5000,
};
// ──────────────────────────────────────────────

async function main() {
  console.log('═'.repeat(50));
  console.log('  📧 BULK MAILER - Inicio de campaña');
  console.log('═'.repeat(50));

  // 1. Crear transporter
  const transporter = createTransporter();

  // 2. Verificar conexión SMTP
  console.log('\n🔌 Verificando conexión SMTP...');
  const verify = await verifyConnection(transporter);
  if (!verify.success) {
    console.error(`\n❌ Error de conexión SMTP: ${verify.error}`);
    console.error('   Verifica las credenciales en tu archivo .env');
    process.exit(1);
  }
  console.log('   ✅ Conexión SMTP establecida correctamente');

  // 3. Cargar destinatarios
  let recipients;

  if (CONFIG.SOURCE === 'test') {
    // Modo prueba: genera correos ficticios
    recipients = generateTestRecipients(CONFIG.TEST_COUNT);
    console.log(`\n🧪 Modo prueba: ${recipients.length} destinatarios generados`);
  } else {
    // Modo real: lee desde CSV
    console.log(`\n📂 Cargando destinatarios desde: ${CONFIG.CSV_PATH}`);
    const { valid, invalid } = await readRecipients(CONFIG.CSV_PATH);

    if (invalid.length > 0) {
      console.log(`   ⚠️  ${invalid.length} emails inválidos omitidos:`);
      invalid.forEach(r => console.log(`      - ${r.reason}`));
    }

    if (valid.length === 0) {
      console.error('\n❌ No hay destinatarios válidos. Revisa el CSV.');
      process.exit(1);
    }

    recipients = valid;
    console.log(`   ✅ ${recipients.length} destinatarios válidos cargados`);
  }

  // 4. Crear logger
  const logger = new Logger('./logs');

  // 5. Enviar correos
  console.log('\n🚀 Iniciando envío masivo...');
  const startTime = Date.now();

  let processed = 0;

  const results = await sendBulkEmail(
    transporter,
    recipients,
    CONFIG.TEMPLATE,
    CONFIG,
    {
      onSuccess: (email) => {
        logger.recordSuccess(email);
        processed++;
        process.stdout.write(`\r   📤 Progreso: ${processed}/${recipients.length} (${email})`);
      },
      onError: (email, error) => {
        logger.recordError(email, error);
        processed++;
        console.log(`\n   ❌ Fallo: ${email} - ${error}`);
      },
    }
  );

  // 6. Resultados finales
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n\n✅ Campaña completada en ${totalTime}s`);

  logger.stats.sent   = results.sent;
  logger.stats.failed = results.failed;
  logger.stats.total  = recipients.length;
  logger.stats.errors = results.errors;

  const summary = logger.save();
  logger.printSummary();

  // Cerrar pool de conexiones
  transporter.close();
}

main().catch((err) => {
  console.error('\n💥 Error inesperado:', err.message);
  process.exit(1);
});
