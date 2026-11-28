import fs from 'node:fs/promises';
const fonts = [
  ['Anton', 'anton'],
  ['Caveat:wght@400..600', 'caveat'],
  ['DM+Sans:wght@400..700', 'dm-sans'],
];
let output = '';
for (const [query, name] of fonts) {
  const response = await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    },
  });
  if (!response.ok) throw Error(response.status);
  const css = await response.text();
  let i = 0;
  for (const block of css.matchAll(/@font-face\s*\{[^}]+\}/g)) {
    if (!block[0].includes('U+0000-00FF')) continue;
    const url = block[0].match(/url\(([^)]+)\)/)[1];
    const r = await fetch(url);
    if (!r.ok) throw Error(r.status);
    const file = `${name}-latin-${i++}.woff2`;
    await fs.writeFile(`portfolio/fonts/${file}`, Buffer.from(await r.arrayBuffer()));
    output += block[0].replace(url, `../fonts/${file}`) + '\n';
  }
  const license = await fetch(
    `https://raw.githubusercontent.com/google/fonts/main/ofl/${name.replace('-', '')}/OFL.txt`,
  );
  if (license.ok) await fs.writeFile(`portfolio/fonts/${name}-LICENSE.txt`, await license.text());
}
await fs.writeFile('portfolio/css/fonts.css', output);
console.log('Fonts downloaded for offline use.');
