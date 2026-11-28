#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const START_PORT = Number(process.env.PORT || 4180);
const HOST = process.env.HOST || '127.0.0.1';

const ALLOWED_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
if (HOST && HOST !== '0.0.0.0' && HOST !== '::') {
  ALLOWED_HOSTS.add(HOST.toLowerCase());
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), accelerometer=(self), gyroscope=(self)',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function send(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    ...extraHeaders,
  });
  res.end(body);
}

function isInsideRoot(targetPath) {
  const rel = path.relative(ROOT, targetPath);
  if (rel === '') return true;
  if (rel.startsWith('..') || path.isAbsolute(rel)) return false;
  return !rel.split(path.sep).some((seg) => seg.startsWith('.'));
}

function isBlockedFile(targetPath) {
  const rel = path.relative(ROOT, targetPath).replace(/\\/g, '/').toLowerCase();
  return rel === 'app.js';
}

function isAllowedHost(req) {
  const rawHost = req.headers.host;
  if (!rawHost) return false;
  const value = rawHost.trim().toLowerCase();
  if (value.startsWith('[')) {
    const end = value.indexOf(']');
    return end >= 0 && ALLOWED_HOSTS.has(value.slice(0, end + 1));
  }
  const lastColon = value.lastIndexOf(':');
  let hostname = value;
  if (lastColon >= 0 && value.indexOf(':') === lastColon && /^\d+$/.test(value.slice(lastColon + 1))) {
    hostname = value.slice(0, lastColon);
  }
  if (ALLOWED_HOSTS.has(hostname)) return true;
  if (HOST === '0.0.0.0' || HOST === '::') {
    return /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  }
  return false;
}

const server = http.createServer((req, res) => {
  if (!isAllowedHost(req)) {
    send(res, 403, 'Forbidden Host');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    send(res, 405, 'Method Not Allowed');
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    send(res, 400, 'Bad Request');
    return;
  }

  if (urlPath.includes('\0')) {
    send(res, 400, 'Bad Request');
    return;
  }

  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT, relPath);

  if (!isInsideRoot(fullPath) || isBlockedFile(fullPath)) {
    send(res, 403, 'Forbidden');
    return;
  }

  try {
    fs.realpath(fullPath, (realErr, realPath) => {
      if (realErr) {
        send(res, 404, 'Not Found');
        return;
      }
      if (!isInsideRoot(realPath) || isBlockedFile(realPath)) {
        send(res, 403, 'Forbidden');
        return;
      }

      fs.readFile(realPath, (err, data) => {
        if (err) {
          send(res, 404, 'Not Found');
          return;
        }
        const ext = path.extname(realPath).toLowerCase();
        send(res, 200, data, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
        });
      });
    });
  } catch {
    send(res, 400, 'Bad Request');
  }
});

function listen(port) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') listen(port + 1);
    else throw err;
  });
  server.listen(port, HOST, () => {
    console.log(`Server ready at http://localhost:${port} (binding ${HOST})`);
  });
}

listen(START_PORT);
