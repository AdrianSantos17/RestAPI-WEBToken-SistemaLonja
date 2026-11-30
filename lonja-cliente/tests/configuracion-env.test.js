import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Carga temprana de API_URL
test('services/api.js usa API_URL de .env aun con importación ESM temprana', async () => {
  const server = createServer((req, res) => {
    assert.equal(req.url, '/api/prueba');
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ correcto: true }));
  });
  const temp = await mkdtemp(join(tmpdir(), 'lonja-env-test-'));
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/api`;
    await writeFile(join(temp, '.env'), `API_URL=${url}\nAPI_TIMEOUT_MS=3000\n`);
    const apiModule = new URL('../services/api.js', import.meta.url).href;
    const codigo = `import { api } from ${JSON.stringify(apiModule)}; const r = await api('/prueba'); if (!r.correcto) process.exitCode=2;`;
    const env = { ...process.env };
    delete env.API_URL;
    delete env.API_TIMEOUT_MS;
    const child = spawn(process.execPath, ['--input-type=module', '-e', codigo], { cwd: temp, env });
    let salida = '';
    for (const flujo of [child.stdout, child.stderr]) flujo.setEncoding('utf8').on('data', (dato) => { salida += dato; });
    const codigoSalida = await new Promise((resolve, reject) => {
      child.on('error', reject);
      child.on('close', resolve);
    });
    assert.equal(codigoSalida, 0, salida);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(temp, { recursive: true, force: true });
  }
});
