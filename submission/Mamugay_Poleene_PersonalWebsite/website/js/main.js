/**
 * Progressive enhancements for Poleene's static HTML website.
 * Navigation and page content remain available without JavaScript.
 * This deferred script runs after the HTML has been parsed.
 */

/** Keep the visual menu state and accessible expanded state synchronized. */
function initializeMobileMenu() {
  const button = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#main-nav');
  if (!button || !navigation) return;

  document.documentElement.classList.add('js');

  function setExpanded(expanded) {
    button.setAttribute('aria-expanded', String(expanded));
    navigation.classList.toggle('is-open', expanded);
  }

  button.addEventListener('click', () => {
    setExpanded(button.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      button.focus();
    }
  });
}

/** Use the browser's dialog for focus containment and Escape-to-close. */
function initializePhotoViewer() {
  const dialog = document.querySelector('.lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('p');
  const closeButton = dialog.querySelector('button');

  document.querySelectorAll('.photo-open').forEach((link) => {
    link.addEventListener('click', (event) => {
      // Without this enhancement, the original link opens the image file.
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      caption.textContent = link.dataset.caption;
      dialog.showModal();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/** Preview a valid note locally. No request is sent and no data is stored. */
function initializeContactPreview() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const fields = form.querySelector('#message-fields');
  const status = form.querySelector('#form-status');
  fields.disabled = false;

  form.addEventListener('submit', (event) => {
    // Native required/type validation runs before a submit event is emitted.
    event.preventDefault();
    status.replaceChildren();

    const heading = document.createElement('h3');
    heading.textContent = `Your note preview, ${form.elements.name.value.trim()}`;

    const subject = document.createElement('p');
    subject.textContent = `Subject: ${form.elements.subject.value.trim()}`;

    const message = document.createElement('p');
    message.className = 'message-preview';
    // textContent displays user input as text, never as executable HTML.
    message.textContent = form.elements.message.value.trim();

    const notice = document.createElement('p');
    notice.textContent =
      'Preview only. Your note has not been sent or saved. Use an email link to contact me.';

    status.append(heading, subject, message, notice);
  });
}

/** Animate each panel once; reduced-motion users get the static layout. */
function initializeSectionReveals() {
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || prefersReducedMotion) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );

  document.querySelectorAll('.panel').forEach((panel) => observer.observe(panel));
}

// Each feature owns its DOM references and skips pages without its markup.
initializeMobileMenu();
initializePhotoViewer();
initializeContactPreview();
initializeSectionReveals();
