(() => {
  const toast = document.querySelector('.email-toast');
  if (!toast) return;

  const link = toast.querySelector('a');
  const button = toast.querySelector('button');
  const message = toast.querySelector('.email-toast-message');
  const announcement = toast.querySelector('.email-toast-announcement');
  const duration = 2000;
  let state = '';
  let copying = false;
  const copyText = {
    pl: ['Kopiuj', 'Kopiuj adres e-mail', 'Adres skopiowany', 'Skopiuj adres ręcznie'],
    en: ['Copy', 'Copy email address', 'Email address copied', 'Copy the address manually'],
    it: ['Copia', 'Copia l’indirizzo e-mail', 'Indirizzo copiato', 'Copia l’indirizzo manualmente']
  };

  function render() {
    const [buttonText, buttonLabel, success, failure] = copyText[document.documentElement.lang] ?? copyText.pl;
    const label = state === 'success' ? success : failure;
    button.textContent = buttonText;
    button.setAttribute('aria-label', buttonLabel);
    button.setAttribute('aria-disabled', String(Boolean(state)));
    message.textContent = state ? (state === 'success' ? '✓  ' : '') + label : '';
    announcement.textContent = state ? label : '';
  }

  // Local file previews and some browser settings limit the Clipboard API.
  async function copy(address) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address);
        return true;
      }
    } catch { /* Try copying through a temporary input. */ }

    const input = document.createElement('textarea');
    input.value = address;
    input.readOnly = true;
    input.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    const focused = document.activeElement;
    document.body.append(input);
    input.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      input.remove();
      focused?.focus({ preventScroll: true });
    }
  }

  button.addEventListener('click', async () => {
    if (copying || state) return;
    copying = true;
    state = await copy(link.getAttribute('href').slice('mailto:'.length)) ? 'success' : 'error';
    copying = false;
    toast.dataset.copyState = state;
    render();
    window.setTimeout(() => {
      state = '';
      delete toast.dataset.copyState;
      render();
    }, duration);
  });

  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  toast.style.setProperty('--toast-duration', duration + 'ms');
  toast.dataset.ready = '';
  button.hidden = false;
})();
