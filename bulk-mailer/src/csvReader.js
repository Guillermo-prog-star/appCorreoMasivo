// src/csvReader.js - Lector y validador de destinatarios desde CSV
const fs = require('fs');
const csv = require('csv-parser');

/**
 * Expresión regular para validar emails
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Lee un archivo CSV y retorna array de destinatarios validados
 * @param {string} filePath - Ruta al archivo CSV
 * @returns {Promise<{valid: Array, invalid: Array}>}
 */
function readRecipients(filePath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      return reject(new Error(`Archivo no encontrado: ${filePath}`));
    }

    const valid = [];
    const invalid = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        const email = row.email?.trim().toLowerCase();

        if (!email) {
          invalid.push({ row, reason: 'Email vacío' });
        } else if (!EMAIL_REGEX.test(email)) {
          invalid.push({ row, reason: `Email inválido: ${email}` });
        } else {
          valid.push({ ...row, email });
        }
      })
      .on('end', () => resolve({ valid, invalid }))
      .on('error', reject);
  });
}

/**
 * Divide el array en chunks (lotes) de tamaño N
 * Útil para procesar miles de correos en grupos
 */
function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Genera destinatarios de prueba (útil para testing sin CSV)
 */
function generateTestRecipients(count) {
  return Array.from({ length: count }, (_, i) => ({
    email: `test${i + 1}@example.com`,
    nombre: `Usuario ${i + 1}`,
    empresa: `Empresa ${i + 1}`,
    descuento: `${10 + (i % 5) * 5}%`,
    mes: 'Febrero',
  }));
}

module.exports = { readRecipients, chunkArray, generateTestRecipients };
