// src/logger.js - Registro de resultados y estadísticas
const fs = require('fs');
const path = require('path');

class Logger {
  constructor(logDir = './logs') {
    this.logDir = logDir;
    this.timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.stats = {
      startTime: new Date(),
      endTime: null,
      total: 0,
      sent: 0,
      failed: 0,
      successRate: 0,
      errors: [],
    };

    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  recordSuccess(email) {
    this.stats.sent++;
    this.stats.total++;
  }

  recordError(email, error) {
    this.stats.failed++;
    this.stats.total++;
    this.stats.errors.push({ email, error, time: new Date().toISOString() });
  }

  finalize() {
    this.stats.endTime = new Date();
    const durationMs = this.stats.endTime - this.stats.startTime;
    this.stats.durationSeconds = Math.round(durationMs / 1000);
    this.stats.emailsPerSecond = Math.round(this.stats.total / (durationMs / 1000));
    this.stats.successRate = this.stats.total > 0
      ? ((this.stats.sent / this.stats.total) * 100).toFixed(2) + '%'
      : '0%';
  }

  save() {
    this.finalize();

    // Reporte principal
    const reportPath = path.join(this.logDir, `report-${this.timestamp}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.stats, null, 2));

    // Lista de fallos (para reenvío posterior)
    if (this.stats.errors.length > 0) {
      const errorPath = path.join(this.logDir, `failed-${this.timestamp}.csv`);
      const header = 'email,error\n';
      const rows = this.stats.errors.map(e =>
        `"${e.email}","${e.error.replace(/"/g, "'")}"`
      ).join('\n');
      fs.writeFileSync(errorPath, header + rows);
      console.log(`\n⚠️  Fallos guardados en: ${errorPath}`);
    }

    console.log(`\n📊 Reporte guardado en: ${reportPath}`);
    return this.stats;
  }

  printSummary() {
    const stats = this.stats;
    console.log('\n' + '═'.repeat(50));
    console.log('  📈 RESUMEN DE ENVÍO MASIVO');
    console.log('═'.repeat(50));
    console.log(`  ✅ Enviados:     ${stats.sent}`);
    console.log(`  ❌ Fallidos:     ${stats.failed}`);
    console.log(`  📧 Total:        ${stats.total}`);
    console.log(`  🎯 Tasa de éxito: ${stats.successRate}`);
    console.log(`  ⏱  Duración:     ${stats.durationSeconds}s`);
    console.log(`  ⚡ Velocidad:    ${stats.emailsPerSecond} correos/seg`);
    console.log('═'.repeat(50));
  }
}

module.exports = Logger;
