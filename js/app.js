/**
 * UI wiring for نسق — text direction + formatted Markdown preview.
 */

(() => {
  const $ = (id) => document.getElementById(id);

  const els = {
    input: $('inputText'),
    output: $('outputText'),
    preview: $('formattedPreview'),
    modeGroup: $('modeGroup'),
    targetGroup: $('targetGroup'),
    marksSelect: $('marksSelect'),
    perLine: $('perLine'),
    isolateMixed: $('isolateMixed'),
    viewTabs: $('viewTabs'),
    rawPanel: $('rawPanel'),
    previewPanel: $('previewPanel'),
    btnClear: $('btnClear'),
    btnCopy: $('btnCopy'),
    btnSave: $('btnSave'),
    btnSwap: $('btnSwap'),
    btnLang: $('btnLang'),
    btnTheme: $('btnTheme'),
    themeSheet: $('themeSheet'),
    themeSheetBackdrop: $('themeSheetBackdrop'),
    themeSheetCancel: $('themeSheetCancel'),
    toast: $('toast'),
    statLtr: $('statLtr'),
    statRtl: $('statRtl'),
    statNeutral: $('statNeutral'),
    statDetected: $('statDetected'),
    statChars: $('statChars'),
    outputDirBadge: $('outputDirBadge'),
  };

  const state = {
    mode: 'auto',
    target: 'rtl',
    view: 'preview',
    locale: 'ar',
    theme: 'system',
  };

  const STORAGE_KEY = 'nusq-direction-tool-v2';
  const THEME_VALUES = new Set(['system', 'light', 'dark']);
  let systemThemeMql = null;

  function systemPrefersDark() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function resolveTheme(pref) {
    if (pref === 'dark') return 'dark';
    if (pref === 'light') return 'light';
    return systemPrefersDark() ? 'dark' : 'light';
  }

  function applyTheme() {
    const resolved = resolveTheme(state.theme);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-pref', state.theme);
    if (typeof Seo !== 'undefined') Seo.sync();
    syncThemeSheetActive();
  }

  function syncThemeSheetActive() {
    if (!els.themeSheet) return;
    els.themeSheet.querySelectorAll('[data-theme-value]').forEach((btn) => {
      const on = btn.dataset.themeValue === state.theme;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function isThemeSheetOpen() {
    return Boolean(els.themeSheet?.classList.contains('is-open'));
  }

  function openThemeSheet() {
    if (!els.themeSheet || isThemeSheetOpen()) return;
    syncThemeSheetActive();
    els.themeSheet.inert = false;
    els.themeSheet.setAttribute('aria-hidden', 'false');
    els.themeSheet.classList.add('is-open');
    els.btnTheme?.setAttribute('aria-expanded', 'true');
    const active = els.themeSheet.querySelector('.theme-sheet-btn.is-active');
    (active || els.themeSheet.querySelector('.theme-sheet-btn'))?.focus();
  }

  function closeThemeSheet() {
    if (!els.themeSheet || !isThemeSheetOpen()) return;
    els.themeSheet.classList.remove('is-open');
    els.themeSheet.setAttribute('aria-hidden', 'true');
    els.themeSheet.inert = true;
    els.btnTheme?.setAttribute('aria-expanded', 'false');
    els.btnTheme?.focus();
  }

  function setTheme(pref) {
    if (!THEME_VALUES.has(pref)) return;
    state.theme = pref;
    applyTheme();
    persist();
    closeThemeSheet();
  }

  function bindSystemThemeListener() {
    systemThemeMql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (state.theme === 'system') applyTheme();
    };
    if (typeof systemThemeMql.addEventListener === 'function') {
      systemThemeMql.addEventListener('change', onChange);
    } else if (typeof systemThemeMql.addListener === 'function') {
      systemThemeMql.addListener(onChange);
    }
  }

  function selectedMark() {
    return els.marksSelect.value || 'none';
  }

  function options() {
    return {
      mode: state.mode,
      target: state.target,
      marks: selectedMark(),
      perLine: els.perLine.checked,
      isolateMixed: els.isolateMixed.checked,
    };
  }

  function formatNumber(n) {
    return new Intl.NumberFormat(
      state.locale === 'ar' ? 'ar' : 'en-US'
    ).format(n);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 1800);
  }

  function setSegmentedActive(group, value) {
    group.querySelectorAll('[data-value]').forEach((btn) => {
      const on = btn.dataset.value === value;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function updateStats(stats, direction) {
    els.statLtr.textContent = formatNumber(stats.ltr);
    els.statRtl.textContent = formatNumber(stats.rtl);
    els.statNeutral.textContent = formatNumber(stats.neutral);
    els.statDetected.textContent = (stats.detected || '—').toUpperCase();
    els.statChars.textContent = formatNumber(stats.total);
    els.outputDirBadge.textContent = direction.toUpperCase();
  }

  function markLabel(key) {
    if (key === 'none') return I18n.t('markNone');
    return Bidi.MARKS[key]?.label || key;
  }

  function initMarksSelect() {
    const preferred = [
      'none',
      'rlm',
      'lrm',
      'rle',
      'lre',
      'rli',
      'lri',
      'fsi',
      'rlo',
      'lro',
    ];
    const current = selectedMark();
    els.marksSelect.innerHTML = preferred
      .filter((k) => Bidi.MARKS[k])
      .map((k) => `<option value="${k}">${markLabel(k)}</option>`)
      .join('');
    if (Bidi.MARKS[current]) els.marksSelect.value = current;
  }

  function applyLocale() {
    I18n.setLocale(state.locale);
    I18n.apply(document);
    if (els.btnLang) {
      els.btnLang.setAttribute('aria-label', I18n.t('langToggleTitle'));
      els.btnLang.setAttribute('title', I18n.t('langToggleTitle'));
    }
    if (els.btnTheme) {
      els.btnTheme.setAttribute('aria-label', I18n.t('themeToggleTitle'));
      els.btnTheme.setAttribute('title', I18n.t('themeToggleTitle'));
    }
    initMarksSelect();
    refresh();
  }

  function toggleLocale() {
    state.locale = state.locale === 'ar' ? 'en' : 'ar';
    applyLocale();
    syncLangQuery();
    persist();
  }

  function refresh() {
    const result = Bidi.convert(els.input.value, options());
    els.output.value = result.output;
    els.output.dir = result.direction;
    els.input.dir =
      state.target === 'auto'
        ? Bidi.resolveDirection('auto', els.input.value)
        : state.target === 'ltr' || state.target === 'rtl'
          ? state.target
          : 'auto';

    const previewDir = state.target === 'auto' ? 'auto' : result.direction;
    els.preview.dir = result.direction;

    if (!result.previewSource.trim()) {
      els.preview.innerHTML = `<p class="md-empty">${I18n.t('previewEmpty')}</p>`;
    } else {
      els.preview.innerHTML = Markdown.render(
        result.previewSource,
        previewDir
      );
    }

    updateStats(result.stats, result.direction);
    persist();
  }

  function setView(view) {
    state.view = view;
    setSegmentedActive(els.viewTabs, view);
    const isPreview = view === 'preview';
    els.previewPanel.hidden = !isPreview;
    els.rawPanel.hidden = isPreview;
    els.viewTabs.querySelectorAll('[data-value]').forEach((btn) => {
      btn.setAttribute(
        'aria-selected',
        btn.dataset.value === view ? 'true' : 'false'
      );
    });
  }

  function clearAll() {
    els.input.value = '';
    refresh();
    els.input.focus();
    showToast(I18n.t('toastCleared'));
  }

  async function copyOutput() {
    const text = els.output.value;
    if (!text) {
      showToast(I18n.t('toastEmptyCopy'));
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(I18n.t('toastCopied'));
    } catch {
      els.output.focus();
      els.output.select();
      document.execCommand('copy');
      showToast(I18n.t('toastCopied'));
    }
  }

  function saveFile() {
    const text = els.output.value;
    if (!text) {
      showToast(I18n.t('toastEmptySave'));
      return;
    }
    const looksMd = /#{1,6}\s|\*\*|```|^\s*[-*]\s/m.test(text);
    const ext = looksMd ? 'md' : 'txt';
    const blob = new Blob([text], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/[:T]/g, '-');
    a.href = url;
    a.download = `nusq-${stamp}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(I18n.t('toastSaved'));
  }

  function swapPanels() {
    const current = els.output.value;
    els.input.value = Bidi.stripMarks(current);
    refresh();
    showToast(I18n.t('toastSwapped'));
  }

  function persist() {
    try {
      const payload = {
        input: els.input.value,
        mode: state.mode,
        target: state.target,
        marks: selectedMark(),
        perLine: els.perLine.checked,
        isolateMixed: els.isolateMixed.checked,
        view: state.view,
        locale: state.locale,
        theme: state.theme,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* ignore quota */
    }
  }

  function localeFromQuery() {
    try {
      const lang = new URLSearchParams(location.search).get('lang');
      if (lang === 'en' || lang === 'ar') return lang;
    } catch {
      /* ignore */
    }
    return null;
  }

  function syncLangQuery() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', state.locale);
      history.replaceState(null, '', url);
    } catch {
      /* ignore */
    }
  }

  function restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.input === 'string') els.input.value = data.input;
      if (data.mode) state.mode = data.mode;
      if (data.target) state.target = data.target;
      if (data.marks) els.marksSelect.dataset.pending = data.marks;
      if (typeof data.perLine === 'boolean') els.perLine.checked = data.perLine;
      if (typeof data.isolateMixed === 'boolean')
        els.isolateMixed.checked = data.isolateMixed;
      if (data.view) state.view = data.view;
      if (data.locale === 'en' || data.locale === 'ar') state.locale = data.locale;
      if (THEME_VALUES.has(data.theme)) state.theme = data.theme;
    } catch {
      /* ignore */
    }

    const queryLocale = localeFromQuery();
    if (queryLocale) state.locale = queryLocale;
  }

  function bindSegmented(group, onChange) {
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-value]');
      if (!btn || !group.contains(btn)) return;
      onChange(btn.dataset.value);
    });
  }

  function init() {
    restore();
    if (els.themeSheet) {
      els.themeSheet.inert = true;
      els.themeSheet.setAttribute('aria-hidden', 'true');
    }
    applyTheme();
    bindSystemThemeListener();
    I18n.setLocale(state.locale);
    I18n.apply(document);
    if (typeof Seo !== 'undefined') Seo.sync();
    syncLangQuery();
    initMarksSelect();

    if (els.marksSelect.dataset.pending) {
      els.marksSelect.value = els.marksSelect.dataset.pending;
      delete els.marksSelect.dataset.pending;
    }

    setSegmentedActive(els.modeGroup, state.mode);
    setSegmentedActive(els.targetGroup, state.target);
    setView(state.view);

    bindSegmented(els.modeGroup, (value) => {
      state.mode = value;
      setSegmentedActive(els.modeGroup, value);
      refresh();
    });

    bindSegmented(els.targetGroup, (value) => {
      state.target = value;
      setSegmentedActive(els.targetGroup, value);
      refresh();
    });

    bindSegmented(els.viewTabs, (value) => {
      setView(value);
      persist();
    });

    els.input.addEventListener('input', refresh);
    els.marksSelect.addEventListener('change', refresh);
    els.perLine.addEventListener('change', refresh);
    els.isolateMixed.addEventListener('change', refresh);

    els.btnClear.addEventListener('click', clearAll);
    els.btnCopy.addEventListener('click', copyOutput);
    els.btnSave.addEventListener('click', saveFile);
    els.btnSwap.addEventListener('click', swapPanels);
    els.btnLang.addEventListener('click', toggleLocale);
    els.btnTheme?.addEventListener('click', openThemeSheet);
    els.themeSheetCancel?.addEventListener('click', closeThemeSheet);
    els.themeSheetBackdrop?.addEventListener('click', closeThemeSheet);
    els.themeSheet?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-value]');
      if (!btn || !els.themeSheet.contains(btn)) return;
      setTheme(btn.dataset.themeValue);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isThemeSheetOpen()) {
        e.preventDefault();
        closeThemeSheet();
      }
    });

    const yearEl = $('footerYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    refresh();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
