POLEENE / YHEYHEN — PERSONAL WEBSITE

Website technology: HTML5, CSS3 and vanilla JavaScript only.
No framework, UI library, CMS, backend, tracking, or runtime dependency.

OPEN THE WEBSITE
Open index.html in your browser. All pages, images, and fonts are local.
The site also works on any static host.

PAGES
index.html       Home: introduction, profile, work, motto
about.html       Background, education, training and personality
hobbies.html     Crochet, art, nature, music, baking and documentary work
gallery.html     Captioned family, friends, school and travel photographs
favorites.html   Food, colors, places, music and a personal quote
dreams.html      Career plans, travel dreams and a personal bucket list
contact.html     Email links, Instagram and a demonstration form
playlist.html    Bonus page: personal song lists

SOURCE
css/style.css    Shared layout, colors, typography and responsive rules
css/fonts.css    Local font declarations
js/main.js       Mobile menu, photo viewer, local form preview and motion
images/         Optimized supplied photographs and hero cutout
fonts/          Anton, Caveat and DM Sans, plus their license files

IMPORTANT BEHAVIOR
The contact form previews a note locally. It does not send or store it.
Email links open the visitor's configured mail application.
Every navigation link and page works without JavaScript. Without JavaScript,
gallery links open the image file and the contact demo is disabled.
The Instagram link uses the handle supplied by Poleene; account ownership
and availability were not independently authenticated.
No Facebook URL was supplied, so no guessed Facebook profile is linked.
No video or audio files were supplied. The gallery is photographic and the
playlist is a song list, not an audio player.

CONTENT NOTES
Training completion: Content Creation ended June 3, 2026, confirmed by
Poleene and the photographed certificate. The issue date is separate.
Java NC III is described as completed training, not a verified assessment.
Computer Systems Servicing NC II and Introduction to IT are based on
Poleene's personal profile. The supplied TESDA Java/CSS screenshots are
program information rather than personal certificates, so are not shown as
proof of qualification. No invented metrics, clients or testimonials.
The exact street address in the source document has not been published.

ASSETS AND CREDITS
All photographs and project imagery were supplied by Poleene. Originals
remain untouched in the parent workspace. Web copies use WebP at 480 and
960 pixel widths, without upscaling the original photographs.
The hero uses an AI-assisted background extraction of MYSELF (1).jfif.
Keep the original for comparison: generative editing can alter fine details.
The Jade reference guided composition only; no reference imagery was reused.
Typography: Anton, Caveat and DM Sans, distributed under the included
SIL Open Font License files. CSS stitched edges and sparkles are original.

BUILD AND TEST TOOLS (OUTSIDE THE WEBSITE)
From the parent workspace:
  node scripts/serve.mjs       Preview at http://127.0.0.1:4173
  node scripts/build.mjs       Copy static files into portfolio/dist
  node scripts/check-site.mjs  Browser and accessibility checks
The build is a file copy, not a framework compilation. Node scripts are
development helpers; the delivered website itself needs only a browser.
The QA helper uses locally installed Playwright and axe-core and refers
to the Chromium installation on this computer. Adjust that executable path
if rerunning the QA helper on another computer.

EDITING
Source files use two-space indentation, UTF-8, LF line endings, and consistent
formatting. .editorconfig stores editor defaults; .prettierrc.json stores the
formatting rules. HTML comments mark page landmarks and sections. CSS comments
identify shared styles, page components, positioning layers, and breakpoints.
JavaScript is grouped into named initialization functions for each feature.

From the parent workspace:
  node scripts/format-source.mjs          Format website and helper source
  node scripts/format-source.mjs --check  Verify formatting without writing
The formatter is a development-only tool in .tools and is not part of the site.

Edit the HTML directly to change page content. Edit css/style.css to change
the common design. scripts/make-pages.mjs is the development authoring
helper; rerunning it replaces the generated HTML files. If editing HTML
directly, do not rerun that helper unless you also update its source.
