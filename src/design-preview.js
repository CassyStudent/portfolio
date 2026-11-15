// Native modal preview keeps small app-screen details readable without leaving the case study.
export function initializeDesignPreviews() {
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'design-preview';
  dialog.setAttribute('aria-label', 'Design preview');
  dialog.innerHTML = '<button type="button" class="design-preview-close" autofocus>Close preview <span aria-hidden="true">×</span></button><img alt=""><p class="design-preview-caption"></p>';
  const image = dialog.querySelector('img'), caption = dialog.querySelector('p');
  let opener = null;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
  document.body.append(dialog);
  for (const link of document.querySelectorAll('a[href$=".webp"], a[href$="-clean.svg"], a[href$="-phone.svg"]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.removeAttribute('target');
    if (link.hasAttribute('aria-label')) link.setAttribute('aria-label', link.getAttribute('aria-label').replace(' in a new tab', ''));
    const hint = link.querySelector('.visually-hidden');
    if (hint) hint.textContent = ' (opens design preview)';
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const source = link.querySelector('img') || link.closest('figure')?.querySelector('img');
      image.src = link.href;
      image.alt = source?.alt || 'Project design';
      caption.textContent = image.alt;
      dialog.showModal();
    });
  }
}
