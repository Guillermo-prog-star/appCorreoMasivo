# 📧 Bulk Mailer - Envío Masivo de Correos con Node.js

Aplicación para enviar miles de correos electrónicos de forma eficiente usando
**Node.js**, **Nodemailer** y procesamiento en paralelo controlado.

---

## 🚀 Características

- ✅ Envío en **paralelo controlado** (configurable)  
- ✅ **Sistema de lotes** (batches) para evitar bloqueos  
- ✅ **Reintentos automáticos** con backoff exponencial  
- ✅ **Plantillas HTML** con variables dinámicas `{{variable}}`  
- ✅ **Lectura desde CSV** con validación de emails  
- ✅ **Logging detallado** con reporte JSON y CSV de fallos  
- ✅ Compatible con **Gmail, Outlook, SendGrid, Amazon SES**, etc.  

---

## 📁 Estructura del Proyecto

```
bulk-mailer/
├── index.js              ← Punto de entrada principal
├── .env.example          ← Plantilla de configuración
├── recipients.csv        ← Lista de destinatarios
├── src/
│   ├── mailer.js         ← Configuración del transporter SMTP
│   ├── queue.js          ← Motor de envío con concurrencia
│   ├── templates.js      ← Plantillas HTML de correos
│   ├── csvReader.js      ← Lector y validador de CSV
│   └── logger.js         ← Registro de resultados
└── logs/                 ← Reportes generados automáticamente
```

---

## ⚙️ Instalación y Configuración

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar credenciales
```bash
cp .env.example .env
```
Edita `.env` con tus datos SMTP.

### ⚠️ Gmail: Crear Contraseña de Aplicación
1. Ve a **Cuenta de Google → Seguridad**
2. Activa la **Verificación en 2 pasos**
3. Busca **"Contraseñas de aplicaciones"**
4. Crea una para "Correo / Windows Computer"
5. Usa esa contraseña de 16 caracteres como `SMTP_PASS`

---

## 📋 Formato del CSV

```csv
email,nombre,empresa,descuento
juan@ejemplo.com,Juan Pérez,TechCorp,15%
maria@ejemplo.com,María García,Innovatek,20%
```

Cualquier columna del CSV se puede usar en plantillas como `{{nombre_columna}}`.

---

## ▶️ Uso

```bash
# Envío real desde CSV
node index.js

# Modo prueba (no envía correos reales)
# Cambia CONFIG.SOURCE = 'test' en index.js
node index.js
```

---

## 🎛️ Variables de Entorno

| Variable | Descripción | Default |
|---|---|---|
| `SMTP_HOST` | Servidor SMTP | `smtp.gmail.com` |
| `SMTP_PORT` | Puerto SMTP | `587` |
| `SMTP_USER` | Email del remitente | - |
| `SMTP_PASS` | Contraseña / App Password | - |
| `BATCH_SIZE` | Correos por lote | `50` |
| `CONCURRENCY` | Envíos simultáneos | `10` |
| `DELAY_BETWEEN_BATCHES` | Pausa entre lotes (ms) | `2000` |
| `RETRY_ATTEMPTS` | Reintentos por fallo | `3` |

---

## 📊 Rendimiento Estimado

| Proveedor | Límite aprox. | Velocidad |
|---|---|---|
| Gmail (gratuito) | 500/día, 100/hora | ~10-15/min |
| Gmail Workspace | 2,000/día | ~30-50/min |
| SendGrid (free) | 100/día | ilimitado en pago |
| Amazon SES | 200/día (sandbox), ilimitado en prod | ~14/seg |

> 💡 Para envíos de **miles o millones** de correos, se recomienda usar
> **Amazon SES**, **SendGrid**, o **Mailgun** como proveedor SMTP.

---

## 🔒 Buenas Prácticas Anti-Spam

1. Incluye siempre un **enlace de cancelación de suscripción**
2. Usa un **dominio verificado** (SPF, DKIM, DMARC configurados)
3. Respeta las **pausas entre lotes** para no ser bloqueado
4. Mantén listas **limpias y actualizadas**
5. Nunca envíes a personas que **no dieron su consentimiento**
