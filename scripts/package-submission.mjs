import fs from 'node:fs/promises';
import path from 'node:path';
const checks = JSON.parse(await fs.readFile('submission/verification.json', 'utf8'));
const folder = 'submission/Mamugay_Poleene_PersonalWebsite';
await fs.mkdir(folder + '/website', { recursive: true });
for (const name of await fs.readdir('portfolio')) {
  if (
    name.endsWith('.html') ||
    ['css', 'js', 'images', 'fonts', 'README.txt', '.editorconfig', '.prettierrc.json'].includes(
      name,
    )
  )
    await fs.cp('portfolio/' + name, folder + '/website/' + name, { recursive: true });
}
await fs.cp('submission/screenshots', folder + '/screenshots', { recursive: true });
for (const name of ['presentation-guide.txt', 'asset-selection.txt', 'verification.json'])
  await fs.copyFile('submission/' + name, folder + '/' + name);
const criteria = [
  [
    'Completeness of Required Pages and Content',
    20,
    'All seven required HTML pages; playlist.html adds a bonus page. Home has a greeting, name, portrait, introduction, motto and navigation. About includes background and education; gallery photographs are captioned.',
    'Implemented; content and page checks passed.',
  ],
  [
    'HTML Structure and Proper Use of Elements',
    15,
    'HTML5 doctype, language, viewport, semantic header/nav/main/section/footer, logical headings, images and alt text, lists, a table in favorites.html, labeled form in contact.html.',
    'Structure reviewed; one h1 per page; automated accessibility checks passed. No external HTML conformance validator was run.',
  ],
  [
    'CSS Implementation and Styling',
    20,
    'External css/style.css and fonts.css; shared palette and type roles, CSS Grid/Flexbox, box model, position/z-index, borders, hover/focus states and media queries.',
    'Implemented and visually inspected in Chromium.',
  ],
  [
    'Creativity and Originality',
    15,
    'Original pink adaptation of the reference, portrait layering, handwritten annotations, crochet loops, personal work photographs, character details and bonus playlist.',
    'Implemented; grading remains the instructor’s judgment.',
  ],
  [
    'Navigation and Functionality',
    10,
    'Eight-page navigation, active-page indicators, local links and anchors, mobile menu, accessible image dialog, safe local-only contact preview and email links.',
    'All tested local links returned HTTP 200; eight interaction checks passed. External Instagram ownership and actual email delivery were not tested.',
  ],
  [
    'Responsive Design and User-Friendliness',
    10,
    'Every page checked at 320, 390, 768, 1024 and 1440px. Stacked panels, responsive images, keyboard controls, skip link and reduced motion.',
    '40 page/viewport checks passed: no horizontal overflow or broken images. Zero axe WCAG A/AA violations across eight pages.',
  ],
  [
    'Project Presentation and Understanding of Code',
    10,
    'presentation-guide.txt covers introduction, all pages, HTML, CSS, navigation, design choices and reflection.',
    'Outline delivered. Poleene must record her own presentation and demonstrate understanding; this criterion cannot be marked complete.',
  ],
];
const totalLinks = checks.links.length;
const report = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Submission and rubric report · Poleene</title><style>body{font:16px/1.6 Arial,sans-serif;max-width:1120px;margin:35px auto;padding:0 24px;color:#2d222a;background:#fff}h1,h2{color:#783a58}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid #d6b5c6;padding:14px;vertical-align:top;text-align:left}th{background:#fcecf3}a{color:#783a58}.note{padding:20px;background:#fcecf3}code{background:#f5eef1;padding:3px 6px}img{width:100%;height:auto}.previews{display:grid;grid-template-columns:2fr 1fr;gap:20px;align-items:start}@media(max-width:700px){table{font-size:12px}th,td{padding:7px}.previews{grid-template-columns:1fr}}@media print{body{margin:0}.previews{display:none}}</style></head><body>
<h1>Poleene’s personal website — submission report</h1><p>ITEC 101 · First Semester, A.Y. 2026–2027 · Updated November 28, 2026</p>
<p><strong>Stack:</strong> HTML5, CSS3 and vanilla JavaScript only. Eight static pages, local fonts and optimized supplied photos. No frontend framework or backend.</p>
<p><a href="website/index.html">Open the included website</a> · <a href="https://poleene-yheyhen-portfolio.ruralprawn3.chatgpt.site">Hosted website</a> · <a href="presentation-guide.txt">Presentation guide</a> · <a href="verification.json">Machine-readable verification</a></p>
<h2>Final rubric mapping</h2><p>Points below are available points from the official rubric, not an awarded or predicted score.</p>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Required evidence and location</th><th>Verification status</th></tr></thead><tbody>${criteria.map((r) => '<tr>' + r.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}<tr><th>Total available</th><td>100</td><td colspan="2">Presentation remains the student’s own submission responsibility.</td></tr></tbody></table>
<h2>Source readability</h2><p>All eight HTML pages, shared CSS and JavaScript now use consistent two-space indentation and explanatory section comments. JavaScript features are organized into named functions. EditorConfig, Prettier configuration and a repeatable formatting check are included. Formatting and JavaScript syntax checks passed.</p><h2>Measured verification</h2><ul><li>${checks.viewports.length} page/viewport combinations tested; zero horizontal-overflow failures and zero unloaded or broken images.</li><li>Zero reported WCAG 2 A/AA and WCAG 2.1 AA violations in axe scans of all eight pages. Automated scans do not establish full accessibility conformance.</li><li>${totalLinks} page-local link occurrences checked, all returning HTTP 200; referenced fragment IDs exist.</li><li>${checks.interactions.length} interaction checks passed: mobile menu, Escape/focus restoration, keyboard photo viewer, safe form preview, reduced motion, skip link and navigation with JavaScript disabled.</li><li>Zero captured browser JavaScript errors.</li><li>Last unthrottled local Chromium measurement: DOMContentLoaded ${checks.performance.domContentLoadedMs} ms; load ${checks.performance.loadMs} ms; measured resource transfer ${(checks.performance.resourceBytes / 1024 / 1024).toFixed(2)} MiB. This is a local development measurement, not a Lighthouse score or a prediction for mobile networks.</li><li>Static production build completed using <code>node scripts/build.mjs</code>. JavaScript syntax checked with <code>node --check portfolio/js/main.js</code>.</li></ul>
<h2>Design and content decisions</h2><ul><li>The home page preserves the reference’s compact navigation, oversized display word, centered cutout portrait and paired editorial panels. Pink and plum replace the reference’s neutral palette.</li><li>“MYSELF (1)” supplies the hero; “MYSELF” supplies the About portrait. Crochet products, artwork and documentary photos provide real work evidence.</li><li>A photographic Life Lately section replaces video posters because no video was supplied. No fake play controls, sales metrics, testimonials or before/after outcomes were added.</li><li>The contact form is explicitly a demonstration: it previews text locally and neither sends nor stores messages.</li><li>Content Creation training uses June 3, 2026, confirmed by the user against the certificate. The full street address was omitted in line with the assignment.</li><li>Font licenses are included. Asset selection and the hero extraction prompt are documented in <a href="asset-selection.txt">asset-selection.txt</a>.</li></ul>
<h2>Submission inventory and remaining work</h2><ul><li>Complete website folder: eight HTML pages, external CSS, JavaScript, images and fonts.</li><li>ZIP naming: <strong>Mamugay_Poleene_PersonalWebsite.zip</strong>.</li><li>Nineteen screenshots: all eight pages at desktop and mobile sizes, plus the home page at 320, 768 and 1024px.</li><li>Presentation outline and code walkthrough included. <strong>The actual narrated student presentation still needs to be recorded.</strong></li><li>User authorized public sharing for evaluation. See website-link.txt for final publication status.</li></ul>
<h2>Run and build</h2><p>Open <code>website/index.html</code> directly in a browser; no installation is needed. In the development workspace, run <code>node scripts/serve.mjs</code> for the local preview and <code>node scripts/build.mjs</code> for the static production copy. The helper scripts remain outside the website; their use does not add a runtime technology dependency.</p>
<h2>Preview</h2><div class="previews"><figure><img src="screenshots/index-1440.png" alt="Desktop home page screenshot"><figcaption>1440px desktop</figcaption></figure><figure><img src="screenshots/index-390.png" alt="Mobile home page screenshot"><figcaption>390px mobile</figcaption></figure></div></body></html>`;
await fs.writeFile(folder + '/rubric-report.html', report);
await fs.writeFile(
  'submission/rubric-report.html',
  report.replaceAll('href="website/', 'href="../portfolio/'),
);
await fs.writeFile(
  folder + '/START-HERE.txt',
  'Open website/index.html to view the portfolio.\nOpen rubric-report.html for the rubric, evidence and verification results.\nSee website-link.txt for the hosted URL.\nUse presentation-guide.txt to prepare your own required recording.\n',
);
console.log(`Submission folder ready: ${path.resolve(folder)}`);
