// AutoSmush's fixed SVGO adapter. No npm, external modules, config lookup or shell.
import fs from 'node:fs';
import { optimize } from './svgo.bundle.mjs';

try {
  const options = process.argv.slice(2);
  const allowed = ['--disable=cleanupIDs', '--disable=cleanupIds'];
  if (options.some(option => !allowed.includes(option))) {
    throw new Error('Unsupported SVG option; only disabling ID cleanup is supported');
  }
  const source = fs.readFileSync(0, 'utf8');
  if (/<!DOCTYPE/i.test(source)) throw new Error('SVG document types are prohibited');
  const preserveIds = options.some(option => allowed.includes(option));
  const result = optimize(source, {
    multipass: false,
    plugins: [{ name: 'preset-default', params: { overrides: { cleanupIds: !preserveIds } } }],
  });
  fs.writeFileSync(1, result.data);
} catch (error) {
  process.stderr.write('SVGO: ' + (error instanceof Error ? error.message : String(error)) + '\n');
  process.exitCode = 1;
}
