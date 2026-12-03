/**
 * UI wiring for نسق — text direction + formatted Markdown preview.
 */

import {
  Bidi,
  I18n,
  Seo,
  Markdown,
  PlainText,
  NusqExport,
} from './services/index.js';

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
    softFormat: $('softFormat'),
    viewTabs: $('viewTabs'),
    rawPanel: $('rawPanel'),
    previewPanel: $('previewPanel'),
    btnClear: $('btnClear'),
    btnCopy: $('btnCopy'),
    btnSave: $('btnSave'),
    btnSwap: $('btnSwap'),
    btnFormat: $('btnFormat'),
    formatMenu: $('formatMenu'),
    formatPicker: $('formatPicker'),
    formatLabel: $('formatLabel'),
    btnLang: $('btnLang'),
    btnTheme: $('btnTheme'),
    btnBackTop: $('btnBackTop'),
    toast: $('toast'),
    statLtr: $('statLtr'),
    statRtl: $('statRtl'),
    statNeutral: $('statNeutral'),
    statDetected: $('statDetected'),
    statChars: $('statChars'),
    outputDirBadge: $('outputDirBadge'),
    workspace: $('workspace'),
    splitter: $('workspaceSplitter'),
  };

  const EXPORT_FORMATS = new Set(['md', 'txt', 'pdf', 'docx']);

  const state = {
    mode: 'auto',
    target: 'rtl',
    view: 'preview',
    locale: 'ar',
    theme: 'system',
    previewDirty: false,
    exportFormat: 'md',
    split: 0.5,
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

  const THEME_ICON = {
    light:
      '<circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />',
    dark: '<path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z" />',
  };

  function syncThemeButtonIcon(resolved) {
    const icon = document.getElementById('themeIcon');
    if (!icon) return;
    icon.innerHTML = THEME_ICON[resolved] || THEME_ICON.light;
  }

  function applyTheme() {
    const resolved = resolveTheme(state.theme);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-pref', state.theme);
    syncThemeButtonIcon(resolved);
    Seo.sync();
  }

  function setTheme(pref) {
    if (!THEME_VALUES.has(pref)) return;
    state.theme = pref;
    applyTheme();
    persist();
  }

  function toggleTheme() {
    const next = resolveTheme(state.theme) === 'dark' ? 'light' : 'dark';
    setTheme(next);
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
    Seo.sync();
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
    els.output.dir = result.direction;
    els.input.dir =
      state.target === 'auto'
        ? Bidi.resolveDirection('auto', els.input.value)
        : state.target === 'ltr' || state.target === 'rtl'
          ? state.target
          : 'auto';

    if (!state.previewDirty) {
      els.output.value = result.output;
      const previewDir = state.target === 'auto' ? 'auto' : result.direction;
      els.preview.dir = result.direction;

      if (!result.previewSource.trim()) {
        els.preview.classList.remove('is-soft-formatted');
        els.preview.innerHTML = `<p class="md-empty">${I18n.t('previewEmpty')}</p>`;
      } else {
        const previewSource = els.softFormat?.checked
          ? PlainText.prepareForPreview(result.previewSource)
          : result.previewSource;
        const usedSoft =
          Boolean(els.softFormat?.checked) &&
          previewSource !== result.previewSource;
        els.preview.innerHTML = Markdown.render(previewSource, previewDir);
        els.preview.classList.toggle('is-soft-formatted', usedSoft);
      }

      updateStats(result.stats, result.direction);
    }

    persist();
  }

  function previewPlainText() {
    return (els.preview?.innerText || '').replace(/\u00a0/g, ' ').replace(/\n$/, '');
  }

  function syncOutputFromPreview() {
    const text = previewPlainText();
    els.output.value = text;
    const probe = Bidi.convert(text, {
      mode: 'auto',
      target: state.target === 'ltr' || state.target === 'rtl' ? state.target : 'auto',
      marks: 'none',
      perLine: false,
      isolateMixed: false,
    });
    updateStats(probe.stats, probe.direction || els.preview.dir || 'rtl');
  }

  function lastCharIn(node, root) {
    if (!node || !root.contains(node)) return null;
    if (node.nodeType === Node.TEXT_NODE) {
      return node.length ? { node, offset: node.length } : null;
    }
    for (let i = node.childNodes.length - 1; i >= 0; i -= 1) {
      const found = lastCharIn(node.childNodes[i], root);
      if (found) return found;
    }
    return null;
  }

  function walkBackChar(node, root) {
    let current = node;
    while (current && current !== root) {
      if (current.previousSibling) {
        const found = lastCharIn(current.previousSibling, root);
        if (found) return found;
        current = current.previousSibling;
        continue;
      }
      current = current.parentNode;
    }
    return null;
  }

  function findPreviousChar(container, offset, root) {
    if (!container || !root.contains(container)) return null;
    if (container.nodeType === Node.TEXT_NODE) {
      if (offset > 0) return { node: container, offset, alreadyInside: true };
      return walkBackChar(container, root);
    }
    if (offset > 0) {
      const found = lastCharIn(container.childNodes[offset - 1], root);
      if (found) return found;
    }
    return walkBackChar(container, root);
  }

  function inheritPreviousCharStyle() {
    const root = els.preview;
    const sel = window.getSelection();
    if (!root || !sel || !sel.rangeCount || !sel.isCollapsed) return;
    if (!root.contains(sel.anchorNode)) return;

    const range = sel.getRangeAt(0);
    const prev = findPreviousChar(range.startContainer, range.startOffset, root);
    if (!prev || prev.alreadyInside) return;
    if (prev.node.parentElement?.classList?.contains('md-empty')) return;

    const next = document.createRange();
    next.setStart(prev.node, prev.offset);
    next.collapse(true);
    sel.removeAllRanges();
    sel.addRange(next);
  }

  function clearPreviewPlaceholder() {
    if (!els.preview?.querySelector('.md-empty')) return;
    els.preview.innerHTML = '<p><br></p>';
    const sel = window.getSelection();
    const p = els.preview.querySelector('p');
    if (!sel || !p) return;
    const range = document.createRange();
    range.selectNodeContents(p);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function bindEditablePreview() {
    if (!els.preview) return;

    els.preview.addEventListener('focus', () => {
      clearPreviewPlaceholder();
    });

    els.preview.addEventListener('beforeinput', (e) => {
      if (e.inputType !== 'insertText' || e.data == null) return;
      clearPreviewPlaceholder();
      inheritPreviousCharStyle();
    });

    els.preview.addEventListener('input', () => {
      state.previewDirty = true;
      if (!previewPlainText().trim() && !els.preview.querySelector('.md-empty')) {
        // keep a caret-friendly empty paragraph
        if (!els.preview.querySelector('p,h1,h2,h3,li')) {
          els.preview.innerHTML = '<p><br></p>';
        }
      }
      syncOutputFromPreview();
      persist();
    });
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
    state.previewDirty = false;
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

  function outputDir() {
    const badge = els.outputDirBadge?.textContent?.trim().toLowerCase();
    if (badge === 'ltr' || badge === 'rtl') return badge;
    return state.target === 'ltr' ? 'ltr' : 'rtl';
  }

  function setFormatMenuOpen(open) {
    if (!els.formatMenu || !els.btnFormat) return;
    els.formatMenu.hidden = !open;
    els.btnFormat.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function syncFormatUI() {
    if (els.formatLabel) els.formatLabel.textContent = state.exportFormat;
    els.formatMenu?.querySelectorAll('[data-format]').forEach((item) => {
      item.setAttribute(
        'aria-selected',
        item.dataset.format === state.exportFormat ? 'true' : 'false'
      );
    });
  }

  function setExportFormat(format) {
    if (!EXPORT_FORMATS.has(format)) return;
    state.exportFormat = format;
    syncFormatUI();
    persist();
  }

  async function saveFile() {
    const format = state.exportFormat;
    const text = els.output.value;
    if (!text) {
      showToast(I18n.t('toastEmptySave'));
      return;
    }
    try {
      if (format === 'txt') NusqExport.exportTxt(text);
      else if (format === 'md') NusqExport.exportMd(text);
      else if (format === 'pdf')
        await NusqExport.exportPdf(els.preview, outputDir(), text);
      else if (format === 'docx') await NusqExport.exportDocx(text, outputDir());
      else return;
      showToast(I18n.t('toastSaved'));
    } catch {
      showToast(I18n.t('toastExportFailed'));
    }
  }

  function bindFormatPicker() {
    if (!els.btnFormat || !els.formatMenu) return;

    els.btnFormat.addEventListener('click', (e) => {
      e.stopPropagation();
      setFormatMenuOpen(els.formatMenu.hidden);
    });

    els.formatMenu.addEventListener('click', (e) => {
      const item = e.target.closest('[data-format]');
      if (!item || !els.formatMenu.contains(item)) return;
      setExportFormat(item.dataset.format);
      setFormatMenuOpen(false);
    });

    document.addEventListener('click', (e) => {
      if (!els.formatPicker?.contains(e.target)) setFormatMenuOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setFormatMenuOpen(false);
    });

    syncFormatUI();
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
        softFormat: els.softFormat ? els.softFormat.checked : true,
        view: state.view,
        locale: state.locale,
        theme: state.theme,
        exportFormat: state.exportFormat,
        split: state.split,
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
      if (els.softFormat && typeof data.softFormat === 'boolean')
        els.softFormat.checked = data.softFormat;
      if (data.view) state.view = data.view;
      if (data.locale === 'en' || data.locale === 'ar') state.locale = data.locale;
      if (THEME_VALUES.has(data.theme)) state.theme = data.theme;
      if (EXPORT_FORMATS.has(data.exportFormat)) state.exportFormat = data.exportFormat;
      if (typeof data.split === 'number') state.split = clampSplit(data.split);
    } catch {
      /* ignore */
    }

    const queryLocale = localeFromQuery();
    if (queryLocale) state.locale = queryLocale;
  }

  const SPLIT_MIN = 0.22;
  const SPLIT_MAX = 0.78;
  const SPLIT_DEFAULT = 0.5;

  function clampSplit(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) return SPLIT_DEFAULT;
    return Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, value));
  }

  function workspaceIsRtl() {
    return getComputedStyle(els.workspace).direction === 'rtl';
  }

  function panelsAreStacked() {
    return getComputedStyle(els.splitter).display === 'none';
  }

  function splitFromClientX(clientX) {
    const rect = els.workspace.getBoundingClientRect();
    const grip = els.splitter.getBoundingClientRect();
    const track = rect.width - grip.width;
    if (track <= 0) return state.split;
    const fromStart = workspaceIsRtl() ? rect.right - clientX : clientX - rect.left;
    return clampSplit((fromStart - grip.width / 2) / track);
  }

  function applySplit(ratio) {
    const split = clampSplit(ratio);
    state.split = split;
    els.workspace.style.setProperty('--split-a', `${split}fr`);
    els.workspace.style.setProperty('--split-b', `${1 - split}fr`);
    els.splitter?.setAttribute('aria-valuenow', String(Math.round(split * 100)));
  }

  function resetSplit() {
    applySplit(SPLIT_DEFAULT);
    persist();
  }

  function splitAfterKey(key, step) {
    if (key === 'Home') return SPLIT_MIN;
    if (key === 'End') return SPLIT_MAX;
    const growsStart = workspaceIsRtl() ? key === 'ArrowLeft' : key === 'ArrowRight';
    return state.split + (growsStart ? step : -step);
  }

  function onSplitterKey(event) {
    if (panelsAreStacked()) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      resetSplit();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    applySplit(splitAfterKey(event.key, event.shiftKey ? 0.08 : 0.03));
    persist();
  }

  function beginSplitDrag(event) {
    if (event.button !== 0 || panelsAreStacked()) return;
    els.splitter.classList.add('is-dragging');
    document.body.classList.add('is-resizing-split');
    applySplit(splitFromClientX(event.clientX));
    try {
      els.splitter.setPointerCapture(event.pointerId);
    } catch {
      /* pointer already released */
    }
    event.preventDefault();
  }

  function moveSplitDrag(event) {
    if (!els.splitter.classList.contains('is-dragging')) return;
    applySplit(splitFromClientX(event.clientX));
  }

  function endSplitDrag(event) {
    if (!els.splitter.classList.contains('is-dragging')) return;
    els.splitter.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing-split');
    if (els.splitter.hasPointerCapture(event.pointerId)) {
      els.splitter.releasePointerCapture(event.pointerId);
    }
    persist();
  }

  function bindWorkspaceSplitter() {
    const splitter = els.splitter;
    if (!splitter || !els.workspace) return;
    applySplit(state.split);
    splitter.addEventListener('pointerdown', beginSplitDrag);
    splitter.addEventListener('pointermove', moveSplitDrag);
    splitter.addEventListener('pointerup', endSplitDrag);
    splitter.addEventListener('pointercancel', endSplitDrag);
    splitter.addEventListener('dblclick', resetSplit);
    splitter.addEventListener('keydown', onSplitterKey);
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
    applyTheme();
    bindSystemThemeListener();
    I18n.setLocale(state.locale);
    I18n.apply(document);
    Seo.sync();
    syncLangQuery();
    initMarksSelect();

    if (els.marksSelect.dataset.pending) {
      els.marksSelect.value = els.marksSelect.dataset.pending;
      delete els.marksSelect.dataset.pending;
    }

    setSegmentedActive(els.modeGroup, state.mode);
    setSegmentedActive(els.targetGroup, state.target);
    setView(state.view);

    const recomputeFromInput = () => {
      state.previewDirty = false;
      refresh();
    };

    bindSegmented(els.modeGroup, (value) => {
      state.mode = value;
      setSegmentedActive(els.modeGroup, value);
      recomputeFromInput();
    });

    bindSegmented(els.targetGroup, (value) => {
      state.target = value;
      setSegmentedActive(els.targetGroup, value);
      recomputeFromInput();
    });

    bindSegmented(els.viewTabs, (value) => {
      setView(value);
      persist();
    });

    els.input.addEventListener('input', recomputeFromInput);
    els.marksSelect.addEventListener('change', recomputeFromInput);
    els.perLine.addEventListener('change', recomputeFromInput);
    els.isolateMixed.addEventListener('change', recomputeFromInput);
    els.softFormat?.addEventListener('change', recomputeFromInput);

    els.btnClear.addEventListener('click', clearAll);
    els.btnCopy.addEventListener('click', copyOutput);
    bindFormatPicker();
    els.btnSave?.addEventListener('click', () => {
      void saveFile();
    });
    els.btnSwap.addEventListener('click', swapPanels);
    els.btnLang.addEventListener('click', toggleLocale);
    els.btnTheme?.addEventListener('click', toggleTheme);
    bindEditablePreview();
    bindBackTop();
    bindWorkspaceSplitter();

    const yearEl = $('footerYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    refresh();
  }

  function bindBackTop() {
    const btn = els.btnBackTop;
    if (!btn) return;

    const SHOW_AFTER = 320;
    let ticking = false;

    const sync = () => {
      const show = window.scrollY > SHOW_AFTER;
      btn.hidden = false;
      btn.classList.toggle('is-visible', show);
      btn.setAttribute('aria-hidden', show ? 'false' : 'true');
      btn.tabIndex = show ? 0 : -1;
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sync);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    sync();
  }

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
