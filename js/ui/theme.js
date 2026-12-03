/**
 * Light / dark / system theme for the page.
 */

const THEME_VALUES = new Set(['system', 'light', 'dark']);

const THEME_ICON = {
  light:
    '<circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />',
  dark: '<path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z" />',
};

function systemPrefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolveTheme(pref) {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  return systemPrefersDark() ? 'dark' : 'light';
}

function syncThemeButtonIcon(resolved) {
  const icon = document.getElementById('themeIcon');
  if (!icon) return;
  icon.innerHTML = THEME_ICON[resolved] || THEME_ICON.light;
}

export function installTheme(ctx) {
  ctx.themeValues = THEME_VALUES;

  ctx.applyTheme = function applyTheme() {
    const resolved = resolveTheme(ctx.state.theme);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-pref', ctx.state.theme);
    syncThemeButtonIcon(resolved);
    ctx.seo.sync();
  };

  ctx.setTheme = function setTheme(pref) {
    if (!THEME_VALUES.has(pref)) return;
    ctx.state.theme = pref;
    ctx.applyTheme();
    ctx.persist();
  };

  ctx.toggleTheme = function toggleTheme() {
    const next = resolveTheme(ctx.state.theme) === 'dark' ? 'light' : 'dark';
    ctx.setTheme(next);
  };

  ctx.bindSystemThemeListener = function bindSystemThemeListener() {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (ctx.state.theme === 'system') ctx.applyTheme();
    };
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
    } else if (typeof media.addListener === 'function') {
      media.addListener(onChange);
    }
  };
}
