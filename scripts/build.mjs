// No bundler or framework: copy the finished HTML, CSS, JS and local assets.
import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve('portfolio');
const dist = path.join(root, 'dist');
await fs.mkdir(dist, { recursive: true });
for (const name of await fs.readdir(root)) {
  if (name.endsWith('.html') || ['css', 'js', 'images', 'fonts'].includes(name))
    await fs.cp(path.join(root, name), path.join(dist, name), { recursive: true });
}
console.log('Static production files copied to portfolio/dist.');
