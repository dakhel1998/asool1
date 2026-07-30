import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 8080);
const distDir = path.join(__dirname, 'dist');

if (!existsSync(distDir)) {
  throw new Error('Build output not found. Run npm run build before starting the production server.');
}

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true');

app.use((req, res, next) => {
  if (process.env.FORCE_HTTPS === 'true' && req.protocol !== 'https') {
    return res.redirect(308, `https://${req.headers.host}${req.originalUrl}`);
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  if (req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

const blockedPathPattern =
  /(^|\/)\.|(^|\/)(src|node_modules|vendor|tests?|storage|database|config|routes|resources|app)(\/|$)|\.(env|log|map|sql|sqlite3?|bak|backup|pem|key|crt|p12|pfx|ini|config)$|\/?(package(-lock)?\.json|vite\.config\..*|tsconfig\.json|metadata\.json|README\.md|docker-compose\.ya?ml|Dockerfile|composer\.(json|lock)|bun\.lock|yarn\.lock|pnpm-lock\.yaml)$/i;

app.use((req, res, next) => {
  const decodedPath = decodeURIComponent(req.path);
  if (blockedPathPattern.test(decodedPath)) {
    return res.sendStatus(403);
  }
  next();
});

app.use(
  express.static(distDir, {
    dotfiles: 'deny',
    etag: true,
    fallthrough: true,
    index: false,
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store');
      }
    },
  })
);

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(port, () => {
  process.stdout.write(`Asset production server listening on port ${port}\n`);
});
