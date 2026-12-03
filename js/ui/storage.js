/**
 * Local preferences and the language query string.
 */

const STORAGE_KEY = 'nusq-direction-tool-v2';

export function installStorage(ctx) {
  ctx.persist = function persist() {
    try {
      const payload = {
        input: ctx.els.input.value,
        mode: ctx.state.mode,
        target: ctx.state.target,
        marks: ctx.selectedMark(),
        perLine: ctx.els.perLine.checked,
        isolateMixed: ctx.els.isolateMixed.checked,
        softFormat: ctx.els.softFormat ? ctx.els.softFormat.checked : true,
        view: ctx.state.view,
        locale: ctx.state.locale,
        theme: ctx.state.theme,
        exportFormat: ctx.state.exportFormat,
        split: ctx.state.split,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* ignore quota */
    }
  };

  ctx.localeFromQuery = function localeFromQuery() {
    try {
      const lang = new URLSearchParams(location.search).get('lang');
      if (lang === 'en' || lang === 'ar') return lang;
    } catch {
      /* ignore */
    }
    return null;
  };

  ctx.syncLangQuery = function syncLangQuery() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', ctx.state.locale);
      history.replaceState(null, '', url);
    } catch {
      /* ignore */
    }
  };

  ctx.restore = function restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) applyStored(ctx, JSON.parse(raw));
    } catch {
      /* ignore */
    }

    const queryLocale = ctx.localeFromQuery();
    if (queryLocale) ctx.state.locale = queryLocale;
  };
}

function applyStored(ctx, data) {
  const { els, state } = ctx;
  if (typeof data.input === 'string') els.input.value = data.input;
  if (data.mode) state.mode = data.mode;
  if (data.target) state.target = data.target;
  if (data.marks) els.marksSelect.dataset.pending = data.marks;
  if (typeof data.perLine === 'boolean') els.perLine.checked = data.perLine;
  if (typeof data.isolateMixed === 'boolean') els.isolateMixed.checked = data.isolateMixed;
  if (els.softFormat && typeof data.softFormat === 'boolean') {
    els.softFormat.checked = data.softFormat;
  }
  if (data.view) state.view = data.view;
  if (data.locale === 'en' || data.locale === 'ar') state.locale = data.locale;
  if (ctx.themeValues.has(data.theme)) state.theme = data.theme;
  if (ctx.exportFormats.has(data.exportFormat)) state.exportFormat = data.exportFormat;
  if (typeof data.split === 'number') state.split = ctx.clampSplit(data.split);
}
