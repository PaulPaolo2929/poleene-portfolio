import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../.tools/package.json', import.meta.url));
const sharp = require('sharp');
const assets = {
  'MYSELF.jfif': 'portrait',
  'MYSELF (1).jfif': 'portrait-original',
  'MY SMALL BUSSINESS.jfif': 'crochet-pair',
  'MY SMALL BUSINESS (1).jfif': 'crochet-character',
  'MY ARTWORKS.jfif': 'artwork',
  'ME AS A DOCUMENTER IN NSTP.jfif': 'documentary',
  'MY TEAM MEMBER IN DOCUMENTARY.jfif': 'documentary-team',
  'NATURE LOVER.jfif': 'nature',
  'ROADTRIPS.jfif': 'roadtrip',
  'COFFEE MY FAV DEEP CHOCO.jfif': 'cafe',
  'MY FAMILY.jfif': 'family',
  'MY FRIENDS.jfif': 'friends',
  'MY FRIENDS (1).jfif': 'friends-graduation',
  'MY BABY PICTURE.jfif': 'childhood',
  'HIGHSCHOOL .jfif': 'highschool',
  'SENIOR HIGHSCHOOL.jfif': 'senior-highschool',
  'CISCO CERTIFICATION.jfif': 'python-certificate',
  'QUALIFICATION TESDA_ CONTENT CREATION (SOCIAL MEDIA LEVEL III).jfif': 'content-certificate',
};
const manifest = [];
for (const [source, name] of Object.entries(assets)) {
  const meta = await sharp(source).metadata();
  for (const width of [480, 960])
    await sharp(source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 83 })
      .toFile(`portfolio/images/${name}-${width}.webp`);
  manifest.push({ source, name, width: meta.width, height: meta.height });
}
const hero =
  'C:/Users/PC/.codex/generated_images/01a20cc7-2250-7673-a5b8-b90618ac65ba/exec-a2dacf9f-ea36-4f2b-b169-d3b6e1abe7b8.png';
for (const width of [480, 960])
  await sharp(hero)
    .resize({ width })
    .webp({ quality: 87 })
    .toFile(`portfolio/images/hero-${width}.webp`);
await fs.writeFile('submission/assets.json', JSON.stringify(manifest, null, 2));
console.log('Optimized 18 supplied photos and transparent hero.');
