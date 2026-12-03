/**
 * Toast and the back-to-top button.
 */

export function installChrome(ctx) {
  ctx.showToast = function showToast(message) {
    ctx.els.toast.textContent = message;
    ctx.els.toast.classList.add('is-visible');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
      ctx.els.toast.classList.remove('is-visible');
    }, 1800);
  };

  ctx.bindBackTop = function bindBackTop() {
    const button = ctx.els.btnBackTop;
    if (!button) return;

    const showAfter = 320;
    let ticking = false;

    const sync = () => {
      const show = window.scrollY > showAfter;
      button.hidden = false;
      button.classList.toggle('is-visible', show);
      button.setAttribute('aria-hidden', show ? 'false' : 'true');
      button.tabIndex = show ? 0 : -1;
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(sync);
      },
      { passive: true }
    );
    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    sync();
  };
}
