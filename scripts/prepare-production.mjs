import { copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');

if (!existsSync(dist)) {
  throw new Error('dist directory was not created');
}

copyFileSync(join(root, '.htaccess'), join(dist, '.htaccess'));

const removeMaps = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      removeMaps(fullPath);
      continue;
    }
    if (entry.name.endsWith('.map')) {
      rmSync(fullPath, { force: true });
    }
  }
};

removeMaps(dist);
