import { spawn } from 'node:child_process';

const port = 8091;
const baseUrl = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, PORT: String(port) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

try {
  await wait(1500);

  const checks = [
    ['/', 200],
    ['/login', 200],
    ['/.env.example', 403],
    ['/.git/config', 403],
    ['/package.json', 403],
    ['/vite.config.ts', 403],
    ['/src/App.tsx', 403],
    ['/node_modules/', 403],
    ['/storage/', 403],
    ['/assets/probe.js.map', 403],
  ];

  for (const [path, expected] of checks) {
    const response = await fetch(`${baseUrl}${path}`, { redirect: 'manual' });
    const passed = response.status === expected;
    process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${path} ${response.status} expected ${expected}\n`);
    if (!passed) process.exitCode = 1;
  }

  const response = await fetch(`${baseUrl}/`);
  const headers = [
    'content-security-policy',
    'x-content-type-options',
    'referrer-policy',
    'permissions-policy',
    'x-frame-options',
  ];
  for (const header of headers) {
    const passed = response.headers.has(header);
    process.stdout.write(`${passed ? 'PASS' : 'FAIL'} header ${header}\n`);
    if (!passed) process.exitCode = 1;
  }
} finally {
  server.kill();
}
