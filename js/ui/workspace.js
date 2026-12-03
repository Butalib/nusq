/**
 * Conversion refresh, preview editing, and the view tabs.
 */

import { Bidi, I18n, Markdown, PlainText, Seo } from '../services/index.js';

export function installWorkspace(ctx) {
  ctx.selectedMark = function selectedMark() {
    return ctx.els.marksSelect.value || 'none';
  };

  ctx.options = function options() {
    return {
      mode: ctx.state.mode,
      target: ctx.state.target,
      marks: ctx.selectedMark(),
      perLine: ctx.els.perLine.checked,
      isolateMixed: ctx.els.isolateMixed.checked,
    };
  };

  ctx.setSegmentedActive = function setSegmentedActive(group, value) {
    group.querySelectorAll('[data-value]').forEach((btn) => {
      const on = btn.dataset.value === value;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  ctx.updateStats = function updateStats(stats, direction) {
    const { els } = ctx;
    els.statLtr.textContent = formatNumber(stats.ltr, ctx.state.locale);
    els.statRtl.textContent = formatNumber(stats.rtl, ctx.state.locale);
    els.statNeutral.textContent = formatNumber(stats.neutral, ctx.state.locale);
    els.statDetected.textContent = (stats.detected || '—').toUpperCase();
    els.statChars.textContent = formatNumber(stats.total, ctx.state.locale);
    els.outputDirBadge.textContent = direction.toUpperCase();
  };

  ctx.initMarksSelect = function initMarksSelect() {
    const preferred = ['none', 'rlm', 'lrm', 'rle', 'lre', 'rli', 'lri', 'fsi', 'rlo', 'lro'];
    const current = ctx.selectedMark();
    ctx.els.marksSelect.innerHTML = preferred
      .filter((key) => Bidi.MARKS[key])
      .map((key) => `<option value="${key}">${markLabel(key)}</option>`)
      .join('');
    if (Bidi.MARKS[current]) ctx.els.marksSelect.value = current;
  };

  ctx.applyLocale = function applyLocale() {
    I18n.setLocale(ctx.state.locale);
    I18n.apply(document);
    Seo.sync();
    if (ctx.els.btnLang) {
      ctx.els.btnLang.setAttribute('aria-label', I18n.t('langToggleTitle'));
      ctx.els.btnLang.setAttribute('title', I18n.t('langToggleTitle'));
    }
    if (ctx.els.btnTheme) {
      ctx.els.btnTheme.setAttribute('aria-label', I18n.t('themeToggleTitle'));
      ctx.els.btnTheme.setAttribute('title', I18n.t('themeToggleTitle'));
    }
    ctx.initMarksSelect();
    ctx.refresh();
  };

  ctx.toggleLocale = function toggleLocale() {
    ctx.state.locale = ctx.state.locale === 'ar' ? 'en' : 'ar';
    ctx.applyLocale();
    ctx.syncLangQuery();
    ctx.persist();
  };

  ctx.refresh = function refresh() {
    const { els, state } = ctx;
    const result = Bidi.convert(els.input.value, ctx.options());
    els.output.dir = result.direction;
    els.input.dir = inputDirection(state, els.input.value);

    if (!state.previewDirty) renderPreview(ctx, result);

    ctx.persist();
    ctx.schedulePairSync();
  };

  ctx.setView = function setView(view) {
    ctx.state.view = view;
    ctx.setSegmentedActive(ctx.els.viewTabs, view);
    const isPreview = view === 'preview';
    ctx.els.previewPanel.hidden = !isPreview;
    ctx.els.rawPanel.hidden = isPreview;
    ctx.els.viewTabs.querySelectorAll('[data-value]').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.value === view ? 'true' : 'false');
    });
    ctx.schedulePairSync();
  };

  ctx.bindEditablePreview = function bindEditablePreview() {
    const preview = ctx.els.preview;
    if (!preview) return;

    preview.addEventListener('focus', () => clearPreviewPlaceholder(preview));
    preview.addEventListener('beforeinput', (event) => {
      if (event.inputType !== 'insertText' || event.data == null) return;
      clearPreviewPlaceholder(preview);
      inheritPreviousCharStyle(preview);
    });
    preview.addEventListener('input', () => onPreviewInput(ctx));
  };
}

function formatNumber(n, locale) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar' : 'en-US').format(n);
}

function markLabel(key) {
  if (key === 'none') return I18n.t('markNone');
  return Bidi.MARKS[key]?.label || key;
}

function inputDirection(state, value) {
  if (state.target === 'auto') return Bidi.resolveDirection('auto', value);
  if (state.target === 'ltr' || state.target === 'rtl') return state.target;
  return 'auto';
}

function renderPreview(ctx, result) {
  const { els, state } = ctx;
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
    const usedSoft = Boolean(els.softFormat?.checked) && previewSource !== result.previewSource;
    els.preview.innerHTML = Markdown.render(previewSource, previewDir);
    els.preview.classList.toggle('is-soft-formatted', usedSoft);
  }

  ctx.updateStats(result.stats, result.direction);
}

function previewPlainText(preview) {
  return (preview?.innerText || '').replace(/\u00a0/g, ' ').replace(/\n$/, '');
}

function onPreviewInput(ctx) {
  const { els, state } = ctx;
  state.previewDirty = true;
  if (!previewPlainText(els.preview).trim() && !els.preview.querySelector('.md-empty')) {
    if (!els.preview.querySelector('p,h1,h2,h3,li')) els.preview.innerHTML = '<p><br></p>';
  }
  syncOutputFromPreview(ctx);
  ctx.persist();
}

function syncOutputFromPreview(ctx) {
  const text = previewPlainText(ctx.els.preview);
  ctx.els.output.value = text;
  const probe = Bidi.convert(text, {
    mode: 'auto',
    target: ctx.state.target === 'ltr' || ctx.state.target === 'rtl' ? ctx.state.target : 'auto',
    marks: 'none',
    perLine: false,
    isolateMixed: false,
  });
  ctx.updateStats(probe.stats, probe.direction || ctx.els.preview.dir || 'rtl');
}

function clearPreviewPlaceholder(preview) {
  if (!preview?.querySelector('.md-empty')) return;
  preview.innerHTML = '<p><br></p>';
  const selection = window.getSelection();
  const paragraph = preview.querySelector('p');
  if (!selection || !paragraph) return;
  const range = document.createRange();
  range.selectNodeContents(paragraph);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

function inheritPreviousCharStyle(preview) {
  const selection = window.getSelection();
  if (!preview || !selection || !selection.rangeCount || !selection.isCollapsed) return;
  if (!preview.contains(selection.anchorNode)) return;

  const range = selection.getRangeAt(0);
  const previous = findPreviousChar(range.startContainer, range.startOffset, preview);
  if (!previous || previous.alreadyInside) return;
  if (previous.node.parentElement?.classList?.contains('md-empty')) return;

  const next = document.createRange();
  next.setStart(previous.node, previous.offset);
  next.collapse(true);
  selection.removeAllRanges();
  selection.addRange(next);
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
