import fs from 'fs';
import https from 'https';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT_HTTPS = 8443;
const PORT_HTTP  = 8080;

app.use(express.static(path.join(__dirname, 'public')));

// Redirigir HTTP → HTTPS
http.createServer((req, res) => {
  res.writeHead(301, { Location: `https://${req.headers.host.split(':')[0]}:${PORT_HTTPS}${req.url}` });
  res.end();
}).listen(PORT_HTTP, () => console.log(`HTTP  → https://localhost:${PORT_HTTPS}`));

// Buscar certificados generados por mkcert
const certFiles = [
  { key: 'localhost+2-key.pem', cert: 'localhost+2.pem' },
  { key: 'localhost-key.pem',   cert: 'localhost.pem' },
];

let tlsOptions = null;
for (const { key, cert } of certFiles) {
  const kp = path.join(__dirname, key);
  const cp = path.join(__dirname, cert);
  if (fs.existsSync(kp) && fs.existsSync(cp)) {
    tlsOptions = { key: fs.readFileSync(kp), cert: fs.readFileSync(cp) };
    console.log(`Usando certificados: ${key} / ${cert}`);
    break;
  }
}

if (!tlsOptions) {
  console.error(`
❌ No se encontraron certificados TLS en ${__dirname}

Pasos para generarlos (requiere mkcert instalado):
  1. Instalar mkcert: https://github.com/FiloSottile/mkcert#installation
  2. Ejecutar en esta carpeta:
       mkcert -install
       mkcert localhost 127.0.0.1 ::1
  3. Volver a correr: node server.js
`);
  process.exit(1);
}

https.createServer(tlsOptions, app).listen(PORT_HTTPS, () => {
  console.log(`✅ HTTPS listo → https://localhost:${PORT_HTTPS}`);
  console.log(`   MediaPipe + WebXR Hand Tracking requieren HTTPS — OK`);
});
