// Las tareas programadas de producción usan cli/*.mjs, compilado con esbuild, y no los scripts .ts que
// prueban los demás archivos. Aquí se compilan y se ejecutan de verdad con Node.
import { execFileSync, spawnSync } from 'node:child_process';
import { beforeAll, describe, expect, it } from 'vitest';

function run(name: string, args: string[] = []) {
  const result = spawnSync(process.execPath, [`cli/${name}.mjs`, ...args], { encoding: 'utf8', env: process.env });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

describe('CLI compiladas (cli/*.mjs)', () => {
  beforeAll(() => {
    execFileSync(process.execPath, ['scripts/build-cli.mjs'], { stdio: 'pipe' });
  });

  it.each([
    ['migrate', [], 'Migraciones aplicadas'],
    ['email-dispatch', [], 'Bandeja de salida'],
    ['orders-maintain', [], 'Pedidos:'],
    ['retention-purge', [], ''],
    ['orders', ['list'], ''],
    ['admin', ['list'], ''],
  ])('%s arranca y termina sin errores', (name, args, expected) => {
    const { status, output } = run(name, args);
    expect(status, output).toBe(0);
    expect(output).toContain(expected);
  });
});
