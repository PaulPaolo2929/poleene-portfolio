/** Development-only formatter. Run with --check to verify without writing. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from '../.tools/node_modules/prettier/index.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const website = path.join(root, 'portfolio');
const config = JSON.parse(await fs.readFile(path.join(website, '.prettierrc.json'), 'utf8'));

/** Add landmark comments once, preserving the page's content and attributes. */
function describeHtml(source) {
  if (source.includes('<!-- Document metadata')) return source;
  const landmarks = [
    ['<head>', '<head>\n<!-- Document metadata, local stylesheets, and deferred enhancements. -->'],
    ['<body>', '<body>\n<!-- Keyboard users can jump directly to the page content. -->'],
    [
      '<header class="site-header">',
      '<!-- Shared site header and responsive navigation. -->\n<header class="site-header">',
    ],
    [
      '<main id="main">',
      '<!-- Page content: keep one main heading (h1) per page. -->\n<main id="main">',
    ],
    [
      '<footer class="site-footer">',
      '<!-- Consistent footer shared by all pages. -->\n<footer class="site-footer">',
    ],
    [
      '<dialog class="lightbox"',
      '<!-- Native photo dialog: JavaScript supplies the selected image and caption. -->\n<dialog class="lightbox"',
    ],
    [
      '<form id="contact-form"',
      '<!-- Demonstration only: fields are validated, but no message is sent. -->\n<form id="contact-form"',
    ],
  ];
  for (const [target, replacement] of landmarks) source = source.replace(target, replacement);
  return source.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g, (section) => {
    const heading = section.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/);
    if (!heading) return section;
    const title = heading[1]
      .replace(/<span class="number">.*?<\/span>/g, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return `<!-- Section: ${title}. -->\n${section}`;
  });
}

/** Label related CSS without moving rules or changing their cascade order. */
function describeCss(source) {
  const sections = [
    ['*', 'Base styles: box sizing, typography, links, images, and keyboard focus.'],
    ['.site-shell', 'Site frame and navigation: shared across every page.'],
    ['.hero h1', 'Hero layers: the display word sits behind the portrait; cqw follows hero width.'],
    ['.hero-portrait', 'The transparent portrait is bottom-anchored and centered with translateX.'],
    ['.editorial-grid', 'Editorial grid: paired desktop panels and individual panel styles.'],
    ['.about-split', 'Home: introduction and tilted portrait.'],
    ['.qualifications-panel', 'Home: qualification rows and supporting graduation photo.'],
    ['.work-grid', 'Home: selected work thumbnails and captions.'],
    ['.case-panel', 'Home: crochet feature and framed product photograph.'],
    ['.moment-grid', 'Home: photographic moments and readable gradient-backed labels.'],
    ['.closing-panel', 'Deep-plum closing panels and shared links.'],
    ['.page-intro', 'Inner pages: introductory heading and decorative star.'],
    ['.story-panel', 'About: biography, education timeline, and credentials.'],
    ['.feature-image', 'Hobbies: feature photographs and interest rows.'],
    ['.gallery-toolbar', 'Gallery: captioned photo grid and documentary feature.'],
    ['.swatch-row', 'Favorites: swatches, lists, table, and quotation.'],
    ['.dream-photo', 'Dreams: photographs, destinations, and bucket list.'],
    ['.contact-details', 'Contact: email links and demonstration-only form.'],
    ['.playlist-grid', 'Playlist: artist panels and numbered song lists.'],
    ['.site-footer', 'Shared footer and native photo-viewer dialog.'],
    ['.revealed', 'Motion: brief entrance animations; content never starts hidden.'],
  ];
  for (const [selector, comment] of sections) {
    if (source.includes(comment)) continue;
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    source = source.replace(new RegExp(`${escaped}\\s*\\{`), `\n\n/* ${comment} */\n$&`);
  }
  if (!source.includes('Responsive layout:')) {
    source = source.replace(
      /@media\s*\(min-width:\s*1400px\)/,
      '/* Responsive layout: wide desktop screens. */\n$&',
    );
    source = source.replace(
      /@media\s*\(max-width:\s*1100px\)/,
      '/* Compact desktops: reduced spacing and tuned hero composition. */\n$&',
    );
    source = source.replace(
      /@media\s*\(min-width:\s*701px\)\s*and\s*\(max-width:\s*850px\)/,
      '/* Tablets: paired panels with simplified dense content. */\n$&',
    );
    source = source.replace(
      /@media\s*\(max-width:\s*700px\)/,
      '/* Phones: stacked panels and introduction beneath the portrait. */\n$&',
    );
    source = source.replace(
      /@media\s*\(max-width:\s*380px\)/,
      '/* Narrow phones: preserve readable text and image widths. */\n$&',
    );
    source = source.replace(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)/,
      '/* Accessibility preference overrides all animations above. */\n$&',
    );
  }
  return source;
}

export async function formatSource({ check = false } = {}) {
  const files = (await fs.readdir(website))
    .filter((name) => name.endsWith('.html'))
    .map((name) => path.join(website, name));
  for (const directory of ['css', 'js']) {
    for (const name of await fs.readdir(path.join(website, directory))) {
      if (/\.(css|js)$/.test(name)) files.push(path.join(website, directory, name));
    }
  }
  for (const name of await fs.readdir(path.join(root, 'scripts'))) {
    if (name.endsWith('.mjs')) files.push(path.join(root, 'scripts', name));
  }
  const unformatted = [];
  for (const file of files) {
    const original = await fs.readFile(file, 'utf8');
    let source = original;
    if (file.endsWith('.html')) source = describeHtml(source);
    if (file === path.join(website, 'css', 'style.css')) source = describeCss(source);
    const formatted = await prettier.format(source, { ...config, filepath: file });
    if (formatted !== original) {
      if (check) unformatted.push(path.relative(root, file));
      else await fs.writeFile(file, formatted);
    }
  }
  if (unformatted.length) throw new Error(`Formatting needed: ${unformatted.join(', ')}`);
  console.log(`${check ? 'Checked' : 'Formatted'} ${files.length} source files.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await formatSource({ check: process.argv.includes('--check') });
}
